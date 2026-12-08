import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Room } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { ShieldCheck, Calendar, Users, CreditCard, ArrowLeft, Lock } from 'lucide-react';

export function BookingPage() {
  const [searchParams] = useSearchParams();
  const roomId = searchParams.get('room_id');
  const checkIn = searchParams.get('check_in') || '';
  const checkOut = searchParams.get('check_out') || '';
  const adults = Number(searchParams.get('adults')) || 1;
  const children = Number(searchParams.get('children')) || 0;

  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { user } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [specialRequests, setSpecialRequests] = useState('');

  useEffect(() => {
    if (!roomId) {
      navigate('/rooms');
      return;
    }
    api.getRoomById(roomId)
      .then(data => {
        setRoom(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [roomId]);

  if (loading || !room) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center">
        <p className="text-[#C5A572] font-serif text-lg animate-pulse">လုံခြုံသော ငွေပေးချေမှု စာမျက်နှာကို ပြင်ဆင်နေပါသည်...</p>
      </div>
    );
  }

  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  const diffTime = Math.abs(checkOutDate.getTime() - checkInDate.getTime());
  const nights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  const subtotal = nights * room.price_per_night;
  const tax = Math.round(subtotal * 0.15 * 100) / 100;
  const total = subtotal + tax;

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      // 1. Create Booking
      const booking = await api.createBooking({
        room_id: room.id,
        check_in_date: checkIn,
        check_out_date: checkOut,
        adults,
        children,
        guest_full_name: fullName,
        guest_email: email,
        guest_phone: phone,
        special_requests: specialRequests,
        user_id: user?.id
      });

      // 2. Create Stripe Checkout Session
      const session = await api.createStripeCheckout(booking.id);
      
      if (session.url) {
        if (session.url.startsWith('/')) {
          navigate(session.url);
        } else {
          window.location.href = session.url;
        }
      } else {
        throw new Error('ငွေပေးချေမှု စတင်၍ မရပါ');
      }
    } catch (err: any) {
      setError(err.message || 'အခန်းကြိုတင်မှာယူမှု မအောင်မြင်ပါ');
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#252525] py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-xs font-semibold text-[#172B35] hover:text-[#C5A572] mb-8 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> အခန်းအသေးစိတ်သို့ ပြန်သွားရန်
        </button>

        <div className="mb-10 text-center max-w-2xl mx-auto">
          <span className="text-[#C5A572] tracking-[0.15em] text-xs font-semibold">လုံခြုံစိတ်ချရသော ကြိုတင်မှာယူမှု</span>
          <h1 className="text-3xl md:text-5xl font-serif text-[#172B35] font-bold mt-2 leading-[1.35]">သင်၏ အခန်းကြိုတင်မှာယူမှုကို အပြီးသတ်ပါ</h1>
        </div>

        {error && (
          <div className="max-w-3xl mx-auto mb-8 p-4 bg-red-500/20 border border-red-500 text-red-800 text-sm rounded-xl">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Guest Information Form */}
          <form onSubmit={handleSubmitBooking} className="lg:col-span-2 space-y-8">
            <div className="bg-white p-8 rounded-2xl shadow-lg border border-[#172B35]/10">
              <h3 className="font-serif text-2xl font-bold text-[#172B35] mb-6 flex items-center gap-2">
                <Users className="w-6 h-6 text-[#C5A572]" /> ဧည့်သည်တော် အချက်အလက်များ
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-[#172B35]/75 font-semibold mb-1">အမည်အပြည့်အစုံ</label>
                  <input
                    type="text"
                    required
                    placeholder="ဥပမာ - ဦးအောင်ကျော် / Daw Hla Hla"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C5A572]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#172B35]/75 font-semibold mb-1">အီးမေးလ်လိပ်စာ</label>
                    <input
                      type="email"
                      required
                      placeholder="guest@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C5A572]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#172B35]/75 font-semibold mb-1">ဖုန်းနံပါတ်</label>
                    <input
                      type="tel"
                      required
                      placeholder="09 000 000 000"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C5A572]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#172B35]/75 font-semibold mb-1">အထူးတောင်းဆိုလိုသည်များ (ရွေးချယ်နိုင်သည်)</label>
                  <textarea
                    rows={3}
                    placeholder="အပေါ်ထပ်အခန်း၊ လေဆိပ်အကြိုအပို့၊ အထူးပြင်ဆင်မှုများ..."
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C5A572]"
                  />
                </div>
              </div>
            </div>

            {/* Payment Information note */}
            <div className="bg-white p-8 rounded-2xl shadow-lg border border-[#172B35]/10">
              <h3 className="font-serif text-2xl font-bold text-[#172B35] mb-4 flex items-center gap-2">
                <CreditCard className="w-6 h-6 text-[#C5A572]" /> လုံခြုံစိတ်ချရသော ငွေပေးချေမှုစနစ်
              </h3>
              <p className="text-sm text-[#252525]/75 font-light mb-6 leading-[1.85]">
                ငွေပေးချေမှုများကို Stripe မှတစ်ဆင့် လုံခြုံစွာ ဆောင်ရွက်ပေးပါသည်။ ဘဏ်အဆင့် လုံခြုံရေးဖြင့် ကြိုတင်မှာယူမှုကို အတည်ပြုရန် Stripe Checkout စာမျက်နှာသို့ ဆက်လက်ပို့ဆောင်ပေးမည်ဖြစ်ပါသည်။
              </p>
              <div className="flex items-center gap-3 text-xs text-[#172B35] font-semibold bg-[#C5A572]/10 p-4 rounded-xl border border-[#C5A572]/30">
                <Lock className="w-4 h-4 text-[#C5A572]" /> 256-Bit SSL စနစ်ဖြင့် ကာကွယ်ထားသော PCI DSS လုံခြုံရေးအဆင့် ငွေပေးချေမှု
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-[#172B35] hover:bg-[#1f3744] text-[#C5A572] font-bold rounded-2xl transition text-sm shadow-2xl flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting ? 'Stripe စာမျက်နှာသို့ ချိတ်ဆက်နေပါသည်...' : 'လုံခြုံသော Stripe ငွေပေးချေမှုသို့ ဆက်လက်လုပ်ဆောင်ရန်'}
            </button>
          </form>

          {/* Booking Summary Sidebar */}
          <div>
            <div className="bg-[#172B35] text-[#F8F7F4] p-8 rounded-2xl shadow-2xl border border-[#C5A572]/30 sticky top-28 space-y-6">
              <span className="text-[#C5A572] tracking-wider text-xs font-semibold block">အကျဉ်းချုပ်</span>
              <h3 className="font-serif text-2xl font-bold">ကြိုတင်မှာယူမှု အသေးစိတ်</h3>

              <div className="flex gap-4 items-center pb-6 border-b border-white/10">
                <img 
                  src={room.images?.[0]?.image_url} 
                  alt={room.name} 
                  className="w-20 h-20 rounded-xl object-cover border border-[#C5A572]/30"
                />
                <div>
                  <h4 className="font-serif font-bold text-white leading-[1.4]">{room.name}</h4>
                  <span className="text-xs text-[#C5A572]">{room.room_type?.name}</span>
                </div>
              </div>

              <div className="space-y-3 text-sm pb-6 border-b border-white/10 text-white/80">
                <div className="flex justify-between">
                  <span>အခန်းဝင်ရောက်မည့်ရက်:</span>
                  <span className="font-semibold text-white">{checkIn}</span>
                </div>
                <div className="flex justify-between">
                  <span>အခန်းထွက်ခွာမည့်ရက်:</span>
                  <span className="font-semibold text-white">{checkOut}</span>
                </div>
                <div className="flex justify-between">
                  <span>တည်းခိုမည့်ကြာချိန်:</span>
                  <span className="font-semibold text-white">{nights} ည</span>
                </div>
                <div className="flex justify-between">
                  <span>ဧည့်သည်ဦးရေ:</span>
                  <span className="font-semibold text-white">လူကြီး {adults} ဦး{children > 0 ? `၊ ကလေး ${children} ဦး` : ''}</span>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-white/80">
                  <span>အခန်းခ (${room.price_per_night} x {nights} ည)</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-white/80">
                  <span>အခွန်နှင့် Resort ဝန်ဆောင်ခ</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <div className="pt-4 border-t border-white/10 flex justify-between font-serif text-xl font-bold text-[#C5A572]">
                  <span>စုစုပေါင်းကျသင့်ငွေ</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
