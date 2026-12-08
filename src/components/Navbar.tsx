import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { AuthModal } from './AuthModal';
import { Hotel, User, Shield, LogOut, Calendar, Menu, X } from 'lucide-react';

export function Navbar() {
  const { user, logout } = useAuth();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const openLogin = () => {
    setAuthMode('login');
    setIsAuthOpen(true);
  };

  const openRegister = () => {
    setAuthMode('register');
    setIsAuthOpen(true);
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#172B35]/95 backdrop-blur-md border-b border-[#C5A572]/20 text-[#F8F7F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-full bg-[#C5A572] flex items-center justify-center text-[#172B35] group-hover:scale-105 transition shadow-lg">
              <Hotel className="w-5 h-5" />
            </div>
            <div>
              <span className="font-serif text-xl tracking-wider font-bold text-white block">LUXE HOTEL</span>
              <span className="text-[10px] tracking-wider text-[#C5A572] block">Beverly Hills နှင့် အပန်းဖြေစခန်းများ</span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-8">
            <Link 
              to="/" 
              className={`text-sm tracking-wide transition ${isActive('/') ? 'text-[#C5A572] font-semibold' : 'text-[#F8F7F4]/80 hover:text-[#C5A572]'}`}
            >
              ပင်မစာမျက်နှာ
            </Link>
            <Link 
              to="/rooms" 
              className={`text-sm tracking-wide transition ${isActive('/rooms') ? 'text-[#C5A572] font-semibold' : 'text-[#F8F7F4]/80 hover:text-[#C5A572]'}`}
            >
              အခန်းများနှင့် Suite များ
            </Link>
            {user && (
              <Link 
                to="/dashboard" 
                className={`text-sm tracking-wide transition flex items-center gap-1.5 ${isActive('/dashboard') ? 'text-[#C5A572] font-semibold' : 'text-[#F8F7F4]/80 hover:text-[#C5A572]'}`}
              >
                <Calendar className="w-4 h-4 text-[#C5A572]" /> ကျွန်ုပ်၏ ကြိုတင်မှာယူမှုများ
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link 
                to="/admin" 
                className={`text-sm tracking-wide transition flex items-center gap-1.5 text-[#C5A572] font-semibold bg-[#C5A572]/10 px-3 py-1.5 rounded-full border border-[#C5A572]/30 hover:bg-[#C5A572]/20`}
              >
                <Shield className="w-4 h-4" /> စီမံခန့်ခွဲမှု စင်တာ
              </Link>
            )}
          </nav>

          {/* User Auth & Actions */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="text-xs text-[#C5A572] block font-medium">ကြိုဆိုပါသည်၊</span>
                  <span className="text-sm font-semibold text-white">{user.full_name}</span>
                </div>
                <button
                  onClick={logout}
                  title="ထွက်ရန်"
                  className="p-2 rounded-full bg-white/5 hover:bg-red-500/20 text-[#F8F7F4]/80 hover:text-red-400 transition border border-white/10"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  onClick={openLogin}
                  className="text-xs px-4 py-2 text-[#F8F7F4] hover:text-[#C5A572] transition font-semibold cursor-pointer"
                >
                  အကောင့်ဝင်ရန်
                </button>
                <button
                  onClick={openRegister}
                  className="text-xs px-5 py-2.5 bg-[#C5A572] hover:bg-[#b0905d] text-[#172B35] font-bold rounded-lg transition shadow-md cursor-pointer"
                >
                  ယခု ကြိုတင်မှာယူရန်
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-white"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#172B35] border-b border-[#C5A572]/20 px-4 pt-2 pb-6 space-y-4">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm text-white py-2 border-b border-white/10"
            >
              ပင်မစာမျက်နှာ
            </Link>
            <Link
              to="/rooms"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm text-white py-2 border-b border-white/10"
            >
              အခန်းများနှင့် Suite များ
            </Link>
            {user && (
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-sm text-white py-2 border-b border-white/10 flex items-center gap-2"
              >
                <Calendar className="w-4 h-4 text-[#C5A572]" /> ကျွန်ုပ်၏ ကြိုတင်မှာယူမှုများ
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-sm text-[#C5A572] py-2 border-b border-white/10 flex items-center gap-2 font-semibold"
              >
                <Shield className="w-4 h-4" /> စီမံခန့်ခွဲမှု စင်တာ
              </Link>
            )}
            <div className="pt-2 flex flex-col gap-3">
              {user ? (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#C5A572]">{user.full_name}</span>
                  <button onClick={() => { logout(); setMobileMenuOpen(false); }} className="text-xs text-red-400">ထွက်ရန်</button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <button onClick={() => { openLogin(); setMobileMenuOpen(false); }} className="flex-1 py-2 text-xs bg-white/15 text-white rounded">အကောင့်ဝင်ရန်</button>
                  <button onClick={() => { openRegister(); setMobileMenuOpen(false); }} className="flex-1 py-2 text-xs bg-[#C5A572] text-[#172B35] font-bold rounded">ကြိုတင်မှာယူရန်</button>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} defaultMode={authMode} />
    </>
  );
}
