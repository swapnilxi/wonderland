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
    await database!.execute('CREATE TABLE IF NOT EXISTS wonderlaand_settings (id INTEGER PRIMARY KEY CHECK(id = 1), value TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 1)');
    await database!.execute('CREATE TABLE IF NOT EXISTS wonderlaand_owner (id INTEGER PRIMARY KEY CHECK(id = 1), password_hash TEXT NOT NULL)');
    await database!.execute('CREATE TABLE IF NOT EXISTS wonderlaand_login_attempts (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL)');
    await database!.execute('CREATE TABLE IF NOT EXISTS wonderlaand_hosts (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT NOT NULL UNIQUE, slug TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, passcode TEXT NOT NULL DEFAULT \'\', settings TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 1, created_at INTEGER NOT NULL)');
    await database!.execute('ALTER TABLE wonderlaand_hosts ADD COLUMN passcode TEXT NOT NULL DEFAULT \'\'').catch(()=>{});
    await database!.execute('ALTER TABLE wonderlaand_hosts ADD COLUMN world_api_key TEXT NOT NULL DEFAULT \'\'').catch(()=>{});
    await database!.execute('CREATE TABLE IF NOT EXISTS wonderlaand_presence (party_slug TEXT NOT NULL, visitor_id TEXT NOT NULL, name TEXT NOT NULL, role TEXT NOT NULL, x REAL NOT NULL, z REAL NOT NULL, heading REAL NOT NULL, color TEXT NOT NULL, gems INTEGER NOT NULL DEFAULT 0, letters INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL, PRIMARY KEY (party_slug, visitor_id))');
    await database!.execute('ALTER TABLE wonderlaand_presence ADD COLUMN gems INTEGER NOT NULL DEFAULT 0').catch(()=>{});
    await database!.execute('ALTER TABLE wonderlaand_presence ADD COLUMN letters INTEGER NOT NULL DEFAULT 0').catch(()=>{});
    await database!.execute('ALTER TABLE wonderlaand_presence ADD COLUMN avatar TEXT NOT NULL DEFAULT \'\'').catch(()=>{});
    await database!.execute('CREATE TABLE IF NOT EXISTS wonderlaand_guest_blocks (party_slug TEXT NOT NULL, visitor_id TEXT NOT NULL, name TEXT NOT NULL, blocked_at INTEGER NOT NULL, PRIMARY KEY (party_slug, visitor_id))');
    await database!.execute('CREATE TABLE IF NOT EXISTS wonderlaand_birthday_messages (id INTEGER PRIMARY KEY AUTOINCREMENT, party_slug TEXT NOT NULL, visitor_id TEXT NOT NULL, author TEXT NOT NULL, anonymous INTEGER NOT NULL DEFAULT 0, body TEXT NOT NULL, x REAL NOT NULL, z REAL NOT NULL, hint TEXT NOT NULL, created_at INTEGER NOT NULL, collected_at INTEGER NOT NULL DEFAULT 0)');
    await database!.execute('CREATE INDEX IF NOT EXISTS wonderlaand_birthday_messages_party ON wonderlaand_birthday_messages(party_slug, collected_at)');
    await database!.execute('CREATE TABLE IF NOT EXISTS wonderlaand_party_chat (id INTEGER PRIMARY KEY AUTOINCREMENT, party_slug TEXT NOT NULL, visitor_id TEXT NOT NULL, sender TEXT NOT NULL, body TEXT NOT NULL, created_at INTEGER NOT NULL)');
    await database!.execute('CREATE INDEX IF NOT EXISTS wonderlaand_party_chat_party ON wonderlaand_party_chat(party_slug,id)');
    await database!.execute('CREATE TABLE IF NOT EXISTS wonderlaand_wishlist (id INTEGER PRIMARY KEY AUTOINCREMENT, party_slug TEXT NOT NULL, title TEXT NOT NULL, icon TEXT NOT NULL DEFAULT \'🎁\', note TEXT NOT NULL DEFAULT \'\', claimed_by TEXT NOT NULL DEFAULT \'\', claimed_by_id TEXT NOT NULL DEFAULT \'\', claimed_at INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL)');
    await database!.execute('CREATE TABLE IF NOT EXISTS wonderlaand_worlds (id TEXT PRIMARY KEY, party_slug TEXT NOT NULL DEFAULT \'\', creator_name TEXT NOT NULL DEFAULT \'Guest\', creator_id TEXT NOT NULL DEFAULT \'\', name TEXT NOT NULL, description TEXT NOT NULL, world_json TEXT NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL DEFAULT 0)');
    await database!.execute('ALTER TABLE wonderlaand_worlds ADD COLUMN creator_id TEXT NOT NULL DEFAULT \'\'').catch(()=>{});
    await database!.execute('ALTER TABLE wonderlaand_worlds ADD COLUMN updated_at INTEGER NOT NULL DEFAULT 0').catch(()=>{});
    await database!.execute('CREATE TABLE IF NOT EXISTS wonderlaand_world_requests (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL)');
  })().catch(error=>{initialized=null;throw error;});
  await initialized;
  return database;
}
export function toPartySlug(username:string){
  const base=username.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
  return base||'party';
}
export async function readHostBySlug(slug:string){
  if(!storageReady())return null;
  const db=await configDatabase();
  const result=await db.execute({sql:'SELECT id, username, slug, passcode, settings, revision FROM wonderlaand_hosts WHERE slug = ?',args:[slug]});
  if(!result.rows.length)return null;
  const row=result.rows[0];
  return {id:Number(row.id),username:String(row.username),slug:String(row.slug),passcode:String(row.passcode||''),settings:validateSettings(JSON.parse(String(row.settings))),revision:Number(row.revision)};
}
export async function readHostById(id:number){
  if(!storageReady())return null;
  const db=await configDatabase();
  const result=await db.execute({sql:'SELECT id, username, slug, passcode, settings, revision FROM wonderlaand_hosts WHERE id = ?',args:[id]});
  if(!result.rows.length)return null;
  const row=result.rows[0];
  return {id:Number(row.id),username:String(row.username),slug:String(row.slug),passcode:String(row.passcode||''),settings:validateSettings(JSON.parse(String(row.settings))),revision:Number(row.revision)};
}
export async function readSettings(){
  if(!storageReady())return {settings:{...defaultSettings},revision:0};
  const db=await configDatabase();
  const result=await db.execute('SELECT value, revision FROM wonderlaand_settings WHERE id = 1');
  if(!result.rows.length)return {settings:{...defaultSettings},revision:0};
  return {settings:validateSettings(JSON.parse(String(result.rows[0].value))),revision:Number(result.rows[0].revision)};
}
