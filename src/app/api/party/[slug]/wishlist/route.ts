import { NextRequest,NextResponse } from 'next/server';
import { configDatabase,readHostBySlug,storageReady } from '../../../../../server/config-db';
import { getSession,hasGuestAccess,sameOrigin } from '../../../../../server/config-auth';

export const runtime='nodejs';
export const dynamic='force-dynamic';
const noCache={'Cache-Control':'no-store'};

async function listWishlist(partySlug:string){
 const db=await configDatabase();
 const result=await db.execute({
  sql:'SELECT id, title, icon, note, claimed_by, claimed_by_id, claimed_at, created_at FROM wonderlaand_wishlist WHERE party_slug = ? ORDER BY created_at ASC, id ASC',
  args:[partySlug],
 });
 return result.rows.map(row=>({
  id:Number(row.id),
  title:String(row.title),
  icon:String(row.icon||'🎁'),
  note:String(row.note||''),
  claimedBy:String(row.claimed_by||''),
  claimedById:String(row.claimed_by_id||''),
  claimedAt:Number(row.claimed_at||0),
  createdAt:Number(row.created_at||0),
 }));
}

async function authorizeParty(request:NextRequest,partySlug:string){
 const host=await readHostBySlug(partySlug);
 if(!host)return {error:NextResponse.json({error:'Party not found.'},{status:404,headers:noCache})};
 const isOwner=getSession(request)?.slug===partySlug;
 if(host.passcode&&!isOwner&&!hasGuestAccess(request,partySlug)){
  return {error:NextResponse.json({error:'Passcode required to access this wishlist.'},{status:403,headers:noCache})};
 }
 return {host,isOwner};
}

export async function GET(request:NextRequest,context:{params:Promise<{slug:string}>}){
 try{
  if(!storageReady())return NextResponse.json({items:[]},{headers:noCache});
  const {slug}=await context.params;
  const partySlug=slug?.trim();
  if(!partySlug)return NextResponse.json({error:'Invalid party.'},{status:400,headers:noCache});
  const auth=await authorizeParty(request,partySlug);
  if('error' in auth)return auth.error;
  return NextResponse.json({items:await listWishlist(partySlug)},{headers:noCache});
 }catch{
  return NextResponse.json({error:'Wishlist could not be loaded.'},{status:503,headers:noCache});
 }
}

export async function POST(request:NextRequest,context:{params:Promise<{slug:string}>}){
 if(!sameOrigin(request))return NextResponse.json({error:'Invalid request origin.'},{status:403,headers:noCache});
 try{
  if(!storageReady())return NextResponse.json({error:'Shared storage is not connected.'},{status:503,headers:noCache});
  const {slug}=await context.params;
  const partySlug=slug?.trim();
  const session=getSession(request);
  if(!partySlug||session?.slug!==partySlug)return NextResponse.json({error:'Sign in as the host to add wishlist gifts.'},{status:401,headers:noCache});
  const body=await request.json().catch(()=>({}));
  const title=typeof body.title==='string'?body.title.trim().slice(0,80):'';
  if(!title)return NextResponse.json({error:'Enter a gift name.'},{status:400,headers:noCache});
  const icon=typeof body.icon==='string'&&body.icon.trim()?body.icon.trim().slice(0,8):'🎁';
  const note=typeof body.note==='string'?body.note.trim().slice(0,160):'';
  const db=await configDatabase();
  await db.execute({
   sql:'INSERT INTO wonderlaand_wishlist(party_slug,title,icon,note,created_at) VALUES(?,?,?,?,?)',
   args:[partySlug,title,icon,note,Date.now()],
  });
  return NextResponse.json({items:await listWishlist(partySlug)},{headers:noCache});
 }catch{
  return NextResponse.json({error:'Could not add gift.'},{status:503,headers:noCache});
 }
}

export async function PATCH(request:NextRequest,context:{params:Promise<{slug:string}>}){
 if(!sameOrigin(request))return NextResponse.json({error:'Invalid request origin.'},{status:403,headers:noCache});
 try{
  if(!storageReady())return NextResponse.json({error:'Shared storage is not connected.'},{status:503,headers:noCache});
  const {slug}=await context.params;
  const partySlug=slug?.trim();
  if(!partySlug)return NextResponse.json({error:'Invalid party.'},{status:400,headers:noCache});
  const auth=await authorizeParty(request,partySlug);
  if('error' in auth)return auth.error;
  const body=await request.json().catch(()=>({}));
  const id=Number(body.id);
  if(!Number.isSafeInteger(id)||id<=0)return NextResponse.json({error:'Invalid gift id.'},{status:400,headers:noCache});
  const visitorId=typeof body.visitorId==='string'?body.visitorId.trim().slice(0,64):'';
  if(!visitorId)return NextResponse.json({error:'Missing visitorId.'},{status:400,headers:noCache});
  const name=(typeof body.name==='string'&&body.name.trim()?body.name.trim():'Guest').slice(0,30);
  const action=body.action==='unclaim'?'unclaim':'claim';
  const db=await configDatabase();
  if(action==='claim'){
   const res=await db.execute({
    sql:`UPDATE wonderlaand_wishlist SET claimed_by=?, claimed_by_id=?, claimed_at=?
         WHERE id=? AND party_slug=? AND (claimed_by='' OR claimed_by_id=?) RETURNING id`,
    args:[name,visitorId,Date.now(),id,partySlug,visitorId],
   });
   if(!res.rows.length)return NextResponse.json({error:'Another friend already chose this gift!',items:await listWishlist(partySlug)},{status:409,headers:noCache});
  }else{
   await db.execute({
    sql:`UPDATE wonderlaand_wishlist SET claimed_by='', claimed_by_id='', claimed_at=0
         WHERE id=? AND party_slug=? AND (claimed_by_id=? OR ?=1)`,
    args:[id,partySlug,visitorId,auth.isOwner?1:0],
   });
  }
  return NextResponse.json({items:await listWishlist(partySlug)},{headers:noCache});
 }catch{
  return NextResponse.json({error:'Could not update gift selection.'},{status:503,headers:noCache});
 }
}

export async function DELETE(request:NextRequest,context:{params:Promise<{slug:string}>}){
 if(!sameOrigin(request))return NextResponse.json({error:'Invalid request origin.'},{status:403,headers:noCache});
 try{
  if(!storageReady())return NextResponse.json({error:'Shared storage is not connected.'},{status:503,headers:noCache});
  const {slug}=await context.params;
  const partySlug=slug?.trim();
  const session=getSession(request);
  if(!partySlug||session?.slug!==partySlug)return NextResponse.json({error:'Sign in as the host to remove wishlist gifts.'},{status:401,headers:noCache});
  const body=await request.json().catch(()=>({}));
  const id=Number(body.id);
  if(!Number.isSafeInteger(id)||id<=0)return NextResponse.json({error:'Invalid gift id.'},{status:400,headers:noCache});
  const db=await configDatabase();
  await db.execute({sql:'DELETE FROM wonderlaand_wishlist WHERE id=? AND party_slug=?',args:[id,partySlug]});
  return NextResponse.json({items:await listWishlist(partySlug)},{headers:noCache});
 }catch{
  return NextResponse.json({error:'Could not remove gift.'},{status:503,headers:noCache});
 }
}
