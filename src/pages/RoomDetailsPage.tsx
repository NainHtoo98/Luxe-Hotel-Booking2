import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { Room } from '../types';
import { Users, Bed, Maximize, CheckCircle2, Calendar, ShieldCheck, ArrowLeft, Sparkles } from 'lucide-react';

export function RoomDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState('');
  
  const [checkIn, setCheckIn] = useState(() => {
    const param = searchParams.get('check_in');
    if (param && /^\d{4}-\d{2}-\d{2}$/.test(param)) return param;
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [checkOut, setCheckOut] = useState(() => {
    const param = searchParams.get('check_out');
    if (param && /^\d{4}-\d{2}-\d{2}$/.test(param)) return param;
    const d = new Date();
    d.setDate(d.getDate() + 4);
    return d.toISOString().split('T')[0];
  });
  const [adults, setAdults] = useState(() => {
    const param = Number(searchParams.get('adults'));
    return Number.isFinite(param) && param >= 1 ? param : 1;
  });
  const [children, setChildren] = useState(0);

  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      api.getRoomById(id)
        .then(data => {
          setRoom(data);
          const primary = data.images?.find(i => i.is_primary)?.image_url || data.images?.[0]?.image_url;
          if (primary) setActiveImage(primary);
          setLoading(false);
        })
        .catch(err => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center">
        <p className="text-[#C5A572] font-serif text-lg animate-pulse">အခန်းအချက်အလက်များ ဖွင့်နေပါသည်...</p>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] flex flex-col items-center justify-center">
        <h2 className="text-2xl font-serif font-bold text-[#172B35]">အခန်းရှာမတွေ့ပါ</h2>
        <button onClick={() => navigate('/rooms')} className="mt-4 px-6 py-2.5 bg-[#172B35] text-[#C5A572] rounded-xl text-xs uppercase tracking-wider font-semibold cursor-pointer">
          အခန်းများစာရင်းသို့ ပြန်သွားရန်
        </button>
      </div>
    );
  }

  const handleBookNow = () => {
    navigate(`/booking?room_id=${room.id}&check_in=${checkIn}&check_out=${checkOut}&adults=${adults}&children=${children}`);
  };

  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  const diffTime = Math.abs(checkOutDate.getTime() - checkInDate.getTime());
  const nights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  const subtotal = nights * room.price_per_night;
  const tax = Math.round(subtotal * 0.15 * 100) / 100;
  const total = subtotal + tax;

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#252525] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <button 
          onClick={() => navigate('/rooms')}
          className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#172B35] hover:text-[#C5A572] mb-6 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> အခန်းအားလုံးသို့ ပြန်သွားရန်
        </button>

        {/* Room Header */}
        <div className="mb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-[#C5A572] tracking-wider text-xs font-semibold">{room.room_type?.name || 'ဇိမ်ခံ Suite'}</span>
              <h1 className="text-3xl md:text-5xl font-serif text-[#172B35] font-bold mt-1 leading-[1.3]">{room.name}</h1>
              <p className="text-sm text-[#252525]/70 mt-1">အခန်းနံပါတ် #{room.room_number} • Beverly Hills အပန်းဖြေစခန်းနှင့် Spa</p>
            </div>
            <div className="text-right">
              <span className="text-3xl font-serif font-bold text-[#172B35]">${room.price_per_night}</span>
              <span className="text-xs text-[#252525]/70 block uppercase tracking-wider">၁ ည နှုန်းထား (အခွန်မပါ)</span>
            </div>
          </div>
        </div>

        {/* Image Gallery */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
          <div className="lg:col-span-2 h-[450px] rounded-2xl overflow-hidden shadow-2xl border border-[#172B35]/10">
            <img src={activeImage} alt={room.name} className="w-full h-full object-cover transition duration-300" />
          </div>
          <div className="flex flex-col gap-4 justify-between">
            {room.images?.map((img, idx) => (
              <div 
                key={idx}
                onClick={() => setActiveImage(img.image_url)}
                className={`h-[135px] rounded-xl overflow-hidden shadow-md cursor-pointer border-2 transition ${activeImage === img.image_url ? 'border-[#C5A572]' : 'border-transparent opacity-70 hover:opacity-100'}`}
              >
                <img src={img.image_url} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>

        {/* Main Content & Reservation Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Details Column */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Quick Specs */}
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-[#172B35]/10 grid grid-cols-3 gap-4 text-center">
              <div className="p-4 border-r border-[#172B35]/10">
                <Users className="w-6 h-6 text-[#C5A572] mx-auto mb-2" />
                <span className="text-xs uppercase tracking-wider text-[#252525]/70 block">ဧည့်သည်ဝင်ဆံ့မှု</span>
                <span className="font-serif font-bold text-[#172B35] mt-1 block">လူကြီး {room.max_adults} ဦးအထိ</span>
              </div>
              <div className="p-4 border-r border-[#172B35]/10">
                <Maximize className="w-6 h-6 text-[#C5A572] mx-auto mb-2" />
                <span className="text-xs uppercase tracking-wider text-[#252525]/70 block">အကျယ်အဝန်း</span>
                <span className="font-serif font-bold text-[#172B35] mt-1 block">{room.size_sqm} m² / {Math.round(room.size_sqm * 10.764)} sq ft</span>
              </div>
              <div className="p-4">
                <Bed className="w-6 h-6 text-[#C5A572] mx-auto mb-2" />
                <span className="text-xs uppercase tracking-wider text-[#252525]/70 block">ကုတင်အမျိုးအစား</span>
                <span className="font-serif font-bold text-[#172B35] mt-1 block">{room.bed_type}</span>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white p-8 rounded-2xl shadow-lg border border-[#172B35]/10">
              <h3 className="font-serif text-2xl font-bold text-[#172B35] mb-4">အခန်းအကြောင်း အသေးစိတ်</h3>
              <p className="text-[#252525]/85 leading-[1.9] font-light">{room.description}</p>
            </div>

            {/* Amenities */}
            <div className="bg-white p-8 rounded-2xl shadow-lg border border-[#172B35]/10">
              <h3 className="font-serif text-2xl font-bold text-[#172B35] mb-6">ပါဝင်သော ဝန်ဆောင်မှုနှင့် အသုံးအဆောင်များ</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {room.amenities?.map((am, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 bg-[#F8F7F4] rounded-xl border border-[#172B35]/5">
                    <CheckCircle2 className="w-5 h-5 text-[#C5A572] shrink-0" />
                    <span className="text-sm font-medium text-[#172B35]">{am.amenity_name}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Booking Summary & Calculator Card */}
          <div className="space-y-6">
            <div className="bg-[#172B35] text-[#F8F7F4] p-8 rounded-2xl shadow-2xl border border-[#C5A572]/30 sticky top-28">
              <span className="text-[#C5A572] uppercase tracking-widest text-xs font-semibold block mb-1">အခန်းကြိုတင်မှာယူရန်</span>
              <h3 className="font-serif text-2xl font-bold mb-6">သင်၏တည်းခိုမှုကို မှာယူပါ</h3>

              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-xs text-[#C5A572] mb-1">အခန်းဝင်ရောက်မည့်ရက် (Check-in)</label>
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full bg-black/30 border border-[#C5A572]/30 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#C5A572]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#C5A572] mb-1">အခန်းထွက်ခွာမည့်ရက် (Check-out)</label>
                  <input
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full bg-black/30 border border-[#C5A572]/30 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#C5A572]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#C5A572] mb-1">လူကြီး</label>
                    <select
                      value={adults}
                      onChange={(e) => setAdults(Number(e.target.value))}
                      className="w-full bg-black/30 border border-[#C5A572]/30 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#C5A572]"
                    >
                      {[...Array(room.max_adults)].map((_, i) => (
                        <option key={i + 1} value={i + 1}>လူကြီး {i + 1} ဦး</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#C5A572] mb-1">ကလေး</label>
                    <select
                      value={children}
                      onChange={(e) => setChildren(Number(e.target.value))}
                      className="w-full bg-black/30 border border-[#C5A572]/30 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#C5A572]"
                    >
                      {[...Array(room.max_children + 1)].map((_, i) => (
                        <option key={i} value={i}>ကလေး {i} ဦး</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="pt-4 border-t border-white/10 space-y-2.5 text-sm mb-6">
                <div className="flex justify-between text-white/80">
                  <span>${room.price_per_night} x {nights} ည</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-white/80">
                  <span>အခွန်နှင့် Resort ဝန်ဆောင်ခ (15%)</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <div className="pt-3 border-t border-white/10 flex justify-between font-serif text-xl font-bold text-[#C5A572]">
                  <span>စုစုပေါင်းကျသင့်ငွေ</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={handleBookNow}
                className="w-full py-3.5 bg-[#C5A572] hover:bg-[#b0905d] text-[#172B35] font-bold rounded-xl transition uppercase tracking-wider text-xs shadow-xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" /> ကြိုတင်မှာယူရန် ဆက်လက်လုပ်ဆောင်မည်
              </button>

              <p className="text-[11px] text-center text-white/60 mt-4 leading-relaxed">
                Check-in မတိုင်မီ ၄၈ နာရီအတွင်း အခမဲ့ ပယ်ဖျက်နိုင်ပါသည်။ Stripe ဖြင့် လုံခြုံစိတ်ချစွာ ငွေပေးချေနိုင်ပါသည်။
              </p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
