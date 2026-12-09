import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { BookOpen, Menu, X, ArrowRight, LogIn, LogOut } from 'lucide-react';
import PageContainer from './ui/PageContainer';

export default function Navbar({
  user = null,
  onLogout,
  isLoggingOut = false
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isHome = location.pathname === '/';

  const scrollToSection = (sectionId) => {
    setIsMobileMenuOpen(false);
    if (!isHome) {
      navigate(`/#${sectionId}`);
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#CBD7E3] shadow-2xs">
      <PageContainer>
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo & Name */}
          <Link
            to="/"
            className="flex items-center gap-3 group focus-visible:outline-3 focus-visible:outline-[#E0A11B] focus-visible:outline-offset-2 rounded-xl p-1.5 -ml-1.5 transition-colors"
            aria-label="Inclusive Education Platform - Return to homepage"
          >
            <div className="relative w-10 h-10 rounded-xl bg-[#0D3B66] text-white flex items-center justify-center shadow-sm group-hover:bg-[#082744] transition-colors">
              <BookOpen size={21} aria-hidden="true" />
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#E0A11B] border-2 border-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-lg text-[#0D3B66] tracking-tight leading-none">
                InclusiveEdu
              </span>
              <span className="text-xs text-[#565B64] font-medium tracking-wide mt-0.5">
                Adaptive Learning Platform
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-7" aria-label="Main Navigation">
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="text-sm font-semibold text-[#2B1D16] hover:text-[#0D3B66] transition-colors cursor-pointer min-h-11 flex items-center"
            >
              How it works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('modes')}
              className="text-sm font-semibold text-[#2B1D16] hover:text-[#0D3B66] transition-colors cursor-pointer min-h-11 flex items-center"
            >
              Accessibility modes
            </button>
          </nav>

          {/* Desktop Action Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <span className="max-w-56 truncate text-sm font-semibold text-[#565B64]">
                  {user.email}
                </span>
                <button
                  type="button"
                  onClick={onLogout}
                  disabled={isLoggingOut}
                  className="inline-flex items-center gap-2 px-4 py-2 min-h-11 text-sm font-semibold text-[#0D3B66] border border-[#8DA9C4] bg-[#EEF3F8]/60 hover:bg-[#E1EBF4] rounded-xl transition-colors disabled:opacity-60 focus-visible:outline-3 focus-visible:outline-[#E0A11B] focus-visible:outline-offset-2"
                >
                  <LogOut size={16} aria-hidden="true" />
                  <span>{isLoggingOut ? 'Logging out...' : 'Log out'}</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/student/login"
                  className="inline-flex items-center gap-2 px-4 py-2 min-h-11 text-sm font-semibold text-[#0D3B66] border border-[#8DA9C4] bg-[#EEF3F8]/60 hover:bg-[#E1EBF4] rounded-xl transition-colors focus-visible:outline-3 focus-visible:outline-[#E0A11B] focus-visible:outline-offset-2"
                >
                  <LogIn size={16} aria-hidden="true" />
                  <span>Log in</span>
                </Link>
                <Link
                  to="/student/signup"
                  className="inline-flex items-center gap-2 px-5 py-2 min-h-11 text-sm font-bold text-[#2B1D16] bg-[#E0A11B] hover:bg-[#C68B10] hover:text-white rounded-xl shadow-xs transition-colors focus-visible:outline-3 focus-visible:outline-[#0D3B66] focus-visible:outline-offset-2"
                >
                  <span>Get started</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden flex items-center justify-center min-w-11 min-h-11 p-2 text-[#0D3B66] rounded-xl hover:bg-[#EEF3F8] transition-colors focus-visible:outline-3 focus-visible:outline-[#E0A11B]"
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {isMobileMenuOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {isMobileMenuOpen && (
          <div
            id="mobile-navigation"
            className="md:hidden border-t border-[#CBD7E3] py-4 space-y-3 bg-white"
          >
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="w-full text-left px-4 py-3 min-h-11 text-base font-semibold text-[#2B1D16] hover:bg-[#EEF3F8] rounded-xl flex items-center"
            >
              How it works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('modes')}
              className="w-full text-left px-4 py-3 min-h-11 text-base font-semibold text-[#2B1D16] hover:bg-[#EEF3F8] rounded-xl flex items-center"
            >
              Accessibility modes
            </button>
            <div className="pt-2 border-t border-[#CBD7E3] flex flex-col gap-2.5 px-2">
              {user ? (
                <>
                  <p className="px-2 text-sm font-semibold text-[#565B64]">
                    {user.email}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      onLogout?.();
                    }}
                    disabled={isLoggingOut}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-11 text-base font-semibold text-[#0D3B66] border border-[#8DA9C4] bg-[#EEF3F8]/60 rounded-xl hover:bg-[#E1EBF4] disabled:opacity-60"
                  >
                    <LogOut size={18} aria-hidden="true" />
                    <span>{isLoggingOut ? 'Logging out...' : 'Log out'}</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/student/login"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-11 text-base font-semibold text-[#0D3B66] border border-[#8DA9C4] bg-[#EEF3F8]/60 rounded-xl hover:bg-[#E1EBF4]"
                  >
                    <LogIn size={18} aria-hidden="true" />
                    <span>Log in</span>
                  </Link>
                  <Link
                    to="/student/signup"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-11 text-base font-bold text-[#2B1D16] bg-[#E0A11B] hover:bg-[#C68B10] hover:text-white rounded-xl shadow-xs"
                  >
                    <span>Get started</span>
                    <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </PageContainer>
    </header>
  );
}
