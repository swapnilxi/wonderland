import 'server-only';
import { createClient } from '@libsql/client';
import { defaultSettings, validateSettings } from '../game/settings';

let database:ReturnType<typeof createClient>|null=null;
let initialized:Promise<void>|null=null;
export function storageReady(){return !!process.env.TURSO_DATABASE_URL;}
export async function configDatabase(){
  if(!storageReady())throw new Error('Shared settings storage is not connected.');
  database??=createClient({url:process.env.TURSO_DATABASE_URL!,authToken:process.env.TURSO_AUTH_TOKEN});
  initialized??=(async()=>{
    await database!.execute('CREATE TABLE IF NOT EXISTS wonderland_settings (id INTEGER PRIMARY KEY CHECK(id = 1), value TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 1)');
    await database!.execute('CREATE TABLE IF NOT EXISTS wonderland_owner (id INTEGER PRIMARY KEY CHECK(id = 1), password_hash TEXT NOT NULL)');
    await database!.execute('CREATE TABLE IF NOT EXISTS wonderland_login_attempts (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL)');
  })().catch(error=>{initialized=null;throw error;});
  await initialized;
  return database;
}
export async function readSettings(){
  if(!storageReady())return {settings:{...defaultSettings},revision:0};
  const db=await configDatabase();
  const result=await db.execute('SELECT value, revision FROM wonderland_settings WHERE id = 1');
  if(!result.rows.length)return {settings:{...defaultSettings},revision:0};
  return {settings:validateSettings(JSON.parse(String(result.rows[0].value))),revision:Number(result.rows[0].revision)};
}
