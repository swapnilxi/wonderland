import {NextRequest,NextResponse} from 'next/server';
import {configDatabase,readHostById,readHostBySlug} from '../../../../server/config-db';
import {getSession,hasGuestAccess,sameOrigin} from '../../../../server/config-auth';
import {encryptWorldKey} from '../../../../server/world-key';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const noCache={'Cache-Control':'no-store'};

export async function GET(request:NextRequest){
 try{
  const party=request.nextUrl.searchParams.get('party')?.trim();
  const session=getSession(request);
  const host=party?await readHostBySlug(party):session?await readHostById(session.hostId):null;
  if(!host)return NextResponse.json({available:false},{headers:noCache});
  if(host.passcode&&session?.slug!==host.slug&&!hasGuestAccess(request,host.slug))return NextResponse.json({available:false},{headers:noCache});
  const db=await configDatabase();
  const row=await db.execute({sql:'SELECT world_api_key FROM wonderlaand_hosts WHERE id=?',args:[host.id]});
  return NextResponse.json({available:!!row.rows[0]?.world_api_key},{headers:noCache});
 }catch{return NextResponse.json({available:false},{headers:noCache});}
}

export async function PUT(request:NextRequest){
 const session=getSession(request);
 if(!session||!sameOrigin(request))return NextResponse.json({error:'Sign in to save an API key.'},{status:401,headers:noCache});
 try{
  if(Number(request.headers.get('content-length'))>4096)return NextResponse.json({error:'Request too large.'},{status:413,headers:noCache});
  const body=await request.json();
  if(typeof body.key!=='string'||body.key.length>512)return NextResponse.json({error:'Enter a valid API key.'},{status:400,headers:noCache});
  const key=body.key.trim();
  if(key&&!key.startsWith('sk-'))return NextResponse.json({error:'Enter an OpenAI API key.'},{status:400,headers:noCache});
  const db=await configDatabase();
  await db.execute({sql:'UPDATE wonderlaand_hosts SET world_api_key=? WHERE id=?',args:[key?encryptWorldKey(key):'',session.hostId]});
  return NextResponse.json({available:!!key},{headers:noCache});
 }catch{return NextResponse.json({error:'The API key could not be saved.'},{status:503,headers:noCache});}
}
