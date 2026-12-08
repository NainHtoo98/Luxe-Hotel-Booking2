import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Room } from '../types';
import { Search, Calendar, Users, Star, ArrowRight, ShieldCheck, Coffee, Sparkles, Waves, Car } from 'lucide-react';
import { ExperienceModal } from '../components/ExperienceModal';
import { ExperienceId } from '../data/experiences';

export function HomePage() {
  const [featuredRooms, setFeaturedRooms] = useState<Room[]>([]);
  const [activeExperience, setActiveExperience] = useState<ExperienceId | null>(null);
  const [checkIn, setCheckIn] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [checkOut, setCheckOut] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 4);
    return d.toISOString().split('T')[0];
  });
  const [adults, setAdults] = useState('2');
  const navigate = useNavigate();

  useEffect(() => {
    api.getRooms({ featured: true })
      .then(data => setFeaturedRooms(data))
      .catch(err => console.error(err));
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/rooms?check_in=${checkIn}&check_out=${checkOut}&adults=${adults}`);
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#252525]">
      {/* Hero Section */}
      <section className="relative h-[90vh] min-h-[650px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=1920" 
            alt="Luxe Hotel Exterior" 
            className="w-full h-full object-cover brightness-[0.65] scale-105 animate-pulse duration-[10000ms]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#172B35]/90 via-[#172B35]/40 to-transparent" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center mt-[-60px]">
          <span className="text-[#C5A572] tracking-[0.15em] text-sm font-semibold mb-3 block">
            သုခဘုံသို့ ကြိုဆိုပါသည်
          </span>
          <h1 className="text-4xl md:text-6xl font-serif text-white font-bold tracking-tight mb-6 leading-[1.3]">
            အချိန်ကာလမရွေး ခမ်းနားထည်ဝါမှုနှင့် <br />ပြိုင်ဘက်ကင်း ဇိမ်ခံမှု
          </h1>
          <p className="text-base md:text-lg text-[#F8F7F4]/90 max-w-2xl mx-auto font-light mb-10 leading-[1.85]">
            Beverly Hills ၏ အချက်အချာနေရာတွင် ကျယ်ပြန့်လှပသော ပင်လယ်ပြင်မြင်ကွင်းများနှင့် ၂၄ နာရီ ကိုယ်ပိုင် Butler ဝန်ဆောင်မှုတို့ဖြင့် ကြယ် ၅ ပွင့်အဆင့် အပန်းဖြေနေထိုင်မှုကို ခံစားလိုက်ပါ။
          </p>

          {/* Room Search Bar Widget */}
          <form 
            onSubmit={handleSearch}
            className="bg-white/95 backdrop-blur-md p-4 md:p-6 rounded-2xl shadow-2xl max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-4 text-left border border-[#C5A572]/30"
          >
            <div>
              <label className="block text-xs text-[#172B35]/75 font-semibold mb-1">အခန်းဝင်ရောက်မည့်ရက်</label>
              <div className="flex items-center gap-2 bg-[#F8F7F4] border border-[#172B35]/10 rounded-xl px-3 py-2.5">
                <Calendar className="w-4 h-4 text-[#C5A572]" />
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full bg-transparent text-sm focus:outline-none text-[#252525]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#172B35]/75 font-semibold mb-1">အခန်းထွက်ခွာမည့်ရက်</label>
              <div className="flex items-center gap-2 bg-[#F8F7F4] border border-[#172B35]/10 rounded-xl px-3 py-2.5">
                <Calendar className="w-4 h-4 text-[#C5A572]" />
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full bg-transparent text-sm focus:outline-none text-[#252525]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#172B35]/75 font-semibold mb-1">ဧည့်သည်ဦးရေ</label>
              <div className="flex items-center gap-2 bg-[#F8F7F4] border border-[#172B35]/10 rounded-xl px-3 py-2.5">
                <Users className="w-4 h-4 text-[#C5A572]" />
                <select
                  value={adults}
                  onChange={(e) => setAdults(e.target.value)}
                  className="w-full bg-transparent text-sm focus:outline-none text-[#252525]"
                >
                  <option value="1">လူကြီး ၁ ဦး</option>
                  <option value="2">လူကြီး ၂ ဦး</option>
                  <option value="3">လူကြီး ၃ ဦး</option>
                  <option value="4">လူကြီး ၄ ဦး / မိသားစု</option>
                </select>
              </div>
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="w-full h-[45px] bg-[#172B35] hover:bg-[#1f3744] text-[#C5A572] font-semibold rounded-xl transition flex items-center justify-center gap-2 text-xs shadow-lg cursor-pointer"
              >
                <Search className="w-4 h-4" /> အခန်းရရှိနိုင်မှု စစ်ဆေးရန်
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Hotel Introduction */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-6">
            <span className="text-[#C5A572] tracking-[0.12em] text-xs font-semibold">Luxe ၏ ထူးခြားသော အတွေ့အကြုံ</span>
            <h2 className="text-3xl md:text-5xl font-serif text-[#9A773E] font-bold leading-[1.35]">
              ခမ်းနားထည်ဝါမှုနှင့် ပြိုင်ဘက်ကင်း ဧည့်ဝတ်ကျေပွန်မှုတို့ ဆုံစည်းရာ
            </h2>
            <p className="text-[#172B35]/90 leading-[1.9] font-normal text-base md:text-lg">
              ဆယ်စုနှစ် သုံးခုကျော်တိုင်အောင် Luxe Hotel &amp; Resorts သည် ဗိသုကာလက်ရာမြောက်ပြီး သပ်ရပ်ခမ်းနားသည့် နားခိုရာတစ်ခုအဖြစ် ရပ်တည်လာခဲ့ပါသည်။ အခန်းတွဲ (Suite) တိုင်းကို ပြည့်ဝသော အေးချမ်းတည်ငြိမ်မှုနှင့် အထူးကဲဆုံး သက်သောင့်သက်သာရှိမှုတို့ကို ပေးစွမ်းနိုင်ရန် ကမ္ဘာကျော် အတွင်းပိုင်းအလှဆင် ဒီဇိုင်နာများက အသေးစိတ် ဂရုတစိုက် ဖန်တီးပုံဖော်ထားပါသည်။
            </p>
            <div className="grid grid-cols-2 gap-6 pt-4">
              <div className="border-l-2 border-[#C5A572] pl-4">
                <h4 className="font-serif text-3xl font-bold text-[#172B35]">၃၅+</h4>
                <p className="text-sm text-[#252525]/75 mt-1 leading-[1.6]">ဇိမ်ခံ Suite နှင့် Penthouse အခန်းများ</p>
              </div>
              <div className="border-l-2 border-[#C5A572] pl-4">
                <h4 className="font-serif text-3xl font-bold text-[#172B35]">ကြယ် ၅ ပွင့်</h4>
                <p className="text-sm text-[#252525]/75 mt-1 leading-[1.6]">Forbes ဆုတံဆိပ်ရ အဆင့်အတန်း</p>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 bg-[#C5A572]/20 rounded-3xl transform rotate-3" />
            <img 
              src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=1000" 
              alt="Luxe Interior Suite" 
              className="relative rounded-2xl shadow-2xl w-full h-[420px] object-cover"
            />
          </div>
        </div>
      </section>

      {/* Featured Rooms */}
      <section className="py-20 bg-[#172B35] text-[#F8F7F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <span className="text-[#C5A572] uppercase tracking-widest text-xs font-semibold">အထူးခမ်းနားသော အခန်းများ</span>
              <h2 className="text-3xl md:text-5xl font-serif font-bold mt-2 leading-[1.35]">အထူးရွေးချယ်ထားသော Suite နှင့် Penthouse များ</h2>
            </div>
            <button 
              onClick={() => navigate('/rooms')}
              className="mt-4 md:mt-0 flex items-center gap-2 text-[#C5A572] hover:text-white transition font-medium text-sm tracking-wider uppercase group cursor-pointer"
            >
              အခန်းအားလုံး ကြည့်ရှုရန် <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredRooms.slice(0, 3).map((room) => {
              const primaryImg = room.images?.find(i => i.is_primary)?.image_url || room.images?.[0]?.image_url || 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&q=80&w=1200';
              return (
                <div 
                  key={room.id}
                  onClick={() => navigate(`/rooms/${room.id}`)}
                  className="bg-[#1f3744] rounded-2xl overflow-hidden shadow-xl border border-[#C5A572]/20 hover:border-[#C5A572] transition cursor-pointer group flex flex-col"
                >
                  <div className="relative h-64 overflow-hidden">
                    <img 
                      src={primaryImg} 
                      alt={room.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute top-4 right-4 bg-[#172B35]/90 backdrop-blur-md px-3 py-1 rounded-full text-xs text-[#C5A572] border border-[#C5A572]/30 font-semibold">
                      ${room.price_per_night} / ည
                    </div>
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-serif text-xl font-bold text-white group-hover:text-[#C5A572] transition leading-[1.4]">{room.name}</h3>
                      <p className="text-sm text-white/75 mt-2 line-clamp-3 font-light leading-[1.75]">{room.description}</p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-white/80">
                      <span>အများဆုံး ဧည့်သည် {room.max_adults} ဦး • {room.size_sqm} m²</span>
                      <span className="text-[#C5A572] font-semibold flex items-center gap-1">အသေးစိတ် ကြည့်ရှုရန် <ArrowRight className="w-3 h-3" /></span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Facilities Section */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-[#C5A572] uppercase tracking-widest text-xs font-semibold">ကမ္ဘာ့အဆင့်မီ ဝန်ဆောင်မှုနှင့် အဆောက်အအုံများ</span>
          <h2 className="text-3xl md:text-5xl font-serif text-[#172B35] font-bold mt-2 leading-[1.35]">သင်၏ အမြင့်ဆုံး စိတ်ကျေနပ်ပျော်ရွှင်မှုအတွက် ဖန်တီးထားပါသည်</h2>
          <p className="text-sm text-[#252525]/75 mt-3 font-light leading-[1.8]">အသေးစိတ်အချက်အလက်များ ကြည့်ရှုရန်နှင့် ကြိုတင်မှာယူရန် အောက်ပါ ဝန်ဆောင်မှုတစ်ခုခုကို ရွေးချယ်နှိပ်ပါ။</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {[
            { id: 'dining' as ExperienceId, title: 'Michelin Star အဆင့်မြင့် စားသောက်ခန်း', desc: 'ကမ္ဘာ့အဆင့်မီ စားဖိုမှူးကြီးများ၏ လက်ရာမြောက် အထူးဟင်းလျာများကို သုံးဆောင်ခံစားပါ။', icon: Coffee },
            { id: 'spa' as ExperienceId, title: 'Luxe Spa နှင့် အပန်းဖြေစခန်း', desc: 'စိတ်နှင့်ခန္ဓာ လန်းဆန်းတက်ကြွစေရန် အထူးနှိပ်နယ်ကုထုံးနှင့် Spa ဝန်ဆောင်မှုများ ခံစားပါ။', icon: Sparkles },
            { id: 'pool' as ExperienceId, title: 'ခေါင်မိုးထပ် Infinity ရေကူးကန်', desc: 'Beverly Hills မြို့ပြရှုခင်းများကို ကြည့်ရှုရင်း ခေါင်မိုးထပ်ရေကူးကန်တွင် အပန်းဖြေပါ။', icon: Waves },
            { id: 'chauffeur' as ExperienceId, title: 'ကိုယ်ပိုင်ယာဉ်မောင်းနှင့် အကြိုအပို့', desc: 'Rolls-Royce နှင့် Maybach အထူးယာဉ်တန်းဖြင့် သက်သောင့်သက်သာ ခရီးသွားလာပါ။', icon: Car },
            { id: 'butler' as ExperienceId, title: '၂၄ နာရီ Concierge နှင့် Butler', desc: 'သင်၏ လိုအပ်ချက်တိုင်းကို ၂၄ နာရီပတ်လုံး ဖြည့်ဆည်းပေးမည့် ကိုယ်ပိုင်ဝန်ဆောင်မှု။', icon: ShieldCheck }
          ].map((facility) => {
            const Icon = facility.icon;
            return (
              <button
                key={facility.id}
                type="button"
                onClick={() => setActiveExperience(facility.id)}
                className="bg-white p-7 rounded-2xl shadow-lg border border-[#172B35]/10 text-center hover:border-[#C5A572] hover:-translate-y-1 transition group cursor-pointer flex flex-col items-center justify-between"
              >
                <div>
                  <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-[#172B35] text-[#C5A572] flex items-center justify-center shadow-md group-hover:scale-105 transition">
                    <Icon className="w-7 h-7" />
                  </div>
                  <h3 className="font-serif text-lg font-bold text-[#172B35] mb-2 leading-[1.4] group-hover:text-[#C5A572] transition">{facility.title}</h3>
                  <p className="text-sm text-[#252525]/70 font-light leading-[1.7]">{facility.desc}</p>
                </div>
                <span className="mt-5 text-xs uppercase tracking-wider font-semibold text-[#C5A572] flex items-center gap-1">
                  ကြည့်ရှု၍ မှာယူရန် <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <ExperienceModal experienceId={activeExperience} onClose={() => setActiveExperience(null)} />

      {/* Testimonials */}
      <section className="py-20 bg-[#172B35]/5 border-y border-[#172B35]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-[#C5A572] uppercase tracking-widest text-xs font-semibold">ဧည့်သည်တော်များ၏ အတွေ့အကြုံများ</span>
          <h2 className="text-3xl font-serif text-[#172B35] font-bold mt-2 mb-12 leading-[1.35]">ဂုဏ်သရေရှိ ဧည့်သည်တော်ကြီးများ၏ ချီးကျူးစကားသံများ</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                quote: 'Imperial Sunset Penthouse တွင် တည်းခိုခဲ့ရသည့် အတွေ့အကြုံမှာ အိပ်မက်တစ်ခုလို အံ့မခန်း လှပခမ်းနားလှပါသည်။ Butler ဝန်ဆောင်မှုနှင့် နေဝင်ချိန်မြင်ကွင်းများမှာ မျှော်လင့်ထားသည်ထက်ပင် သာလွန်ကောင်းမွန်ပါသည်။',
                author: 'Lord Harrison & Lady Montgomery',
                stay: 'Penthouse ဧည့်သည်တော်'
              },
              {
                quote: 'ကြယ် ၅ ပွင့်အဆင့် ခမ်းနားသပ်ရပ်မှု၏ စံနမူနာပါပဲ။ အထူးသန့်ရှင်းသပ်ရပ်မှု၊ အဆင့်မြင့် အစားအစာများနှင့် လိုအပ်ချက်တိုင်းကို ကြိုတင်သိရှိ ဖြည့်ဆည်းပေးသော ဝန်ထမ်းများကြောင့် အလွန်ကျေနပ်မိပါသည်။',
                author: 'Jonathan Sterling',
                stay: 'Executive Suite ဧည့်သည်တော်'
              },
              {
                quote: 'တိတ်ဆိတ်အေးချမ်းမှု အပြည့်အဝရရှိစေသော အပန်းဖြေနားခိုရာ နေရာတစ်ခုပါ။ Spa နှင့် ခေါင်မိုးထပ် ရေကူးကန်တို့ကြောင့် ကျွန်ုပ်တို့၏ နှစ်ပတ်လည်နေ့ကို မမေ့နိုင်စရာ ဖြစ်စေခဲ့ပါသည်။ နောက်တစ်ကြိမ် ပြန်လည်လာရောက်ရန် စောင့်မျှော်နေပါသည်။',
                author: 'Sophia & David Laurent',
                stay: 'Deluxe Ocean View ဧည့်သည်တော်'
              }
            ].map((t, idx) => (
              <div key={idx} className="bg-white p-8 rounded-2xl shadow-lg border border-[#172B35]/10 text-left flex flex-col justify-between">
                <div>
                  <div className="flex text-[#C5A572] mb-4">
                    {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                  </div>
                  <p className="text-sm text-[#252525]/85 font-light leading-[1.9] mb-6">“{t.quote}”</p>
                </div>
                <div>
                  <h4 className="font-serif font-bold text-[#172B35]">{t.author}</h4>
                  <span className="text-xs text-[#C5A572]">{t.stay}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
