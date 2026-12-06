import { NextRequest,NextResponse } from 'next/server';
import { readHostBySlug,storageReady } from '../../../../../server/config-db';
import { cookieOptions,createGuestToken,guestCookie,sameOrigin,secureEqual } from '../../../../../server/config-auth';

export const runtime='nodejs';
export const dynamic='force-dynamic';
const noCache={'Cache-Control':'no-store'};

export async function POST(request:NextRequest,context:{params:Promise<{slug:string}>}){
 if(!sameOrigin(request))return NextResponse.json({error:'Open this page on the site to join.'},{status:403,headers:noCache});
 try{
  if(!storageReady())return NextResponse.json({error:'Shared storage is not connected.'},{status:503,headers:noCache});
  const {slug}=await context.params;
  const partySlug=slug?.trim();
  if(!partySlug)return NextResponse.json({error:'Invalid party link.'},{status:400,headers:noCache});
  const host=await readHostBySlug(partySlug);
  if(!host)return NextResponse.json({error:'Party not found.'},{status:404,headers:noCache});
  const body=await request.json().catch(()=>({}));
  const passcode=typeof body.passcode==='string'?body.passcode.trim():'';
  if(host.passcode&&!secureEqual(host.passcode,passcode)){
   return NextResponse.json({error:'Incorrect party passcode.'},{status:401,headers:noCache});
  }
  const response=NextResponse.json({joined:true,partySlug:host.slug,hostUsername:host.username},{headers:noCache});
  response.cookies.set(guestCookie,createGuestToken(host.slug),{...cookieOptions,maxAge:60*60*12});
  return response;
 }catch{
  return NextResponse.json({error:'Unable to join party. Please retry.'},{status:503,headers:noCache});
 }
}
