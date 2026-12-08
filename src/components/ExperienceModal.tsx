import React, { useState, useEffect } from 'react';
import { X, Clock, MapPin, CheckCircle2, Sparkles, Calendar, Users } from 'lucide-react';
import { LUXURY_EXPERIENCES, ExperienceId } from '../data/experiences';
import { api } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { ConciergeRequest } from '../types';

interface ExperienceModalProps {
  experienceId: ExperienceId | null;
  onClose: () => void;
}

export function ExperienceModal({ experienceId, onClose }: ExperienceModalProps) {
  const { user } = useAuth();
  const experience = experienceId ? LUXURY_EXPERIENCES[experienceId] : null;

  const [selectedPackage, setSelectedPackage] = useState('');
  const [preferredDate, setPreferredDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [preferredTime, setPreferredTime] = useState('19:30');
  const [guests, setGuests] = useState(2);
  const [guestName, setGuestName] = useState(user?.full_name || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || '');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedRequest, setConfirmedRequest] = useState<ConciergeRequest | null>(null);

  useEffect(() => {
    if (experience) {
      setSelectedPackage(experience.packages[0].label);
      setConfirmedRequest(null);
      setError('');
      setNotes('');
    }
  }, [experienceId]);

  useEffect(() => {
    if (user) {
      setGuestName(prev => prev || user.full_name);
      setGuestEmail(prev => prev || user.email);
    }
  }, [user]);

  if (!experience) return null;

  const isMy = true;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const created = await api.createConciergeRequest({
        experience_id: experience.id,
        experience_title: experience.title,
        package_option: selectedPackage,
        preferred_date: preferredDate,
        preferred_time: preferredTime,
        guests,
        guest_name: guestName,
        guest_email: guestEmail,
        notes,
        user_id: user?.id
      });
      setConfirmedRequest(created);
    } catch (err: any) {
      setError(err.message || (isMy ? 'တောင်းဆိုမှု ပေးပို့၍ မရပါ' : 'Could not submit request'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="relative bg-[#F8F7F4] text-[#252525] rounded-3xl shadow-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto border border-[#C5A572]/30">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-[#172B35]/80 text-white hover:text-[#C5A572] flex items-center justify-center cursor-pointer transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero Image Header */}
        <div className="relative h-56 md:h-64 overflow-hidden">
          <img src={experience.image} alt={experience.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#172B35] via-[#172B35]/50 to-transparent" />
          <div className="absolute bottom-5 left-6 right-6 text-white">
            <span className="text-[#C5A572] uppercase tracking-[0.12em] text-xs font-semibold block">
              {experience.subtitle}
            </span>
            <h2 className="font-serif text-2xl md:text-4xl font-bold mt-1 leading-[1.3]">{experience.title}</h2>
          </div>
        </div>

        <div className="p-6 md:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left: Details & Highlights */}
          <div className="space-y-6">
            <p className={`text-sm text-[#252525]/85 font-light ${isMy ? 'leading-[1.9]' : 'leading-relaxed'}`}>
              {experience.description}
            </p>

            <div className="bg-white p-4 rounded-2xl border border-[#172B35]/10 space-y-2.5 text-sm">
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-[#C5A572] shrink-0" />
                <span className="font-medium text-[#172B35]">{experience.hours}</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-[#C5A572] shrink-0" />
                <span className="font-medium text-[#172B35]">{experience.location}</span>
              </div>
            </div>

            <div>
              <h4 className="font-serif text-lg font-bold text-[#172B35] mb-3">
                {isMy ? 'အထူး ဝန်ဆောင်မှုနှင့် စည်းမျဉ်းများ' : 'Signature Highlights'}
              </h4>
              <ul className="space-y-2">
                {experience.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-[#252525]/80 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-[#C5A572] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-serif text-lg font-bold text-[#172B35] mb-3">
                {isMy ? 'ရွေးချယ်နိုင်သော အစီအစဉ်များ' : 'Available Offerings'}
              </h4>
              <div className="space-y-2">
                {experience.packages.map((pkg, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedPackage(pkg.label)}
                    className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-2 text-xs transition cursor-pointer ${
                      selectedPackage === pkg.label
                        ? 'bg-[#172B35] text-white border-[#172B35]'
                        : 'bg-white text-[#172B35] border-[#172B35]/10 hover:border-[#C5A572]'
                    }`}
                  >
                    <span className="font-semibold leading-relaxed">{pkg.label}</span>
                    <span className="text-[#C5A572] font-bold shrink-0">{pkg.priceNote}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Reservation / Request Form */}
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-[#172B35]/10">
            {confirmedRequest ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-8 space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <span className="text-xs uppercase tracking-widest text-[#C5A572] font-semibold">
                  {isMy ? 'မှာယူမှု လက်ခံရရှိပါသည်' : 'Request Received'}
                </span>
                <h3 className="font-serif text-2xl font-bold text-[#172B35]">
                  {isMy ? 'ကြိုတင်မှာယူမှု အောင်မြင်ပါသည်' : 'Reservation Requested'}
                </h3>
                <p className="text-sm text-[#252525]/75 leading-relaxed">
                  {isMy ? (
                    <>
                      ကျွန်ုပ်တို့၏ Concierge အဖွဲ့သည် သင်၏ <span className="font-semibold text-[#172B35]">{confirmedRequest.experience_title}</span> ကြိုတင်မှာယူမှုကို လက်ခံရရှိပြီး ဖြစ်ပါသည်။
                    </>
                  ) : (
                    <>
                      Our concierge team has received your <span className="font-semibold text-[#172B35]">{confirmedRequest.experience_title}</span> request.
                    </>
                  )}
                </p>
                <div className="w-full bg-[#F8F7F4] p-4 rounded-xl border border-[#172B35]/10 text-left text-xs space-y-1.5">
                  <div className="flex justify-between gap-2">
                    <span className="text-[#252525]/60">{isMy ? 'အမှတ်စဉ် —' : 'Reference:'}</span>
                    <span className="font-bold text-[#172B35]">{confirmedRequest.reference}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#252525]/60">{isMy ? 'ရွေးချယ်မှု —' : 'Selection:'}</span>
                    <span className="font-semibold text-[#172B35] text-right">{confirmedRequest.package_option}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#252525]/60">{isMy ? 'ရက်စွဲနှင့် အချိန် —' : 'Date & Time:'}</span>
                    <span className="font-semibold text-[#172B35]">
                      {confirmedRequest.preferred_date} ({confirmedRequest.preferred_time})
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-3 bg-[#172B35] text-[#C5A572] font-semibold text-xs rounded-xl uppercase tracking-wider cursor-pointer"
                >
                  {isMy ? 'ပြီးပါပြီ' : 'Done'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <span className="text-[#C5A572] uppercase tracking-widest text-[11px] font-semibold block">
                    {isMy ? 'Concierge ကြိုတင်မှာယူခြင်း' : 'Concierge Reservation'}
                  </span>
                  <h3 className="font-serif text-xl font-bold text-[#172B35] mt-0.5">
                    {isMy ? 'အထူးဝန်ဆောင်မှု ကြိုတင်မှာယူရန်' : 'Reserve This Experience'}
                  </h3>
                </div>

                {error && (
                  <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-700 text-xs rounded-xl">
                    {error}
                  </div>
                )}

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">
                    {isMy ? 'ရွေးချယ်ထားသော အစီအစဉ်' : 'Selected Package'}
                  </label>
                  <select
                    value={selectedPackage}
                    onChange={(e) => setSelectedPackage(e.target.value)}
                    className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
                  >
                    {experience.packages.map((p, idx) => (
                      <option key={idx} value={p.label}>
                        {p.label} ({p.priceNote})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">
                      <Calendar className="w-3 h-3 inline mr-1 text-[#C5A572]" />
                      {isMy ? 'ရက်စွဲ' : 'Date'}
                    </label>
                    <input
                      type="date"
                      required
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#C5A572]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">
                      <Clock className="w-3 h-3 inline mr-1 text-[#C5A572]" />
                      {isMy ? 'အချိန်' : 'Time'}
                    </label>
                    <input
                      type="time"
                      required
                      value={preferredTime}
                      onChange={(e) => setPreferredTime(e.target.value)}
                      className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#C5A572]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">
                      <Users className="w-3 h-3 inline mr-1 text-[#C5A572]" />
                      {isMy ? 'ဧည့်သည်ဦးရေ' : 'Guests'}
                    </label>
                    <select
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#C5A572]"
                    >
                      {[1, 2, 3, 4, 6, 8].map(n => (
                        <option key={n} value={n}>
                          {isMy ? `ဧည့်သည် ${n} ဦး` : `${n} Guest${n > 1 ? 's' : ''}`}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">
                      {isMy ? 'ဧည့်သည်အမည်' : 'Guest Name'}
                    </label>
                    <input
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder={isMy ? 'သင်၏ အမည်အပြည့်အစုံ' : 'Your full name'}
                      className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#C5A572]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">
                    {isMy ? 'အီးမေးလ် လိပ်စာ' : 'Email Address'}
                  </label>
                  <input
                    type="email"
                    required
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="guest@example.com"
                    className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#C5A572]"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-1">
                    {isMy ? 'အထူးတောင်းဆိုချက် / မှတ်ချက်' : 'Preferences / Notes'}
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={
                      isMy
                        ? 'အထူးတောင်းဆိုချက်၊ မတည့်သော အစားအစာ၊ လေယာဉ်ချိန် သို့မဟုတ် အထူးအခမ်းအနား မှတ်ချက်များ...'
                        : 'Allergies, seating preference, flight number, or special occasion...'
                    }
                    className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#C5A572]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-[#172B35] hover:bg-[#1f3744] text-[#C5A572] font-bold rounded-xl transition uppercase tracking-wider text-xs shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  {submitting
                    ? (isMy ? 'ပေးပို့နေပါသည်...' : 'Submitting Request...')
                    : (isMy ? 'ကြိုတင်မှာယူမှု အတည်ပြုရန်' : 'Confirm Experience Request')}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
