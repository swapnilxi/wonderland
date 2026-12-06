import { NextRequest,NextResponse } from 'next/server';
import { configDatabase,readHostBySlug,storageReady } from '../../../../../server/config-db';
import { getSession,hasGuestAccess,sameOrigin } from '../../../../../server/config-auth';

export const runtime='nodejs';
export const dynamic='force-dynamic';
const headers={'Cache-Control':'no-store'};
const idOf=(value:unknown)=>typeof value==='string'&&/^[\w-]{8,64}$/.test(value)?value:'';

async function owner(request:NextRequest,slug:string){
 return !!slug&&getSession(request)?.slug===slug&&!!await readHostBySlug(slug);
}

export async function GET(request:NextRequest,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 const host=slug?await readHostBySlug(slug):null;
 if(!host)return NextResponse.json({error:'Party not found.'},{status:404,headers});
 const isOwner=getSession(request)?.slug===slug;
 if(host.passcode&&!isOwner&&!hasGuestAccess(request,slug)){
  return NextResponse.json({error:'Passcode required.'},{status:403,headers});
 }
 if(!storageReady())return NextResponse.json({active:[],removed:[]},{headers});
 const db=await configDatabase();
 await db.execute({sql:'DELETE FROM wonderlaand_presence WHERE party_slug=? AND updated_at<?',args:[slug,Date.now()-20000]});
 const [active,removed]=await Promise.all([
  db.execute({sql:'SELECT visitor_id,name,role,gems,letters,updated_at FROM wonderlaand_presence WHERE party_slug=? ORDER BY role DESC, gems DESC, letters DESC, updated_at DESC',args:[slug]}),
  isOwner?db.execute({sql:'SELECT visitor_id,name,blocked_at FROM wonderlaand_guest_blocks WHERE party_slug=? ORDER BY blocked_at DESC',args:[slug]}):Promise.resolve({rows:[]}),
 ]);
 return NextResponse.json({
  active:active.rows.map(row=>({
   visitorId:String(row.visitor_id),
   name:String(row.name),
   role:String(row.role||'guest'),
   gems:Number(row.gems||0),
   letters:Number(row.letters||0),
  })),
  removed:removed.rows.map(row=>({visitorId:String(row.visitor_id),name:String(row.name)})),
 },{headers});
}

export async function PATCH(request:NextRequest,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 if(!sameOrigin(request)||!await owner(request,slug))return NextResponse.json({error:'Host access required.'},{status:403,headers});
 const body=await request.json().catch(()=>({}));
 const visitorId=idOf(body.visitorId);
 if(!visitorId||!['remove','readmit'].includes(body.action))return NextResponse.json({error:'Invalid guest action.'},{status:400,headers});
 const db=await configDatabase();
 if(body.action==='readmit')await db.execute({sql:'DELETE FROM wonderlaand_guest_blocks WHERE party_slug=? AND visitor_id=?',args:[slug,visitorId]});
 else{
  const guest=await db.execute({sql:"SELECT name FROM wonderlaand_presence WHERE party_slug=? AND visitor_id=? AND role='guest'",args:[slug,visitorId]});
  if(!guest.rows.length)return NextResponse.json({error:'Guest is no longer online.'},{status:404,headers});
  await db.execute({sql:'INSERT INTO wonderlaand_guest_blocks(party_slug,visitor_id,name,blocked_at) VALUES(?,?,?,?) ON CONFLICT(party_slug,visitor_id) DO UPDATE SET name=excluded.name,blocked_at=excluded.blocked_at',args:[slug,visitorId,String(guest.rows[0].name),Date.now()]});
  await db.execute({sql:'DELETE FROM wonderlaand_presence WHERE party_slug=? AND visitor_id=?',args:[slug,visitorId]});
 }
 return NextResponse.json({ok:true},{headers});
}
