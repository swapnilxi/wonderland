import { NextRequest,NextResponse } from 'next/server';
import { configDatabase,readHostBySlug } from '../../../../../server/config-db';
import { getSession,hasGuestAccess,hasVisitorAccess,sameOrigin } from '../../../../../server/config-auth';

export const runtime='nodejs';
export const dynamic='force-dynamic';
const headers={'Cache-Control':'no-store'};

async function partyAccess(request:NextRequest,slug:string){
 const host=slug&&slug.length<=64?await readHostBySlug(slug):null;
 if(!host)return {error:'Party not found.',status:404} as const;
 const owner=getSession(request)?.slug===slug;
 if(host.passcode&&!owner&&!hasGuestAccess(request,slug))return {error:'Join this party first.',status:403} as const;
 return {owner} as const;
}

export async function GET(request:NextRequest,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 const access=await partyAccess(request,slug);
 if('error' in access)return NextResponse.json({error:access.error},{status:access.status,headers});
 const visitorId=request.nextUrl.searchParams.get('visitorId')?.trim()||'';
 if(!/^[\w-]{8,64}$/.test(visitorId))return NextResponse.json({error:'Join the party first.'},{status:400,headers});
 if(!access.owner&&!hasVisitorAccess(request,slug,visitorId))return NextResponse.json({error:'Join the party first.'},{status:403,headers});
 const db=await configDatabase();
 const member=await db.execute({sql:'SELECT 1 FROM wonderlaand_presence WHERE party_slug=? AND visitor_id=? AND updated_at>=?',args:[slug,visitorId,Date.now()-20000]});
 if(!member.rows.length)return NextResponse.json({messages:[]},{headers});
 const blocked=await db.execute({sql:'SELECT 1 FROM wonderlaand_guest_blocks WHERE party_slug=? AND visitor_id=?',args:[slug,visitorId]});
 if(blocked.rows.length)return NextResponse.json({error:'The host removed you from this party.'},{status:403,headers});
 const after=Number(request.nextUrl.searchParams.get('after')||0);
 const cursor=Number.isSafeInteger(after)&&after>0?after:0;
 const result=cursor?await db.execute({sql:'SELECT id,visitor_id,sender,body,created_at FROM wonderlaand_party_chat WHERE party_slug=? AND id>? ORDER BY id ASC LIMIT 80',args:[slug,cursor]}):await db.execute({sql:'SELECT id,visitor_id,sender,body,created_at FROM wonderlaand_party_chat WHERE party_slug=? ORDER BY id DESC LIMIT 80',args:[slug]});
 return NextResponse.json({messages:(cursor?result.rows:[...result.rows].reverse()).map(row=>({id:Number(row.id),visitorId:String(row.visitor_id),sender:String(row.sender),body:String(row.body),createdAt:Number(row.created_at)}))},{headers});
}

export async function POST(request:NextRequest,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 if(!sameOrigin(request))return NextResponse.json({error:'Invalid request.'},{status:403,headers});
 const access=await partyAccess(request,slug);
 if('error' in access)return NextResponse.json({error:access.error},{status:access.status,headers});
 const data=await request.json().catch(()=>({}));
 const visitorId=typeof data.visitorId==='string'?data.visitorId.trim():'';
 const body=typeof data.body==='string'?data.body.trim():'';
 if(!/^[\w-]{8,64}$/.test(visitorId)||!body||body.length>160)return NextResponse.json({error:'Write a message up to 160 characters.'},{status:400,headers});
 if(!access.owner&&!hasVisitorAccess(request,slug,visitorId))return NextResponse.json({error:'Join the party before chatting.'},{status:403,headers});
 const db=await configDatabase();
 const member=await db.execute({sql:'SELECT name,role,updated_at FROM wonderlaand_presence WHERE party_slug=? AND visitor_id=?',args:[slug,visitorId]});
 if(!member.rows.length||Number(member.rows[0].updated_at)<Date.now()-20000)return NextResponse.json({error:'Join the party before chatting.'},{status:403,headers});
 if(access.owner!==Boolean(member.rows[0].role==='host'))return NextResponse.json({error:'Invalid party member.'},{status:403,headers});
 const blocked=await db.execute({sql:'SELECT 1 FROM wonderlaand_guest_blocks WHERE party_slug=? AND visitor_id=?',args:[slug,visitorId]});
 if(blocked.rows.length)return NextResponse.json({error:'The host removed you from this party.'},{status:403,headers});
 const recent=await db.execute({sql:'SELECT COUNT(*) AS count FROM wonderlaand_party_chat WHERE party_slug=? AND visitor_id=? AND created_at>?',args:[slug,Date.now()-10000]});
 if(Number(recent.rows[0].count)>=5)return NextResponse.json({error:'Slow down a little before sending more messages.'},{status:429,headers});
 const now=Date.now();
 const added=await db.execute({sql:'INSERT INTO wonderlaand_party_chat(party_slug,visitor_id,sender,body,created_at) VALUES(?,?,?,?,?) RETURNING id',args:[slug,visitorId,String(member.rows[0].name),body,now]});
 await db.execute({sql:'DELETE FROM wonderlaand_party_chat WHERE party_slug=? AND created_at<?',args:[slug,now-7*24*60*60*1000]});
 return NextResponse.json({message:{id:Number(added.rows[0].id),visitorId,sender:String(member.rows[0].name),body,createdAt:now}},{headers});
}
