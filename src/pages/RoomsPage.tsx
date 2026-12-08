import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { Room, RoomType } from '../types';
import { Search, Filter, Users, ArrowRight, DollarSign } from 'lucide-react';

export function RoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedType = searchParams.get('type') || '';
  const selectedAdults = searchParams.get('adults') || '';
  const searchKeyword = searchParams.get('search') || '';
  const checkInParam = searchParams.get('check_in') || '';
  const checkOutParam = searchParams.get('check_out') || '';
  const featuredOnly = searchParams.get('featured') === 'true';

  const [maxPrice, setMaxPrice] = useState('2000');
  const [sortBy, setSortBy] = useState<'price_asc' | 'price_desc' | 'recommended'>('recommended');
  
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api.getRoomTypes(),
      api.getRooms({
        type: selectedType,
        max_price: Number(maxPrice),
        adults: selectedAdults ? Number(selectedAdults) : undefined,
        featured: featuredOnly || undefined,
        search: searchKeyword || undefined,
        check_in: checkInParam || undefined,
        check_out: checkOutParam || undefined
      })
    ])
      .then(([typesData, roomsData]) => {
        setRoomTypes(typesData);
        let sorted = [...roomsData];
        if (sortBy === 'price_asc') {
          sorted.sort((a, b) => a.price_per_night - b.price_per_night);
        } else if (sortBy === 'price_desc') {
          sorted.sort((a, b) => b.price_per_night - a.price_per_night);
        }
        setRooms(sorted);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [searchParams, maxPrice, sortBy]);

  const handleTypeChange = (typeSlug: string) => {
    const nextParams = new URLSearchParams(searchParams);
    if (typeSlug) {
      nextParams.set('type', typeSlug);
    } else {
      nextParams.delete('type');
    }
    setSearchParams(nextParams);
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#252525] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-[#C5A572] uppercase tracking-[0.2em] text-xs font-semibold">အထူးခမ်းနားသော အခန်းများ</span>
          <h1 className="text-3xl md:text-5xl font-serif text-[#172B35] font-bold mt-2 leading-[1.35]">အခန်းနှင့် Suite များ စုစည်းမှု</h1>
          <p className="text-[#252525]/75 mt-3 font-light leading-[1.8]">
            ပင်လယ်ပြင်မြင်ကွင်းကျယ် ရှုခင်းများ၊ သီးသန့် ဝရန်တာများနှင့် ကိုယ်ပိုင် Butler ဝန်ဆောင်မှုများပါဝင်သော အဆင့်မြင့် အခန်းတွဲများကို ရွေးချယ်တည်းခိုလိုက်ပါ။
          </p>
        </div>

        {/* Filters Toolbar */}
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-[#172B35]/10 mb-10 grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
          
          {/* Room Type Filter */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-2">အခန်းအမျိုးအစား</label>
            <select
              value={selectedType}
              onChange={(e) => handleTypeChange(e.target.value)}
              className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
            >
              <option value="">အခန်းအမျိုးအစားအားလုံး</option>
              {roomTypes.map(rt => (
                <option key={rt.id} value={rt.id}>{rt.name}</option>
              ))}
            </select>
          </div>

          {/* Max Price Filter */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-2">အများဆုံးဈေးနှုန်း — ${maxPrice} / ည</label>
            <input
              type="range"
              min="200"
              max="2000"
              step="50"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full accent-[#C5A572] cursor-pointer"
            />
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-[#172B35]/70 font-semibold mb-2">စီစဉ်ကြည့်ရှုရန်</label>
            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="w-full bg-[#F8F7F4] border border-[#172B35]/15 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#C5A572]"
            >
              <option value="recommended">အကြံပြုထားသော အခန်းများ</option>
              <option value="price_asc">ဈေးနှုန်း — နည်းရာမှ များရာသို့</option>
              <option value="price_desc">ဈေးနှုန်း — များရာမှ နည်းရာသို့</option>
            </select>
          </div>

          {/* Reset Filters */}
          <div className="flex items-end">
            <button
              onClick={() => {
                setSearchParams({});
                setMaxPrice('2000');
                setSortBy('recommended');
              }}
              className="w-full py-2.5 bg-[#172B35]/5 hover:bg-[#172B35]/10 text-[#172B35] font-semibold text-xs rounded-xl uppercase tracking-wider transition border border-[#172B35]/10 cursor-pointer"
            >
              စစ်ထုတ်မှု ပြန်လည်စတင်ရန်
            </button>
          </div>
        </div>

        {/* Rooms Grid */}
        {loading ? (
          <div className="text-center py-20">
            <p className="text-[#C5A572] font-serif text-lg animate-pulse">ရရှိနိုင်သော အခန်းများကို ရှာဖွေနေပါသည်...</p>
          </div>
        ) : rooms.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-lg border border-[#172B35]/10">
            <h3 className="font-serif text-xl font-bold text-[#172B35]">ကိုက်ညီသော အခန်းမတွေ့ပါ</h3>
            <p className="text-sm text-[#252525]/70 mt-2">ရှာဖွေမှု အချက်အလက်များ သို့မဟုတ် ဈေးနှုန်းကို ပြောင်းလဲကြည့်ရှုပါ။</p>
            <button
              onClick={() => setSearchParams({})}
              className="mt-6 px-6 py-2.5 bg-[#172B35] text-[#C5A572] rounded-xl text-xs uppercase tracking-wider font-semibold cursor-pointer"
            >
              အခန်းအားလုံး ကြည့်ရှုရန်
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {rooms.map(room => {
              const primaryImg = room.images?.find(i => i.is_primary)?.image_url || room.images?.[0]?.image_url || 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&q=80&w=1200';
              return (
                <div
                  key={room.id}
                  onClick={() => {
                    const nextParams = new URLSearchParams();
                    if (checkInParam) nextParams.set('check_in', checkInParam);
                    if (checkOutParam) nextParams.set('check_out', checkOutParam);
                    if (selectedAdults) nextParams.set('adults', selectedAdults);
                    const qs = nextParams.toString();
                    navigate(qs ? `/rooms/${room.id}?${qs}` : `/rooms/${room.id}`);
                  }}
                  className="bg-white rounded-2xl overflow-hidden shadow-xl border border-[#172B35]/10 hover:border-[#C5A572] transition cursor-pointer group flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-64 overflow-hidden">
                      <img
                        src={primaryImg}
                        alt={room.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                      <div className="absolute top-4 right-4 bg-[#172B35]/90 backdrop-blur-md px-3 py-1 rounded-full text-xs text-[#C5A572] border border-[#C5A572]/30 font-semibold shadow">
                        ${room.price_per_night} / ည
                      </div>
                      {room.room_type && (
                        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-xs text-[#172B35] font-medium shadow">
                          {room.room_type.name}
                        </div>
                      )}
                    </div>

                    <div className="p-6">
                      <h3 className="font-serif text-xl font-bold text-[#172B35] group-hover:text-[#C5A572] transition leading-[1.4]">{room.name}</h3>
                      <p className="text-sm text-[#252525]/75 mt-2 line-clamp-3 font-light leading-[1.75]">{room.description}</p>
                      
                      <div className="mt-4 flex flex-wrap gap-2">
                        {room.amenities?.slice(0, 3).map((am, idx) => (
                          <span key={idx} className="text-[11px] bg-[#172B35]/5 text-[#172B35] px-2.5 py-1 rounded-md font-medium">
                            {am.amenity_name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-4 border-t border-[#172B35]/10 flex items-center justify-between text-xs text-[#252525]/70 font-medium">
                    <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5 text-[#C5A572]" /> အများဆုံး လူကြီး {room.max_adults} ဦး • {room.size_sqm} m²</span>
                    <span className="text-[#172B35] font-semibold group-hover:text-[#C5A572] flex items-center gap-1 transition">
                      အသေးစိတ် ကြည့်ရှုရန် <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
