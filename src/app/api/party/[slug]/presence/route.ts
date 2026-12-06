import { NextRequest,NextResponse } from 'next/server';
import { configDatabase,readHostBySlug,storageReady } from '../../../../../server/config-db';
import { cookieOptions,createVisitorToken,getSession,hasGuestAccess,hasVisitorAccess,sameOrigin,visitorCookieName } from '../../../../../server/config-auth';
import { validAvatar } from '../../../../../game/avatar';

export const runtime='nodejs';
export const dynamic='force-dynamic';

const PRESENCE_TTL_MS=20000;
const noCache={'Cache-Control':'no-store'};

export async function POST(request:NextRequest,context:{params:Promise<{slug:string}>}){
 try{
  if(!sameOrigin(request))return NextResponse.json({error:'Invalid request.'},{status:403,headers:noCache});
  if(!storageReady())return NextResponse.json({players:[]},{headers:noCache});
  const {slug}=await context.params;
  const partySlug=slug?.trim();
  if(!partySlug||partySlug.length>64)return NextResponse.json({error:'Invalid party.'},{status:400,headers:noCache});
  const host=await readHostBySlug(partySlug);
  if(!host)return NextResponse.json({error:'Party not found.'},{status:404,headers:noCache});
  const session=getSession(request);
  const isOwner=session?.slug===partySlug;
  if(host.passcode&&!isOwner&&!hasGuestAccess(request,partySlug)){
   return NextResponse.json({error:'Passcode required to join this party.'},{status:403,headers:noCache});
  }
  const body=await request.json();
  const visitorId=typeof body.visitorId==='string'?body.visitorId.trim().slice(0,64):'';
  if(!visitorId)return NextResponse.json({error:'Missing visitorId.'},{status:400,headers:noCache});
  const name=(typeof body.name==='string'&&body.name.trim()?body.name.trim():'Guest').slice(0,30);
  const role=isOwner?'host':'guest';
  const x=typeof body.x==='number'&&Number.isFinite(body.x)?body.x:0;
  const z=typeof body.z==='number'&&Number.isFinite(body.z)?body.z:17;
  const heading=typeof body.heading==='number'&&Number.isFinite(body.heading)?body.heading:0;
  const color=typeof body.color==='string'&&/^#[0-9a-fA-F]{6}$/.test(body.color)?body.color:'#39bdf8';
  const avatar=validAvatar(body.avatar);
  const gems=typeof body.gems==='number'&&Number.isFinite(body.gems)&&body.gems>=0?Math.floor(body.gems):0;
  const letters=typeof body.letters==='number'&&Number.isFinite(body.letters)&&body.letters>=0?Math.floor(body.letters):0;
  const now=Date.now();
  const cutoff=now-PRESENCE_TTL_MS;
  const db=await configDatabase();
  if(!isOwner){
   const existing=await db.execute({sql:'SELECT 1 FROM wonderlaand_presence WHERE party_slug=? AND visitor_id=?',args:[partySlug,visitorId]});
   if(existing.rows.length&&!hasVisitorAccess(request,partySlug,visitorId))return NextResponse.json({error:'This guest session belongs to another browser.'},{status:403,headers:noCache});
   const blocked=await db.execute({sql:'SELECT 1 FROM wonderlaand_guest_blocks WHERE party_slug=? AND visitor_id=?',args:[partySlug,visitorId]});
   if(blocked.rows.length)return NextResponse.json({error:'The host removed you from this party.',removed:true},{status:403,headers:noCache});
  }
  await db.execute({sql:'DELETE FROM wonderlaand_presence WHERE party_slug = ? AND updated_at < ?',args:[partySlug,cutoff]});
  await db.execute({
   sql:`INSERT INTO wonderlaand_presence(party_slug,visitor_id,name,role,x,z,heading,color,avatar,gems,letters,updated_at)
        VALUES(?,?,?,?,?,?,?,?,?,?,?,?)
        ON CONFLICT(party_slug,visitor_id) DO UPDATE SET
        name=excluded.name,role=excluded.role,x=excluded.x,z=excluded.z,heading=excluded.heading,color=excluded.color,avatar=excluded.avatar,gems=excluded.gems,letters=excluded.letters,updated_at=excluded.updated_at`,
   args:[partySlug,visitorId,isOwner?host.username:name,role,x,z,heading,avatar.outfit,JSON.stringify(avatar),gems,letters,now],
  });
  const result=await db.execute({
   sql:'SELECT visitor_id, name, role, x, z, heading, color, avatar, gems, letters, updated_at FROM wonderlaand_presence WHERE party_slug = ? AND updated_at >= ?',
   args:[partySlug,cutoff],
  });
  const players=result.rows.map(row=>({
   visitorId:String(row.visitor_id),
   name:String(row.name),
   role:row.role==='host'?'host':'guest',
   x:Number(row.x),
   z:Number(row.z),
   heading:Number(row.heading),
   color:String(row.color),
   avatar:(()=>{try{return validAvatar(JSON.parse(String(row.avatar)));}catch{return validAvatar(null);}})(),
   gems:Number(row.gems||0),
   letters:Number(row.letters||0),
   updatedAt:Number(row.updated_at),
  }));
  const response=NextResponse.json({players,role},{headers:noCache});
  if(!isOwner)response.cookies.set(visitorCookieName(visitorId),createVisitorToken(partySlug,visitorId),{...cookieOptions,maxAge:60*60*12});
  return response;
 }catch{
  return NextResponse.json({players:[]},{status:200,headers:noCache});
 }
}

export async function DELETE(request:NextRequest,context:{params:Promise<{slug:string}>}){
 try{
  if(!sameOrigin(request))return NextResponse.json({error:'Invalid request.'},{status:403,headers:noCache});
  if(!storageReady())return NextResponse.json({ok:true},{headers:noCache});
  const {slug}=await context.params;
  const partySlug=slug?.trim();
  const body=await request.json().catch(()=>({}));
  const visitorId=typeof body.visitorId==='string'?body.visitorId.trim().slice(0,64):'';
  if(partySlug&&visitorId){
   const host=await readHostBySlug(partySlug);
   if(!host||host.passcode&&(getSession(request)?.slug!==partySlug&&!hasGuestAccess(request,partySlug)))return NextResponse.json({error:'Access denied.'},{status:403,headers:noCache});
   if(getSession(request)?.slug!==partySlug&&!hasVisitorAccess(request,partySlug,visitorId))return NextResponse.json({error:'Access denied.'},{status:403,headers:noCache});
   const db=await configDatabase();
   await db.execute({sql:'DELETE FROM wonderlaand_presence WHERE party_slug = ? AND visitor_id = ?',args:[partySlug,visitorId]});
  }
  return NextResponse.json({ok:true},{headers:noCache});
 }catch{
  return NextResponse.json({ok:true},{headers:noCache});
 }
}
