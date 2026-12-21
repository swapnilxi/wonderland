import { NextRequest, NextResponse } from 'next/server';
import { configDatabase, storageReady } from '../../../../server/config-db';
import { validAvatar } from '../../../../game/avatar';

export const runtime='nodejs';
export const dynamic='force-dynamic';
const noCache={'Cache-Control':'no-store'};
const ROOM_TTL_MS=18000;

let tableReady:Promise<void>|null=null;
async function ensureRoomTable(){
 tableReady??=(async()=>{
  const db=await configDatabase();
  await db.execute(
   'CREATE TABLE IF NOT EXISTS wonderlaand_village_presence (room_code TEXT NOT NULL, visitor_id TEXT NOT NULL, name TEXT NOT NULL, x REAL NOT NULL, y REAL NOT NULL, z REAL NOT NULL, yaw REAL NOT NULL, obby_level INTEGER NOT NULL DEFAULT 0, avatar TEXT NOT NULL, updated_at INTEGER NOT NULL, PRIMARY KEY (room_code, visitor_id))',
  );
 })().catch(err=>{tableReady=null;throw err;});
 await tableReady;
}

function sanitizeRoom(raw:unknown){
 if(typeof raw!=='string')return '';
 return raw.trim().toLowerCase().replace(/[^a-z0-9-]+/g,'').slice(0,32);
}

export async function GET(request:NextRequest){
 const room=sanitizeRoom(request.nextUrl.searchParams.get('room'));
 if(!room)return NextResponse.json({players:[]},{headers:noCache});
 if(!storageReady())return NextResponse.json({players:[],localOnly:true},{headers:noCache});
 try{
  await ensureRoomTable();
  const db=await configDatabase();
  const cutoff=Date.now()-ROOM_TTL_MS;
  await db.execute({sql:'DELETE FROM wonderlaand_village_presence WHERE room_code=? AND updated_at<?',args:[room,cutoff]});
  const res=await db.execute({
   sql:'SELECT visitor_id, name, x, y, z, yaw, obby_level, avatar, updated_at FROM wonderlaand_village_presence WHERE room_code=? AND updated_at>=?',
   args:[room,cutoff],
  });
  const players=res.rows.map(r=>({
   visitorId:String(r.visitor_id),
   name:String(r.name),
   x:Number(r.x||0),
   y:Number(r.y||0),
   z:Number(r.z||0),
   yaw:Number(r.yaw||0),
   obbyLevel:Number(r.obby_level||0),
   avatar:(()=>{try{return validAvatar(JSON.parse(String(r.avatar)));}catch{return validAvatar(null);}})(),
   updatedAt:Number(r.updated_at||0),
  }));
  return NextResponse.json({players},{headers:noCache});
 }catch{
  return NextResponse.json({players:[],localOnly:true},{headers:noCache});
 }
}

export async function POST(request:NextRequest){
 try{
  const body=await request.json().catch(()=>({}));
  const room=sanitizeRoom(body.room);
  const visitorId=typeof body.visitorId==='string'?body.visitorId.trim().slice(0,64):'';
  if(!room||!visitorId)return NextResponse.json({error:'Missing room or visitorId.'},{status:400,headers:noCache});
  if(!storageReady())return NextResponse.json({players:[],localOnly:true},{headers:noCache});
  const name=(typeof body.name==='string'&&body.name.trim()?body.name.trim():'Friend').slice(0,24);
  const num=(v:unknown,d=0)=>typeof v==='number'&&Number.isFinite(v)?v:d;
  const x=num(body.x),y=num(body.y),z=num(body.z),yaw=num(body.yaw);
  const obbyLevel=Math.max(0,Math.min(10,Math.floor(num(body.obbyLevel))));
  const avatar=validAvatar(body.avatar);
  const now=Date.now();
  const cutoff=now-ROOM_TTL_MS;
  await ensureRoomTable();
  const db=await configDatabase();
  await db.execute({sql:'DELETE FROM wonderlaand_village_presence WHERE room_code=? AND updated_at<?',args:[room,cutoff]});
  await db.execute({
   sql:`INSERT INTO wonderlaand_village_presence(room_code,visitor_id,name,x,y,z,yaw,obby_level,avatar,updated_at)
        VALUES(?,?,?,?,?,?,?,?,?,?)
        ON CONFLICT(room_code,visitor_id) DO UPDATE SET
        name=excluded.name,x=excluded.x,y=excluded.y,z=excluded.z,yaw=excluded.yaw,obby_level=excluded.obby_level,avatar=excluded.avatar,updated_at=excluded.updated_at`,
   args:[room,visitorId,name,x,y,z,yaw,obbyLevel,JSON.stringify(avatar),now],
  });
  const res=await db.execute({
   sql:'SELECT visitor_id, name, x, y, z, yaw, obby_level, avatar, updated_at FROM wonderlaand_village_presence WHERE room_code=? AND updated_at>=?',
   args:[room,cutoff],
  });
  const players=res.rows.map(r=>({
   visitorId:String(r.visitor_id),
   name:String(r.name),
   x:Number(r.x||0),
   y:Number(r.y||0),
   z:Number(r.z||0),
   yaw:Number(r.yaw||0),
   obbyLevel:Number(r.obby_level||0),
   avatar:(()=>{try{return validAvatar(JSON.parse(String(r.avatar)));}catch{return validAvatar(null);}})(),
   updatedAt:Number(r.updated_at||0),
  }));
  return NextResponse.json({players},{headers:noCache});
 }catch{
  return NextResponse.json({players:[],localOnly:true},{headers:noCache});
 }
}
