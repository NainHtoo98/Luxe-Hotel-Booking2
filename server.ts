import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import Stripe from 'stripe';
import dotenv from 'dotenv';

dotenv.config();

import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const stripeSecretKey = (process.env.STRIPE_SECRET_KEY || '').trim();
const stripe = stripeSecretKey
  ? new Stripe(stripeSecretKey, { apiVersion: '2025-02-28.acacia' as any })
  : null;
const SESSION_SECRET = (process.env.SESSION_SECRET || '').trim() || crypto.randomBytes(32).toString('hex');

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseUtcDate(value: unknown): Date | null {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return null;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== m - 1 ||
    dt.getUTCDate() !== d
  ) {
    return null;
  }
  return dt;
}

function getUtcTodayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function sanitizeRedirectUrl(
  rawUrl: unknown,
  fallbackUrl: string,
  allowedOrigins: Set<string>,
  primaryOrigin: string
): string {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return fallbackUrl;
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return `${primaryOrigin}${trimmed}`;
  }
  try {
    const parsed = new URL(trimmed);
    if ((parsed.protocol === 'http:' || parsed.protocol === 'https:') && allowedOrigins.has(parsed.origin)) {
      return parsed.toString();
    }
  } catch {
    return fallbackUrl;
  }
  return fallbackUrl;
}

interface Room {
  id: string;
  room_number: string;
  name: string;
  room_type_id: string;
  description: string;
  price_per_night: number;
  max_adults: number;
  max_children: number;
  size_sqm: number;
  bed_type: string;
  status: 'available' | 'maintenance' | 'cleaning';
  featured: boolean;
  images: { id: string; image_url: string; is_primary: boolean }[];
  amenities: { id: string; amenity_name: string; icon: string }[];
  room_type?: { id: string; name: string; slug: string };
}

interface Booking {
  id: string;
  booking_reference: string;
  user_id?: string;
  room_id: string;
  check_in_date: string;
  check_out_date: string;
  adults: number;
  children: number;
  total_nights: number;
  price_per_night: number;
  tax_amount: number;
  total_price: number;
  status: 'pending' | 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled';
  payment_status: 'unpaid' | 'paid' | 'refunded' | 'failed';
  special_requests?: string;
  guest_full_name: string;
  guest_email: string;
  guest_phone: string;
  created_at: string;
  room?: Room;
}

interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  role: 'customer' | 'admin' | 'staff';
  password_hash?: string;
  created_at: string;
}

interface AuthedRequest extends Request {
  authUser?: Omit<UserProfile, 'password_hash'>;
}

interface HotelSettings {
  id: string;
  hotel_name: string;
  tagline: string;
  email: string;
  phone: string;
  address: string;
  check_in_time: string;
  check_out_time: string;
  cancellation_policy: string;
  currency: string;
  currency_symbol: string;
}

// In-Memory Database with JSON persistence
const DATA_FILE = path.resolve(__dirname, 'database.json');

const defaultDb = {
  settings: {
    id: '00000000-0000-0000-0000-000000000001',
    hotel_name: 'NHA-Luxe Hotel & Resorts',
    tagline: 'Timeless Elegance & Unrivaled Luxury',
    email: 'concierge@luxehotel.com',
    phone: '+1 (800) 555-LUXE',
    address: '100 Grand Avenue, Beverly Hills, CA 90210',
    check_in_time: '15:00:00',
    check_out_time: '11:00:00',
    cancellation_policy: 'Check-in မတိုင်မီ ၄၈ နာရီအလိုအထိ အခမဲ့ ပယ်ဖျက်နိုင်ပါသည်။ ထို့နောက်ပိုင်း ပယ်ဖျက်ပါက ပထမည အခန်းခ ကျသင့်မည်ဖြစ်ပါသည်။',
    currency: 'USD',
    currency_symbol: '$'
  } as HotelSettings,
  room_types: [
    { id: '11111111-1111-1111-1111-111111111101', name: 'Deluxe အဆင့်မြင့်အခန်း', slug: 'deluxe-room', description: 'မြို့ပြ သို့မဟုတ် ဥယျာဉ်ရှုခင်းများပါဝင်သော ကျယ်ဝန်းသပ်ရပ်သည့် အဆင့်မြင့်အခန်းများ။' },
    { id: '11111111-1111-1111-1111-111111111102', name: 'Executive အမှုဆောင် Suite', slug: 'executive-suite', description: 'သီးသန့်ဧည့်ခန်းနှင့် Executive Lounge ဝင်ခွင့်ပါဝင်သော ဇိမ်ခံ Suite အခန်းများ။' },
    { id: '11111111-1111-1111-1111-111111111103', name: 'Penthouse အပေါ်ဆုံးထပ် ဇိမ်ခံအခန်း', slug: 'penthouse', description: 'အပေါ်ဆုံးထပ်တွင် မြင်ကွင်းကျယ် ပင်လယ်ရှုခင်းနှင့် သီးသန့်ဝရန်တာပါဝင်သော အထူးဇိမ်ခံအခန်း။' },
    { id: '11111111-1111-1111-1111-111111111104', name: 'Presidential သမ္မတအဆင့် Villa', slug: 'presidential-villa', description: 'ကိုယ်ပိုင် Butler ဝန်ဆောင်မှု၊ Infinity ရေကူးကန်နှင့် အိပ်ခန်းများစွာပါဝင်သော သီးသန့် Villa။' }
  ],
  rooms: [
    {
      id: '22222222-2222-2222-2222-222222222001',
      room_number: '101',
      name: 'Royal Deluxe Ocean View — ပင်လယ်ရှုခင်း အဆင့်မြင့်အခန်း',
      room_type_id: '11111111-1111-1111-1111-111111111101',
      description: 'ကြမ်းပြင်မှ မျက်နှာကြက်အထိ မှန်ပြတင်းပေါက်ကြီးများမှတစ်ဆင့် ပြာလဲ့နေသော ပင်လယ်ပြင်ရှုခင်းကို ကြည့်ရှုခံစားရင်း King Size ကုတင်ကြီး၊ အီတလီစကျင်ကျောက် ရေချိုးခန်းနှင့် ခေတ်မီဖျော်ဖြေရေးစနစ်များဖြင့် သက်သောင့်သက်သာ အနားယူလိုက်ပါ။',
      price_per_night: 450,
      max_adults: 2,
      max_children: 1,
      size_sqm: 55,
      bed_type: 'King Size ကုတင်ကြီး',
      status: 'available',
      featured: true,
      images: [
        { id: 'img-1', image_url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&q=80&w=1200', is_primary: true },
        { id: 'img-2', image_url: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&q=80&w=1200', is_primary: false }
      ],
      amenities: [
        { id: 'am-1', amenity_name: 'မြန်နှုန်းမြင့် Wi-Fi', icon: 'wifi' },
        { id: 'am-2', amenity_name: 'ပင်လယ်ပြင်ရှုခင်း', icon: 'eye' },
        { id: 'am-3', amenity_name: 'လေအေးပေးစက်', icon: 'wind' },
        { id: 'am-4', amenity_name: 'Mini Bar', icon: 'coffee' }
      ]
    },
    {
      id: '22222222-2222-2222-2222-222222222002',
      room_number: '202',
      name: 'Grand Executive Suite — အမှုဆောင် အထူးအခန်းတွဲ',
      room_type_id: '11111111-1111-1111-1111-111111111102',
      description: 'အဆင့်အတန်းမြင့် ခရီးသွားဧည့်သည်များအတွက် အထူးဒီဇိုင်းထုတ်ထားပြီး ကိုယ်ပိုင်ဧည့်ခန်းငယ်၊ Nespresso ကော်ဖီဘား၊ အဝတ်လဲခန်းကျယ်နှင့် ညနေခင်း အခမဲ့ ရှန်ပိန်ဝန်ဆောင်မှုတို့ ပါဝင်ပါသည်။',
      price_per_night: 780,
      max_adults: 3,
      max_children: 2,
      size_sqm: 85,
      bed_type: 'Super King ကုတင်ကြီး',
      status: 'available',
      featured: true,
      images: [
        { id: 'img-3', image_url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=1200', is_primary: true },
        { id: 'img-4', image_url: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&q=80&w=1200', is_primary: false }
      ],
      amenities: [
        { id: 'am-5', amenity_name: 'Executive Lounge ဝင်ခွင့်', icon: 'award' },
        { id: 'am-6', amenity_name: 'သီးသန့် ဧည့်ခန်းငယ်', icon: 'home' },
        { id: 'am-7', amenity_name: 'Nespresso ကော်ဖီစက်', icon: 'coffee' },
        { id: 'am-8', amenity_name: 'စကျင်ကျောက် ရေစိမ်ကန်', icon: 'droplet' }
      ]
    },
    {
      id: '22222222-2222-2222-2222-222222222003',
      room_number: '303',
      name: 'Imperial Sunset Penthouse — နေဝင်ချိန်ရှုခင်း Penthouse',
      room_type_id: '11111111-1111-1111-1111-111111111103',
      description: 'အပေါ်ဆုံးထပ်တစ်ထပ်လုံးကို နေရာယူထားသော ဤ Penthouse တွင် ၃၆၀ ဒီဂရီ မြင်ကွင်းကျယ်ရှုခင်း၊ ခေါင်မိုးထပ် သီးသန့် Jacuzzi၊ Grand Piano စန္ဒရားကြီးနှင့် ၂၄ နာရီ သီးသန့် Butler ဝန်ဆောင်မှုတို့ ပါဝင်ပါသည်။',
      price_per_night: 1500,
      max_adults: 4,
      max_children: 2,
      size_sqm: 180,
      bed_type: 'King Size ကုတင် ၂ လုံး',
      status: 'available',
      featured: true,
      images: [
        { id: 'img-5', image_url: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&q=80&w=1200', is_primary: true },
        { id: 'img-6', image_url: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&q=80&w=1200', is_primary: false }
      ],
      amenities: [
        { id: 'am-9', amenity_name: 'ခေါင်မိုးထပ် သီးသန့် Jacuzzi', icon: 'hot-tub' },
        { id: 'am-10', amenity_name: '၂၄ နာရီ Butler ဝန်ဆောင်မှု', icon: 'user-check' },
        { id: 'am-11', amenity_name: 'Grand Piano စန္ဒရားကြီး', icon: 'music' }
      ]
    },
    {
      id: '22222222-2222-2222-2222-222222222004',
      room_number: '404',
      name: 'Garden Oasis Villa — ဥယျာဉ်အပန်းဖြေ ဗီလာ',
      room_type_id: '11111111-1111-1111-1111-111111111104',
      description: 'စိမ်းလန်းစိုပြေသော အပူပိုင်းဥယျာဉ်များဖြင့် ဝန်းရံထားသည့် တိတ်ဆိတ်အေးချမ်းသော သီးသန့်အပန်းဖြေနေရာဖြစ်ပြီး ကိုယ်ပိုင် Plunge Pool ရေကူးကန်ငယ်၊ ပြင်ပမိုးရေချိုးခန်းနှင့် နေပူစာလှုံရန် ဝရန်တာကျယ်တို့ ပါဝင်ပါသည်။',
      price_per_night: 1200,
      max_adults: 4,
      max_children: 2,
      size_sqm: 150,
      bed_type: 'California King ကုတင်ကြီး',
      status: 'available',
      featured: true,
      images: [
        { id: 'img-7', image_url: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&q=80&w=1200', is_primary: true }
      ],
      amenities: [
        { id: 'am-12', amenity_name: 'သီးသန့် Plunge Pool ရေကူးကန်', icon: 'waves' },
        { id: 'am-13', amenity_name: 'အပူပိုင်း ဥယျာဉ်ဝရန်တာ', icon: 'sun' }
      ]
    },
    {
      id: '22222222-2222-2222-2222-222222222005',
      room_number: '105',
      name: 'Classic City View Room — မြို့ပြရှုခင်း ဂန္ထဝင်အခန်း',
      room_type_id: '11111111-1111-1111-1111-111111111101',
      description: 'သက်ဝင်လှုပ်ရှားနေသော မြို့ပြကောင်းကင်ယံရှုခင်းကို ကြည့်ရှုခံစားနိုင်သည့် သပ်ရပ်တိတ်ဆိတ်သော အခန်းဖြစ်ပြီး မြန်နှုန်းမြင့် Wi-Fi၊ နူးညံ့သော ညဝတ်ရုံများနှင့် အဆင့်မြင့် ရေချိုးခန်းသုံးပစ္စည်းများ ပြည့်စုံစွာ ပါဝင်ပါသည်။',
      price_per_night: 320,
      max_adults: 2,
      max_children: 1,
      size_sqm: 42,
      bed_type: 'Queen Size ကုတင်ကြီး',
      status: 'available',
      featured: false,
      images: [
        { id: 'img-8', image_url: 'https://images.unsplash.com/photo-1563911302283-d2bc129e7570?auto=format&fit=crop&q=80&w=1200', is_primary: true }
      ],
      amenities: [
        { id: 'am-14', amenity_name: 'မြန်နှုန်းမြင့် Wi-Fi', icon: 'wifi' },
        { id: 'am-15', amenity_name: 'မြို့ပြရှုခင်း', icon: 'building' }
      ]
    }
  ] as Room[],
  bookings: [
    {
      id: 'b-1',
      booking_reference: 'LUXE-98214',
      user_id: 'user-demo-1',
      room_id: '22222222-2222-2222-2222-222222222001',
      check_in_date: '2026-06-10',
      check_out_date: '2026-06-15',
      adults: 2,
      children: 0,
      total_nights: 5,
      price_per_night: 450,
      tax_amount: 337.5,
      total_price: 2587.5,
      status: 'confirmed',
      payment_status: 'paid',
      special_requests: 'High floor preferred, honeymoon setup.',
      guest_full_name: 'Eleanor Vance',
      guest_email: 'eleanor.vance@example.com',
      guest_phone: '+1 (555) 234-5678',
      created_at: new Date().toISOString()
    }
  ] as Booking[],
  profiles: [
    {
      id: 'user-admin',
      email: 'admin@luxehotel.com',
      full_name: 'Arthur Pendelton (Admin)',
      phone: '+1 (555) 000-LUXE',
      role: 'admin',
      created_at: new Date().toISOString()
    },
    {
      id: 'user-demo-1',
      email: 'eleanor.vance@example.com',
      full_name: 'Eleanor Vance',
      phone: '+1 (555) 234-5678',
      role: 'customer',
      created_at: new Date().toISOString()
    }
  ] as UserProfile[],
  payments: [
    {
      id: 'p-1',
      booking_id: 'b-1',
      stripe_session_id: 'cs_test_mock_98214',
      stripe_payment_intent_id: 'pi_test_mock_98214',
      amount: 2587.5,
      currency: 'usd',
      status: 'succeeded',
      payment_method: 'card',
      receipt_url: 'https://pay.stripe.com/receipts/mock',
      created_at: new Date().toISOString()
    }
  ],
  concierge_requests: [] as any[],
  admin_password_hash: ''
};

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function timingSafeEqualStr(a: string, b: string): boolean {
  const aHash = crypto.createHash('sha256').update(a).digest();
  const bHash = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(aHash, bHash);
}

function sanitizeUser(profile: UserProfile): Omit<UserProfile, 'password_hash'> {
  const { password_hash: _ignored, ...safe } = profile;
  return safe;
}

function signToken(user: UserProfile): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: user.id,
      role: user.role,
      exp: Date.now() + 1000 * 60 * 60 * 12
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): { sub: string; role: string; exp: number } | null {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8'));
    if (!decoded.sub || typeof decoded.exp !== 'number' || decoded.exp < Date.now()) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

function loadDb() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      if (!Array.isArray(parsed.concierge_requests)) {
        parsed.concierge_requests = [];
      }
      if (typeof parsed.admin_password_hash !== 'string') {
        parsed.admin_password_hash = '';
      }
      return parsed;
    }
  } catch (e) {
    console.error('Error loading DB file:', e);
  }
  return defaultDb;
}

function saveDb(db: any) {
  try {
    const tmpFile = `${DATA_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf-8');
    fs.renameSync(tmpFile, DATA_FILE);
  } catch (e) {
    console.error('Error saving DB file:', e);
  }
}

let db = loadDb();

function getEnvAdminPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function isAdminConfigured(): boolean {
  return Boolean(getEnvAdminPasscode() || db.admin_password_hash);
}

function getAuthUser(req: Request): Omit<UserProfile, 'password_hash'> | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) return null;
  const profile = db.profiles.find((p: UserProfile) => p.id === payload.sub);
  if (!profile) return null;
  return sanitizeUser(profile);
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const user = getAuthUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  req.authUser = user;
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const user = getAuthUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Administrator authentication required.' });
  }
  if (user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: Administrator privileges required.' });
  }
  req.authUser = user;
  next();
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '1mb' }));
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    next();
  });

  // API Routes
  
  // Settings
  app.get('/api/settings', (req: Request, res: Response) => {
    res.json(db.settings);
  });

  app.put('/api/settings', requireAdmin, (req: AuthedRequest, res: Response) => {
    const allowed = ['hotel_name', 'tagline', 'email', 'phone', 'address', 'check_in_time', 'check_out_time', 'cancellation_policy', 'currency', 'currency_symbol'];
    const updates: Record<string, any> = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        updates[key] = String(req.body[key]);
      }
    }
    db.settings = { ...db.settings, ...updates };
    saveDb(db);
    res.json(db.settings);
  });

  // Room Types
  app.get('/api/room-types', (req: Request, res: Response) => {
    res.json(db.room_types);
  });

  // Rooms
  app.get('/api/rooms', (req: Request, res: Response) => {
    let rooms = db.rooms.map((room: any) => ({
      ...room,
      room_type: db.room_types.find((rt: any) => rt.id === room.room_type_id)
    }));

    const { type, min_price, max_price, adults, featured, search, check_in, check_out } = req.query;

    if (check_in !== undefined || check_out !== undefined) {
      const checkInStr = typeof check_in === 'string' ? check_in.trim() : '';
      const checkOutStr = typeof check_out === 'string' ? check_out.trim() : '';
      const parsedIn = parseUtcDate(checkInStr);
      const parsedOut = parseUtcDate(checkOutStr);
      if (!parsedIn || !parsedOut || checkOutStr <= checkInStr) {
        return res.status(400).json({ error: 'Invalid check-in or check-out date range.' });
      }
      rooms = rooms.filter((r: any) => {
        if (r.status !== 'available') return false;
        const hasOverlap = db.bookings.some(
          (b: any) =>
            b.room_id === r.id &&
            b.status !== 'cancelled' &&
            !(checkOutStr <= b.check_in_date || checkInStr >= b.check_out_date)
        );
        return !hasOverlap;
      });
    }

    if (type) {
      rooms = rooms.filter((r: any) => r.room_type_id === type || r.room_type?.slug === type);
    }
    if (min_price !== undefined && min_price !== '' && !Number.isNaN(Number(min_price))) {
      rooms = rooms.filter((r: any) => r.price_per_night >= Number(min_price));
    }
    if (max_price !== undefined && max_price !== '' && !Number.isNaN(Number(max_price))) {
      rooms = rooms.filter((r: any) => r.price_per_night <= Number(max_price));
    }
    if (adults !== undefined && adults !== '' && !Number.isNaN(Number(adults))) {
      rooms = rooms.filter((r: any) => r.max_adults >= Number(adults));
    }
    if (featured === 'true') {
      rooms = rooms.filter((r: any) => r.featured);
    }
    if (search) {
      const q = String(search).toLowerCase();
      rooms = rooms.filter((r: any) => r.name.toLowerCase().includes(q) || r.description.toLowerCase().includes(q));
    }

    res.json(rooms);
  });

  app.get('/api/rooms/:id', (req: Request, res: Response) => {
    const room = db.rooms.find((r: any) => r.id === req.params.id);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }
    const fullRoom = {
      ...room,
      room_type: db.room_types.find((rt: any) => rt.id === room.room_type_id)
    };
    res.json(fullRoom);
  });

  app.post('/api/rooms', requireAdmin, (req: AuthedRequest, res: Response) => {
    const { room_number, name, room_type_id, description, price_per_night, max_adults, max_children, size_sqm, bed_type, status, featured, images, image_url, amenities } = req.body;
    if (!name || !room_number || price_per_night === undefined) {
      return res.status(400).json({ error: 'Room name, room number, and price are required.' });
    }
    const newRoom = {
      id: 'room-' + Date.now(),
      room_number: String(room_number),
      name: String(name),
      room_type_id: String(room_type_id || db.room_types[0]?.id || ''),
      description: String(description || ''),
      price_per_night: Math.max(0, Number(price_per_night)),
      max_adults: Math.max(1, Number(max_adults) || 2),
      max_children: Math.max(0, Number(max_children) || 1),
      size_sqm: Math.max(10, Number(size_sqm) || 45),
      bed_type: String(bed_type || 'King Size Bed'),
      status: ['available', 'maintenance', 'cleaning'].includes(status) ? status : 'available',
      featured: Boolean(featured),
      images: Array.isArray(images) && images.length > 0 ? images : [{ id: 'img-' + Date.now(), image_url: image_url || 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&q=80&w=1200', is_primary: true }],
      amenities: Array.isArray(amenities) && amenities.length > 0 ? amenities : [{ id: 'am-' + Date.now(), amenity_name: 'High-Speed Wi-Fi', icon: 'wifi' }]
    };
    db.rooms.push(newRoom);
    saveDb(db);
    res.status(201).json(newRoom);
  });

  app.put('/api/rooms/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
    const idx = db.rooms.findIndex((r: any) => r.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Room not found' });
    }
    const updates: Record<string, any> = {};
    if (req.body.room_number !== undefined) updates.room_number = String(req.body.room_number).trim();
    if (req.body.name !== undefined) updates.name = String(req.body.name).trim();
    if (req.body.room_type_id !== undefined) updates.room_type_id = String(req.body.room_type_id).trim();
    if (req.body.description !== undefined) updates.description = String(req.body.description);
    if (req.body.bed_type !== undefined) updates.bed_type = String(req.body.bed_type).trim();
    if (req.body.featured !== undefined) updates.featured = Boolean(req.body.featured);

    if (req.body.price_per_night !== undefined) {
      const price = Number(req.body.price_per_night);
      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({ error: 'Price per night must be a valid non-negative number.' });
      }
      updates.price_per_night = price;
    }
    if (req.body.max_adults !== undefined) {
      const maxAdults = Number(req.body.max_adults);
      if (!Number.isInteger(maxAdults) || maxAdults < 1) {
        return res.status(400).json({ error: 'Maximum adults must be at least 1.' });
      }
      updates.max_adults = maxAdults;
    }
    if (req.body.max_children !== undefined) {
      const maxChildren = Number(req.body.max_children);
      if (!Number.isInteger(maxChildren) || maxChildren < 0) {
        return res.status(400).json({ error: 'Maximum children must be 0 or greater.' });
      }
      updates.max_children = maxChildren;
    }
    if (req.body.size_sqm !== undefined) {
      const sizeSqm = Number(req.body.size_sqm);
      if (!Number.isFinite(sizeSqm) || sizeSqm < 10) {
        return res.status(400).json({ error: 'Room size must be at least 10 sqm.' });
      }
      updates.size_sqm = sizeSqm;
    }
    if (req.body.status !== undefined) {
      if (!['available', 'maintenance', 'cleaning'].includes(req.body.status)) {
        return res.status(400).json({ error: 'Invalid room status.' });
      }
      updates.status = req.body.status;
    }

    db.rooms[idx] = { ...db.rooms[idx], ...updates };
    saveDb(db);
    res.json(db.rooms[idx]);
  });

  app.delete('/api/rooms/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
    const idx = db.rooms.findIndex((r: any) => r.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Room not found' });
    }
    db.rooms.splice(idx, 1);
    saveDb(db);
    res.json({ success: true });
  });

  // Bookings
  app.get('/api/bookings', requireAuth, (req: AuthedRequest, res: Response) => {
    const { status } = req.query;
    const authUser = req.authUser!;
    let list = db.bookings.map((b: any) => ({
      ...b,
      room: db.rooms.find((r: any) => r.id === b.room_id)
    }));

    if (authUser.role !== 'admin') {
      list = list.filter((b: any) => b.user_id === authUser.id);
    }
    if (status) {
      list = list.filter((b: any) => b.status === status);
    }

    res.json(list);
  });

  app.get('/api/bookings/:id', requireAuth, (req: AuthedRequest, res: Response) => {
    const booking = db.bookings.find((b: any) => b.id === req.params.id);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    const authUser = req.authUser!;
    if (authUser.role !== 'admin' && booking.user_id !== authUser.id) {
      return res.status(403).json({ error: 'Forbidden: You do not have access to this booking.' });
    }
    const fullBooking = {
      ...booking,
      room: db.rooms.find((r: any) => r.id === booking.room_id),
      payment: db.payments.find((p: any) => p.booking_id === booking.id)
    };
    res.json(fullBooking);
  });

  app.post('/api/bookings', (req: Request, res: Response) => {
    const { room_id, check_in_date, check_out_date, adults, children, guest_full_name, guest_email, guest_phone, special_requests } = req.body;

    const cleanName = typeof guest_full_name === 'string' ? guest_full_name.trim() : '';
    const cleanEmail = typeof guest_email === 'string' ? guest_email.trim() : '';
    const cleanPhone = typeof guest_phone === 'string' ? guest_phone.trim() : '';
    const checkInStr = typeof check_in_date === 'string' ? check_in_date.trim() : '';
    const checkOutStr = typeof check_out_date === 'string' ? check_out_date.trim() : '';

    if (!room_id || !cleanName || !cleanEmail || !cleanPhone || !checkInStr || !checkOutStr) {
      return res.status(400).json({ error: 'All required guest and date fields must be provided.' });
    }
    if (!EMAIL_RE.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please provide a valid guest email address.' });
    }

    const room = db.rooms.find((r: any) => r.id === room_id);
    if (!room) {
      return res.status(400).json({ error: 'Selected room does not exist' });
    }
    if (room.status !== 'available') {
      return res.status(400).json({ error: 'Selected room is currently unavailable for booking.' });
    }

    const checkIn = parseUtcDate(checkInStr);
    const checkOut = parseUtcDate(checkOutStr);
    if (!checkIn || !checkOut) {
      return res.status(400).json({ error: 'Invalid check-in or check-out date format (YYYY-MM-DD required).' });
    }

    if (checkInStr < getUtcTodayStr()) {
      return res.status(400).json({ error: 'Past dates cannot be booked.' });
    }
    if (checkOutStr <= checkInStr) {
      return res.status(400).json({ error: 'Check-out date must be after check-in date.' });
    }

    const adultsNum = adults === undefined ? 1 : Number(adults);
    const childrenNum = children === undefined ? 0 : Number(children);
    if (!Number.isInteger(adultsNum) || adultsNum < 1 || adultsNum > room.max_adults) {
      return res.status(400).json({ error: `Adults must be between 1 and ${room.max_adults} for this room.` });
    }
    if (!Number.isInteger(childrenNum) || childrenNum < 0 || childrenNum > room.max_children) {
      return res.status(400).json({ error: `Children must be between 0 and ${room.max_children} for this room.` });
    }

    // Overlap checking for active bookings
    const overlapping = db.bookings.find((b: any) =>
      b.room_id === room_id &&
      b.status !== 'cancelled' &&
      !(checkOutStr <= b.check_in_date || checkInStr >= b.check_out_date)
    );

    if (overlapping) {
      return res.status(400).json({ error: 'Selected room is already booked for these dates. Please choose different dates or another room.' });
    }

    const diffTime = checkOut.getTime() - checkIn.getTime();
    const total_nights = Math.round(diffTime / (1000 * 60 * 60 * 24));
    const price_per_night = room.price_per_night;
    const subtotal = total_nights * price_per_night;
    const tax_amount = Math.round(subtotal * 0.15 * 100) / 100; // 15% tax & resort fee
    const total_price = Math.round((subtotal + tax_amount) * 100) / 100;

    const booking_reference = 'LUXE-' + Math.floor(10000 + Math.random() * 90000);

    const authUser = getAuthUser(req);

    const newBooking: Booking = {
      id: 'booking-' + Date.now(),
      booking_reference,
      user_id: authUser ? authUser.id : 'user-guest',
      room_id,
      check_in_date: checkInStr,
      check_out_date: checkOutStr,
      adults: adultsNum,
      children: childrenNum,
      total_nights,
      price_per_night,
      tax_amount,
      total_price,
      status: 'pending',
      payment_status: 'unpaid',
      special_requests: typeof special_requests === 'string' ? special_requests.trim() : '',
      guest_full_name: cleanName,
      guest_email: cleanEmail,
      guest_phone: cleanPhone,
      created_at: new Date().toISOString()
    };

    db.bookings.push(newBooking);
    saveDb(db);
    res.status(201).json(newBooking);
  });

  app.put('/api/bookings/:id/status', requireAuth, (req: AuthedRequest, res: Response) => {
    const { status, payment_status } = req.body;
    const booking = db.bookings.find((b: any) => b.id === req.params.id);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    const authUser = req.authUser!;
    if (authUser.role !== 'admin') {
      if (booking.user_id !== authUser.id) {
        return res.status(403).json({ error: 'Forbidden: You can only update your own bookings.' });
      }
      if (status !== 'cancelled' || payment_status !== undefined) {
        return res.status(403).json({ error: 'Forbidden: Customers can only cancel their own bookings.' });
      }
    }
    const validStatuses = ['pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled'];
    const validPaymentStatuses = ['unpaid', 'paid', 'refunded', 'failed'];
    if (status) {
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid booking status.' });
      }
      booking.status = status;
    }
    if (payment_status && authUser.role === 'admin') {
      if (!validPaymentStatuses.includes(payment_status)) {
        return res.status(400).json({ error: 'Invalid payment status.' });
      }
      booking.payment_status = payment_status;
    }
    saveDb(db);
    res.json(booking);
  });

  // Payments / Stripe Checkout Session
  app.post('/api/payments/create-checkout-session', async (req: Request, res: Response) => {
    const { booking_id, success_url, cancel_url } = req.body;
    const booking = db.bookings.find((b: any) => b.id === booking_id);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const authUser = getAuthUser(req);
    if (booking.user_id && booking.user_id !== 'user-guest') {
      if (!authUser || (authUser.role !== 'admin' && authUser.id !== booking.user_id)) {
        return res.status(403).json({ error: 'Forbidden: You do not have permission to pay for this booking.' });
      }
    }
    if (booking.status === 'cancelled') {
      return res.status(400).json({ error: 'Cannot initiate payment for a cancelled booking.' });
    }
    if (booking.payment_status === 'paid') {
      return res.status(400).json({ error: 'This booking has already been paid.' });
    }

    const envOrigin = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
    const reqHost = req.get('host');
    const requestOrigin = reqHost ? `${req.protocol}://${reqHost}` : '';
    const primaryOrigin = envOrigin || requestOrigin;
    const allowedOrigins = new Set([envOrigin, requestOrigin].filter(Boolean));

    const defaultSuccessUrl = `${primaryOrigin}/payment-success?session_id={CHECKOUT_SESSION_ID}&booking_id=${encodeURIComponent(booking.id)}`;
    const defaultCancelUrl = `${primaryOrigin}/rooms`;
    const safeSuccessUrl = sanitizeRedirectUrl(success_url, defaultSuccessUrl, allowedOrigins, primaryOrigin);
    const safeCancelUrl = sanitizeRedirectUrl(cancel_url, defaultCancelUrl, allowedOrigins, primaryOrigin);

    if (!stripe) {
      // Test-mode fallback ONLY when STRIPE_SECRET_KEY is not configured
      const mockSessionId = 'cs_test_fallback_' + crypto.randomUUID();
      booking.status = 'confirmed';
      booking.payment_status = 'paid';
      db.payments.push({
        id: 'pay-' + Date.now(),
        booking_id: booking.id,
        stripe_session_id: mockSessionId,
        amount: booking.total_price,
        currency: 'usd',
        status: 'succeeded',
        created_at: new Date().toISOString()
      });
      saveDb(db);
      return res.json({
        url: `/payment-success?session_id=${encodeURIComponent(mockSessionId)}&booking_id=${encodeURIComponent(booking.id)}`,
        fallback: true
      });
    }

    try {
      const room = db.rooms.find((r: any) => r.id === booking.room_id);

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: room ? room.name : 'Luxe Hotel Room Booking',
                description: `Check-in: ${booking.check_in_date} to Check-out: ${booking.check_out_date} (${booking.total_nights} nights)`
              },
              unit_amount: Math.round(booking.total_price * 100)
            },
            quantity: 1
          }
        ],
        mode: 'payment',
        success_url: safeSuccessUrl,
        cancel_url: safeCancelUrl,
        metadata: {
          booking_id: booking.id,
          booking_reference: booking.booking_reference
        }
      } as any);

      db.payments.push({
        id: 'pay-' + Date.now(),
        booking_id: booking.id,
        stripe_session_id: session.id,
        amount: booking.total_price,
        currency: 'usd',
        status: 'pending',
        created_at: new Date().toISOString()
      });
      saveDb(db);

      res.json({ url: session.url, session_id: session.id });
    } catch (err: any) {
      console.error('Stripe checkout session creation failed:', err?.message || err);
      return res.status(502).json({ error: 'Unable to initialize Stripe checkout session. Please try again.' });
    }
  });

  // Verify payment or success endpoint
  app.post('/api/payments/verify', async (req: Request, res: Response) => {
    const { booking_id, session_id } = req.body;
    if (!booking_id) {
      return res.status(400).json({ error: 'booking_id is required.' });
    }
    const booking = db.bookings.find((b: any) => b.id === booking_id);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const authUser = getAuthUser(req);
    const isAuthorizedOwnerOrAdmin = Boolean(
      authUser && (authUser.role === 'admin' || authUser.id === booking.user_id)
    );

    if (booking.user_id && booking.user_id !== 'user-guest' && !isAuthorizedOwnerOrAdmin) {
      return res.status(403).json({ error: 'Forbidden: You do not have permission to verify this booking.' });
    }

    const sessionIdStr = typeof session_id === 'string' ? session_id.trim() : '';

    if (booking.payment_status === 'paid') {
      const hasMatchingSucceededPayment = Boolean(
        sessionIdStr &&
          db.payments.some(
            (p: any) =>
              p.booking_id === booking.id &&
              p.stripe_session_id === sessionIdStr &&
              p.status === 'succeeded'
          )
      );
      if (!isAuthorizedOwnerOrAdmin && !hasMatchingSucceededPayment) {
        return res.status(403).json({ error: 'Forbidden: Valid payment session_id is required to view verification.' });
      }
      return res.json({ success: true, booking });
    }

    if (!sessionIdStr) {
      return res.status(400).json({ error: 'session_id is required to verify payment.' });
    }

    if (stripe) {
      try {
        const session = await stripe.checkout.sessions.retrieve(sessionIdStr);
        if (session.payment_status !== 'paid' || session.metadata?.booking_id !== booking.id) {
          return res.status(400).json({ error: 'Stripe payment has not been completed for this booking.' });
        }
      } catch {
        return res.status(400).json({ error: 'Unable to verify Stripe payment session.' });
      }
    } else {
      const paymentRecord = db.payments.find(
        (p: any) => p.booking_id === booking_id && p.stripe_session_id === sessionIdStr
      );
      if (!paymentRecord) {
        return res.status(400).json({ error: 'Payment session not found for this booking.' });
      }
    }

    booking.status = 'confirmed';
    booking.payment_status = 'paid';

    const payment = db.payments.find((p: any) => p.booking_id === booking_id && p.stripe_session_id === sessionIdStr) ||
      db.payments.find((p: any) => p.booking_id === booking_id);
    if (payment) {
      payment.status = 'succeeded';
    } else {
      db.payments.push({
        id: 'pay-' + Date.now(),
        booking_id: booking.id,
        stripe_session_id: sessionIdStr,
        amount: booking.total_price,
        currency: 'usd',
        status: 'succeeded',
        created_at: new Date().toISOString()
      });
    }
    saveDb(db);
    res.json({ success: true, booking });
  });

  // Analytics (Admin only)
  app.get('/api/analytics', requireAdmin, (req: AuthedRequest, res: Response) => {
    const totalRooms = db.rooms.length;
    const confirmedBookings = db.bookings.filter((b: any) => b.status === 'confirmed' || b.status === 'checked_in');
    const pendingBookings = db.bookings.filter((b: any) => b.status === 'pending');
    const totalRevenue = db.payments
      .filter((p: any) => p.status === 'succeeded')
      .reduce((acc: number, p: any) => acc + Number(p.amount), 0);

    const occupancyRate = totalRooms > 0 ? Math.round((confirmedBookings.length / totalRooms) * 100) : 0;

    res.json({
      total_rooms: totalRooms,
      available_rooms: db.rooms.filter((r: any) => r.status === 'available').length,
      occupied_rooms: confirmedBookings.length,
      total_bookings: db.bookings.length,
      pending_bookings: pendingBookings.length,
      confirmed_bookings: confirmedBookings.length,
      total_revenue: totalRevenue,
      occupancy_rate: occupancyRate
    });
  });

  // Customers (Admin only, sanitized)
  app.get('/api/customers', requireAdmin, (req: AuthedRequest, res: Response) => {
    res.json(db.profiles.map(sanitizeUser));
  });

  // Payments list (Admin only)
  app.get('/api/payments', requireAdmin, (req: AuthedRequest, res: Response) => {
    const list = db.payments.map((p: any) => ({
      ...p,
      booking: db.bookings.find((b: any) => b.id === p.booking_id)
    }));
    res.json(list);
  });

  // Concierge & Luxury Experiences Requests
  app.get('/api/concierge-requests', requireAuth, (req: AuthedRequest, res: Response) => {
    const authUser = req.authUser!;
    let list = db.concierge_requests || [];
    if (authUser.role !== 'admin') {
      list = list.filter((r: any) => r.user_id === authUser.id);
    }
    res.json(list);
  });

  app.post('/api/concierge-requests', (req: Request, res: Response) => {
    const { experience_id, experience_title, package_option, preferred_date, preferred_time, guests, guest_name, guest_email, notes } = req.body;
    const cleanName = typeof guest_name === 'string' ? guest_name.trim() : '';
    const cleanEmail = typeof guest_email === 'string' ? guest_email.trim() : '';
    const cleanDate = typeof preferred_date === 'string' ? preferred_date.trim() : '';
    if (!experience_id || !experience_title || !cleanDate || !cleanName || !cleanEmail) {
      return res.status(400).json({ error: 'Please complete all required reservation fields.' });
    }
    if (!EMAIL_RE.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!parseUtcDate(cleanDate)) {
      return res.status(400).json({ error: 'Invalid preferred date format.' });
    }
    const guestsNum = guests === undefined ? 2 : Number(guests);
    if (!Number.isInteger(guestsNum) || guestsNum < 1 || guestsNum > 20) {
      return res.status(400).json({ error: 'Guest count must be between 1 and 20.' });
    }
    if (!Array.isArray(db.concierge_requests)) {
      db.concierge_requests = [];
    }
    const authUser = getAuthUser(req);
    const newRequest = {
      id: 'exp-' + Date.now(),
      reference: 'LUXE-EXP-' + Math.floor(10000 + Math.random() * 90000),
      user_id: authUser ? authUser.id : 'user-guest',
      experience_id: String(experience_id),
      experience_title: String(experience_title),
      package_option: String(package_option || 'Standard Luxury Experience'),
      preferred_date: cleanDate,
      preferred_time: String(preferred_time || '19:00'),
      guests: guestsNum,
      guest_name: cleanName,
      guest_email: cleanEmail,
      notes: String(notes || ''),
      status: 'pending',
      created_at: new Date().toISOString()
    };
    db.concierge_requests.unshift(newRequest);
    saveDb(db);
    res.status(201).json(newRequest);
  });

  app.put('/api/concierge-requests/:id/status', requireAdmin, (req: AuthedRequest, res: Response) => {
    const { status } = req.body;
    const valid = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!valid.includes(status)) {
      return res.status(400).json({ error: 'Invalid concierge request status.' });
    }
    const item = (db.concierge_requests || []).find((r: any) => r.id === req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Concierge request not found' });
    }
    item.status = status;
    saveDb(db);
    res.json(item);
  });

  // Authentication & Admin Security Endpoints
  app.get('/api/auth/admin-status', (req: Request, res: Response) => {
    res.json({
      configured: isAdminConfigured(),
      envManaged: Boolean(getEnvAdminPasscode()),
      adminEmail: 'admin@luxehotel.com'
    });
  });

  app.post('/api/auth/admin-setup', (req: Request, res: Response) => {
    if (isAdminConfigured()) {
      return res.status(409).json({ error: 'Admin password has already been configured.' });
    }
    const { password } = req.body;
    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ error: 'Admin password must be at least 8 characters long.' });
    }

    let adminUser = db.profiles.find((p: UserProfile) => p.role === 'admin');
    if (!adminUser) {
      adminUser = {
        id: 'user-admin',
        email: 'admin@luxehotel.com',
        full_name: 'Arthur Pendelton (Admin)',
        phone: '+1 (555) 000-LUXE',
        role: 'admin',
        created_at: new Date().toISOString()
      };
      db.profiles.push(adminUser);
    }

    db.admin_password_hash = hashPassword(password);
    saveDb(db);
    res.status(201).json({ user: sanitizeUser(adminUser), token: signToken(adminUser) });
  });

  app.post('/api/auth/change-admin-password', requireAdmin, (req: AuthedRequest, res: Response) => {
    if (getEnvAdminPasscode()) {
      return res.status(400).json({ error: 'Admin password is managed by the ADMIN_PASSCODE environment secret.' });
    }
    const { current_password, new_password } = req.body;
    if (typeof current_password !== 'string' || !verifyPassword(current_password, db.admin_password_hash)) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }
    if (typeof new_password !== 'string' || new_password.length < 8) {
      return res.status(400).json({ error: 'New admin password must be at least 8 characters long.' });
    }
    db.admin_password_hash = hashPassword(new_password);
    saveDb(db);
    res.json({ success: true });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res: Response) => {
    res.json({ user: req.authUser });
  });

  app.post('/api/auth/demo-customer', (req: Request, res: Response) => {
    const demoUser = db.profiles.find((p: UserProfile) => p.id === 'user-demo-1' && p.role === 'customer');
    if (!demoUser) {
      return res.status(404).json({ error: 'Demo customer profile unavailable.' });
    }
    res.json({ user: sanitizeUser(demoUser), token: signToken(demoUser) });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, password } = req.body;
    if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const normalizedEmail = email.trim().toLowerCase();
    const user = db.profiles.find((p: UserProfile) => p.email.toLowerCase() === normalizedEmail);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (user.role === 'admin' || normalizedEmail === 'admin@luxehotel.com') {
      if (!isAdminConfigured()) {
        return res.status(403).json({
          error: 'Admin password is not set yet. Complete the first-time admin setup first.',
          needsAdminSetup: true
        });
      }
      const envPasscode = getEnvAdminPasscode();
      const valid = envPasscode
        ? timingSafeEqualStr(password, envPasscode)
        : verifyPassword(password, db.admin_password_hash);
      if (!valid) {
        return res.status(401).json({ error: 'Invalid administrator credentials.' });
      }
      return res.json({ user: sanitizeUser(user), token: signToken(user) });
    }

    if (!user.password_hash) {
      return res.status(401).json({ error: 'Please create a new account or use Demo Customer access.' });
    }
    if (!verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    res.json({ user: sanitizeUser(user), token: signToken(user) });
  });

  app.post('/api/auth/register', (req: Request, res: Response) => {
    const { email, full_name, phone, password } = req.body;
    const trimmedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!trimmedEmail || !EMAIL_RE.test(trimmedEmail) || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ error: 'Valid email and password (at least 6 characters) are required.' });
    }
    const existing = db.profiles.find((p: UserProfile) => p.email.toLowerCase() === trimmedEmail);
    if (existing) {
      return res.status(400).json({ error: 'Email already registered.' });
    }
    const newUser: UserProfile = {
      id: 'user-' + Date.now(),
      email: trimmedEmail,
      full_name: String(full_name || trimmedEmail.split('@')[0]).trim(),
      phone: String(phone || '').trim(),
      role: 'customer',
      password_hash: hashPassword(password),
      created_at: new Date().toISOString()
    };
    db.profiles.push(newUser);
    saveDb(db);
    res.status(201).json({ user: sanitizeUser(newUser), token: signToken(newUser) });
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
    console.error('Unhandled server error:', err);
    if (err?.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Invalid JSON request payload.' });
    }
    if (req.path.startsWith('/api/')) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
    res.status(500).send('Internal Server Error');
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    // Vite middleware for development
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  }

  const port = process.env.NODE_ENV === 'production' ? Number(process.env.PORT || 3000) : 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Luxe Hotel server running on http://localhost:${port}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
});
