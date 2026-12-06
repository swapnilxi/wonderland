import 'server-only';
import {createCipheriv,createDecipheriv,createHash,randomBytes} from 'node:crypto';

function secret(){
 const value=process.env.CONFIG_SESSION_SECRET;
 if(!value)throw new Error('Owner access is not configured.');
 return createHash('sha256').update('wonderlaand-world-key:'+value).digest();
}
export function encryptWorldKey(key:string){
 const iv=randomBytes(12);
 const cipher=createCipheriv('aes-256-gcm',secret(),iv);
 const encrypted=Buffer.concat([cipher.update(key,'utf8'),cipher.final()]);
 return [iv.toString('base64url'),cipher.getAuthTag().toString('base64url'),encrypted.toString('base64url')].join('.');
}
export function decryptWorldKey(value:string){
 const [iv,tag,data]=value.split('.');
 if(!iv||!tag||!data)throw new Error('The saved API key could not be read.');
 const decipher=createDecipheriv('aes-256-gcm',secret(),Buffer.from(iv,'base64url'));
 decipher.setAuthTag(Buffer.from(tag,'base64url'));
 return Buffer.concat([decipher.update(Buffer.from(data,'base64url')),decipher.final()]).toString('utf8');
}
