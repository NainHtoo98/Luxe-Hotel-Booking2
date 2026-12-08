import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Room, Booking, RoomType, UserProfile, Payment, AnalyticsStats, HotelSettings, ConciergeRequest } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { AuthModal } from '../components/AuthModal';
import { LayoutDashboard, Hotel, Calendar, Users, CreditCard, Settings, Plus, Edit, Trash2, CheckCircle2, XCircle, Search, DollarSign, TrendingUp, ShieldAlert, ArrowLeft, ShieldCheck, Sparkles, KeyRound, LogOut, ArrowUpRight, Clock } from 'lucide-react';

export function AdminDashboardPage() {
  const { user, token, adminStatus, refreshAdminStatus, changeAdminPassword, logout } = useAuth();
  const navigate = useNavigate();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'admin-setup'>('login');

  const [activeTab, setActiveTab] = useState<'overview' | 'rooms' | 'bookings' | 'concierge' | 'customers' | 'payments' | 'settings'>('overview');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<'all' | 'pending' | 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled'>('all');
  const [bookingSearch, setBookingSearch] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  
  const [stats, setStats] = useState<AnalyticsStats | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [conciergeRequests, setConciergeRequests] = useState<ConciergeRequest[]>([]);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [settings, setSettings] = useState<HotelSettings | null>(null);
  const [loading, setLoading] = useState(true);

  // Add / Edit / Delete Room Modal State
  const [isAddRoomOpen, setIsAddRoomOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [roomToDelete, setRoomToDelete] = useState<Room | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomNumber, setNewRoomNumber] = useState('');
  const [newRoomType, setNewRoomType] = useState('');
  const [newRoomPrice, setNewRoomPrice] = useState('450');
  const [newRoomAdults, setNewRoomAdults] = useState('2');
  const [newRoomSize, setNewRoomSize] = useState('50');
  const [newRoomDesc, setNewRoomDesc] = useState('');
  const [newRoomImage, setNewRoomImage] = useState('');

  // Admin Password Change State
  const [currentAdminPw, setCurrentAdminPw] = useState('');
  const [newAdminPw, setNewAdminPw] = useState('');
  const [confirmAdminPw, setConfirmAdminPw] = useState('');
  const [updatingPw, setUpdatingPw] = useState(false);

  const showNotice = (type: 'success' | 'error', message: string) => {
    setNotice({ type, message });
    setTimeout(() => setNotice(null), 4000);
  };

  const loadAdminData = async () => {
    try {
      const [statsData, roomsData, typesData, bookingsData, conciergeData, customersData, paymentsData, settingsData] = await Promise.all([
        api.getAnalytics(),
        api.getRooms(),
        api.getRoomTypes(),
        api.getBookings(),
        api.getConciergeRequests(),
        api.getCustomers(),
        api.getPayments(),
        api.getSettings()
      ]);
      setStats(statsData);
      setRooms(roomsData);
      setRoomTypes(typesData);
      setBookings(bookingsData);
      setConciergeRequests(conciergeData);
      setCustomers(customersData);
      setPayments(paymentsData);
      setSettings(settingsData);
      if (typesData.length > 0 && !newRoomType) {
        setNewRoomType(typesData[0].id);
      }
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshAdminStatus();
    if (user?.role === 'admin' && token) {
      setLoading(true);
      loadAdminData();
    } else {
      setLoading(false);
    }
  }, [user, token, refreshAdminStatus]);

  if (!user || user.role !== 'admin' || !token) {
    const needsSetup = Boolean(adminStatus && !adminStatus.configured && !adminStatus.envManaged);
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0E1E26] via-[#152B36] to-[#0B171E] flex flex-col items-center justify-center p-6 text-center text-[#F8F7F4]">
        <div className="max-w-lg w-full bg-white/5 backdrop-blur-md border border-[#C5A572]/30 rounded-3xl p-10 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-[#C5A572]/15 border border-[#C5A572]/30 flex items-center justify-center mx-auto mb-5">
            <ShieldAlert className="w-8 h-8 text-[#C5A572]" />
          </div>
          <h2 className="text-2xl font-serif font-bold text-white leading-[1.4]">
            {needsSetup ? 'စီမံခန့်ခွဲသူ လုံခြုံရေး စနစ် သတ်မှတ်ရန်' : 'စီမံခန့်ခွဲသူ အကောင့် ဝင်ရောက်ရန် လိုအပ်ပါသည်'}
          </h2>
          <p className="text-sm text-[#F8F7F4]/75 mt-3 mb-7 leading-[1.8]">
            {needsSetup
              ? 'အခန်းကြိုတင်မှာယူမှုများ၊ အခန်းစာရင်းနှင့် ငွေကြေးမှတ်တမ်းများကို ဝင်ရောက်ကြည့်ရှုနိုင်ရန် ကိုယ်ပိုင် Admin စကားဝှက်တစ်ခု သတ်မှတ်ကာကွယ်ပါ။'
              : `လက်ရှိတွင် ${user ? `${user.full_name} (${user.role})` : 'ဧည့်သည်'} အဖြစ် ဝင်ရောက်ထားပါသည်။ Admin Dashboard သို့ ဝင်ရောက်ရန် စီမံခန့်ခွဲသူ အကောင့်ဖြင့် ဝင်ရောက်ပေးပါ။`}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setAuthModalMode(needsSetup ? 'admin-setup' : 'login');
                setIsAuthOpen(true);
              }}
              className="px-6 py-3 bg-[#C5A572] hover:bg-[#d4b686] text-[#0E1E26] rounded-xl text-xs font-bold flex items-center gap-2 transition shadow-lg cursor-pointer whitespace-nowrap"
            >
              {needsSetup ? (
                <>
                  <KeyRound className="w-4 h-4" /> Admin စကားဝှက် သတ်မှတ်ရန်
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" /> Admin အဖြစ် ဝင်ရောက်ရန်
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-6 py-3 bg-white/10 hover:bg-white/15 text-[#F8F7F4] rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap"
            >
              ပင်မစာမျက်နှာသို့ ပြန်သွားရန်
            </button>
          </div>
        </div>
        <AuthModal
          isOpen={isAuthOpen}
          onClose={() => setIsAuthOpen(false)}
          defaultMode={authModalMode}
          prefillEmail={adminStatus?.adminEmail || 'admin@luxehotel.com'}
        />
      </div>
    );
  }

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createRoom({
        name: newRoomName,
        room_number: newRoomNumber,
        room_type_id: newRoomType,
        price_per_night: Number(newRoomPrice),
        max_adults: Number(newRoomAdults),
        size_sqm: Number(newRoomSize),
        description: newRoomDesc,
        images: newRoomImage ? [{ id: 'img-' + Date.now(), image_url: newRoomImage, is_primary: true }] : undefined
      } as any);
      setIsAddRoomOpen(false);
      setNewRoomName('');
      setNewRoomNumber('');
      setNewRoomDesc('');
      setNewRoomImage('');
      await loadAdminData();
      showNotice('success', 'New suite added successfully.');
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to create room');
    }
  };

  const handleUpdateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRoom) return;
    try {
      await api.updateRoom(editingRoom.id, {
        name: editingRoom.name,
        room_number: editingRoom.room_number,
        room_type_id: editingRoom.room_type_id,
        price_per_night: Number(editingRoom.price_per_night),
        max_adults: Number(editingRoom.max_adults),
        size_sqm: Number(editingRoom.size_sqm),
        status: editingRoom.status,
        description: editingRoom.description
      });
      setEditingRoom(null);
      await loadAdminData();
      showNotice('success', 'Suite updated successfully.');
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to update room');
    }
  };

  const handleConfirmDeleteRoom = async () => {
    if (!roomToDelete) return;
    try {
      await api.deleteRoom(roomToDelete.id);
      setRoomToDelete(null);
      await loadAdminData();
      showNotice('success', 'Suite deleted successfully.');
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to delete room');
    }
  };

  const handleUpdateBookingStatus = async (bookingId: string, status: string) => {
    try {
      const updated = await api.updateBookingStatus(bookingId, status);
      if (selectedBooking && selectedBooking.id === bookingId) {
        setSelectedBooking({ ...selectedBooking, status: updated.status });
      }
      await loadAdminData();
      showNotice('success', `Booking status updated to ${status.replace('_', ' ')}.`);
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to update status');
    }
  };

  const handleUpdateConciergeStatus = async (id: string, status: string) => {
    try {
      await api.updateConciergeRequestStatus(id, status);
      await loadAdminData();
      showNotice('success', `Concierge request marked as ${status}.`);
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to update concierge request');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    try {
      await api.updateSettings(settings);
      showNotice('success', 'Hotel settings updated successfully!');
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to update settings');
    }
  };

  const handleChangeAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newAdminPw.length < 8) {
      showNotice('error', 'New admin password must be at least 8 characters long.');
      return;
    }
    if (newAdminPw !== confirmAdminPw) {
      showNotice('error', 'New password confirmation does not match.');
      return;
    }
    setUpdatingPw(true);
    try {
      await changeAdminPassword(currentAdminPw, newAdminPw);
      setCurrentAdminPw('');
      setNewAdminPw('');
      setConfirmAdminPw('');
      showNotice('success', 'Administrator password updated successfully.');
    } catch (err: any) {
      showNotice('error', err.message || 'Failed to update admin password');
    } finally {
      setUpdatingPw(false);
    }
  };

  const activeBookings = bookings.filter(b => b.status !== 'cancelled');
  const roomPerformance = rooms
    .map(room => {
      const roomBookings = activeBookings.filter(b => b.room_id === room.id);
      const revenue = roomBookings.reduce((sum, b) => sum + Number(b.total_price || 0), 0);
      return {
        id: room.id,
        name: room.name,
        roomNumber: room.room_number,
        pricePerNight: room.price_per_night,
        bookingCount: roomBookings.length,
        revenue,
        status: room.status
      };
    })
    .sort((a, b) => b.revenue - a.revenue);

  const maxRoomRevenue = Math.max(1, ...roomPerformance.map(r => r.revenue));

  const statusCounts = {
    confirmed: bookings.filter(b => b.status === 'confirmed').length,
    pending: bookings.filter(b => b.status === 'pending').length,
    inHouse: bookings.filter(b => b.status === 'checked_in' || b.status === 'checked_out').length,
    cancelled: bookings.filter(b => b.status === 'cancelled').length,
  };
  const totalBookingCount = Math.max(1, bookings.length);
  const circumference = 2 * Math.PI * 44;
  const confirmedDash = (statusCounts.confirmed / totalBookingCount) * circumference;
  const pendingDash = (statusCounts.pending / totalBookingCount) * circumference;
  const inHouseDash = (statusCounts.inHouse / totalBookingCount) * circumference;
  const cancelledDash = (statusCounts.cancelled / totalBookingCount) * circumference;

  const occupancyPercent = Math.min(100, Math.max(0, Number(stats?.occupancy_rate || 0)));
  const occupancyCircumference = 2 * Math.PI * 34;
  const occupancyOffset = occupancyCircumference - (occupancyPercent / 100) * occupancyCircumference;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F2EDE2] via-[#FAF7F0] to-[#E8E0CF] text-[#1E242B] flex flex-col md:flex-row">
      
      {/* Admin Sidebar */}
      <aside className="w-full md:w-72 bg-gradient-to-b from-[#0D1D25] via-[#132833] to-[#0A161C] text-[#F8F7F4] p-6 flex flex-col justify-between shrink-0 border-r border-[#C5A572]/20 shadow-2xl">
        <div>
          <div className="flex items-center gap-3.5 mb-8 pb-6 border-b border-white/10">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#D9BE8F] to-[#B08D55] flex items-center justify-center text-[#0D1D25] shadow-lg">
              <Hotel className="w-5 h-5" />
            </div>
            <div>
              <span className="font-serif text-lg tracking-wider font-bold text-white block">LUXE ADMIN</span>
              <span className="text-[11px] text-[#C5A572] block">စီမံခန့်ခွဲမှု စင်တာ</span>
            </div>
          </div>

          <nav className="space-y-1.5">
            {[
              { id: 'overview', label: 'ပင်မခြုံငုံသုံးသပ်ချက်', icon: LayoutDashboard },
              { id: 'rooms', label: 'အခန်းများ စီမံခန့်ခွဲမှု', icon: Hotel },
              { id: 'bookings', label: 'ကြိုတင်မှာယူမှုများ', icon: Calendar },
              { id: 'concierge', label: 'Concierge နှင့် စားသောက်ခန်း', icon: Sparkles },
              { id: 'customers', label: 'ဧည့်သည်တော် စာရင်း', icon: Users },
              { id: 'payments', label: 'ငွေပေးချေမှု မှတ်တမ်း', icon: CreditCard },
              { id: 'settings', label: 'ဟိုတယ် ဆက်တင်များ', icon: Settings },
            ].map(tab => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#C5A572] to-[#D9BE8F] text-[#0D1D25] shadow-md'
                      : 'text-white/75 hover:bg-white/5 hover:text-[#D9BE8F]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-6 border-t border-white/10 space-y-2.5">
          <div className="px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 mb-2">
            <span className="text-[11px] text-[#C5A572] block">ဝင်ရောက်ထားသူ</span>
            <span className="text-xs font-semibold text-white truncate block mt-0.5">{user.full_name}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-xs text-red-300 rounded-xl transition cursor-pointer font-medium"
          >
            <LogOut className="w-4 h-4" /> အကောင့်မှ ထွက်ရန်
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white/5 hover:bg-white/10 text-xs text-[#C5A572] rounded-xl transition cursor-pointer font-medium"
          >
            <ArrowLeft className="w-4 h-4" /> ဝက်ဘ်ဆိုက်သို့ ပြန်သွားရန်
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto bg-[radial-gradient(ellipse_at_top_right,_rgba(197,165,114,0.16),_transparent_55%)]">
        <div className="max-w-7xl mx-auto">
          {notice && (
            <div className={`mb-6 px-4 py-3 rounded-xl border text-sm font-medium flex items-center justify-between ${
              notice.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}>
              <span>{notice.message}</span>
              <button type="button" onClick={() => setNotice(null)} className="text-xs font-bold ml-4 cursor-pointer">
                ပိတ်ရန်
              </button>
            </div>
          )}
          {loading ? (
            <div className="text-center py-24">
              <p className="text-[#9A773E] font-serif text-lg animate-pulse">စီမံခန့်ခွဲမှု အချက်အလက်များ ဖွင့်နေပါသည်...</p>
            </div>
          ) : (
            <>
              {/* 1. OVERVIEW TAB */}
              {activeTab === 'overview' && stats && (
                <div className="space-y-8">
                  {/* Executive Banner */}
                  <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F222C] via-[#173240] to-[#1F4252] text-[#F8F7F4] p-7 md:p-9 border border-[#C5A572]/30 shadow-xl">
                    <div className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-[#C5A572]/10 blur-2xl pointer-events-none" />
                    <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                      <div className="space-y-2 max-w-2xl">
                        <span className="text-[#D9BE8F] text-xs font-semibold tracking-wider block">
                          အမှုဆောင် ခြုံငုံသုံးသပ်ချက်
                        </span>
                        <h1 className="text-2xl md:text-4xl font-serif font-bold text-white leading-[1.3]">
                          {settings?.hotel_name || 'Luxe Hotel & Resorts'} — လုပ်ငန်းစွမ်းဆောင်ရည်
                        </h1>
                        <p className="text-sm text-[#F8F7F4]/80 leading-[1.8]">
                          လက်ရှိတွင် ရရှိနိုင်သော အခန်း {stats.available_rooms} ခန်း (စုစုပေါင်း {stats.total_rooms} ခန်း) ရှိပြီး အတည်ပြုပြီး ကြိုတင်မှာယူမှု {stats.confirmed_bookings} ခုနှင့် စောင့်ဆိုင်းဆဲ {stats.pending_bookings} ခု ရှိပါသည်။
                        </p>
                        <div className="pt-2 flex flex-wrap gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab('rooms');
                              setIsAddRoomOpen(true);
                            }}
                            className="px-4 py-2.5 bg-gradient-to-r from-[#C5A572] to-[#D9BE8F] hover:opacity-95 text-[#0F222C] rounded-xl text-xs font-bold transition shadow-md flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <Plus className="w-4 h-4" /> အခန်းအသစ် ထည့်ရန်
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTab('bookings')}
                            className="px-4 py-2.5 bg-white/10 hover:bg-white/15 text-white border border-white/15 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <Calendar className="w-4 h-4 text-[#D9BE8F]" /> ကြိုတင်မှာယူမှုများ စစ်ဆေးရန်
                          </button>
                        </div>
                      </div>

                      {/* Occupancy Gauge */}
                      <div className="flex items-center gap-5 bg-black/20 backdrop-blur-sm border border-[#C5A572]/25 rounded-2xl px-6 py-4 shrink-0 self-start lg:self-center">
                        <div className="relative w-20 h-20 flex items-center justify-center">
                          <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                            <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="7" />
                            <circle
                              cx="40"
                              cy="40"
                              r="34"
                              fill="none"
                              stroke="#D9BE8F"
                              strokeWidth="7"
                              strokeLinecap="round"
                              strokeDasharray={occupancyCircumference}
                              strokeDashoffset={occupancyOffset}
                            />
                          </svg>
                          <span className="absolute font-mono text-sm font-bold text-white tabular-nums">
                            {occupancyPercent}%
                          </span>
                        </div>
                        <div>
                          <span className="text-xs text-[#D9BE8F] block font-medium">အခန်းသုံးစွဲမှုနှုန်း</span>
                          <span className="font-serif text-2xl font-bold text-white tabular-nums mt-0.5 block">
                            {stats.total_rooms - stats.available_rooms} / {stats.total_rooms}
                          </span>
                          <span className="text-[11px] text-white/65 block mt-0.5">အသုံးပြုလျက်ရှိသော အခန်း</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Primary KPI Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {[
                      {
                        label: 'စုစုပေါင်း ဝင်ငွေ',
                        value: `$${stats.total_revenue.toLocaleString()}`,
                        note: `ငွေပေးချေမှု ${payments.length} ကြိမ်`,
                        icon: DollarSign,
                        accentBg: 'bg-emerald-50 text-emerald-700',
                        onClick: () => setActiveTab('payments')
                      },
                      {
                        label: 'အခန်းသုံးစွဲမှုနှုန်း',
                        value: `${stats.occupancy_rate}%`,
                        note: `အတည်ပြုပြီး ${stats.confirmed_bookings} ခု`,
                        icon: TrendingUp,
                        accentBg: 'bg-[#C5A572]/15 text-[#9A773E]',
                        onClick: () => { setBookingStatusFilter('confirmed'); setActiveTab('bookings'); }
                      },
                      {
                        label: 'စုစုပေါင်း ကြိုတင်မှာယူမှု',
                        value: `${stats.total_bookings}`,
                        note: `စောင့်ဆိုင်းဆဲ ${stats.pending_bookings} ခု`,
                        icon: Calendar,
                        accentBg: 'bg-[#172B35]/10 text-[#172B35]',
                        onClick: () => { setBookingStatusFilter('all'); setActiveTab('bookings'); }
                      },
                      {
                        label: 'ရရှိနိုင်သော အခန်းများ',
                        value: `${stats.available_rooms} / ${stats.total_rooms}`,
                        note: `အခန်းအမျိုးအစား ${roomTypes.length} မျိုး`,
                        icon: Hotel,
                        accentBg: 'bg-sky-50 text-sky-700',
                        onClick: () => setActiveTab('rooms')
                      }
                    ].map((s, idx) => {
                      const Icon = s.icon;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={s.onClick}
                          className="bg-white/95 backdrop-blur-sm p-6 rounded-2xl border border-[#172B35]/10 hover:border-[#C5A572] shadow-sm hover:shadow-lg transition text-left cursor-pointer group flex flex-col justify-between gap-4"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <span className="text-xs text-[#252525]/70 font-semibold leading-[1.5]">{s.label}</span>
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${s.accentBg}`}>
                              <Icon className="w-5 h-5" />
                            </div>
                          </div>
                          <div>
                            <span className="font-serif text-3xl font-bold text-[#172B35] tabular-nums block">{s.value}</span>
                            <div className="mt-2 pt-2.5 border-t border-[#172B35]/8 flex items-center justify-between text-xs text-[#252525]/60">
                              <span>{s.note}</span>
                              <ArrowUpRight className="w-3.5 h-3.5 text-[#C5A572] opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Analytics Row */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Suite Revenue & Utilization */}
                    <div className="lg:col-span-7 bg-white/95 backdrop-blur-sm rounded-3xl border border-[#172B35]/10 p-7 shadow-sm">
                      <div className="flex items-center justify-between gap-4 mb-6">
                        <div>
                          <h2 className="font-serif text-xl font-bold text-[#172B35]">အခန်းအလိုက် ဝင်ငွေနှင့် ကြိုတင်မှာယူမှု စွမ်းဆောင်ရည်</h2>
                          <p className="text-xs text-[#252525]/65 mt-1">အတည်ပြုပြီး ကြိုတင်မှာယူမှုများမှ အခန်းတစ်ခုချင်းစီ၏ ဝင်ငွေပံ့ပိုးမှု</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveTab('rooms')}
                          className="text-xs font-semibold text-[#9A773E] hover:text-[#172B35] transition cursor-pointer whitespace-nowrap"
                        >
                          အခန်းအားလုံး →
                        </button>
                      </div>

                      {roomPerformance.length === 0 ? (
                        <div className="py-12 text-center text-sm text-[#252525]/60">
                          အခန်းအချက်အလက် မရှိသေးပါ။
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {roomPerformance.map(item => {
                            const barWidth = item.revenue > 0 ? Math.max(8, Math.round((item.revenue / maxRoomRevenue) * 100)) : 0;
                            return (
                              <div key={item.id} className="space-y-1.5">
                                <div className="flex items-baseline justify-between gap-3 text-sm">
                                  <div className="min-w-0">
                                    <span className="font-semibold text-[#172B35] truncate block">{item.name}</span>
                                    <span className="text-xs text-[#252525]/60">
                                      အခန်း #{item.roomNumber} · ${item.pricePerNight}/ည · မှာယူမှု {item.bookingCount} ကြိမ်
                                    </span>
                                  </div>
                                  <span className="font-mono text-sm font-semibold text-[#172B35] tabular-nums shrink-0">
                                    ${item.revenue.toLocaleString()}
                                  </span>
                                </div>
                                <div className="h-2.5 w-full rounded-full bg-[#EFEAE0] overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-gradient-to-r from-[#172B35] via-[#2B4B5A] to-[#C5A572] transition-all duration-500"
                                    style={{ width: `${barWidth}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Booking Status Donut & Quick Operations */}
                    <div className="lg:col-span-5 bg-white/95 backdrop-blur-sm rounded-3xl border border-[#172B35]/10 p-7 shadow-sm flex flex-col justify-between">
                      <div>
                        <h2 className="font-serif text-xl font-bold text-[#172B35]">ကြိုတင်မှာယူမှု အခြေအနေ ခွဲခြမ်းမှု</h2>
                        <p className="text-xs text-[#252525]/65 mt-1">လက်ရှိ မှတ်တမ်းဝင်ထားသော အခြေအနေအလိုက် အချိုးအစား</p>

                        <div className="mt-6 flex items-center gap-6">
                          <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
                            <svg className="w-32 h-32 -rotate-90" viewBox="0 0 110 110">
                              <circle cx="55" cy="55" r="44" fill="none" stroke="#EFEAE0" strokeWidth="12" />
                              {statusCounts.confirmed > 0 && (
                                <circle
                                  cx="55"
                                  cy="55"
                                  r="44"
                                  fill="none"
                                  stroke="#10B981"
                                  strokeWidth="12"
                                  strokeDasharray={`${confirmedDash} ${circumference}`}
                                  strokeDashoffset={0}
                                />
                              )}
                              {statusCounts.pending > 0 && (
                                <circle
                                  cx="55"
                                  cy="55"
                                  r="44"
                                  fill="none"
                                  stroke="#D97706"
                                  strokeWidth="12"
                                  strokeDasharray={`${pendingDash} ${circumference}`}
                                  strokeDashoffset={-confirmedDash}
                                />
                              )}
                              {statusCounts.inHouse > 0 && (
                                <circle
                                  cx="55"
                                  cy="55"
                                  r="44"
                                  fill="none"
                                  stroke="#172B35"
                                  strokeWidth="12"
                                  strokeDasharray={`${inHouseDash} ${circumference}`}
                                  strokeDashoffset={-(confirmedDash + pendingDash)}
                                />
                              )}
                              {statusCounts.cancelled > 0 && (
                                <circle
                                  cx="55"
                                  cy="55"
                                  r="44"
                                  fill="none"
                                  stroke="#DC2626"
                                  strokeWidth="12"
                                  strokeDasharray={`${cancelledDash} ${circumference}`}
                                  strokeDashoffset={-(confirmedDash + pendingDash + inHouseDash)}
                                />
                              )}
                            </svg>
                            <div className="absolute text-center">
                              <span className="font-serif text-2xl font-bold text-[#172B35] tabular-nums block">{bookings.length}</span>
                              <span className="text-[10px] text-[#252525]/60 block">စုစုပေါင်း</span>
                            </div>
                          </div>

                          <div className="flex-1 space-y-2.5 text-xs">
                            <div className="flex items-center justify-between">
                              <span className="flex items-center gap-2 text-[#172B35] font-medium">
                                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> အတည်ပြုပြီး
                              </span>
                              <span className="font-mono font-semibold tabular-nums">{statusCounts.confirmed}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="flex items-center gap-2 text-[#172B35] font-medium">
                                <span className="w-2.5 h-2.5 rounded-sm bg-amber-600" /> စောင့်ဆိုင်းဆဲ
                              </span>
                              <span className="font-mono font-semibold tabular-nums">{statusCounts.pending}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="flex items-center gap-2 text-[#172B35] font-medium">
                                <span className="w-2.5 h-2.5 rounded-sm bg-[#172B35]" /> တည်းခို/ထွက်ခွာ
                              </span>
                              <span className="font-mono font-semibold tabular-nums">{statusCounts.inHouse}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="flex items-center gap-2 text-[#172B35] font-medium">
                                <span className="w-2.5 h-2.5 rounded-sm bg-red-600" /> ပယ်ဖျက်ပြီး
                              </span>
                              <span className="font-mono font-semibold tabular-nums">{statusCounts.cancelled}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="mt-6 pt-5 border-t border-[#172B35]/10 grid grid-cols-3 gap-3">
                        <button
                          type="button"
                          onClick={() => { setBookingStatusFilter('pending'); setActiveTab('bookings'); }}
                          className="p-3 rounded-xl bg-[#F7F4EC] hover:bg-[#EFE9DA] transition text-left cursor-pointer"
                        >
                          <span className="text-[11px] text-[#252525]/65 block">စောင့်ဆိုင်းဆဲ</span>
                          <span className="font-serif text-xl font-bold text-amber-700 tabular-nums mt-0.5 block">{stats.pending_bookings}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('concierge')}
                          className="p-3 rounded-xl bg-[#F7F4EC] hover:bg-[#EFE9DA] transition text-left cursor-pointer"
                        >
                          <span className="text-[11px] text-[#252525]/65 block">Concierge</span>
                          <span className="font-serif text-xl font-bold text-[#9A773E] tabular-nums mt-0.5 block">{conciergeRequests.length}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('customers')}
                          className="p-3 rounded-xl bg-[#F7F4EC] hover:bg-[#EFE9DA] transition text-left cursor-pointer"
                        >
                          <span className="text-[11px] text-[#252525]/65 block">ဧည့်သည်စာရင်း</span>
                          <span className="font-serif text-xl font-bold text-[#172B35] tabular-nums mt-0.5 block">{customers.length}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Recent Bookings & Concierge Activity */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Recent Bookings Table */}
                    <div className="lg:col-span-7 bg-white/95 backdrop-blur-sm rounded-3xl border border-[#172B35]/10 p-7 shadow-sm">
                      <div className="flex items-center justify-between gap-4 mb-5">
                        <div>
                          <h2 className="font-serif text-xl font-bold text-[#172B35]">လတ်တလော ကြိုတင်မှာယူမှုများ</h2>
                          <p className="text-xs text-[#252525]/65 mt-0.5">အသေးစိတ် ကြည့်ရှုစီမံရန် တစ်ခုခုကို နှိပ်ပါ</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveTab('bookings')}
                          className="text-xs font-semibold text-[#9A773E] hover:text-[#172B35] transition cursor-pointer whitespace-nowrap"
                        >
                          အားလုံးကြည့်ရှုရန် →
                        </button>
                      </div>

                      {bookings.length === 0 ? (
                        <p className="text-sm text-[#252525]/65 py-8 text-center">ကြိုတင်မှာယူမှု မှတ်တမ်း မရှိသေးပါ။</p>
                      ) : (
                        <div className="divide-y divide-[#172B35]/8">
                          {bookings.slice(0, 5).map(b => {
                            const statusText =
                              b.status === 'confirmed' ? 'အတည်ပြုပြီး' :
                              b.status === 'cancelled' ? 'ပယ်ဖျက်ပြီး' :
                              b.status === 'checked_in' ? 'တည်းခိုနေဆဲ' :
                              b.status === 'checked_out' ? 'ထွက်ခွာပြီး' : 'စောင့်ဆိုင်းဆဲ';
                            const statusColor =
                              b.status === 'confirmed' ? 'text-emerald-700' :
                              b.status === 'cancelled' ? 'text-red-700' :
                              b.status === 'pending' ? 'text-amber-700' : 'text-[#172B35]';
                            return (
                              <button
                                key={b.id}
                                type="button"
                                onClick={() => {
                                  setSelectedBooking(b);
                                  setActiveTab('bookings');
                                }}
                                className="w-full py-3.5 px-2 -mx-2 rounded-xl hover:bg-[#F7F4EC] transition flex items-center justify-between gap-4 text-left cursor-pointer"
                              >
                                <div className="min-w-0">
                                  <span className="font-semibold text-sm text-[#172B35] block truncate">
                                    {b.guest_full_name}
                                  </span>
                                  <span className="text-xs text-[#252525]/65 block truncate mt-0.5">
                                    {b.room?.name || 'Suite'} · {b.check_in_date} → {b.check_out_date}
                                  </span>
                                </div>
                                <div className="text-right shrink-0">
                                  <span className="font-mono text-sm font-semibold text-[#172B35] tabular-nums block">
                                    ${Number(b.total_price).toFixed(2)}
                                  </span>
                                  <span className={`text-xs font-semibold block mt-0.5 ${statusColor}`}>
                                    {statusText}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Recent Concierge Queue */}
                    <div className="lg:col-span-5 bg-white/95 backdrop-blur-sm rounded-3xl border border-[#172B35]/10 p-7 shadow-sm">
                      <div className="flex items-center justify-between gap-4 mb-5">
                        <div>
                          <h2 className="font-serif text-xl font-bold text-[#172B35]">Concierge ဝန်ဆောင်မှု စာရင်း</h2>
                          <p className="text-xs text-[#252525]/65 mt-0.5">စားသောက်ခန်း၊ Spa နှင့် ယာဉ်မောင်း တောင်းဆိုမှုများ</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveTab('concierge')}
                          className="text-xs font-semibold text-[#9A773E] hover:text-[#172B35] transition cursor-pointer whitespace-nowrap"
                        >
                          စီမံရန် →
                        </button>
                      </div>

                      {conciergeRequests.length === 0 ? (
                        <div className="py-10 text-center space-y-2">
                          <Clock className="w-7 h-7 text-[#C5A572] mx-auto" />
                          <p className="text-sm text-[#252525]/70">လတ်တလော Concierge တောင်းဆိုမှု မရှိသေးပါ။</p>
                        </div>
                      ) : (
                        <div className="divide-y divide-[#172B35]/8">
                          {conciergeRequests.slice(0, 4).map(req => {
                            const reqText =
                              req.status === 'confirmed' ? 'အတည်ပြုပြီး' :
                              req.status === 'completed' ? 'ပြီးစီးပြီး' :
                              req.status === 'cancelled' ? 'ပယ်ဖျက်ပြီး' : 'စောင့်ဆိုင်းဆဲ';
                            const reqColor =
                              req.status === 'confirmed' || req.status === 'completed' ? 'text-emerald-700' :
                              req.status === 'cancelled' ? 'text-red-700' : 'text-amber-700';
                            return (
                              <div key={req.id} className="py-3.5 flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                  <span className="font-semibold text-sm text-[#172B35] block truncate">{req.experience_title}</span>
                                  <span className="text-xs text-[#252525]/65 block truncate mt-0.5">
                                    {req.guest_name} · {req.preferred_date} ({req.preferred_time})
                                  </span>
                                </div>
                                <span className={`text-xs font-semibold shrink-0 ${reqColor}`}>{reqText}</span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

            {/* 2. ROOM MANAGEMENT TAB */}
            {activeTab === 'rooms' && (
              <div className="space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <span className="text-[#C5A572] uppercase tracking-[0.2em] text-xs font-semibold">Inventory</span>
                    <h1 className="text-3xl font-serif text-[#172B35] font-bold mt-1">Room & Suite Management</h1>
                  </div>
                  <button
                    onClick={() => setIsAddRoomOpen(true)}
                    className="px-5 py-2.5 bg-[#172B35] text-[#C5A572] rounded-xl text-xs uppercase tracking-wider font-semibold shadow-lg flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Add New Suite
                  </button>
                </div>

                <div className="bg-white rounded-3xl shadow-xl border border-[#172B35]/10 overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#172B35] text-white text-xs uppercase tracking-wider">
                        <th className="p-4">Suite Name</th>
                        <th className="p-4">Room #</th>
                        <th className="p-4">Price / Night</th>
                        <th className="p-4">Capacity</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#172B35]/10 text-sm">
                      {rooms.map(room => (
                        <tr key={room.id} className="hover:bg-[#F8F7F4] transition">
                          <td className="p-4 font-serif font-bold text-[#172B35]">{room.name}</td>
                          <td className="p-4 text-[#252525]/80">#{room.room_number}</td>
                          <td className="p-4 font-semibold text-[#172B35]">${room.price_per_night}</td>
                          <td className="p-4 text-[#252525]/80">Max {room.max_adults} Adults</td>
                          <td className="p-4">
                            <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-700 text-xs font-semibold rounded-full uppercase">
                              {room.status}
                            </span>
                          </td>
                          <td className="p-4 text-right whitespace-nowrap space-x-1">
                            <button
                              type="button"
                              onClick={() => setEditingRoom(room)}
                              className="p-2 text-[#172B35] hover:bg-[#C5A572]/20 rounded-lg transition cursor-pointer"
                              title="Edit Suite"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setRoomToDelete(room)}
                              className="p-2 text-red-600 hover:bg-red-500/10 rounded-lg transition cursor-pointer"
                              title="Delete Suite"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Edit Room Modal */}
                {editingRoom && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 border border-[#C5A572]/30 max-h-[90vh] overflow-y-auto">
                      <h3 className="font-serif text-2xl font-bold text-[#172B35] mb-6">Edit Suite</h3>
                      <form onSubmit={handleUpdateRoom} className="space-y-4">
                        <div>
                          <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">Suite Name</label>
                          <input
                            type="text"
                            required
                            value={editingRoom.name}
                            onChange={(e) => setEditingRoom({ ...editingRoom, name: e.target.value })}
                            className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">Room Number</label>
                            <input
                              type="text"
                              required
                              value={editingRoom.room_number}
                              onChange={(e) => setEditingRoom({ ...editingRoom, room_number: e.target.value })}
                              className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">Status</label>
                            <select
                              value={editingRoom.status}
                              onChange={(e) => setEditingRoom({ ...editingRoom, status: e.target.value as Room['status'] })}
                              className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
                            >
                              <option value="available">Available</option>
                              <option value="cleaning">Cleaning</option>
                              <option value="maintenance">Maintenance</option>
                            </select>
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                          <div>
                            <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">Price ($/night)</label>
                            <input
                              type="number"
                              required
                              value={editingRoom.price_per_night}
                              onChange={(e) => setEditingRoom({ ...editingRoom, price_per_night: Number(e.target.value) })}
                              className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">Max Adults</label>
                            <input
                              type="number"
                              required
                              value={editingRoom.max_adults}
                              onChange={(e) => setEditingRoom({ ...editingRoom, max_adults: Number(e.target.value) })}
                              className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">Size (m²)</label>
                            <input
                              type="number"
                              required
                              value={editingRoom.size_sqm}
                              onChange={(e) => setEditingRoom({ ...editingRoom, size_sqm: Number(e.target.value) })}
                              className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">Description</label>
                          <textarea
                            rows={3}
                            value={editingRoom.description}
                            onChange={(e) => setEditingRoom({ ...editingRoom, description: e.target.value })}
                            className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
                          />
                        </div>
                        <div className="flex gap-4 pt-4">
                          <button
                            type="button"
                            onClick={() => setEditingRoom(null)}
                            className="flex-1 py-3 bg-gray-100 text-gray-700 font-semibold text-xs rounded-xl uppercase tracking-wider cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="flex-1 py-3 bg-[#172B35] text-[#C5A572] font-semibold text-xs rounded-xl uppercase tracking-wider shadow cursor-pointer"
                          >
                            Save Changes
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}

                {/* Delete Room Confirmation Modal */}
                {roomToDelete && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 border border-red-500/20 space-y-5">
                      <h3 className="font-serif text-2xl font-bold text-[#172B35]">Delete Suite?</h3>
                      <p className="text-sm text-[#252525]/75">
                        Are you sure you want to delete <span className="font-semibold text-[#172B35]">{roomToDelete.name}</span> (#{roomToDelete.room_number})? This action cannot be undone.
                      </p>
                      <div className="flex gap-4 pt-2">
                        <button
                          type="button"
                          onClick={() => setRoomToDelete(null)}
                          className="flex-1 py-3 bg-gray-100 text-gray-700 font-semibold text-xs rounded-xl uppercase tracking-wider cursor-pointer"
                        >
                          Keep Suite
                        </button>
                        <button
                          type="button"
                          onClick={handleConfirmDeleteRoom}
                          className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-xl uppercase tracking-wider shadow cursor-pointer"
                        >
                          Delete Suite
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Add Room Modal */}
                {isAddRoomOpen && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 border border-[#C5A572]/30 max-h-[90vh] overflow-y-auto">
                      <h3 className="font-serif text-2xl font-bold text-[#172B35] mb-6">Add New Luxury Suite</h3>

                      <form onSubmit={handleCreateRoom} className="space-y-4">
                        <div>
                          <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">Suite Name</label>
                          <input
                            type="text"
                            required
                            placeholder="Royal Sapphire Suite"
                            value={newRoomName}
                            onChange={(e) => setNewRoomName(e.target.value)}
                            className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">Room Number</label>
                            <input
                              type="text"
                              required
                              placeholder="505"
                              value={newRoomNumber}
                              onChange={(e) => setNewRoomNumber(e.target.value)}
                              className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">Room Type</label>
                            <select
                              value={newRoomType}
                              onChange={(e) => setNewRoomType(e.target.value)}
                              className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
                            >
                              {roomTypes.map(rt => (
                                <option key={rt.id} value={rt.id}>{rt.name}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                          <div>
                            <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">Price ($/night)</label>
                            <input
                              type="number"
                              required
                              value={newRoomPrice}
                              onChange={(e) => setNewRoomPrice(e.target.value)}
                              className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">Max Adults</label>
                            <input
                              type="number"
                              required
                              value={newRoomAdults}
                              onChange={(e) => setNewRoomAdults(e.target.value)}
                              className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">Size (m²)</label>
                            <input
                              type="number"
                              required
                              value={newRoomSize}
                              onChange={(e) => setNewRoomSize(e.target.value)}
                              className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">Image URL</label>
                          <input
                            type="url"
                            placeholder="https://images.unsplash.com/..."
                            value={newRoomImage}
                            onChange={(e) => setNewRoomImage(e.target.value)}
                            className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">Description</label>
                          <textarea
                            rows={3}
                            value={newRoomDesc}
                            onChange={(e) => setNewRoomDesc(e.target.value)}
                            className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
                            placeholder="Luxurious suite details..."
                          />
                        </div>

                        <div className="flex gap-4 pt-4">
                          <button
                            type="button"
                            onClick={() => setIsAddRoomOpen(false)}
                            className="flex-1 py-3 bg-gray-100 text-gray-700 font-semibold text-xs rounded-xl uppercase tracking-wider"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="flex-1 py-3 bg-[#172B35] text-[#C5A572] font-semibold text-xs rounded-xl uppercase tracking-wider shadow"
                          >
                            Save Suite
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 3. BOOKING MANAGEMENT TAB */}
            {activeTab === 'bookings' && (
              <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div>
                    <span className="text-[#C5A572] uppercase tracking-[0.2em] text-xs font-semibold">Reservations</span>
                    <h1 className="text-3xl font-serif text-[#172B35] font-bold mt-1">Booking Management</h1>
                  </div>
                  <div className="relative w-full md:w-72">
                    <Search className="w-4 h-4 text-[#172B35]/50 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      placeholder="Search ref, guest, or suite..."
                      value={bookingSearch}
                      onChange={(e) => setBookingSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#172B35]/15 rounded-xl text-sm focus:outline-none focus:border-[#C5A572]"
                    />
                  </div>
                </div>

                {/* Status Filter Tabs */}
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'pending', label: 'Pending' },
                    { id: 'confirmed', label: 'Confirmed' },
                    { id: 'checked_in', label: 'Checked In' },
                    { id: 'checked_out', label: 'Checked Out' },
                    { id: 'cancelled', label: 'Cancelled' }
                  ].map(filter => (
                    <button
                      key={filter.id}
                      type="button"
                      onClick={() => setBookingStatusFilter(filter.id as any)}
                      className={`px-4 py-2 rounded-xl text-xs uppercase tracking-wider font-semibold transition cursor-pointer ${
                        bookingStatusFilter === filter.id
                          ? 'bg-[#172B35] text-[#C5A572] shadow'
                          : 'bg-white text-[#172B35]/70 hover:bg-[#172B35]/5 border border-[#172B35]/10'
                      }`}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>

                <div className="bg-white rounded-3xl shadow-xl border border-[#172B35]/10 overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#172B35] text-white text-xs uppercase tracking-wider">
                        <th className="p-4">Reference</th>
                        <th className="p-4">Guest Name</th>
                        <th className="p-4">Suite</th>
                        <th className="p-4">Dates</th>
                        <th className="p-4">Total</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#172B35]/10 text-sm">
                      {bookings
                        .filter(b => bookingStatusFilter === 'all' || b.status === bookingStatusFilter)
                        .filter(b => {
                          if (!bookingSearch.trim()) return true;
                          const q = bookingSearch.toLowerCase();
                          return (
                            b.booking_reference.toLowerCase().includes(q) ||
                            b.guest_full_name.toLowerCase().includes(q) ||
                            (b.room?.name || '').toLowerCase().includes(q)
                          );
                        })
                        .map(b => (
                        <tr key={b.id} className="hover:bg-[#F8F7F4] transition">
                          <td className="p-4 font-serif font-bold text-[#172B35]">{b.booking_reference}</td>
                          <td className="p-4 text-[#252525]/80">{b.guest_full_name}</td>
                          <td className="p-4 text-[#252525]/80">{b.room?.name || 'Suite'}</td>
                          <td className="p-4 text-[#252525]/80">{b.check_in_date} → {b.check_out_date}</td>
                          <td className="p-4 font-semibold text-[#172B35]">${b.total_price.toFixed(2)}</td>
                          <td className="p-4">
                            <button
                              type="button"
                              onClick={() => setSelectedBooking(b)}
                              className={`px-2.5 py-1 text-xs font-semibold rounded-full uppercase cursor-pointer transition ${
                                b.status === 'confirmed' ? 'bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20' :
                                b.status === 'checked_in' ? 'bg-blue-500/10 text-blue-700 hover:bg-blue-500/20' :
                                b.status === 'checked_out' ? 'bg-slate-500/10 text-slate-700 hover:bg-slate-500/20' :
                                b.status === 'cancelled' ? 'bg-red-500/10 text-red-700 hover:bg-red-500/20' :
                                'bg-amber-500/10 text-amber-700 hover:bg-amber-500/20'
                              }`}
                              title="Click to view or update booking"
                            >
                              {b.status.replace('_', ' ')}
                            </button>
                          </td>
                          <td className="p-4 text-right space-x-2 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setSelectedBooking(b)}
                              className="px-3 py-1 bg-[#172B35]/5 hover:bg-[#172B35]/10 text-[#172B35] text-xs font-semibold rounded-lg cursor-pointer transition"
                            >
                              Details
                            </button>
                            {b.status === 'pending' && (
                              <button
                                type="button"
                                onClick={() => handleUpdateBookingStatus(b.id, 'confirmed')}
                                className="px-3 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 text-xs font-semibold rounded-lg cursor-pointer transition"
                              >
                                Confirm
                              </button>
                            )}
                            {b.status === 'confirmed' && (
                              <button
                                type="button"
                                onClick={() => handleUpdateBookingStatus(b.id, 'checked_in')}
                                className="px-3 py-1 bg-blue-500/10 hover:bg-blue-500/20 text-blue-700 text-xs font-semibold rounded-lg cursor-pointer transition"
                              >
                                Check In
                              </button>
                            )}
                            {b.status === 'checked_in' && (
                              <button
                                type="button"
                                onClick={() => handleUpdateBookingStatus(b.id, 'checked_out')}
                                className="px-3 py-1 bg-slate-500/10 hover:bg-slate-500/20 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer transition"
                              >
                                Check Out
                              </button>
                            )}
                            {b.status !== 'cancelled' && b.status !== 'checked_out' && (
                              <button
                                type="button"
                                onClick={() => handleUpdateBookingStatus(b.id, 'cancelled')}
                                className="px-3 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-700 text-xs font-semibold rounded-lg cursor-pointer transition"
                              >
                                Cancel
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Booking Details Modal */}
                {selectedBooking && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 border border-[#C5A572]/30 space-y-5">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-xs uppercase tracking-widest text-[#C5A572] font-semibold">Reservation Details</span>
                          <h3 className="font-serif text-2xl font-bold text-[#172B35]">{selectedBooking.booking_reference}</h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedBooking(null)}
                          className="text-[#252525]/50 hover:text-[#172B35] cursor-pointer"
                        >
                          <XCircle className="w-6 h-6" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm bg-[#F8F7F4] p-4 rounded-2xl border border-[#172B35]/10">
                        <div>
                          <span className="text-xs text-[#252525]/60 uppercase block">Guest</span>
                          <span className="font-semibold text-[#172B35]">{selectedBooking.guest_full_name}</span>
                        </div>
                        <div>
                          <span className="text-xs text-[#252525]/60 uppercase block">Email</span>
                          <span className="font-semibold text-[#172B35] break-all">{selectedBooking.guest_email}</span>
                        </div>
                        <div>
                          <span className="text-xs text-[#252525]/60 uppercase block">Phone</span>
                          <span className="font-semibold text-[#172B35]">{selectedBooking.guest_phone}</span>
                        </div>
                        <div>
                          <span className="text-xs text-[#252525]/60 uppercase block">Suite</span>
                          <span className="font-semibold text-[#172B35]">{selectedBooking.room?.name || 'Suite'}</span>
                        </div>
                        <div>
                          <span className="text-xs text-[#252525]/60 uppercase block">Dates</span>
                          <span className="font-semibold text-[#172B35]">{selectedBooking.check_in_date} → {selectedBooking.check_out_date}</span>
                        </div>
                        <div>
                          <span className="text-xs text-[#252525]/60 uppercase block">Payment / Total</span>
                          <span className="font-semibold text-[#172B35]">${selectedBooking.total_price.toFixed(2)} ({selectedBooking.payment_status})</span>
                        </div>
                        {selectedBooking.special_requests && (
                          <div className="col-span-2">
                            <span className="text-xs text-[#252525]/60 uppercase block">Special Requests</span>
                            <span className="text-[#252525]">{selectedBooking.special_requests}</span>
                          </div>
                        )}
                      </div>

                      <div>
                        <span className="text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold block mb-2">Update Status</span>
                        <div className="flex flex-wrap gap-2">
                          {(['pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled'] as const).map(st => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => handleUpdateBookingStatus(selectedBooking.id, st)}
                              className={`px-3 py-1.5 rounded-xl text-xs uppercase font-semibold transition cursor-pointer ${
                                selectedBooking.status === st
                                  ? 'bg-[#172B35] text-[#C5A572]'
                                  : 'bg-[#F8F7F4] text-[#172B35] hover:bg-[#C5A572]/20 border border-[#172B35]/10'
                              }`}
                            >
                              {st.replace('_', ' ')}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 3B. CONCIERGE & DINING REQUESTS TAB */}
            {activeTab === 'concierge' && (
              <div className="space-y-8">
                <div>
                  <span className="text-[#C5A572] uppercase tracking-[0.2em] text-xs font-semibold">Experiences</span>
                  <h1 className="text-3xl font-serif text-[#172B35] font-bold mt-1">Concierge, Dining & Spa Requests</h1>
                </div>

                <div className="bg-white rounded-3xl shadow-xl border border-[#172B35]/10 overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#172B35] text-white text-xs uppercase tracking-wider">
                        <th className="p-4">Reference</th>
                        <th className="p-4">Experience</th>
                        <th className="p-4">Guest</th>
                        <th className="p-4">Date & Time</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#172B35]/10 text-sm">
                      {conciergeRequests.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-[#252525]/60">
                            No concierge or dining requests submitted yet.
                          </td>
                        </tr>
                      ) : conciergeRequests.map(req => (
                        <tr key={req.id} className="hover:bg-[#F8F7F4] transition">
                          <td className="p-4 font-serif font-bold text-[#172B35]">{req.reference}</td>
                          <td className="p-4">
                            <span className="font-semibold text-[#172B35] block">{req.experience_title}</span>
                            <span className="text-xs text-[#252525]/60">{req.package_option}</span>
                          </td>
                          <td className="p-4 text-[#252525]/80">
                            <span className="block">{req.guest_name}</span>
                            <span className="text-xs text-[#252525]/60">{req.guest_email}</span>
                          </td>
                          <td className="p-4 text-[#252525]/80">{req.preferred_date} • {req.preferred_time} ({req.guests} guests)</td>
                          <td className="p-4">
                            <span className={`px-2.5 py-1 text-xs font-semibold rounded-full uppercase ${
                              req.status === 'confirmed' || req.status === 'completed' ? 'bg-emerald-500/10 text-emerald-700' :
                              req.status === 'cancelled' ? 'bg-red-500/10 text-red-700' :
                              'bg-amber-500/10 text-amber-700'
                            }`}>
                              {req.status}
                            </span>
                          </td>
                          <td className="p-4 text-right space-x-2 whitespace-nowrap">
                            {req.status === 'pending' && (
                              <button
                                type="button"
                                onClick={() => handleUpdateConciergeStatus(req.id, 'confirmed')}
                                className="px-3 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 text-xs font-semibold rounded-lg cursor-pointer transition"
                              >
                                Confirm
                              </button>
                            )}
                            {req.status === 'confirmed' && (
                              <button
                                type="button"
                                onClick={() => handleUpdateConciergeStatus(req.id, 'completed')}
                                className="px-3 py-1 bg-blue-500/10 hover:bg-blue-500/20 text-blue-700 text-xs font-semibold rounded-lg cursor-pointer transition"
                              >
                                Complete
                              </button>
                            )}
                            {req.status !== 'cancelled' && req.status !== 'completed' && (
                              <button
                                type="button"
                                onClick={() => handleUpdateConciergeStatus(req.id, 'cancelled')}
                                className="px-3 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-700 text-xs font-semibold rounded-lg cursor-pointer transition"
                              >
                                Cancel
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 4. CUSTOMERS TAB */}
            {activeTab === 'customers' && (
              <div className="space-y-8">
                <div>
                  <span className="text-[#C5A572] uppercase tracking-[0.2em] text-xs font-semibold">CRM</span>
                  <h1 className="text-3xl font-serif text-[#172B35] font-bold mt-1">Customer Management</h1>
                </div>

                <div className="bg-white rounded-3xl shadow-xl border border-[#172B35]/10 overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#172B35] text-white text-xs uppercase tracking-wider">
                        <th className="p-4">Name</th>
                        <th className="p-4">Email</th>
                        <th className="p-4">Role</th>
                        <th className="p-4">Joined Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#172B35]/10 text-sm">
                      {customers.map(c => (
                        <tr key={c.id} className="hover:bg-[#F8F7F4] transition">
                          <td className="p-4 font-serif font-bold text-[#172B35]">{c.full_name}</td>
                          <td className="p-4 text-[#252525]/80">{c.email}</td>
                          <td className="p-4">
                            <span className="px-2.5 py-1 bg-blue-500/10 text-blue-700 text-xs font-semibold rounded-full uppercase">
                              {c.role}
                            </span>
                          </td>
                          <td className="p-4 text-[#252525]/80">{new Date(c.created_at).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 5. PAYMENTS TAB */}
            {activeTab === 'payments' && (
              <div className="space-y-8">
                <div>
                  <span className="text-[#C5A572] uppercase tracking-[0.2em] text-xs font-semibold">Financials</span>
                  <h1 className="text-3xl font-serif text-[#172B35] font-bold mt-1">Payment Transactions</h1>
                </div>

                <div className="bg-white rounded-3xl shadow-xl border border-[#172B35]/10 overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#172B35] text-white text-xs uppercase tracking-wider">
                        <th className="p-4">Transaction ID</th>
                        <th className="p-4">Booking Ref</th>
                        <th className="p-4">Amount</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#172B35]/10 text-sm">
                      {payments.map(p => (
                        <tr key={p.id} className="hover:bg-[#F8F7F4] transition">
                          <td className="p-4 font-mono text-xs text-[#252525]/80">{p.stripe_session_id || p.id}</td>
                          <td className="p-4 font-serif font-bold text-[#172B35]">{p.booking?.booking_reference || 'N/A'}</td>
                          <td className="p-4 font-semibold text-[#172B35]">${Number(p.amount).toFixed(2)} {p.currency.toUpperCase()}</td>
                          <td className="p-4">
                            <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-700 text-xs font-semibold rounded-full uppercase">
                              {p.status}
                            </span>
                          </td>
                          <td className="p-4 text-[#252525]/80">{new Date(p.created_at).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 6. SETTINGS TAB */}
            {activeTab === 'settings' && settings && (
              <div className="space-y-8 max-w-2xl">
                <div>
                  <span className="text-[#C5A572] uppercase tracking-[0.2em] text-xs font-semibold">Configuration</span>
                  <h1 className="text-3xl font-serif text-[#172B35] font-bold mt-1">Hotel Settings</h1>
                </div>

                <form onSubmit={handleSaveSettings} className="bg-white p-8 rounded-3xl shadow-xl border border-[#172B35]/10 space-y-6">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">Hotel Name</label>
                    <input
                      type="text"
                      value={settings.hotel_name}
                      onChange={(e) => setSettings({ ...settings, hotel_name: e.target.value })}
                      className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">Tagline</label>
                    <input
                      type="text"
                      value={settings.tagline}
                      onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                      className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">Email Address</label>
                      <input
                        type="email"
                        value={settings.email}
                        onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                        className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">Phone Number</label>
                      <input
                        type="text"
                        value={settings.phone}
                        onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                        className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">Address</label>
                    <input
                      type="text"
                      value={settings.address}
                      onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                      className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">Cancellation Policy</label>
                    <textarea
                      rows={3}
                      value={settings.cancellation_policy}
                      onChange={(e) => setSettings({ ...settings, cancellation_policy: e.target.value })}
                      className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-[#172B35] text-[#C5A572] font-semibold text-xs rounded-xl uppercase tracking-wider shadow cursor-pointer"
                  >
                    Save Changes
                  </button>
                </form>

                {/* Administrator Security Card */}
                <div className="bg-white p-8 rounded-3xl shadow-xl border border-[#172B35]/10 space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#172B35] text-[#C5A572] flex items-center justify-center">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-serif text-xl font-bold text-[#172B35]">Administrator Security</h2>
                      <p className="text-xs text-[#252525]/65">Rotate the password for {adminStatus?.adminEmail || 'admin@luxehotel.com'}.</p>
                    </div>
                  </div>

                  {adminStatus?.envManaged ? (
                    <div className="p-4 rounded-2xl bg-[#F8F7F4] border border-[#C5A572]/30 text-sm text-[#172B35]">
                      Administrator authentication is currently managed via the <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border">ADMIN_PASSCODE</code> environment secret. Update it in your Secrets settings to rotate the passcode.
                    </div>
                  ) : (
                    <form onSubmit={handleChangeAdminPassword} className="space-y-4">
                      <div>
                        <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">Current Password</label>
                        <input
                          type="password"
                          required
                          value={currentAdminPw}
                          onChange={(e) => setCurrentAdminPw(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">New Password (min 8 chars)</label>
                          <input
                            type="password"
                            required
                            minLength={8}
                            value={newAdminPw}
                            onChange={(e) => setNewAdminPw(e.target.value)}
                            placeholder="••••••••"
                            className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">Confirm New Password</label>
                          <input
                            type="password"
                            required
                            minLength={8}
                            value={confirmAdminPw}
                            onChange={(e) => setConfirmAdminPw(e.target.value)}
                            placeholder="••••••••"
                            className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        disabled={updatingPw}
                        className="w-full py-3 bg-[#C5A572] hover:bg-[#b0905d] text-[#172B35] font-bold text-xs rounded-xl uppercase tracking-wider shadow cursor-pointer disabled:opacity-60"
                      >
                        {updatingPw ? 'Updating Password...' : 'Update Admin Password'}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}
          </>
        )}
        </div>
      </main>
    </div>
  );
}
