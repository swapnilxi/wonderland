import { randomBytes } from 'node:crypto';
import { NextRequest,NextResponse } from 'next/server';
import { cookieOptions } from '../../../../server/config-auth';

export const runtime='nodejs';
export const dynamic='force-dynamic';

export async function GET(request:NextRequest){
 const clientId=process.env.GOOGLE_CLIENT_ID;
 const clientSecret=process.env.GOOGLE_CLIENT_SECRET;
 if(!clientId||!clientSecret){
  return NextResponse.redirect(new URL('/config?error=google-not-configured',request.url));
 }
 const state=randomBytes(24).toString('base64url');
 const redirectUri=new URL('/api/auth/google/callback',request.url).toString();
 const authUrl=new URL('https://accounts.google.com/o/oauth2/v2/auth');
 authUrl.searchParams.set('client_id',clientId);
 authUrl.searchParams.set('redirect_uri',redirectUri);
 authUrl.searchParams.set('response_type','code');
 authUrl.searchParams.set('scope','openid email profile');
 authUrl.searchParams.set('state',state);
 authUrl.searchParams.set('prompt','select_account');
 const response=NextResponse.redirect(authUrl.toString());
 response.cookies.set('wonderlaand_oauth_state',state,{...cookieOptions,sameSite:'lax',maxAge:60*10});
 return response;
}
