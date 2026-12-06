import { NextRequest,NextResponse } from 'next/server';
import { configDatabase,storageReady,toPartySlug } from '../../../../server/config-db';
import { allowLogin,cookieOptions,createSession,getSession,hashPassword,sameOrigin,sessionCookie,verifyPassword } from '../../../../server/config-auth';
import { defaultSettings,validateSettings } from '../../../../game/settings';
import {worldStyles,type WorldStyle} from '../../../../game/explore-worlds';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(request:NextRequest){
 try{
  const googleEnabled=!!(process.env.GOOGLE_CLIENT_ID&&process.env.GOOGLE_CLIENT_SECRET);
  if(!storageReady())return NextResponse.json({storageReady:false,initialized:false,signedIn:false,host:null,googleEnabled});
  await configDatabase();
  const session=getSession(request);
  return NextResponse.json({storageReady:true,initialized:true,signedIn:!!session,host:session?{id:session.hostId,username:session.username,slug:session.slug}:null,googleEnabled},{headers:{'Cache-Control':'no-store'}});
 }catch(error){return NextResponse.json({error:sessionError(error)},{status:503});}
}
function sessionError(error:unknown){
 const cause=error instanceof Error?error.cause:undefined;
 const code=cause&&typeof cause==='object'&&'code' in cause?String(cause.code):'';
 if(code==='UND_ERR_CONNECT_TIMEOUT'||error instanceof TypeError&&error.message==='fetch failed')return 'Shared settings are unavailable because the database could not be reached. Please retry shortly.';
 if(error instanceof Error&&error.message==='Owner access is not configured.')return 'Owner sign-in is not configured on this server.';
 return 'Owner access could not be loaded. Please retry.';
}
export async function POST(request:NextRequest){
 if(!sameOrigin(request))return NextResponse.json({error:'Open the settings page on this site to sign in.'},{status:403});
 try{
  if(!await allowLogin(request))return NextResponse.json({error:'Too many sign-in attempts. Try again in 15 minutes.'},{status:429});
  if(Number(request.headers.get('content-length'))>4096)return NextResponse.json({error:'The request is too large.'},{status:413});
  const body=await request.json();
  const username=typeof body.username==='string'?body.username.trim():'';
  if(!username||username.length>40)return NextResponse.json({error:'Enter a username (1–40 characters).'},{status:400});
  if(typeof body.password!=='string'||!body.password.length||body.password.length>128)return NextResponse.json({error:'Enter a password (1–128 characters).'},{status:400});
  const mode=body.mode==='signup'?'signup':'signin';
  const db=await configDatabase();
  let host:{hostId:number;username:string;slug:string};
  if(mode==='signup'){
   const existing=await db.execute({sql:'SELECT id FROM wonderlaand_hosts WHERE LOWER(username)=LOWER(?)',args:[username]});
   if(existing.rows.length)return NextResponse.json({error:'That username is already taken. Please sign in or choose another.'},{status:409});
   let slug=toPartySlug(username);
   const slugTaken=await db.execute({sql:'SELECT id FROM wonderlaand_hosts WHERE slug=?',args:[slug]});
   if(slugTaken.rows.length)slug=`${slug}-${Date.now().toString(36).slice(-4)}`;
   const initial={...defaultSettings,name:username,worldStyle:worldStyles.includes(body.worldStyle as WorldStyle)?body.worldStyle as WorldStyle:'toy'};
   const created=await db.execute({
    sql:'INSERT INTO wonderlaand_hosts(username,slug,password_hash,settings,revision,created_at) VALUES(?,?,?,?,1,?) RETURNING id, username, slug',
    args:[username,slug,hashPassword(body.password),JSON.stringify(initial),Date.now()],
   });
   const row=created.rows[0];
   host={hostId:Number(row.id),username:String(row.username),slug:String(row.slug)};
  }else{
   const found=await db.execute({sql:'SELECT id, username, slug, password_hash FROM wonderlaand_hosts WHERE LOWER(username)=LOWER(?)',args:[username]});
   if(found.rows.length){
    const row=found.rows[0];
    if(!verifyPassword(body.password,String(row.password_hash)))return NextResponse.json({error:'Incorrect password.'},{status:401});
    host={hostId:Number(row.id),username:String(row.username),slug:String(row.slug)};
   }else{
    // The original single-owner installation had a password but no username.
    // Let that owner claim the first host account with the existing password.
    const anyHost=await db.execute('SELECT id FROM wonderlaand_hosts LIMIT 1');
    const legacy=anyHost.rows.length?null:await db.execute('SELECT password_hash FROM wonderland_owner WHERE id=1').catch(()=>null);
    if(!legacy?.rows.length)return NextResponse.json({error:'No account found with that username. Please sign up first.'},{status:404});
    if(!verifyPassword(body.password,String(legacy.rows[0].password_hash)))return NextResponse.json({error:'Incorrect password.'},{status:401});
    const previous=await db.execute('SELECT value FROM wonderland_settings WHERE id=1').catch(()=>null);
    let settings={...defaultSettings};
    try{if(previous?.rows.length)settings=validateSettings(JSON.parse(String(previous.rows[0].value)));}catch{}
    const slug=toPartySlug(username);
    const created=await db.execute({sql:'INSERT INTO wonderlaand_hosts(username,slug,password_hash,settings,revision,created_at) VALUES(?,?,?,?,1,?) RETURNING id',args:[username,slug,String(legacy.rows[0].password_hash),JSON.stringify(settings),Date.now()]});
    host={hostId:Number(created.rows[0].id),username,slug};
   }
  }
  const response=NextResponse.json({signedIn:true,host:{id:host.hostId,username:host.username,slug:host.slug}});
  response.cookies.set(sessionCookie,createSession(host),cookieOptions);
  return response;
 }catch(error){
  console.error('Owner sign-in failed:',error instanceof Error?{name:error.name,code:(error.cause as {code?:string}|undefined)?.code}:'Unknown error');
  return NextResponse.json({error:sessionError(error)},{status:503});
 }
}
export async function DELETE(request:NextRequest){
 if(!sameOrigin(request))return NextResponse.json({error:'Invalid request origin.'},{status:403});
 const response=NextResponse.json({signedIn:false,host:null});
 response.cookies.set(sessionCookie,'',{...cookieOptions,maxAge:0});
 return response;
}
