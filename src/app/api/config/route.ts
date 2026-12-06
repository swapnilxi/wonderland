import { NextRequest,NextResponse } from 'next/server';
import { configDatabase,readHostById,readHostBySlug,readSettings,storageReady } from '../../../server/config-db';
import { getSession,hasGuestAccess,sameOrigin } from '../../../server/config-auth';
import { validateSettings } from '../../../game/settings';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const noCache={'Cache-Control':'no-store'};
export async function GET(request:NextRequest){
 try{
  const party=request.nextUrl.searchParams.get('party')?.trim();
  if(party){
   const host=await readHostBySlug(party);
   if(!host)return NextResponse.json({error:'Party not found. Check your invite link.'},{status:404,headers:noCache});
   const isOwner=getSession(request)?.slug===host.slug;
   const isGuest=hasGuestAccess(request,host.slug);
   if(host.passcode&&!isOwner&&!isGuest){
    return NextResponse.json({requiresPasscode:true,partySlug:host.slug,hostUsername:host.username,settings:null,storageReady:storageReady()},{headers:noCache});
   }
   return NextResponse.json({settings:host.settings,revision:host.revision,host:{username:host.username,slug:host.slug},role:isOwner?'host':'guest',storageReady:storageReady()},{headers:noCache});
  }
  const session=getSession(request);
  if(session){
   const host=await readHostById(session.hostId);
   if(host)return NextResponse.json({settings:host.settings,revision:host.revision,host:{username:host.username,slug:host.slug,passcode:host.passcode},role:'host',storageReady:storageReady()},{headers:noCache});
  }
  return NextResponse.json({...await readSettings(),host:null,storageReady:storageReady()},{headers:noCache});
 }catch{return NextResponse.json({error:'Shared settings could not be loaded. Please retry.'},{status:503,headers:noCache});}
}
export async function PUT(request:NextRequest){
 const session=getSession(request);
 if(!sameOrigin(request)||!session)return NextResponse.json({error:'Sign in to change shared settings.'},{status:401});
 try{
  if(Number(request.headers.get('content-length'))>16384)return NextResponse.json({error:'Settings are too large.'},{status:413});
  const body=await request.json();
  const settings=validateSettings(body.settings);
  if(!Number.isSafeInteger(body.revision)||body.revision<0)throw new Error('A valid revision is required.');
  const hasPasscode=typeof body.passcode==='string';
  const passcode=hasPasscode?body.passcode.trim().slice(0,64):'';
  const db=await configDatabase();
  const result=hasPasscode
   ? await db.execute({sql:'UPDATE wonderlaand_hosts SET settings=?, passcode=?, revision=revision+1 WHERE id=? AND revision=? RETURNING revision',args:[JSON.stringify(settings),passcode,session.hostId,body.revision]})
   : await db.execute({sql:'UPDATE wonderlaand_hosts SET settings=?, revision=revision+1 WHERE id=? AND revision=? RETURNING revision',args:[JSON.stringify(settings),session.hostId,body.revision]});
  if(!result.rows.length)return NextResponse.json({error:'Settings changed in another session. Reload before saving.'},{status:409});
  return NextResponse.json({settings,revision:Number(result.rows[0].revision),host:{username:session.username,slug:session.slug,...(hasPasscode?{passcode}:{})}},{headers:noCache});
 }catch(error){
  if(error instanceof SyntaxError)return NextResponse.json({error:'The request could not be read.'},{status:400});
  const message=error instanceof Error?error.message:'';
  if(/must|Choose|URL|revision/.test(message))return NextResponse.json({error:message},{status:400});
  return NextResponse.json({error:'Settings could not be saved. Your changes are still in the form.'},{status:503});
 }
}
