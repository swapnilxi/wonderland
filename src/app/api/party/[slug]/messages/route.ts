import { randomInt } from 'node:crypto';
import { NextRequest,NextResponse } from 'next/server';
import { configDatabase,readHostBySlug } from '../../../../../server/config-db';
import { getSession,hasGuestAccess,sameOrigin } from '../../../../../server/config-auth';
import { birthdayMessageSpots } from '../../../../../game/birthday-messages';

export const runtime='nodejs';
export const dynamic='force-dynamic';
const headers={'Cache-Control':'no-store'};
const validId=(value:unknown)=>typeof value==='string'&&/^[\w-]{8,64}$/.test(value)?value:'';
const position=(value:unknown)=>typeof value==='number'&&Number.isFinite(value)&&Math.abs(value)<1000?value:null;
const distance=(x:number,z:number,a:number,b:number)=>Math.hypot(x-a,z-b);
async function access(request:NextRequest,slug:string){
 const host=slug&&await readHostBySlug(slug);
 if(!host)return {error:'Party not found.',status:404} as const;
 const isOwner=getSession(request)?.slug===slug;
 if(!isOwner&&host.passcode&&!hasGuestAccess(request,slug))return {error:'Join this party first.',status:403} as const;
 return {isOwner} as const;
}

export async function GET(request:NextRequest,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 const auth=await access(request,slug);
 if('error' in auth)return NextResponse.json({error:auth.error},{status:auth.status,headers});
 if(!auth.isOwner)return NextResponse.json({error:'Host access required.'},{status:403,headers});
 const x=position(Number(request.nextUrl.searchParams.get('x'))),z=position(Number(request.nextUrl.searchParams.get('z')));
 const db=await configDatabase();
 const result=await db.execute({sql:'SELECT id,author,anonymous,body,x,z,hint,created_at,collected_at FROM wonderlaand_birthday_messages WHERE party_slug=? ORDER BY created_at DESC',args:[slug]});
 const rows=result.rows;
 return NextResponse.json({
  total:rows.length,
  collected:rows.filter(row=>Number(row.collected_at)>0).length,
  clues:rows.filter(row=>!Number(row.collected_at)).map(row=>({id:Number(row.id),from:Number(row.anonymous)?'Anonymous':String(row.author),hint:String(row.hint),createdAt:Number(row.created_at)})),
  nearby:x===null||z===null?[]:rows.filter(row=>!Number(row.collected_at)&&distance(x,z,Number(row.x),Number(row.z))<=4).map(row=>({id:Number(row.id)})),
  letters:rows.filter(row=>Number(row.collected_at)>0).map(row=>({id:Number(row.id),from:Number(row.anonymous)?'Anonymous':String(row.author),body:String(row.body),collectedAt:Number(row.collected_at)})),
 },{headers});
}

export async function POST(request:NextRequest,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 if(!sameOrigin(request))return NextResponse.json({error:'Invalid request.'},{status:403,headers});
 const auth=await access(request,slug);
 if('error' in auth)return NextResponse.json({error:auth.error},{status:auth.status,headers});
 if(auth.isOwner)return NextResponse.json({error:'Guests leave messages for the host.'},{status:403,headers});
 const data=await request.json().catch(()=>({}));
 const visitorId=validId(data.visitorId);
 const body=typeof data.body==='string'?data.body.trim():'';
 const anonymous=data.anonymous===true;
 const author=anonymous?'Anonymous':typeof data.author==='string'?data.author.trim():'';
 if(!visitorId||!body||body.length>300||!author||author.length>30)return NextResponse.json({error:'Add a message up to 300 characters and a name, or choose anonymous.'},{status:400,headers});
 const db=await configDatabase();
 const blocked=await db.execute({sql:'SELECT 1 FROM wonderlaand_guest_blocks WHERE party_slug=? AND visitor_id=?',args:[slug,visitorId]});
 if(blocked.rows.length)return NextResponse.json({error:'The host removed you from this party.'},{status:403,headers});
 const previous=await db.execute({sql:'SELECT COUNT(*) AS count,MAX(created_at) AS latest FROM wonderlaand_birthday_messages WHERE party_slug=? AND visitor_id=?',args:[slug,visitorId]});
 if(Number(previous.rows[0].count)>=3)return NextResponse.json({error:'You have left all three messages.'},{status:429,headers});
 if(Date.now()-Number(previous.rows[0].latest||0)<30000)return NextResponse.json({error:'Wait a little before leaving another message.'},{status:429,headers});
 const spot=birthdayMessageSpots[randomInt(birthdayMessageSpots.length)];
 await db.execute({sql:'INSERT INTO wonderlaand_birthday_messages(party_slug,visitor_id,author,anonymous,body,x,z,hint,created_at) VALUES(?,?,?,?,?,?,?,?,?)',args:[slug,visitorId,author,anonymous?1:0,body,spot.x,spot.z,spot.hint,Date.now()]});
 return NextResponse.json({ok:true,message:'Your message is hidden somewhere in the birthday world for the host to find.'},{headers});
}

export async function PATCH(request:NextRequest,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 if(!sameOrigin(request)||getSession(request)?.slug!==slug)return NextResponse.json({error:'Host access required.'},{status:403,headers});
 const data=await request.json().catch(()=>({}));
 const id=Number(data.id),x=position(data.x),z=position(data.z);
 if(!Number.isSafeInteger(id)||id<1||x===null||z===null)return NextResponse.json({error:'Invalid collection request.'},{status:400,headers});
 const db=await configDatabase();
 const result=await db.execute({sql:'SELECT x,z,collected_at FROM wonderlaand_birthday_messages WHERE party_slug=? AND id=?',args:[slug,id]});
 if(!result.rows.length)return NextResponse.json({error:'Message not found.'},{status:404,headers});
 const row=result.rows[0];
 if(distance(x,z,Number(row.x),Number(row.z))>4)return NextResponse.json({error:'Move closer to the hidden message.'},{status:409,headers});
 if(!Number(row.collected_at))await db.execute({sql:'UPDATE wonderlaand_birthday_messages SET collected_at=? WHERE party_slug=? AND id=? AND collected_at=0',args:[Date.now(),slug,id]});
 return NextResponse.json({ok:true},{headers});
}
