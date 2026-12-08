interface Env { DB: D1Database; ASSETS: Fetcher }
type User = { id: string; email: string; full_name: string; phone?: string | null; role: string; created_at: string; password_salt?: string | null; password_hash?: string | null; password_iterations?: number | null };
const ITERATIONS = 120000;
const encoder = new TextEncoder();
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const b64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
const unb64 = (value: string) => Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const hex = (bytes: Uint8Array) => [...bytes].map(v => v.toString(16).padStart(2, '0')).join('');
const fromHex = (value: string) => Uint8Array.from(value.match(/.{2}/g) ?? [], v => parseInt(v, 16));
const randomHex = (size: number) => hex(crypto.getRandomValues(new Uint8Array(size)));

async function derive(password: string, salt: string, iterations: number) {
  const material = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(salt), iterations }, material, 256));
}
function equal(a: Uint8Array, b: Uint8Array) { return a.length === b.length && a.reduce((n, v, i) => n | (v ^ b[i]), 0) === 0; }
async function secret(env: Env) { const row = await env.DB.prepare("SELECT value FROM auth_config WHERE key='token_secret'").first<{value:string}>(); if (!row) throw new Error('Auth secret is missing'); return row.value; }
async function sign(user: User, env: Env) {
  const payload = b64(encoder.encode(JSON.stringify({ sub: user.id, role: user.role, exp: Date.now() + 12 * 60 * 60 * 1000 })));
  const key = await crypto.subtle.importKey('raw', encoder.encode(await secret(env)), { name:'HMAC', hash:'SHA-256' }, false, ['sign']);
  return `${payload}.${b64(new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(payload))))}`;
}
async function readToken(request: Request, env: Env): Promise<{sub:string;role:string}|null> {
  const header = request.headers.get('authorization') ?? ''; if (!header.startsWith('Bearer ')) return null;
  const [payload, sig] = header.slice(7).trim().split('.'); if (!payload || !sig) return null;
  try {
    const key = await crypto.subtle.importKey('raw', encoder.encode(await secret(env)), { name:'HMAC', hash:'SHA-256' }, false, ['verify']);
    if (!await crypto.subtle.verify('HMAC', key, unb64(sig), encoder.encode(payload))) return null;
    const data = JSON.parse(new TextDecoder().decode(unb64(payload)));
    return data.exp > Date.now() && data.sub ? data : null;
  } catch { return null; }
}
const safeUser = ({id,email,full_name,phone,role,created_at}:User) => ({id,email,full_name,phone:phone || undefined,role,created_at});
async function findUser(env:Env,email:string) { return env.DB.prepare('SELECT * FROM auth_users WHERE email = ?').bind(email).first<User>(); }
async function authUser(request:Request, env:Env) { const token=await readToken(request,env); if(!token)return null; const user=await env.DB.prepare('SELECT * FROM auth_users WHERE id=?').bind(token.sub).first<User>(); return user && user.role===token.role ? user : null; }
async function handleApi(request:Request, env:Env): Promise<Response> {
  const path = new URL(request.url).pathname;
  if (request.method === 'OPTIONS') return new Response(null,{status:204,headers:{'access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'content-type,authorization'}});
  if (request.method === 'GET' && path === '/api/auth/admin-status') {
    const admin=await env.DB.prepare("SELECT password_hash FROM auth_users WHERE role='admin' LIMIT 1").first<{password_hash:string|null}>();
    return json({configured:Boolean(admin?.password_hash),envManaged:false,adminEmail:'admin@luxehotel.com'});
  }
  if (request.method === 'POST' && path === '/api/auth/login') {
    const body=await request.json().catch(()=>null) as any; const email=typeof body?.email==='string'?body.email.trim().toLowerCase():''; const password=body?.password;
    if(!email || typeof password!=='string' || !password) return json({error:'Email and password are required.'},400);
    const user=await findUser(env,email); if(!user)return json({error:'Invalid email or password.'},401);
    if(user.role==='admin' && !user.password_hash) return json({error:'Admin password is not set yet. Complete the first-time admin setup first.',needsAdminSetup:true},403);
    if(!user.password_hash) return json({error:'This customer profile has not set a password. Complete account registration to set one.',needsRegistration:true},401);
    if(!user.password_salt || !equal(await derive(password,user.password_salt,user.password_iterations || ITERATIONS),fromHex(user.password_hash))) return json({error:user.role==='admin'?'Invalid administrator credentials.':'Invalid email or password.'},401);
    return json({user:safeUser(user),token:await sign(user,env)});
  }
  if (request.method === 'POST' && path === '/api/auth/register') {
    const body=await request.json().catch(()=>null) as any; const email=typeof body?.email==='string'?body.email.trim().toLowerCase():''; const password=body?.password;
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof password!=='string' || password.length<6) return json({error:'Valid email and password (at least 6 characters) are required.'},400);
    let user=await findUser(env,email); const existing=user;
    if(existing && (existing.role!=='customer' || existing.password_hash)) return json({error:'Email already registered.'},400);
    const salt=randomHex(16), hash=hex(await derive(password,salt,ITERATIONS));
    if(existing) {
      await env.DB.prepare('UPDATE auth_users SET full_name=?,phone=?,password_salt=?,password_hash=?,password_iterations=? WHERE id=?').bind(String(body.full_name||existing.full_name||email.split('@')[0]).trim(),String(body.phone||existing.phone||'').trim()||null,salt,hash,ITERATIONS,existing.id).run();
      user=await env.DB.prepare('SELECT * FROM auth_users WHERE id=?').bind(existing.id).first<User>();
    } else {
      const id=`user-${crypto.randomUUID()}`; const created_at=new Date().toISOString();
      await env.DB.prepare('INSERT INTO auth_users(id,email,full_name,phone,role,created_at,password_salt,password_hash,password_iterations) VALUES(?,?,?,?,?,?,?,?,?)').bind(id,email,String(body.full_name||email.split('@')[0]).trim(),String(body.phone||'').trim()||null,'customer',created_at,salt,hash,ITERATIONS).run();
      user=await findUser(env,email);
    }
    return json({user:safeUser(user!),token:await sign(user!,env)},201);
  }
  if(request.method==='POST' && path==='/api/auth/admin-setup') {
    const body=await request.json().catch(()=>null) as any; const password=body?.password;
    if(typeof password!=='string'||password.length<8)return json({error:'Admin password must be at least 8 characters long.'},400);
    const admin=await env.DB.prepare("SELECT * FROM auth_users WHERE role='admin' LIMIT 1").first<User>();
    if(admin?.password_hash)return json({error:'Admin password has already been configured.'},409);
    const salt=randomHex(16), hash=hex(await derive(password,salt,ITERATIONS));
    await env.DB.prepare("UPDATE auth_users SET password_salt=?,password_hash=?,password_iterations=? WHERE role='admin'").bind(salt,hash,ITERATIONS).run();
    const user=await env.DB.prepare("SELECT * FROM auth_users WHERE role='admin' LIMIT 1").first<User>();
    if(!user)return json({error:'Administrator profile is missing.'},500);
    return json({user:safeUser(user),token:await sign(user,env)},201);
  }
  if(request.method==='POST' && path==='/api/auth/change-admin-password') {
    const user=await authUser(request,env); if(!user||user.role!=='admin')return json({error:'Authentication required. Please sign in.'},401);
    const body=await request.json().catch(()=>null) as any; const current=body?.current_password,newPassword=body?.new_password;
    if(typeof current!=='string'||!user.password_hash||!user.password_salt||!equal(await derive(current,user.password_salt,user.password_iterations||ITERATIONS),fromHex(user.password_hash)))return json({error:'Current password is incorrect.'},401);
    if(typeof newPassword!=='string'||newPassword.length<8)return json({error:'New admin password must be at least 8 characters long.'},400);
    const salt=randomHex(16),hash=hex(await derive(newPassword,salt,ITERATIONS));
    await env.DB.prepare('UPDATE auth_users SET password_salt=?,password_hash=?,password_iterations=? WHERE id=?').bind(salt,hash,ITERATIONS,user.id).run(); return json({success:true});
  }
  if(request.method==='GET' && path==='/api/auth/me') { const user=await authUser(request,env); return user?json({user:safeUser(user)}):json({error:'Authentication required. Please sign in.'},401); }
  if(request.method==='POST' && path==='/api/auth/demo-customer') { const user=await env.DB.prepare("SELECT * FROM auth_users WHERE id='user-demo-1' AND role='customer'").first<User>(); return user?json({user:safeUser(user),token:await sign(user,env)}):json({error:'Demo customer profile unavailable.'},404); }
  return json({error:'API endpoint not found.'},404);
}
export default { async fetch(request:Request,env:Env):Promise<Response> { const path=new URL(request.url).pathname; if(path==='/api'||path.startsWith('/api/')) { try{return await handleApi(request,env);}catch(e){console.error('API error',e);return json({error:'Internal server error.'},500);} } return env.ASSETS.fetch(request); } };
