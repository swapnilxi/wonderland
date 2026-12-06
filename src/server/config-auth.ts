import 'server-only';
import { createHmac,randomBytes,scryptSync,timingSafeEqual,createHash } from 'node:crypto';
import type { NextRequest } from 'next/server';
import { configDatabase } from './config-db';

export const sessionCookie='wonderlaand_owner';
export const guestCookie='wonderlaand_guest';
export const visitorCookieName=(visitorId:string)=>'wonderlaand_visitor_'+createHash('sha256').update(visitorId).digest('hex').slice(0,16);
const lifetime=60*60*8;
const equal=(a:string,b:string)=>{
 const left=Buffer.from(a),right=Buffer.from(b);
 return left.length===right.length&&timingSafeEqual(left,right);
};
export function secureEqual(a:string,b:string){return equal(a,b);}
function signature(value:string){
 if(!process.env.CONFIG_SESSION_SECRET)throw new Error('Owner access is not configured.');
 return createHmac('sha256',process.env.CONFIG_SESSION_SECRET).update(value).digest('base64url');
}
export type HostSession={hostId:number;username:string;slug:string};
export function createSession(host?:HostSession){
 const payload=Buffer.from(JSON.stringify({hostId:host?.hostId??0,username:host?.username??'',slug:host?.slug??'',expires:Date.now()+lifetime*1000,nonce:randomBytes(16).toString('hex')})).toString('base64url');
 return payload+'.'+signature(payload);
}
export function getSession(request:NextRequest):HostSession|null{
 try{
  const token=request.cookies.get(sessionCookie)?.value;
  if(!token)return null;
  const [payload,sig,...extra]=token.split('.');
  if(!payload||!sig||extra.length||!equal(signature(payload),sig))return null;
  const data=JSON.parse(Buffer.from(payload,'base64url').toString());
  if(typeof data.expires!=='number'||data.expires<=Date.now())return null;
  if(typeof data.hostId!=='number'||!data.hostId||typeof data.slug!=='string'||!data.slug)return null;
  return {hostId:data.hostId,username:String(data.username||''),slug:data.slug};
 }catch{return null;}
}
export function authorized(request:NextRequest){
 return !!getSession(request);
}
export function createGuestToken(slug:string){
 const payload=Buffer.from(JSON.stringify({slug,expires:Date.now()+12*60*60*1000,nonce:randomBytes(16).toString('hex')})).toString('base64url');
 return payload+'.'+signature(payload);
}
export function hasGuestAccess(request:NextRequest,slug:string){
 try{
  const token=request.cookies.get(guestCookie)?.value;
  if(!token)return false;
  const [payload,sig,...extra]=token.split('.');
  if(!payload||!sig||extra.length||!equal(signature(payload),sig))return false;
  const data=JSON.parse(Buffer.from(payload,'base64url').toString());
  return typeof data.expires==='number'&&data.expires>Date.now()&&data.slug===slug;
 }catch{return false;}
}
export function createVisitorToken(slug:string,visitorId:string){
 const payload=Buffer.from(JSON.stringify({slug,visitorId,expires:Date.now()+12*60*60*1000})).toString('base64url');
 return payload+'.'+signature(payload);
}
export function hasVisitorAccess(request:NextRequest,slug:string,visitorId:string){
 try{
  const token=request.cookies.get(visitorCookieName(visitorId))?.value;
  if(!token)return false;
  const [payload,sig,...extra]=token.split('.');
  if(!payload||!sig||extra.length||!equal(signature(payload),sig))return false;
  const data=JSON.parse(Buffer.from(payload,'base64url').toString());
  return data.slug===slug&&data.visitorId===visitorId&&typeof data.expires==='number'&&data.expires>Date.now();
 }catch{return false;}
}
export function hashPassword(password:string){
 const salt=randomBytes(16).toString('hex');
 return salt+':'+scryptSync(password,salt,64).toString('hex');
}
export function verifyPassword(password:string,hash:string){
 const [salt,value]=hash.split(':');
 return !!salt&&!!value&&equal(scryptSync(password,salt,64).toString('hex'),value);
}
export function sameOrigin(request:NextRequest){
 const origin=request.headers.get('origin');
 if(!origin)return false;
 try{
   const parsed=new URL(origin);
   return parsed.origin===origin&&['http:','https:'].includes(parsed.protocol)&&parsed.host===request.headers.get('host');
 }catch{return false;}
}
export async function allowLogin(request:NextRequest){
 const db=await configDatabase();
 const ip=request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()||'local';
 const key=createHash('sha256').update(ip).digest('hex');
 const now=Date.now(),expires=now+15*60*1000;
 const result=await db.execute({sql:`INSERT INTO wonderlaand_login_attempts(key,count,expires) VALUES(?,1,?)
 ON CONFLICT(key) DO UPDATE SET count=CASE WHEN expires<? THEN 1 ELSE count+1 END,
 expires=CASE WHEN expires<? THEN excluded.expires ELSE expires END RETURNING count`,args:[key,expires,now,now]});
 return Number(result.rows[0].count)<=15;
}
export const cookieOptions={httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict' as const,path:'/',maxAge:lifetime};
