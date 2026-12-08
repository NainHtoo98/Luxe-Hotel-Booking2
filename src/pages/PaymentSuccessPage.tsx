import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Booking } from '../types';
import { CheckCircle2, Calendar, MapPin, Download, ArrowRight, ShieldCheck, Printer } from 'lucide-react';

export function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id') || '';
  const bookingId = searchParams.get('booking_id') || '';

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (bookingId) {
      api.verifyPayment(bookingId, sessionId)
        .then(updatedBooking => {
          setBooking(updatedBooking);
          setLoading(false);
        })
        .catch(err => {
          console.error(err);
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [bookingId, sessionId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center">
        <p className="text-[#C5A572] font-serif text-lg animate-pulse">ငွေပေးချေမှု စစ်ဆေးပြီး ကြိုတင်မှာယူမှုကို အတည်ပြုနေပါသည်...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#252525] py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="bg-white rounded-3xl shadow-2xl border border-[#172B35]/10 overflow-hidden p-8 md:p-12 text-center">
          
          <div className="w-20 h-20 bg-emerald-500/10 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <span className="text-[#C5A572] tracking-[0.15em] text-xs font-semibold">ငွေပေးချေမှု အတည်ပြုပြီး</span>
          <h1 className="text-3xl md:text-4xl font-serif text-[#172B35] font-bold mt-2 leading-[1.35]">အခန်းကြိုတင်မှာယူမှု အောင်မြင်ပါသည်!</h1>
          <p className="text-[#252525]/75 mt-3 font-light max-w-lg mx-auto leading-[1.85]">
            Luxe Hotel &amp; Resorts ကို ရွေးချယ်တည်းခိုသည့်အတွက် ကျေးဇူးတင်ရှိပါသည်။ သင်၏ ငွေပေးချေမှုကို လုံခြုံစွာ အတည်ပြုပြီးဖြစ်၍ သင်၏ Suite အခန်းကို တရားဝင် သိမ်းဆည်းပေးပြီး ဖြစ်ပါသည်။
          </p>

          {booking && (
            <div className="mt-8 bg-[#F8F7F4] rounded-2xl p-6 border border-[#172B35]/10 text-left space-y-4">
              <div className="flex justify-between items-center pb-4 border-b border-[#172B35]/10">
                <div>
                  <span className="text-xs text-[#252525]/60 block">ကြိုတင်မှာယူမှု ရည်ညွှန်းနံပါတ်</span>
                  <span className="font-serif font-bold text-xl text-[#172B35]">{booking.booking_reference}</span>
                </div>
                <div className="text-right">
                  <span className="text-xs text-[#252525]/60 block">ငွေပေးချေမှု အခြေအနေ</span>
                  <span className="inline-block px-3 py-1 bg-emerald-500/10 text-emerald-700 text-xs font-semibold rounded-full">ငွေချေပြီး • အတည်ပြုပြီး</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-[#252525]/60 block text-xs">ဧည့်သည်တော် အမည်</span>
                  <span className="font-semibold text-[#172B35]">{booking.guest_full_name}</span>
                </div>
                <div>
                  <span className="text-[#252525]/60 block text-xs">ဆက်သွယ်ရန် အီးမေးလ်</span>
                  <span className="font-semibold text-[#172B35]">{booking.guest_email}</span>
                </div>
                <div>
                  <span className="text-[#252525]/60 block text-xs">ဝင်ရောက်မည့်ရက် / ထွက်ခွာမည့်ရက်</span>
                  <span className="font-semibold text-[#172B35]">{booking.check_in_date} → {booking.check_out_date}</span>
                </div>
                <div>
                  <span className="text-[#252525]/60 block text-xs">ပေးချေပြီး စုစုပေါင်းငွေ</span>
                  <span className="font-semibold text-[#172B35]">${booking.total_price.toFixed(2)} USD</span>
                </div>
              </div>
            </div>
          )}

          <div className="mt-10 flex flex-col md:flex-row gap-4 justify-center">
            <button
              onClick={() => window.print()}
              className="px-6 py-3 bg-[#172B35]/5 hover:bg-[#172B35]/10 text-[#172B35] rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2 border border-[#172B35]/10 cursor-pointer"
            >
              <Printer className="w-4 h-4" /> အတည်ပြုချက် ပရင့်ထုတ်ရန်
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-8 py-3 bg-[#172B35] hover:bg-[#1f3744] text-[#C5A572] rounded-xl text-xs font-bold transition shadow-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              ကျွန်ုပ်၏ ကြိုတင်မှာယူမှုများ ကြည့်ရှုရန် <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
