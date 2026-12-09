import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import PageContainer from './ui/PageContainer';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="mt-20 border-t-4 border-[#E0A11B] bg-[#2B1D16] py-14 text-[#CBD7E3]">
      <PageContainer>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#4A362D]">
          {/* Brand & Mission Statement */}
          <div className="md:col-span-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#0D3B66] border border-[#8DA9C4]/40 text-[#E0A11B] flex items-center justify-center">
                <BookOpen size={18} aria-hidden="true" />
              </div>
              <span className="font-bold text-lg text-white">
                InclusiveEdu
              </span>
            </div>
            <p className="text-sm max-w-md text-[#B5B8BF] leading-relaxed">
              An accessible learning platform designed around different student needs. Upload learning materials and adapt them with reading, listening, and cognitive support tools.
            </p>
          </div>

          {/* Quick Navigation Links */}
          <div className="md:col-span-3 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#E0A11B]">
              Platform Navigation
            </h2>
            <ul className="space-y-2 text-sm text-[#CBD7E3]">
              <li>
                <button
                  type="button"
                  onClick={scrollToTop}
                  className="hover:text-[#E0A11B] transition-colors cursor-pointer text-left"
                >
                  Home
                </button>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  className="hover:text-[#E0A11B] transition-colors"
                >
                  How it works
                </a>
              </li>
              <li>
                <a
                  href="#modes"
                  className="hover:text-[#E0A11B] transition-colors"
                >
                  Accessibility modes
                </a>
              </li>
              <li>
                <Link
                  to="/student/login"
                  className="hover:text-[#E0A11B] transition-colors"
                >
                  Log in / Sign up
                </Link>
              </li>
            </ul>
          </div>

          {/* Project & Contract Note */}
          <div className="md:col-span-3 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#E0A11B]">
              Project Status
            </h2>
            <div className="p-4 rounded-xl bg-[#3B2820] border border-[#5A4035] text-xs space-y-1.5 text-[#CBD7E3]">
              <p className="font-semibold text-[#F4C456]">
                Prototype Stage
              </p>
              <p className="text-[#B5B8BF]">
                Academic prototype exploring accessible educational technology interfaces.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Note */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9AA2AD]">
          <p>
            &copy; 2026 Inclusive Education Platform. Developed under Team Build Contract v4.
          </p>
          <p>
            Built for accessibility, high readability, and multimodal learning.
          </p>
        </div>
      </PageContainer>
    </footer>
  );
}
