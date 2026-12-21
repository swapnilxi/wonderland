import { randomInt } from 'node:crypto';
import { NextRequest,NextResponse } from 'next/server';
import { configDatabase,readHostBySlug,storageReady } from '../../../server/config-db';
import { getSession,hasGuestAccess,sameOrigin } from '../../../server/config-auth';
import { normalizeWorld,toWorldSlug,worldStyles,type WorldStyle } from '../../../game/explore-worlds';

function isUniqueConstraintError(error:unknown){
 const parts:string[]=[];
 if(error instanceof Error){
  parts.push(error.message);
  if(error.cause instanceof Error)parts.push(error.cause.message);
 }else{
  parts.push(String(error));
 }
 return /unique constraint|sqlite_constraint/i.test(parts.join(' '));
}

export const runtime='nodejs';
export const dynamic='force-dynamic';
const noCache={'Cache-Control':'no-store'};

async function canAccessParty(request:NextRequest,partySlug:string){
 if(!partySlug)return true;
 const host=await readHostBySlug(partySlug);
 if(!host)return false;
 if(!host.passcode)return true;
 return getSession(request)?.slug===partySlug||hasGuestAccess(request,partySlug);
}

function mapRow(row:Record<string,unknown>){
 const raw=JSON.parse(String(row.world_json));
 const style=worldStyles.includes(raw?.style)?raw.style as WorldStyle:'toy';
 return {
  id:String(row.id),
  partySlug:String(row.party_slug||''),
  creatorName:String(row.creator_name||'Guest'),
  creatorId:String(row.creator_id||''),
  world:normalizeWorld(raw,1,'',style),
  createdAt:Number(row.created_at||0),
  updatedAt:Number(row.updated_at||row.created_at||0),
 };
}

export async function GET(request:NextRequest){
 try{
  if(!storageReady())return NextResponse.json({worlds:[]},{headers:noCache});
  const id=request.nextUrl.searchParams.get('id')?.trim();
  const party=request.nextUrl.searchParams.get('party')?.trim()||'';
  const db=await configDatabase();
  if(id){
   const res=await db.execute({sql:'SELECT id, party_slug, creator_name, creator_id, world_json, created_at, updated_at FROM wonderlaand_worlds WHERE id = ?',args:[id]});
   if(!res.rows.length)return NextResponse.json({error:'Saved world not found.'},{status:404,headers:noCache});
   const mapped=mapRow(res.rows[0] as Record<string,unknown>);
   if(!(await canAccessParty(request,mapped.partySlug))){
    return NextResponse.json({error:'Passcode required to view this party world.'},{status:403,headers:noCache});
   }
   return NextResponse.json(mapped,{headers:noCache});
  }
  if(party&&!(await canAccessParty(request,party))){
   return NextResponse.json({error:'Passcode required.'},{status:403,headers:noCache});
  }
  const res=await db.execute({
   sql:'SELECT id, party_slug, creator_name, creator_id, world_json, created_at, updated_at FROM wonderlaand_worlds WHERE party_slug = ? ORDER BY updated_at DESC, created_at DESC LIMIT 24',
   args:[party],
  });
  return NextResponse.json({worlds:res.rows.map(r=>mapRow(r as Record<string,unknown>))},{headers:noCache});
 }catch{
  return NextResponse.json({error:'Worlds could not be loaded.'},{status:503,headers:noCache});
 }
}

export async function POST(request:NextRequest){
 if(!sameOrigin(request))return NextResponse.json({error:'Invalid request origin.'},{status:403,headers:noCache});
 try{
  if(!storageReady())return NextResponse.json({error:'Shared storage is not connected.'},{status:503,headers:noCache});
  const body=await request.json().catch(()=>({}));
  const partySlug=typeof body.partySlug==='string'?body.partySlug.trim().slice(0,64):'';
  if(partySlug&&!(await canAccessParty(request,partySlug))){
   return NextResponse.json({error:'Passcode required to save to this party.'},{status:403,headers:noCache});
  }
  const raw=body.world;
  const style=raw&&typeof raw==='object'&&worldStyles.includes(raw.style)?raw.style as WorldStyle:'toy';
  const world=normalizeWorld(raw,1,'',style);
  const creatorName=(typeof body.creatorName==='string'&&body.creatorName.trim()?body.creatorName.trim():getSession(request)?.username||'Guest').slice(0,30);
  const creatorId=typeof body.creatorId==='string'?body.creatorId.trim().slice(0,64):'';
  const baseSlug=toWorldSlug(world.name,`${world.biome}-${world.feature}`);
  const now=Date.now();
  const db=await configDatabase();
  const serialized=JSON.stringify(world);
  let id=baseSlug;
  for(let attempt=0;attempt<8;attempt++){
   if(attempt>0){
    const suffix=attempt<5?randomInt(1000,10000):randomInt(100000,1000000);
    id=`${baseSlug}-${suffix}`;
   }
   try{
    await db.execute({
     sql:'INSERT INTO wonderlaand_worlds(id,party_slug,creator_name,creator_id,name,description,world_json,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?)',
     args:[id,partySlug,creatorName,creatorId,world.name,world.description,serialized,now,now],
    });
    return NextResponse.json({id,partySlug,creatorName,creatorId,world,createdAt:now,updatedAt:now},{headers:noCache});
   }catch(error){
    if(!isUniqueConstraintError(error)||attempt===7)throw error;
   }
  }
  throw new Error('Could not assign a unique world id.');
 }catch{
  return NextResponse.json({error:'World could not be saved.'},{status:503,headers:noCache});
 }
}

export async function PUT(request:NextRequest){
 if(!sameOrigin(request))return NextResponse.json({error:'Invalid request origin.'},{status:403,headers:noCache});
 try{
  if(!storageReady())return NextResponse.json({error:'Shared storage is not connected.'},{status:503,headers:noCache});
  const body=await request.json().catch(()=>({}));
  const id=typeof body.id==='string'?body.id.trim():'';
  if(!id)return NextResponse.json({error:'Missing world id.'},{status:400,headers:noCache});
  const db=await configDatabase();
  const existing=await db.execute({sql:'SELECT id, party_slug, creator_id FROM wonderlaand_worlds WHERE id = ?',args:[id]});
  if(!existing.rows.length)return NextResponse.json({error:'World not found.'},{status:404,headers:noCache});
  const row=existing.rows[0];
  const partySlug=String(row.party_slug||'');
  if(partySlug&&!(await canAccessParty(request,partySlug))){
   return NextResponse.json({error:'Passcode required to update this world.'},{status:403,headers:noCache});
  }
  const session=getSession(request);
  const isHost=!!partySlug&&session?.slug===partySlug;
  const creatorId=typeof body.creatorId==='string'?body.creatorId.trim().slice(0,64):'';
  const storedCreatorId=String(row.creator_id||'');
  if(storedCreatorId&&!isHost&&creatorId!==storedCreatorId){
   return NextResponse.json({error:'Only the creator or party host can update this world. Use Save as new instead.'},{status:403,headers:noCache});
  }
  const raw=body.world;
  const style=raw&&typeof raw==='object'&&worldStyles.includes(raw.style)?raw.style as WorldStyle:'toy';
  const world=normalizeWorld(raw,1,'',style);
  const now=Date.now();
  await db.execute({
   sql:'UPDATE wonderlaand_worlds SET name=?, description=?, world_json=?, updated_at=? WHERE id=?',
   args:[world.name,world.description,JSON.stringify(world),now,id],
  });
  return NextResponse.json({id,partySlug,world,updatedAt:now},{headers:noCache});
 }catch{
  return NextResponse.json({error:'World could not be updated.'},{status:503,headers:noCache});
 }
}

export async function DELETE(request:NextRequest){
 if(!sameOrigin(request))return NextResponse.json({error:'Invalid request origin.'},{status:403,headers:noCache});
 try{
  if(!storageReady())return NextResponse.json({error:'Shared storage is not connected.'},{status:503,headers:noCache});
  const id=request.nextUrl.searchParams.get('id')?.trim()||'';
  if(!id)return NextResponse.json({error:'Missing world id.'},{status:400,headers:noCache});
  const db=await configDatabase();
  const existing=await db.execute({sql:'SELECT id, party_slug, creator_id FROM wonderlaand_worlds WHERE id = ?',args:[id]});
  if(!existing.rows.length)return NextResponse.json({ok:true},{headers:noCache});
  const row=existing.rows[0];
  const partySlug=String(row.party_slug||'');
  const session=getSession(request);
  const isHost=!!partySlug&&session?.slug===partySlug;
  const creatorId=request.nextUrl.searchParams.get('creatorId')?.trim()||'';
  const storedCreatorId=String(row.creator_id||'');
  if(storedCreatorId&&!isHost&&creatorId!==storedCreatorId){
   return NextResponse.json({error:'Only the creator or party host can delete this world.'},{status:403,headers:noCache});
  }
  await db.execute({sql:'DELETE FROM wonderlaand_worlds WHERE id = ?',args:[id]});
  return NextResponse.json({ok:true},{headers:noCache});
 }catch{
  return NextResponse.json({error:'World could not be deleted.'},{status:503,headers:noCache});
 }
}
