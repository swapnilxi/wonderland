import { NextRequest,NextResponse } from 'next/server';
import { configDatabase,storageReady,toPartySlug } from '../../../../../server/config-db';
import { cookieOptions,createSession,secureEqual,sessionCookie } from '../../../../../server/config-auth';
import { defaultSettings } from '../../../../../game/settings';

export const runtime='nodejs';
export const dynamic='force-dynamic';

export async function GET(request:NextRequest){
 const fail=(reason:string)=>NextResponse.redirect(new URL('/config?error='+encodeURIComponent(reason),request.url));
 const clientId=process.env.GOOGLE_CLIENT_ID;
 const clientSecret=process.env.GOOGLE_CLIENT_SECRET;
 if(!clientId||!clientSecret)return fail('google-not-configured');
 if(!storageReady())return fail('storage-not-ready');

 const url=request.nextUrl;
 const code=url.searchParams.get('code');
 const state=url.searchParams.get('state');
 const savedState=request.cookies.get('wonderlaand_oauth_state')?.value;
 if(!code||!state||!savedState||!secureEqual(state,savedState))return fail('google-state-mismatch');

 try{
  const redirectUri=new URL('/api/auth/google/callback',request.url).toString();
  const tokenRes=await fetch('https://oauth2.googleapis.com/token',{
   method:'POST',
   headers:{'Content-Type':'application/x-www-form-urlencoded'},
   body:new URLSearchParams({
    code,
    client_id:clientId,
    client_secret:clientSecret,
    redirect_uri:redirectUri,
    grant_type:'authorization_code',
   }),
  });
  const tokenData=await tokenRes.json();
  if(!tokenRes.ok||!tokenData.access_token)return fail('google-token-failed');

  const userRes=await fetch('https://www.googleapis.com/oauth2/v3/userinfo',{
   headers:{Authorization:`Bearer ${tokenData.access_token}`},
  });
  const profile=await userRes.json();
  if(!userRes.ok||!profile.email||profile.email_verified!==true)return fail('google-unverified');

  const email=String(profile.email).trim().toLowerCase();
  const displayName=String(profile.given_name||profile.name||email.split('@')[0]||'Friend').trim().slice(0,40);
  const db=await configDatabase();
  const existing=await db.execute({
   sql:'SELECT id, username, slug FROM wonderlaand_hosts WHERE LOWER(username) = LOWER(?)',
   args:[email],
  });

  let hostId:number;
  let username:string;
  let slug:string;
  if(existing.rows.length){
   hostId=Number(existing.rows[0].id);
   username=String(existing.rows[0].username);
   slug=String(existing.rows[0].slug);
  }else{
   const baseSlug=toPartySlug(displayName||email.split('@')[0]||'party');
   const slugTaken=await db.execute({sql:'SELECT id FROM wonderlaand_hosts WHERE slug = ?',args:[baseSlug]});
   slug=slugTaken.rows.length?`${baseSlug}-${Date.now().toString(36).slice(-4)}`:baseSlug;
   const initialSettings={...defaultSettings,name:displayName};
   const created=await db.execute({
    sql:'INSERT INTO wonderlaand_hosts(username,slug,password_hash,settings,revision,created_at) VALUES(?,?,?,?,1,?) RETURNING id, username, slug',
    args:[email,slug,'',JSON.stringify(initialSettings),Date.now()],
   });
   hostId=Number(created.rows[0].id);
   username=String(created.rows[0].username);
   slug=String(created.rows[0].slug);
  }

  const response=NextResponse.redirect(new URL('/config',request.url));
  response.cookies.set('wonderlaand_oauth_state','',{...cookieOptions,sameSite:'lax',maxAge:0});
  response.cookies.set(sessionCookie,createSession({hostId,username,slug}),{...cookieOptions,sameSite:'lax'});
  return response;
 }catch{
  return fail('google-signin-failed');
 }
}
