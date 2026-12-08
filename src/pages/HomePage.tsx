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
    <div className="min-h-screen bg-[#f6f3ed] text-[#202b2a]">
      {/* Hero Section */}
      <section className="relative min-h-[760px] h-[92vh] flex items-center justify-center overflow-hidden pb-16">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=1920" 
            alt="Luxe Hotel Exterior" 
            className="w-full h-full object-cover brightness-[0.55] scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#101d20]/35 via-[#122326]/45 to-[#101d20]/85" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_12%,rgba(10,20,22,0.38)_100%)]" />
        </div>

        <div className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 text-center mt-[-35px]">
          <span className="inline-flex items-center gap-3 rounded-full border border-[#ddc393]/45 bg-black/20 px-5 py-2 text-[#ead6ae] tracking-[0.16em] text-[10px] sm:text-xs font-semibold mb-7 backdrop-blur-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-[#d5b77f]" /> BEVERLY HILLS · LUXE HOTEL &amp; RESORTS
          </span>
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-serif text-white font-medium tracking-[-0.025em] mb-6 leading-[1.18] drop-shadow-lg">
            အချိန်ကာလမရွေး ခမ်းနားထည်ဝါမှုနှင့် <br className="hidden md:block" />ပြိုင်ဘက်ကင်း ဇိမ်ခံမှု
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-white/85 max-w-2xl mx-auto font-light mb-11 leading-[1.95]">
            Beverly Hills ၏ အချက်အချာနေရာတွင် ကျယ်ပြန့်လှပသော ပင်လယ်ပြင်မြင်ကွင်းများနှင့် ၂၄ နာရီ ကိုယ်ပိုင် Butler ဝန်ဆောင်မှုတို့ဖြင့် ကြယ် ၅ ပွင့်အဆင့် အပန်းဖြေနေထိုင်မှုကို ခံစားလိုက်ပါ။
          </p>

          {/* Room Search Bar Widget */}
          <form 
            onSubmit={handleSearch}
            className="bg-[#fbfaf7]/95 backdrop-blur-xl p-4 sm:p-5 md:p-6 rounded-[1.4rem] shadow-[0_24px_70px_rgba(0,0,0,0.32)] max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 text-left border border-white/70"
          >
            <div>
              <label className="block text-[11px] text-[#586460] font-semibold mb-2 tracking-wide">အခန်းဝင်ရောက်မည့်ရက်</label>
              <div className="flex items-center gap-2 bg-white border border-[#dfe3dc] focus-within:border-[#b69a68] rounded-xl px-3 py-3 transition-colors">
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
              <label className="block text-[11px] text-[#586460] font-semibold mb-2 tracking-wide">အခန်းထွက်ခွာမည့်ရက်</label>
              <div className="flex items-center gap-2 bg-white border border-[#dfe3dc] focus-within:border-[#b69a68] rounded-xl px-3 py-3 transition-colors">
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
              <label className="block text-[11px] text-[#586460] font-semibold mb-2 tracking-wide">ဧည့်သည်ဦးရေ</label>
              <div className="flex items-center gap-2 bg-white border border-[#dfe3dc] focus-within:border-[#b69a68] rounded-xl px-3 py-3 transition-colors">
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
                className="w-full h-[48px] bg-[#18302f] hover:bg-[#244441] text-[#f0d9a7] font-semibold rounded-xl transition flex items-center justify-center gap-2 text-xs shadow-lg cursor-pointer"
              >
                <Search className="w-4 h-4" /> အခန်းရရှိနိုင်မှု စစ်ဆေးရန်
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Hotel Introduction */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute -left-36 top-8 w-96 h-96 rounded-full bg-[#e8ddc8]/45 blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-20 items-center">
          <div className="space-y-7">
            <span className="inline-flex items-center gap-3 text-[#92794e] tracking-[0.13em] text-[11px] font-bold uppercase"><span className="w-9 h-px bg-[#bba16f]" />Luxe ၏ ထူးခြားသော အတွေ့အကြုံ</span>
            <h2 className="text-3xl md:text-5xl font-serif text-[#263a37] font-medium leading-[1.35]">
              ခမ်းနားထည်ဝါမှုနှင့် ပြိုင်ဘက်ကင်း ဧည့်ဝတ်ကျေပွန်မှုတို့ ဆုံစည်းရာ
            </h2>
            <p className="text-[#53605b] leading-[2] font-light text-base md:text-lg">
              ဆယ်စုနှစ် သုံးခုကျော်တိုင်အောင် Luxe Hotel &amp; Resorts သည် ဗိသုကာလက်ရာမြောက်ပြီး သပ်ရပ်ခမ်းနားသည့် နားခိုရာတစ်ခုအဖြစ် ရပ်တည်လာခဲ့ပါသည်။ အခန်းတွဲ (Suite) တိုင်းကို ပြည့်ဝသော အေးချမ်းတည်ငြိမ်မှုနှင့် အထူးကဲဆုံး သက်သောင့်သက်သာရှိမှုတို့ကို ပေးစွမ်းနိုင်ရန် ကမ္ဘာကျော် အတွင်းပိုင်းအလှဆင် ဒီဇိုင်နာများက အသေးစိတ် ဂရုတစိုက် ဖန်တီးပုံဖော်ထားပါသည်။
            </p>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="rounded-2xl bg-white/70 border border-[#ddd4c3] p-5 sm:p-6">
                <h4 className="font-serif text-3xl font-medium text-[#263a37]">၃၅+</h4>
                <p className="text-sm text-[#252525]/75 mt-1 leading-[1.6]">ဇိမ်ခံ Suite နှင့် Penthouse အခန်းများ</p>
              </div>
              <div className="rounded-2xl bg-white/70 border border-[#ddd4c3] p-5 sm:p-6">
                <h4 className="font-serif text-3xl font-medium text-[#263a37]">ကြယ် ၅ ပွင့်</h4>
                <p className="text-sm text-[#252525]/75 mt-1 leading-[1.6]">Forbes ဆုတံဆိပ်ရ အဆင့်အတန်း</p>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-3 bg-[#d8c6a5]/55 rounded-[2rem] rotate-2" />
            <img 
              src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=1000" 
              alt="Luxe Interior Suite" 
              className="relative rounded-[1.7rem] shadow-[0_28px_70px_rgba(28,43,39,0.22)] w-full h-[420px] object-cover"
            />
            <div className="absolute -bottom-5 left-5 sm:left-8 rounded-2xl bg-[#203936] text-white px-5 py-4 shadow-xl border border-white/20">
              <span className="block text-[#e1c891] font-serif text-2xl">၃၅ နှစ်ကျော်</span>
              <span className="text-xs text-white/75">ဧည့်ဝတ်ကျေပွန်မှု အစဉ်အလာ</span>
            </div>
          </div>
        </div>
        </div>
      </section>

      {/* Featured Rooms */}
      <section className="py-24 md:py-28 bg-[#172d2b] text-[#f8f6f0]">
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {featuredRooms.slice(0, 3).map((room) => {
              const primaryImg = room.images?.find(i => i.is_primary)?.image_url || room.images?.[0]?.image_url || 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&q=80&w=1200';
              return (
                <div 
                  key={room.id}
                  onClick={() => navigate(`/rooms/${room.id}`)}
                  className="bg-[#203b38] rounded-[1.35rem] overflow-hidden shadow-[0_18px_45px_rgba(0,0,0,0.18)] border border-white/10 hover:border-[#d6bc87]/70 hover:-translate-y-1 transition duration-300 cursor-pointer group flex flex-col"
                >
                  <div className="relative h-64 overflow-hidden">
                    <img 
                      src={primaryImg} 
                      alt={room.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute top-4 right-4 bg-[#172d2b]/90 backdrop-blur-md px-3.5 py-2 rounded-full text-xs text-[#ead6ae] border border-[#d6bc87]/40 font-semibold">
                      ${room.price_per_night} / ည
                    </div>
                  </div>
                  <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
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
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#ece4d4_0%,#f6f3ed_55%)]" />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-[0.85fr_1.15fr] gap-8 lg:gap-16 items-end mb-14">
          <div>
            <span className="inline-flex items-center gap-3 text-[#92794e] tracking-[0.13em] text-[11px] font-bold uppercase"><span className="w-9 h-px bg-[#bba16f]" />ကမ္ဘာ့အဆင့်မီ ဝန်ဆောင်မှု</span>
            <h2 className="text-3xl md:text-5xl font-serif text-[#263a37] font-medium mt-5 leading-[1.38]">သင်၏ အမြင့်ဆုံး စိတ်ကျေနပ်ပျော်ရွှင်မှုအတွက် ဖန်တီးထားပါသည်</h2>
          </div>
          <div className="lg:pb-2">
            <p className="text-sm md:text-base text-[#59635e] max-w-xl leading-[1.9]">အနားယူမှု၊ အရသာကောင်းမွန်မှုနှင့် ကိုယ်ပိုင်ဝန်ဆောင်မှုတို့ကို တစ်နေရာတည်းတွင် ခံစားလိုက်ပါ။</p>
            <p className="text-xs text-[#8a7651] mt-3 font-medium">ဝန်ဆောင်မှုအသေးစိတ်နှင့် ကြိုတင်မှာယူရန် အောက်ပါကတ်ကို ရွေးချယ်ပါ။</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 lg:gap-5">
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
                className="relative bg-white/80 backdrop-blur-sm p-6 rounded-[1.35rem] shadow-[0_12px_34px_rgba(38,58,55,0.07)] border border-[#e5dece] text-center hover:bg-white hover:border-[#bda574] hover:-translate-y-1 hover:shadow-[0_20px_45px_rgba(38,58,55,0.13)] transition duration-300 group cursor-pointer flex flex-col items-center justify-between min-h-[300px]"
              >
                <div>
                  <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-[#203936] text-[#e2c68e] flex items-center justify-center shadow-md group-hover:scale-105 group-hover:bg-[#2b4b45] transition">
                    <Icon className="w-6 h-6" strokeWidth={1.6} />
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-[#263a37] mb-3 leading-[1.5] group-hover:text-[#92794e] transition">{facility.title}</h3>
                  <p className="text-[13px] text-[#66706b] font-light leading-[1.8]">{facility.desc}</p>
                </div>
                <span className="mt-6 pt-4 border-t border-[#e9e4d9] w-full text-[11px] tracking-wide font-semibold text-[#92794e] flex items-center justify-center gap-2">
                  ကြည့်ရှု၍ မှာယူရန် <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
                </span>
              </button>
            );
          })}
        </div>
        </div>
      </section>

      <ExperienceModal experienceId={activeExperience} onClose={() => setActiveExperience(null)} />

      {/* Testimonials */}
      <section className="py-24 md:py-28 bg-[#eae5da] border-y border-[#dcd4c5]">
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
              <div key={idx} className="bg-[#fbfaf7] p-8 rounded-[1.35rem] shadow-[0_14px_40px_rgba(38,58,55,0.07)] border border-white text-left flex flex-col justify-between">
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
