import {NextRequest,NextResponse} from 'next/server';
import {configDatabase,readHostById,readHostBySlug} from '../../../../server/config-db';
import {getSession,hasGuestAccess,sameOrigin} from '../../../../server/config-auth';
import {normalizeWorld,worldStyles,type WorldStyle} from '../../../../game/explore-worlds';
import {decryptWorldKey} from '../../../../server/world-key';
import {createHash} from 'node:crypto';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const noCache={'Cache-Control':'no-store'};

export async function POST(request:NextRequest){
 if(!sameOrigin(request))return NextResponse.json({error:'This request is not allowed.'},{status:403,headers:noCache});
 try{
  if(Number(request.headers.get('content-length'))>4096)return NextResponse.json({error:'Request too large.'},{status:413,headers:noCache});
  const body=await request.json();
  const prompt=typeof body.prompt==='string'?body.prompt.trim():'';
  const style:WorldStyle=worldStyles.includes(body.style)?body.style:'toy';
  if(!prompt||prompt.length>500)return NextResponse.json({error:'Describe your world in 1–500 characters.'},{status:400,headers:noCache});
  let key=typeof body.guestKey==='string'?body.guestKey.trim():'';
  if(key&&(!key.startsWith('sk-')||key.length>512))return NextResponse.json({error:'Enter a valid OpenAI API key.'},{status:400,headers:noCache});
  const hasGuestKey=!!key;
  if(!key){
   const party=typeof body.partySlug==='string'?body.partySlug.trim():'';
   const session=getSession(request);
   const host=party?await readHostBySlug(party):session?await readHostById(session.hostId):null;
   if(host&&(!host.passcode||session?.slug===host.slug||hasGuestAccess(request,host.slug))){
    const db=await configDatabase();
    const stored=await db.execute({sql:'SELECT world_api_key FROM wonderlaand_hosts WHERE id=?',args:[host.id]});
    if(stored.rows[0]?.world_api_key)key=decryptWorldKey(String(stored.rows[0].world_api_key));
   }
  }
  if(!key)return NextResponse.json({error:'Add your OpenAI API key or ask the host to add one in settings.'},{status:400,headers:noCache});
  if(!hasGuestKey){
   const db=await configDatabase();
   const ip=request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()||'local';
   const identifier=createHash('sha256').update(ip+':'+String(body.partySlug||'')).digest('hex');
   const now=Date.now(),expires=now+60*60*1000;
   const limit=await db.execute({sql:`INSERT INTO wonderlaand_world_requests(key,count,expires) VALUES(?,1,?)
    ON CONFLICT(key) DO UPDATE SET count=CASE WHEN expires<? THEN 1 ELSE count+1 END,
    expires=CASE WHEN expires<? THEN excluded.expires ELSE expires END RETURNING count`,args:[identifier,expires,now,now]});
   if(Number(limit.rows[0].count)>20)return NextResponse.json({error:'This party has reached its hourly AI world limit. Code-made worlds are still available.'},{status:429,headers:noCache});
  }
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),18000);
  let response:Response;
  try{
   response=await fetch('https://api.openai.com/v1/responses',{
    method:'POST',signal:controller.signal,headers:{'Authorization':'Bearer '+key,'Content-Type':'application/json'},
    body:JSON.stringify({model:'gpt-4.1-mini',store:false,max_output_tokens:250,
     instructions:'Design one imaginative, family-friendly low-poly 3D world from the user description in '+style+' style. Return ONLY a JSON object with name (short), description (one sentence), biome (forest, desert, ocean, snow, space, or garden), feature (towers, arches, crystals, islands, trees, or lanterns), and sky, ground, accent as six-digit hex colors. Choose values that match the prompt and style. No code or markdown.',
     input:prompt,
     text:{format:{type:'json_object'}}}),
   });
  }finally{clearTimeout(timer);}
  if(!response.ok)return NextResponse.json({error:response.status===401?'The API key was rejected. Check it in settings.':'AI could not make this world right now. Try again or open a code-made world.'},{status:502,headers:noCache});
  const data=await response.json();
  const content=data.output?.flatMap((item:{content?:{type?:string;text?:string}[]})=>item.content||[]).find((part:{type?:string})=>part.type==='output_text')?.text;
  if(typeof content!=='string')throw new Error('The world response was empty.');
  const world=normalizeWorld(JSON.parse(content),Date.now(),prompt,style);
  return NextResponse.json({world},{headers:noCache});
 }catch{return NextResponse.json({error:'AI could not make this world right now. Try again or open a code-made world.'},{status:502,headers:noCache});}
}
