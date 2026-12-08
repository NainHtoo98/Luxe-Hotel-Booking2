import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Booking, ConciergeRequest } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { Calendar, User, Sparkles } from 'lucide-react';

export function CustomerDashboardPage() {
  const { user, token } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [conciergeRequests, setConciergeRequests] = useState<ConciergeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingToCancel, setBookingToCancel] = useState<Booking | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (user && token) {
      setLoading(true);
      Promise.all([
        api.getBookings(user.id),
        api.getConciergeRequests(user.id)
      ])
        .then(([bookingsData, requestsData]) => {
          setBookings(bookingsData);
          setConciergeRequests(requestsData);
          setLoading(false);
        })
        .catch(err => {
          console.error(err);
          setLoading(false);
        });
    } else {
      setBookings([]);
      setConciergeRequests([]);
      setLoading(false);
    }
  }, [user, token]);

  const handleConfirmCancelBooking = async () => {
    if (!bookingToCancel) return;
    try {
      await api.updateBookingStatus(bookingToCancel.id, 'cancelled');
      setBookings(bookings.map(b => b.id === bookingToCancel.id ? { ...b, status: 'cancelled' } : b));
      setBookingToCancel(null);
    } catch (err: any) {
      setErrorMsg(err.message || 'ကြိုတင်မှာယူမှု ပယ်ဖျက်ခြင်း မအောင်မြင်ပါ');
      setBookingToCancel(null);
    }
  };

  if (!user || !token) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] flex flex-col items-center justify-center p-4">
        <h2 className="text-2xl font-serif font-bold text-[#172B35]">အကောင့်ဝင်ရောက်ပေးပါ</h2>
        <p className="text-sm text-[#252525]/70 mt-2 mb-6">သင်၏ ကြိုတင်မှာယူမှု မှတ်တမ်းများကို ကြည့်ရှုရန် အကောင့်ဝင်ရောက်ရန် လိုအပ်ပါသည်။</p>
        <button onClick={() => navigate('/')} className="px-6 py-3 bg-[#172B35] text-[#C5A572] rounded-xl text-xs font-semibold cursor-pointer">
          ပင်မစာမျက်နှာသို့ ပြန်သွားရန်
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F2EDE2] via-[#FAF7F0] to-[#E8E0CF] text-[#1E242B] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-10 rounded-3xl bg-gradient-to-br from-[#0F222C] via-[#173240] to-[#1F4252] text-[#F8F7F4] p-7 md:p-9 border border-[#C5A572]/30 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="text-[#D9BE8F] tracking-[0.15em] text-xs font-semibold">အဖွဲ့ဝင် ပေါ်တယ်</span>
            <h1 className="text-3xl md:text-4xl font-serif text-white font-bold mt-1 leading-[1.35]">ကြိုဆိုပါသည်၊ {user.full_name}</h1>
            <p className="text-sm text-[#F8F7F4]/80 mt-1.5 leading-[1.7]">သင်၏ ဇိမ်ခံတည်းခိုမှုများ၊ ကြိုတင်မှာယူမှုများနှင့် ကိုယ်ရေးအချက်အလက်များကို စီမံခန့်ခွဲပါ။</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-[#C5A572]/25 flex items-center gap-4 shrink-0">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#C5A572] to-[#D9BE8F] text-[#0F222C] flex items-center justify-center font-serif text-lg font-bold shadow">
              {user.full_name.charAt(0)}
            </div>
            <div>
              <span className="text-xs text-[#D9BE8F] block">အကောင့်အမျိုးအစား</span>
              <span className="font-semibold text-white">{user.role === 'admin' ? 'စီမံခန့်ခွဲသူ' : 'ဧည့်သည် အဖွဲ့ဝင်'}</span>
            </div>
          </div>
        </div>

        {/* Dashboard Tabs & Sections */}
        <div className="space-y-12">
          
          {/* My Reservations */}
          <div className="bg-white rounded-3xl shadow-xl border border-[#172B35]/10 p-8">
            <h3 className="font-serif text-2xl font-bold text-[#172B35] mb-6 flex items-center gap-2">
              <Calendar className="w-6 h-6 text-[#C5A572]" /> ကျွန်ုပ်၏ အခန်းကြိုတင်မှာယူမှုများ
            </h3>

            {loading ? (
              <p className="text-center py-10 text-[#C5A572] animate-pulse">ကြိုတင်မှာယူမှုများ ဖွင့်နေပါသည်...</p>
            ) : bookings.length === 0 ? (
              <div className="text-center py-12 bg-[#F8F7F4] rounded-2xl border border-dashed border-[#172B35]/20">
                <p className="text-sm text-[#252525]/70 mb-4">သင်သည် အခန်းကြိုတင်မှာယူမှု မပြုလုပ်ရသေးပါ။</p>
                <button
                  onClick={() => navigate('/rooms')}
                  className="px-6 py-3 bg-[#172B35] text-[#C5A572] rounded-xl text-xs font-semibold shadow cursor-pointer"
                >
                  အခန်းများ ကြည့်ရှုရန်
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {bookings.map(booking => {
                  const room = booking.room;
                  const primaryImg = room?.images?.find(i => i.is_primary)?.image_url || room?.images?.[0]?.image_url || 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&q=80&w=1200';
                  const statusLabel =
                    booking.status === 'confirmed' ? 'အတည်ပြုပြီး' :
                    booking.status === 'cancelled' ? 'ပယ်ဖျက်ပြီး' :
                    booking.status === 'checked_in' ? 'တည်းခိုနေဆဲ' :
                    booking.status === 'checked_out' ? 'ထွက်ခွာပြီး' : 'စောင့်ဆိုင်းဆဲ';
                  
                  return (
                    <div key={booking.id} className="bg-[#F8F7F4] rounded-2xl p-6 border border-[#172B35]/10 flex flex-col md:flex-row gap-6 items-center justify-between">
                      <div className="flex gap-4 items-center w-full md:w-auto">
                        <img src={primaryImg} alt="" className="w-24 h-24 rounded-xl object-cover border border-[#172B35]/10" />
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-serif font-bold text-lg text-[#172B35]">{room?.name || 'ဇိမ်ခံ Suite'}</span>
                            <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-semibold ${
                              booking.status === 'confirmed' ? 'bg-emerald-500/10 text-emerald-700' :
                              booking.status === 'cancelled' ? 'bg-red-500/10 text-red-700' :
                              'bg-amber-500/10 text-amber-700'
                            }`}>
                              {statusLabel}
                            </span>
                          </div>
                          <span className="text-xs text-[#252525]/65 block mt-1">ရည်ညွှန်းနံပါတ်: {booking.booking_reference}</span>
                          <span className="text-xs text-[#172B35] font-semibold block mt-1">
                            {booking.check_in_date} → {booking.check_out_date} ({booking.total_nights} ည)
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto justify-between border-t md:border-t-0 pt-4 md:pt-0 border-[#172B35]/10">
                        <div className="text-right">
                          <span className="text-xs text-[#252525]/60 block">စုစုပေါင်းကျသင့်ငွေ</span>
                          <span className="font-serif font-bold text-lg text-[#172B35]">${booking.total_price.toFixed(2)}</span>
                        </div>

                        <div className="flex gap-2">
                          {booking.status === 'confirmed' && (
                            <button
                              type="button"
                              onClick={() => setBookingToCancel(booking)}
                              className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-700 text-xs rounded-xl font-semibold transition cursor-pointer"
                            >
                              ကြိုတင်မှာယူမှု ပယ်ဖျက်ရန်
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => navigate(`/rooms/${booking.room_id}`)}
                            className="px-4 py-2 bg-[#172B35] text-[#C5A572] text-xs rounded-xl font-semibold transition shadow cursor-pointer"
                          >
                            အခန်းကြည့်ရှုရန်
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {errorMsg && (
              <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 text-red-700 rounded-xl text-sm">
                {errorMsg}
              </div>
            )}

            {bookingToCancel && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 border border-red-500/20 space-y-5">
                  <h3 className="font-serif text-2xl font-bold text-[#172B35] leading-[1.4]">ကြိုတင်မှာယူမှု ပယ်ဖျက်မည်လား?</h3>
                  <p className="text-sm text-[#252525]/75 leading-[1.8]">
                    ကြိုတင်မှာယူမှု နံပါတ် <span className="font-semibold text-[#172B35]">{bookingToCancel.booking_reference}</span> ကို ပယ်ဖျက်လိုသည်မှာ သေချာပါသလား? ဟိုတယ်၏ ပုံမှန်ပယ်ဖျက်ခြင်း မူဝါဒအတိုင်း ဆောင်ရွက်မည်ဖြစ်ပါသည်။
                  </p>
                  <div className="flex gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() => setBookingToCancel(null)}
                      className="flex-1 py-3 bg-gray-100 text-gray-700 font-semibold text-xs rounded-xl cursor-pointer"
                    >
                      မပယ်ဖျက်ပါ
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmCancelBooking}
                      className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-xl shadow cursor-pointer"
                    >
                      ပယ်ဖျက်ရန် အတည်ပြုမည်
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Concierge & Experience Requests */}
          <div className="bg-white rounded-3xl shadow-xl border border-[#172B35]/10 p-8">
            <h3 className="font-serif text-2xl font-bold text-[#172B35] mb-6 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-[#C5A572]" /> စားသောက်ခန်း၊ Spa နှင့် Concierge တောင်းဆိုမှုများ
            </h3>
            {conciergeRequests.length === 0 ? (
              <p className="text-sm text-[#252525]/70 leading-[1.8]">
                စားသောက်ခန်း၊ Spa၊ ရေကူးကန် Cabana သို့မဟုတ် ကိုယ်ပိုင်ယာဉ်မောင်း ကြိုတင်မှာယူမှု မရှိသေးပါ။ ပင်မစာမျက်နှာရှိ ဝန်ဆောင်မှုများတွင် ကြိုတင်မှာယူနိုင်ပါသည်။
              </p>
            ) : (
              <div className="space-y-4">
                {conciergeRequests.map(req => {
                  const reqStatusLabel =
                    req.status === 'confirmed' ? 'အတည်ပြုပြီး' :
                    req.status === 'completed' ? 'ပြီးစီးပြီး' :
                    req.status === 'cancelled' ? 'ပယ်ဖျက်ပြီး' : 'စောင့်ဆိုင်းဆဲ';
                  return (
                    <div key={req.id} className="bg-[#F8F7F4] rounded-2xl p-5 border border-[#172B35]/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-serif font-bold text-lg text-[#172B35]">{req.experience_title}</span>
                          <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-semibold ${
                            req.status === 'confirmed' || req.status === 'completed' ? 'bg-emerald-500/10 text-emerald-700' :
                            req.status === 'cancelled' ? 'bg-red-500/10 text-red-700' :
                            'bg-amber-500/10 text-amber-700'
                          }`}>
                            {reqStatusLabel}
                          </span>
                        </div>
                        <p className="text-xs text-[#252525]/70 mt-1">{req.package_option} • ရည်ညွှန်းနံပါတ်: {req.reference}</p>
                        <p className="text-xs text-[#172B35] font-semibold mt-1">
                          {req.preferred_date} • {req.preferred_time} (ဧည့်သည် {req.guests} ဦး)
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Profile Details */}
          <div className="bg-white rounded-3xl shadow-xl border border-[#172B35]/10 p-8">
            <h3 className="font-serif text-2xl font-bold text-[#172B35] mb-6 flex items-center gap-2">
              <User className="w-6 h-6 text-[#C5A572]" /> ကိုယ်ရေးအချက်အလက်များ
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-4 bg-[#F8F7F4] rounded-2xl border border-[#172B35]/10">
                <span className="text-xs text-[#252525]/60 block mb-1">အမည်အပြည့်အစုံ</span>
                <span className="font-semibold text-[#172B35]">{user.full_name}</span>
              </div>
              <div className="p-4 bg-[#F8F7F4] rounded-2xl border border-[#172B35]/10">
                <span className="text-xs text-[#252525]/60 block mb-1">အီးမေးလ်လိပ်စာ</span>
                <span className="font-semibold text-[#172B35]">{user.email}</span>
              </div>
              <div className="p-4 bg-[#F8F7F4] rounded-2xl border border-[#172B35]/10">
                <span className="text-xs text-[#252525]/60 block mb-1">ဖုန်းနံပါတ်</span>
                <span className="font-semibold text-[#172B35]">{user.phone || 'ထည့်သွင်းထားခြင်းမရှိပါ'}</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
