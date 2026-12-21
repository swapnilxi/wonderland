export function readLocal<T>(key:string,decode:(raw:unknown)=>T,fallback:T):T{
 try{
  const saved=localStorage.getItem(key);
  return saved===null?fallback:decode(JSON.parse(saved));
 }catch{return fallback;}
}

export function writeLocal<T>(key:string,value:T){
 try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}
}

export function record(value:unknown):Record<string,unknown>{
 return value&&typeof value==='object'&&!Array.isArray(value)?value as Record<string,unknown>:{};
}
