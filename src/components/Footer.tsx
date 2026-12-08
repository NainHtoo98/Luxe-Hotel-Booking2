import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Hotel, Mail, Phone, MapPin, Award, Clock, X } from 'lucide-react';
import { ExperienceModal } from './ExperienceModal';
import { ExperienceId } from '../data/experiences';
import { api } from '../services/api';
import { HotelSettings } from '../types';

export function Footer() {
  const [activeExperience, setActiveExperience] = useState<ExperienceId | null>(null);
  const [activePolicy, setActivePolicy] = useState<'privacy' | 'terms' | 'cancellation' | null>(null);
  const [settings, setSettings] = useState<HotelSettings | null>(null);

  useEffect(() => {
    api.getSettings().then(setSettings).catch(() => {});
  }, []);

  const policyContent = {
    privacy: {
      title: 'ကိုယ်ရေးအချက်အလက် မူဝါဒ',
      body: 'Luxe Hotel & Resorts သည် သင်၏ ကိုယ်ရေးအချက်အလက် လုံခြုံမှုကို အလေးထားပါသည်။ ဧည့်သည်တော် မှတ်တမ်းများ၊ အခန်းကြိုတင်မှာယူမှု ဦးစားပေးချက်များနှင့် ဆက်သွယ်ရန် အချက်အလက်များကို လုံခြုံစွာ ကာကွယ်ထားပြီး ဧည့်ဝတ်ကျေပွန်မှု ဝန်ဆောင်မှုများ ပေးအပ်ရန်အတွက်သာ အသုံးပြုပါသည်။'
    },
    terms: {
      title: 'ဝန်ဆောင်မှု စည်းကမ်းချက်များ',
      body: 'Stripe မှတစ်ဆင့် ငွေပေးချေမှု အတည်ပြုပြီးသည်နှင့် အခန်းကြိုတင်မှာယူမှုကို အာမခံပေးပါသည်။ ပုံမှန် Check-in အချိန်မှာ ညနေ ၃:၀၀ နာရီ ဖြစ်ပြီး Check-out အချိန်မှာ နံနက် ၁၁:၀၀ နာရီ ဖြစ်ပါသည်။ စောစီးစွာ ဝင်ရောက်ခြင်း သို့မဟုတ် နောက်ကျမှ ထွက်ခွာခြင်းအတွက် ၂၄ နာရီ Concierge စားပွဲသို့ ဆက်သွယ်စီစဉ်နိုင်ပါသည်။'
    },
    cancellation: {
      title: 'ပယ်ဖျက်ခြင်း မူဝါဒ',
      body: settings?.cancellation_policy || 'Check-in မတိုင်မီ ၄၈ နာရီအလိုအထိ အခမဲ့ ပယ်ဖျက်နိုင်ပါသည်။ ထို့နောက်ပိုင်း ပယ်ဖျက်ပါက ပထမည အခန်းခ ကျသင့်မည်ဖြစ်ပါသည်။'
    }
  };

  return (
    <>
      <footer className="bg-[#172B35] text-[#F8F7F4] border-t border-[#C5A572]/20 pt-16 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
            {/* Brand Info */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#C5A572] flex items-center justify-center text-[#172B35]">
                  <Hotel className="w-5 h-5" />
                </div>
                <span className="font-serif text-xl tracking-wider font-bold text-white">
                  {settings?.hotel_name ? settings.hotel_name.toUpperCase() : 'LUXE HOTEL'}
                </span>
              </div>
              <p className="text-sm text-[#F8F7F4]/75 leading-[1.85]">
                Beverly Hills တွင် အချိန်ကာလမရွေး ခမ်းနားထည်ဝါမှုနှင့် ပြိုင်ဘက်ကင်း ဇိမ်ခံမှုတို့၏ ပြယုဂ်တစ်ခုဖြစ်ပါသည်။ ကမ္ဘာ့အဆင့်မီ ဧည့်ဝတ်ကျေပွန်မှု၊ အဆင့်မြင့် စားသောက်ဖွယ်ရာများနှင့် အထူးဖန်တီးထားသော နားခိုရာအခန်းများကို ဝန်ဆောင်မှုပေးလျက်ရှိပါသည်။
              </p>
              <div className="flex items-center gap-2 text-[#C5A572] text-xs">
                <Award className="w-4 h-4" /> <span>Forbes ကြယ် ၅ ပွင့်ဆု ရရှိထားသော ဟိုတယ်</span>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-serif text-lg text-[#C5A572] mb-4">အမြန်လင့်ခ်များ</h4>
              <ul className="space-y-2.5 text-sm text-[#F8F7F4]/80">
                <li><Link to="/" className="hover:text-[#C5A572] transition">ပင်မစာမျက်နှာ</Link></li>
                <li><Link to="/rooms" className="hover:text-[#C5A572] transition">အခန်းများနှင့် Suite များ</Link></li>
                <li><Link to="/rooms?featured=true" className="hover:text-[#C5A572] transition">အထူးရွေးချယ်ထားသော Penthouse များ</Link></li>
                <li><Link to="/dashboard" className="hover:text-[#C5A572] transition">ကျွန်ုပ်၏ ကြိုတင်မှာယူမှုများ</Link></li>
                <li><Link to="/admin" className="hover:text-[#C5A572] transition">စီမံခန့်ခွဲသူ ပေါ်တယ်</Link></li>
              </ul>
            </div>

            {/* Amenities & Dining */}
            <div>
              <h4 className="font-serif text-lg text-[#C5A572] mb-4">ဇိမ်ခံ ဝန်ဆောင်မှုများ</h4>
              <ul className="space-y-2.5 text-sm text-[#F8F7F4]/80">
                {[
                  { id: 'dining' as ExperienceId, label: 'Michelin Star အဆင့်မြင့် စားသောက်ခန်း' },
                  { id: 'spa' as ExperienceId, label: 'Luxe Spa နှင့် ကျန်းမာရေး အပန်းဖြေစခန်း' },
                  { id: 'pool' as ExperienceId, label: 'ခေါင်မိုးထပ် Infinity ရေကူးကန်' },
                  { id: 'chauffeur' as ExperienceId, label: 'ကိုယ်ပိုင်ယာဉ်မောင်းနှင့် လေဆိပ်အကြိုအပို့' },
                  { id: 'butler' as ExperienceId, label: '၂၄ နာရီ Concierge နှင့် Butler ဝန်ဆောင်မှု' }
                ].map(item => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setActiveExperience(item.id)}
                      className="hover:text-[#C5A572] transition cursor-pointer text-left"
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Information */}
            <div className="space-y-4">
              <h4 className="font-serif text-lg text-[#C5A572]">Concierge ဆက်သွယ်ရန်</h4>
              <div className="space-y-3 text-sm text-[#F8F7F4]/80">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#C5A572] shrink-0 mt-1" />
                  <span>{settings?.address || '100 Grand Avenue, Beverly Hills, CA 90210'}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#C5A572] shrink-0" />
                  <span>{settings?.phone || '+1 (800) 555-LUXE'}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#C5A572] shrink-0" />
                  <span>{settings?.email || 'concierge@luxehotel.com'}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-[#C5A572] shrink-0" />
                  <span>Check-in: ညနေ ၃:၀၀ | Check-out: နံနက် ၁၁:၀၀</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between text-xs text-[#F8F7F4]/60">
            <p>&copy; {new Date().getFullYear()} {settings?.hotel_name || 'Luxe Hotel & Resorts'}. မူပိုင်ခွင့်အားလုံး ထိန်းသိမ်းထားသည်။</p>
            <div className="flex gap-6 mt-4 md:mt-0">
              <button type="button" onClick={() => setActivePolicy('privacy')} className="hover:text-[#C5A572] cursor-pointer">ကိုယ်ရေးအချက်အလက် မူဝါဒ</button>
              <button type="button" onClick={() => setActivePolicy('terms')} className="hover:text-[#C5A572] cursor-pointer">ဝန်ဆောင်မှု စည်းကမ်းချက်များ</button>
              <button type="button" onClick={() => setActivePolicy('cancellation')} className="hover:text-[#C5A572] cursor-pointer">ပယ်ဖျက်ခြင်း မူဝါဒ</button>
            </div>
          </div>
        </div>
      </footer>

      <ExperienceModal experienceId={activeExperience} onClose={() => setActiveExperience(null)} />

      {activePolicy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white text-[#252525] rounded-3xl shadow-2xl max-w-md w-full p-8 border border-[#C5A572]/30 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl font-bold text-[#172B35] leading-[1.4]">{policyContent[activePolicy].title}</h3>
              <button type="button" onClick={() => setActivePolicy(null)} className="text-[#252525]/50 hover:text-[#172B35] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[#252525]/80 leading-[1.85]">{policyContent[activePolicy].body}</p>
            <button
              type="button"
              onClick={() => setActivePolicy(null)}
              className="w-full py-2.5 bg-[#172B35] text-[#C5A572] rounded-xl text-xs font-semibold cursor-pointer"
            >
              ပိတ်ရန်
            </button>
          </div>
        </div>
      )}
    </>
  );
}
