import { NextRequest,NextResponse } from 'next/server';
import { configDatabase,storageReady } from '../../../../server/config-db';
import { allowLogin,authorized,cookieOptions,createSession,hashPassword,sameOrigin,secureEqual,sessionCookie,verifyPassword } from '../../../../server/config-auth';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(request:NextRequest){
 try{
  if(!storageReady())return NextResponse.json({storageReady:false,initialized:false,signedIn:false});
  const result=await (await configDatabase()).execute('SELECT id FROM wonderland_owner WHERE id=1');
  return NextResponse.json({storageReady:true,initialized:!!result.rows.length,signedIn:authorized(request)},{headers:{'Cache-Control':'no-store'}});
 }catch{return NextResponse.json({error:'Owner access could not be loaded.'},{status:503});}
}
export async function POST(request:NextRequest){
 if(!sameOrigin(request))return NextResponse.json({error:'Open the settings page on this site to sign in.'},{status:403});
 try{
  if(!await allowLogin(request))return NextResponse.json({error:'Too many sign-in attempts. Try again in 15 minutes.'},{status:429});
  if(Number(request.headers.get('content-length'))>4096)return NextResponse.json({error:'The request is too large.'},{status:413});
  const body=await request.json();
  if(typeof body.password!=='string'||body.password.length<12||body.password.length>128)return NextResponse.json({error:'Use a password with 12–128 characters.'},{status:400});
  const db=await configDatabase();
  const owner=await db.execute('SELECT password_hash FROM wonderland_owner WHERE id=1');
  if(!owner.rows.length){
   const setupKey=process.env.CONFIG_SETUP_KEY;
   if(!setupKey||typeof body.setupKey!=='string'||!secureEqual(setupKey,body.setupKey))return NextResponse.json({error:'Use your private owner setup link to create the password.'},{status:403});
   const created=await db.execute({sql:'INSERT INTO wonderland_owner(id,password_hash) VALUES(1,?) ON CONFLICT(id) DO NOTHING RETURNING id',args:[hashPassword(body.password)]});
   if(!created.rows.length)return NextResponse.json({error:'Owner access has already been created. Sign in with the existing password.'},{status:409});
  }else if(!verifyPassword(body.password,String(owner.rows[0].password_hash))){
   return NextResponse.json({error:'Incorrect password.'},{status:401});
  }
  const response=NextResponse.json({signedIn:true});
  response.cookies.set(sessionCookie,createSession(),cookieOptions);
  return response;
 }catch{return NextResponse.json({error:'Sign-in could not be completed. Please retry.'},{status:503});}
}
export async function DELETE(request:NextRequest){
 if(!sameOrigin(request))return NextResponse.json({error:'Invalid request origin.'},{status:403});
 const response=NextResponse.json({signedIn:false});
 response.cookies.set(sessionCookie,'',{...cookieOptions,maxAge:0});
 return response;
}
