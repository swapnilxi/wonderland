import { NextRequest,NextResponse } from 'next/server';
import { configDatabase,readSettings,storageReady } from '../../../server/config-db';
import { authorized,sameOrigin } from '../../../server/config-auth';
import { validateSettings } from '../../../game/settings';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const noCache={'Cache-Control':'no-store'};
export async function GET(){
 try{return NextResponse.json({...await readSettings(),storageReady:storageReady()},{headers:noCache});}
 catch{return NextResponse.json({error:'Shared settings could not be loaded. Please retry.'},{status:503,headers:noCache});}
}
export async function PUT(request:NextRequest){
 if(!sameOrigin(request)||!authorized(request))return NextResponse.json({error:'Sign in to change shared settings.'},{status:401});
 try{
  if(Number(request.headers.get('content-length'))>16384)return NextResponse.json({error:'Settings are too large.'},{status:413});
  const body=await request.json();
  const settings=validateSettings(body.settings);
  if(!Number.isSafeInteger(body.revision)||body.revision<0)throw new Error('A valid revision is required.');
  const db=await configDatabase();
  const result=body.revision===0
   ? await db.execute({sql:'INSERT INTO wonderland_settings(id,value,revision) VALUES(1,?,1) ON CONFLICT(id) DO NOTHING RETURNING revision',args:[JSON.stringify(settings)]})
   : await db.execute({sql:'UPDATE wonderland_settings SET value=?, revision=revision+1 WHERE id=1 AND revision=? RETURNING revision',args:[JSON.stringify(settings),body.revision]});
  if(!result.rows.length)return NextResponse.json({error:'Settings changed in another session. Reload before saving.'},{status:409});
  return NextResponse.json({settings,revision:Number(result.rows[0].revision)},{headers:noCache});
 }catch(error){
  if(error instanceof SyntaxError)return NextResponse.json({error:'The request could not be read.'},{status:400});
  const message=error instanceof Error?error.message:'';
  if(/must|Choose|URL|revision/.test(message))return NextResponse.json({error:message},{status:400});
  return NextResponse.json({error:'Settings could not be saved. Your changes are still in the form.'},{status:503});
 }
}
