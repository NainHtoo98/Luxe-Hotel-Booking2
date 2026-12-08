import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { X, Lock, Mail, User, Phone, ShieldCheck, KeyRound } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: 'login' | 'register' | 'admin-setup';
  prefillEmail?: string;
}

export function AuthModal({ isOpen, onClose, defaultMode = 'login', prefillEmail = '' }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'admin-setup'>(defaultMode);
  const [email, setEmail] = useState(prefillEmail);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const { login, register, setupAdminPassword, quickLoginCustomer, adminStatus, isLoading } = useAuth();

  useEffect(() => {
    if (isOpen) {
      setMode(defaultMode);
      setEmail(prefillEmail || (defaultMode === 'admin-setup' ? 'admin@luxehotel.com' : ''));
      setPassword('');
      setConfirmPassword('');
      setError('');
      setSuccessMsg('');
    }
  }, [isOpen, defaultMode, prefillEmail]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    try {
      if (mode === 'admin-setup') {
        if (password.length < 8) {
          setError('Admin စကားဝှက်သည် အနည်းဆုံး စာလုံး ၈ လုံး ရှိရပါမည်။');
          return;
        }
        if (password !== confirmPassword) {
          setError('စကားဝှက်နှစ်ခု တူညီမှု မရှိပါ။');
          return;
        }
        await setupAdminPassword(password);
        setSuccessMsg('Admin စကားဝှက် သတ်မှတ်ပြီး ဝင်ရောက်ပြီးပါပြီ!');
      } else if (mode === 'login') {
        await login(email, password);
        setSuccessMsg('အကောင့်ဝင်ရောက်မှု အောင်မြင်ပါသည်!');
      } else {
        if (password.length < 6) {
          setError('စကားဝှက်သည် အနည်းဆုံး စာလုံး ၆ လုံး ရှိရပါမည်။');
          return;
        }
        await register(email, fullName, password, phone);
        setSuccessMsg('အကောင့်အသစ် ဖန်တီးပြီးပါပြီ!');
      }
      setTimeout(() => {
        onClose();
      }, 450);
    } catch (err: any) {
      if (err?.needsAdminSetup) {
        setMode('admin-setup');
        setPassword('');
        setConfirmPassword('');
        setError('ပထမဆုံးအကြိမ် ပြင်ဆင်ရန် လိုအပ်ပါသည် — အောက်တွင် လုံခြုံသော Admin စကားဝှက် သတ်မှတ်ပါ။');
        return;
      }
      if (err?.needsRegistration) {
        setMode('register');
        setError('ဤအကောင့်အတွက် စကားဝှက် မသတ်မှတ်ရသေးပါ။ အောက်တွင် အကောင့်ဖွင့်ခြင်းကို အပြီးသတ်ပါ။');
        return;
      }
      setError(err.message || 'အကောင့်ဝင်ရောက်မှု မအောင်မြင်ပါ');
    }
  };

  const handleDemoCustomer = async () => {
    setError('');
    try {
      await quickLoginCustomer();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Demo အကောင့် ဝင်ရောက်၍ မရပါ');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md bg-[#172B35] text-[#F8F7F4] rounded-2xl shadow-2xl border border-[#C5A572]/30 overflow-hidden p-8">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-[#F8F7F4]/70 hover:text-[#C5A572] transition cursor-pointer"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="text-center mb-6">
          <span className="text-[#C5A572] tracking-wider text-xs font-semibold">
            {mode === 'admin-setup' ? 'လုံခြုံရေး စနစ် ပြင်ဆင်ခြင်း' : 'Luxe Hotel နှင့် အပန်းဖြေစခန်းများ'}
          </span>
          <h2 className="text-2xl font-serif mt-1 font-bold text-white leading-[1.4]">
            {mode === 'admin-setup'
              ? 'Admin စကားဝှက် သတ်မှတ်ရန်'
              : mode === 'login'
              ? 'ပြန်လည် ကြိုဆိုပါသည်'
              : 'အကောင့်အသစ် ဖွင့်ရန်'}
          </h2>
          <p className="text-sm text-[#F8F7F4]/75 mt-1 leading-[1.7]">
            {mode === 'admin-setup'
              ? 'admin@luxehotel.com အတွက် ကိုယ်ပိုင်စကားဝှက် သတ်မှတ်ပြီး စီမံခန့်ခွဲမှုဝင်ခွင့် ရယူပါ။'
              : mode === 'login'
              ? 'သင်၏ ကြိုတင်မှာယူမှုများနှင့် အချက်အလက်များ ကြည့်ရှုရန် အကောင့်ဝင်ပါ'
              : 'အထူးအဖွဲ့ဝင် အခွင့်အရေးများ ရယူရန် စာရင်းသွင်းပါ'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-500 text-red-200 text-xs rounded-lg leading-[1.6]">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 bg-green-500/20 border border-green-500 text-green-200 text-xs rounded-lg leading-[1.6]">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs text-[#C5A572] mb-1">အမည်အပြည့်အစုံ</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-[#C5A572]/70" />
                  <input
                    type="text"
                    required
                    placeholder="ဥပမာ - ဦးအောင်ကျော် / Daw Hla Hla"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-black/30 border border-[#C5A572]/30 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-[#C5A572]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#C5A572] mb-1">ဖုန်းနံပါတ်</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 w-4 h-4 text-[#C5A572]/70" />
                  <input
                    type="tel"
                    placeholder="09 000 000 000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-black/30 border border-[#C5A572]/30 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-[#C5A572]"
                  />
                </div>
              </div>
            </>
          )}

          {mode === 'admin-setup' ? (
            <div className="p-3 bg-black/25 border border-[#C5A572]/25 rounded-lg flex items-center gap-2.5 text-xs text-white/80">
              <ShieldCheck className="w-4 h-4 text-[#C5A572] shrink-0" />
              <span>Admin အကောင့်: <strong className="text-white">{adminStatus?.adminEmail || 'admin@luxehotel.com'}</strong></span>
            </div>
          ) : (
            <div>
              <label className="block text-xs text-[#C5A572] mb-1">အီးမေးလ်လိပ်စာ</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-[#C5A572]/70" />
                <input
                  type="email"
                  required
                  placeholder="guest@luxehotel.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-black/30 border border-[#C5A572]/30 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-[#C5A572]"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs text-[#C5A572] mb-1">
              {mode === 'admin-setup' ? 'Admin စကားဝှက်အသစ် (အနည်းဆုံး ၈ လုံး)' : 'စကားဝှက်'}
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 w-4 h-4 text-[#C5A572]/70" />
              <input
                type="password"
                required
                minLength={mode === 'admin-setup' ? 8 : 6}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-black/30 border border-[#C5A572]/30 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-[#C5A572]"
              />
            </div>
          </div>

          {mode === 'admin-setup' && (
            <div>
              <label className="block text-xs text-[#C5A572] mb-1">Admin စကားဝှက် ထပ်မံအတည်ပြုရန်</label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-3 w-4 h-4 text-[#C5A572]/70" />
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-black/30 border border-[#C5A572]/30 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-[#C5A572]"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-[#C5A572] hover:bg-[#b0905d] text-[#172B35] font-semibold rounded-lg transition text-xs cursor-pointer disabled:opacity-60"
          >
            {isLoading
              ? 'ခေတ္တစောင့်ဆိုင်းပါ...'
              : mode === 'admin-setup'
              ? 'Admin စကားဝှက်သတ်မှတ်ပြီး ဝင်ရောက်မည်'
              : mode === 'login'
              ? 'အကောင့်ဝင်ရန်'
              : 'အကောင့်အသစ် ဖန်တီးရန်'}
          </button>
        </form>

        {mode === 'login' && (
          <div className="mt-6 pt-5 border-t border-white/10 flex flex-col gap-2">
            <p className="text-center text-xs text-white/60">ဧည့်သည်အဖြစ် အစမ်းကြည့်ရှုရန်:</p>
            <button
              type="button"
              onClick={handleDemoCustomer}
              className="w-full py-2 px-3 bg-white/5 hover:bg-white/10 text-xs text-[#C5A572] border border-[#C5A572]/30 rounded-lg transition text-center cursor-pointer"
            >
              Demo ဧည့်သည်အကောင့်ဖြင့် ဝင်ရောက်ရန်
            </button>
          </div>
        )}

        <div className="mt-4 text-center flex items-center justify-center gap-4">
          {mode === 'admin-setup' ? (
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className="text-xs text-[#C5A572] hover:underline cursor-pointer"
            >
              သတ်မှတ်ပြီးသားဖြစ်ပါက အကောင့်ဝင်ရန်
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setError('');
              }}
              className="text-xs text-[#C5A572] hover:underline cursor-pointer"
            >
              {mode === 'login' ? 'အကောင့်မရှိသေးပါက အသစ်ဖွင့်ရန်' : 'အကောင့်ရှိပြီးသားဖြစ်ပါက ဝင်ရောက်ရန်'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
