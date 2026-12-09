import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  GraduationCap,
  Eye,
  Volume2,
  Captions,
  Accessibility,
  SlidersHorizontal,
  Upload,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PageContainer from '../components/ui/PageContainer';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';

export default function LandingPage() {
  // State for interactive Hero Product Preview toolbar
  const [previewMode, setPreviewMode] = useState('visual');
  const [fontSize, setFontSize] = useState(16);
  const [highContrast, setHighContrast] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F4F7] text-[#2B1D16]">
      {/* 1. Shared Navigation */}
      <Navbar />

      <main className="flex-1 space-y-20 md:space-y-28 pb-16">
        {/* 2 & 3. HERO & PRODUCT PREVIEW SECTION */}
        <section
          aria-labelledby="hero-heading"
          className="relative overflow-hidden bg-gradient-to-br from-[#E4EEF7] via-[#F2F4F7] to-[#FDF3D7] border-b border-[#CBD7E3] pt-10 pb-14 md:pt-14 md:pb-20"
        >
          {/* Decorative backdrop accents */}
          <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#8DA9C4]/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 right-0 w-80 h-80 rounded-full bg-[#E0A11B]/20 blur-3xl" />

          <PageContainer>
            <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left Column: Hero Text (~55% width on desktop) */}
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 bg-white/85 border border-[#CBD7E3] px-3.5 py-1.5 rounded-full shadow-2xs">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E0A11B]" />
                  <span className="text-xs font-bold tracking-widest text-[#0D3B66] uppercase">
                    LEARNING THAT ADAPTS TO YOU
                  </span>
                </div>

                <h1
                  id="hero-heading"
                  className="text-3xl sm:text-4xl md:text-5xl lg:text-[3.35rem] font-extrabold text-[#2B1D16] tracking-tight leading-[1.12]"
                >
                  A brighter,{' '}
                  <span className="text-[#0D3B66] underline decoration-[#E0A11B] decoration-4 underline-offset-6">
                    accessible
                  </span>{' '}
                  way to learn.
                </h1>

                <p className="text-lg sm:text-xl text-[#4B4440] leading-relaxed max-w-2xl font-normal">
                  Upload learning materials and explore reading, listening, and cognitive support tools built around every learner&apos;s pace and preferences.
                </p>

                {/* CTAs */}
                <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                  <Link
                    to="/student/signup"
                    className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 min-h-12 rounded-xl bg-[#0D3B66] hover:bg-[#082744] text-white font-bold text-base shadow-md hover:shadow-lg transition-all text-center focus-visible:outline-3 focus-visible:outline-[#E0A11B]"
                  >
                    <span>Get started free</span>
                    <ArrowRight size={18} className="text-[#E0A11B]" aria-hidden="true" />
                  </Link>

                  <a
                    href="#modes"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-12 rounded-xl border-2 border-[#0D3B66] text-[#0D3B66] bg-white/85 hover:bg-[#E0A11B] hover:border-[#E0A11B] hover:text-[#2B1D16] font-bold text-base transition-all text-center focus-visible:outline-3 focus-visible:outline-[#0D3B66]"
                  >
                    <span>Explore modes</span>
                  </a>
                </div>

                {/* Highlight badges */}
                <div className="pt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl">
                  <div className="flex items-center gap-2.5 bg-white/85 border border-[#CBD7E3] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#2B1D16] shadow-2xs">
                    <CheckCircle2 size={17} className="text-[#0D3B66] shrink-0" aria-hidden="true" />
                    <span>Visual reading</span>
                  </div>
                  <div className="flex items-center gap-2.5 bg-white/85 border border-[#CBD7E3] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#2B1D16] shadow-2xs">
                    <CheckCircle2 size={17} className="text-[#E0A11B] shrink-0" aria-hidden="true" />
                    <span>Audio &amp; captions</span>
                  </div>
                  <div className="flex items-center gap-2.5 bg-white/85 border border-[#CBD7E3] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#2B1D16] shadow-2xs">
                    <CheckCircle2 size={17} className="text-[#4B6F94] shrink-0" aria-hidden="true" />
                    <span>Text simplification</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Hero Product Preview (~45% width on desktop) */}
              <div className="lg:col-span-5">
                <div className="relative">
                  {/* Decorative backdrop glow */}
                  <div className="absolute -inset-2.5 bg-gradient-to-tr from-[#0D3B66]/20 via-[#8DA9C4]/25 to-[#E0A11B]/25 rounded-3xl blur-xl -z-10" />

                  {/* Illustrative Product Preview Card */}
                  <div className="bg-white border-2 border-[#CBD7E3] rounded-2xl overflow-hidden shadow-xl">
                    {/* Yale Blue Window Header */}
                    <div className="bg-[#0D3B66] px-5 py-3.5 flex items-center justify-between text-white">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-[#E0A11B] text-[#2B1D16] flex items-center justify-center shrink-0">
                          <BookOpen size={16} aria-hidden="true" />
                        </div>
                        <div className="truncate">
                          <p className="text-xs font-bold text-white truncate">
                            Cell_Structure_Notes.pdf
                          </p>
                          <p className="text-[11px] text-[#CBD7E3]">
                            Interactive Workspace Preview
                          </p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#E0A11B] text-[#2B1D16] shrink-0">
                        Live Demo
                      </span>
                    </div>

                    <div className="p-5 space-y-4">
                      {/* Mode Selector Tabs */}
                      <div>
                        <div className="text-[11px] font-bold text-[#565B64] uppercase tracking-wider mb-1.5">
                          Active Mode Selector
                        </div>
                        <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#EDF2F7] rounded-xl border border-[#CBD7E3]">
                          <button
                            type="button"
                            onClick={() => setPreviewMode('visual')}
                            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              previewMode === 'visual'
                                ? 'bg-[#0D3B66] text-white shadow-xs'
                                : 'text-[#2B1D16] hover:bg-white/70'
                            }`}
                          >
                            <Eye size={13} aria-hidden="true" />
                            <span>Visual</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPreviewMode('hearing')}
                            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              previewMode === 'hearing'
                                ? 'bg-[#0D3B66] text-white shadow-xs'
                                : 'text-[#2B1D16] hover:bg-white/70'
                            }`}
                          >
                            <Captions size={13} aria-hidden="true" />
                            <span>Hearing</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPreviewMode('learning')}
                            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              previewMode === 'learning'
                                ? 'bg-[#0D3B66] text-white shadow-xs'
                                : 'text-[#2B1D16] hover:bg-white/70'
                            }`}
                          >
                            <Accessibility size={13} aria-hidden="true" />
                            <span>Support</span>
                          </button>
                        </div>
                      </div>

                      {/* Interactive Small Reading Toolbar */}
                      <div className="bg-[#F2F4F7] border border-[#CBD7E3] rounded-xl p-2.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setFontSize((s) => Math.max(14, s - 1))}
                            className="p-1.5 text-[#0D3B66] hover:bg-white rounded-lg cursor-pointer min-w-8 min-h-8 flex items-center justify-center transition-colors"
                            title="Decrease font size"
                            aria-label="Decrease text size"
                          >
                            <ZoomOut size={15} />
                          </button>
                          <span className="text-xs font-bold text-[#2B1D16] px-1.5">
                            {fontSize}px
                          </span>
                          <button
                            type="button"
                            onClick={() => setFontSize((s) => Math.min(22, s + 1))}
                            className="p-1.5 text-[#0D3B66] hover:bg-white rounded-lg cursor-pointer min-w-8 min-h-8 flex items-center justify-center transition-colors"
                            title="Increase font size"
                            aria-label="Increase text size"
                          >
                            <ZoomIn size={15} />
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setHighContrast(!highContrast)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                              highContrast
                                ? 'bg-[#2B1D16] text-[#FDF3D7] border-[#2B1D16]'
                                : 'bg-white text-[#2B1D16] border-[#CBD7E3] hover:border-[#8DA9C4]'
                            }`}
                            aria-pressed={highContrast}
                          >
                            {highContrast ? 'Coffee Dark' : 'Standard'}
                          </button>

                          <button
                            type="button"
                            onClick={() => setIsPlayingAudio(!isPlayingAudio)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                              isPlayingAudio
                                ? 'bg-[#0D3B66] text-white'
                                : 'bg-[#E0A11B] text-[#2B1D16] hover:bg-[#C68B10] hover:text-white'
                            }`}
                            aria-label={isPlayingAudio ? 'Pause demo speech' : 'Play demo speech'}
                          >
                            <Volume2 size={13} aria-hidden="true" />
                            <span>{isPlayingAudio ? 'Stop' : 'Listen'}</span>
                          </button>
                        </div>
                      </div>

                      {/* Preview Document Canvas */}
                      <div
                        className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                          highContrast
                            ? 'bg-[#2B1D16] text-[#FDF3D7] border-[#E0A11B]'
                            : 'bg-[#F8FAFC] text-[#2B1D16] border-[#CBD7E3]'
                        }`}
                        style={{ fontSize: `${fontSize}px` }}
                      >
                        {previewMode === 'visual' && (
                          <div className="space-y-2">
                            <h4
                              className={`font-bold text-sm tracking-tight ${
                                highContrast ? 'text-[#F4C456]' : 'text-[#0D3B66]'
                              }`}
                            >
                              1.1 Cellular Biology Overview
                            </h4>
                            <p className="leading-relaxed text-xs sm:text-sm opacity-95">
                              Plant and animal cells share common structures including the nucleus, mitochondria, and cytoplasm, each serving specialized biochemical roles.
                            </p>
                            <div
                              className={`pt-1 flex items-center gap-2 text-[11px] font-semibold ${
                                highContrast ? 'text-[#8DA9C4]' : 'text-[#565B64]'
                              }`}
                            >
                              <span className="inline-block w-2 h-2 rounded-full bg-[#E0A11B]" />
                              <span>Visual adjustment active ({fontSize}px)</span>
                            </div>
                          </div>
                        )}

                        {previewMode === 'hearing' && (
                          <div className="space-y-2">
                            <div
                              className={`flex items-center justify-between text-xs font-bold border-b pb-1.5 ${
                                highContrast
                                  ? 'text-[#F4C456] border-[#4A362D]'
                                  : 'text-[#0D3B66] border-[#CBD7E3]'
                              }`}
                            >
                              <span className="flex items-center gap-1.5">
                                <Captions size={14} /> Synchronized Caption
                              </span>
                              <span className="text-[11px] font-mono">01:14</span>
                            </div>
                            <p
                              className={`leading-relaxed text-xs sm:text-sm font-medium p-2.5 rounded-lg ${
                                highContrast ? 'bg-[#3B2820]' : 'bg-[#E8F0F7]'
                              }`}
                            >
                              &quot;Mitochondria are often referred to as the powerhouse of the cell because they produce ATP energy molecules.&quot;
                            </p>
                          </div>
                        )}

                        {previewMode === 'learning' && (
                          <div className="space-y-2">
                            <div
                              className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${
                                highContrast ? 'text-[#F4C456]' : 'text-[#8A5E00]'
                              }`}
                            >
                              <Sparkles size={13} /> Simplified Explanation
                            </div>
                            <p
                              className={`leading-relaxed text-xs sm:text-sm p-2.5 rounded-lg border ${
                                highContrast
                                  ? 'bg-[#3B2820] border-[#E0A11B]/40'
                                  : 'bg-[#FDF3D7] border-[#E0A11B]/50'
                              }`}
                            >
                              <strong>Summary:</strong> Cells are tiny building blocks. The nucleus is the brain, and mitochondria provide energy to keep cells working.
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="text-[11px] text-[#565B64] text-center">
                        Interactive preview. Full workspace adapts your uploaded lessons.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </PageContainer>
        </section>

        {/* 4. ACCESSIBILITY MODES SECTION */}
        <section id="modes" aria-labelledby="modes-heading" className="scroll-mt-24">
          <PageContainer>
            <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
              <Badge variant="goldenrod">Tailored Access</Badge>
              <h2
                id="modes-heading"
                className="text-3xl sm:text-4xl font-extrabold text-[#2B1D16] tracking-tight"
              >
                Choose how you learn
              </h2>
              <p className="text-[#565B64] text-base sm:text-lg">
                Switch seamlessly between dedicated accessibility modes built to support visual, auditory, and cognitive preferences.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              {/* Mode Card 1: Visual Mode (Yale Blue) */}
              <Card className="flex flex-col justify-between hoverEffect border-t-4 border-t-[#0D3B66]">
                <div className="space-y-4">
                  <div className="w-13 h-13 rounded-2xl bg-[#0D3B66] text-white flex items-center justify-center shadow-xs">
                    <Eye size={25} aria-hidden="true" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <h3 className="text-xl font-bold text-[#0D3B66]">
                        Visual Mode
                      </h3>
                      <Badge variant="yale">Reading</Badge>
                    </div>
                    <p className="text-sm text-[#565B64] leading-relaxed">
                      Readable content, adjustable text size, spacing, contrast, and text-to-speech with integrated playback controls.
                    </p>
                  </div>

                  <ul className="space-y-2.5 text-xs font-medium text-[#2B1D16] pt-3 border-t border-[#E6ECF2]">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={15} className="text-[#0D3B66] shrink-0" />
                      <span>Custom font scaling and line spacing</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={15} className="text-[#0D3B66] shrink-0" />
                      <span>High-contrast color themes</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={15} className="text-[#0D3B66] shrink-0" />
                      <span>Speech synthesis (Play, Pause, Stop)</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-6">
                  <Link
                    to="/student/login"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-11 rounded-xl border-2 border-[#0D3B66] text-[#0D3B66] hover:bg-[#0D3B66] hover:text-white font-bold text-sm transition-colors text-center"
                  >
                    <span>Explore Visual Mode</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              </Card>

              {/* Mode Card 2: Hearing Mode (Cool Steel) */}
              <Card className="flex flex-col justify-between hoverEffect border-t-4 border-t-[#8DA9C4]">
                <div className="space-y-4">
                  <div className="w-13 h-13 rounded-2xl bg-[#E8F0F7] border border-[#8DA9C4] text-[#0D3B66] flex items-center justify-center shadow-xs">
                    <Captions size={25} aria-hidden="true" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <h3 className="text-xl font-bold text-[#0D3B66]">
                        Hearing Mode
                      </h3>
                      <Badge variant="steel">Listening</Badge>
                    </div>
                    <p className="text-sm text-[#565B64] leading-relaxed">
                      Transcripts and captions for audio and video learning materials with clean timestamp playback.
                    </p>
                  </div>

                  <ul className="space-y-2.5 text-xs font-medium text-[#2B1D16] pt-3 border-t border-[#E6ECF2]">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={15} className="text-[#4E7194] shrink-0" />
                      <span>Speech-to-text transcript panel</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={15} className="text-[#4E7194] shrink-0" />
                      <span>Multi-format support (MP3, WAV, MP4)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={15} className="text-[#4E7194] shrink-0" />
                      <span>Copyable notes and transcript search</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-6">
                  <Link
                    to="/student/login"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-11 rounded-xl border-2 border-[#8DA9C4] bg-[#EEF3F8]/60 text-[#0D3B66] hover:bg-[#8DA9C4] hover:text-white font-bold text-sm transition-colors text-center"
                  >
                    <span>Explore Hearing Mode</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              </Card>

              {/* Mode Card 3: Learning Support Mode (Goldenrod + Dark Coffee) */}
              <Card className="flex flex-col justify-between hoverEffect border-t-4 border-t-[#E0A11B]">
                <div className="space-y-4">
                  <div className="w-13 h-13 rounded-2xl bg-[#FDF3D7] border border-[#E0A11B]/50 text-[#2B1D16] flex items-center justify-center shadow-xs">
                    <Accessibility size={25} aria-hidden="true" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <h3 className="text-xl font-bold text-[#2B1D16]">
                        Learning Support Mode
                      </h3>
                      <Badge variant="goldenrod">Cognitive</Badge>
                    </div>
                    <p className="text-sm text-[#565B64] leading-relaxed">
                      Dyslexia-friendly presentation, clear typography, and simplified explanations for challenging content.
                    </p>
                  </div>

                  <ul className="space-y-2.5 text-xs font-medium text-[#2B1D16] pt-3 border-t border-[#E6ECF2]">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={15} className="text-[#C68B10] shrink-0" />
                      <span>Readable dyslexia-friendly styling</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={15} className="text-[#C68B10] shrink-0" />
                      <span>Text simplification &amp; key summary blocks</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={15} className="text-[#C68B10] shrink-0" />
                      <span>Distraction-free reading focus</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-6">
                  <Link
                    to="/student/login"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-11 rounded-xl border-2 border-[#E0A11B] bg-[#FDF3D7]/60 text-[#2B1D16] hover:bg-[#E0A11B] font-bold text-sm transition-colors text-center"
                  >
                    <span>Explore Learning Support</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              </Card>
            </div>
          </PageContainer>
        </section>

        {/* 5. HOW IT WORKS SECTION (Yale Blue Showcase Band) */}
        <section id="how-it-works" aria-labelledby="how-it-works-heading" className="scroll-mt-24">
          <PageContainer>
            <div className="bg-gradient-to-br from-[#0D3B66] via-[#134674] to-[#2B1D16] border border-[#8DA9C4]/30 rounded-3xl p-8 sm:p-12 shadow-xl text-white">
              <div className="text-center max-w-xl mx-auto space-y-3 mb-12">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#E0A11B] text-[#2B1D16]">
                  Simple Process
                </span>
                <h2
                  id="how-it-works-heading"
                  className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight"
                >
                  How it works
                </h2>
                <p className="text-[#CBD7E3] text-base">
                  Three quick steps to transform any study resource into an inclusive, comfortable learning experience.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 relative">
                {/* Step 1 */}
                <div className="flex flex-col items-center text-center space-y-4 bg-white/8 backdrop-blur-xs border border-[#8DA9C4]/25 rounded-2xl p-6">
                  <div className="w-16 h-16 rounded-2xl bg-[#164A7A] border-2 border-[#8DA9C4]/50 flex items-center justify-center text-[#F4C456] shadow-md relative">
                    <Upload size={28} aria-hidden="true" />
                    <span className="absolute -top-2.5 -right-2.5 w-7 h-7 rounded-full bg-[#E0A11B] text-[#2B1D16] text-xs font-extrabold flex items-center justify-center shadow-xs">
                      1
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white">
                    Upload a learning material
                  </h3>
                  <p className="text-sm text-[#CBD7E3] leading-relaxed">
                    Upload course notes, textbooks, slides, audio lectures, or images in supported formats (PDF, TXT, images, audio).
                  </p>
                </div>

                {/* Step 2 */}
                <div className="flex flex-col items-center text-center space-y-4 bg-white/8 backdrop-blur-xs border border-[#8DA9C4]/25 rounded-2xl p-6">
                  <div className="w-16 h-16 rounded-2xl bg-[#164A7A] border-2 border-[#8DA9C4]/50 flex items-center justify-center text-[#F4C456] shadow-md relative">
                    <SlidersHorizontal size={28} aria-hidden="true" />
                    <span className="absolute -top-2.5 -right-2.5 w-7 h-7 rounded-full bg-[#E0A11B] text-[#2B1D16] text-xs font-extrabold flex items-center justify-center shadow-xs">
                      2
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white">
                    Choose a learning mode
                  </h3>
                  <p className="text-sm text-[#CBD7E3] leading-relaxed">
                    Switch seamlessly between Visual, Hearing, or Learning Support mode inside your dedicated workspace.
                  </p>
                </div>

                {/* Step 3 */}
                <div className="flex flex-col items-center text-center space-y-4 bg-white/8 backdrop-blur-xs border border-[#8DA9C4]/25 rounded-2xl p-6">
                  <div className="w-16 h-16 rounded-2xl bg-[#164A7A] border-2 border-[#8DA9C4]/50 flex items-center justify-center text-[#F4C456] shadow-md relative">
                    <BookOpen size={28} aria-hidden="true" />
                    <span className="absolute -top-2.5 -right-2.5 w-7 h-7 rounded-full bg-[#E0A11B] text-[#2B1D16] text-xs font-extrabold flex items-center justify-center shadow-xs">
                      3
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white">
                    Read, listen or use supports
                  </h3>
                  <p className="text-sm text-[#CBD7E3] leading-relaxed">
                    Customize text display, read alongside automated speech, review transcripts, or simplify challenging sentences.
                  </p>
                </div>
              </div>
            </div>
          </PageContainer>
        </section>

        {/* 6. ROLE ENTRY SECTION */}
        <section aria-labelledby="roles-heading">
          <PageContainer>
            <div className="text-center max-w-xl mx-auto space-y-3 mb-10">
              <Badge variant="steel">Get Started</Badge>
              <h2
                id="roles-heading"
                className="text-3xl sm:text-4xl font-extrabold text-[#2B1D16] tracking-tight"
              >
                Start with your learning role
              </h2>
              <p className="text-[#565B64] text-base">
                Choose your portal to manage classroom materials or access personalized study tools.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {/* Teacher Card */}
              <div className="bg-white border-2 border-[#CBD7E3] hover:border-[#0D3B66] rounded-2xl p-8 flex flex-col justify-between transition-all duration-200 shadow-sm hover:shadow-lg">
                <div className="space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#0D3B66] text-white flex items-center justify-center shadow-sm">
                    <GraduationCap size={30} aria-hidden="true" />
                  </div>
                  <div className="space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0D3B66]">
                      For Educators
                    </span>
                    <h3 className="text-2xl font-extrabold text-[#2B1D16]">
                      I&apos;m a Teacher
                    </h3>
                    <p className="text-sm text-[#565B64] leading-relaxed">
                      Organize and share learning materials with your class. Manage document privacy and inspect materials in every mode.
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#E6ECF2] text-xs font-medium text-[#2B1D16] space-y-1.5">
                    <p>✓ Upload PDFs, notes, and media</p>
                    <p>✓ Toggle shared / private student visibility</p>
                    <p>✓ Preview in all accessibility modes</p>
                  </div>
                </div>

                <div className="pt-6">
                  <Link
                    to="/teacher/login"
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-11 rounded-xl bg-[#0D3B66] hover:bg-[#082744] text-white font-bold text-base transition-colors shadow-sm text-center"
                  >
                    <span>Continue as Teacher</span>
                    <ArrowRight size={18} className="text-[#E0A11B]" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              {/* Student Card */}
              <div className="bg-white border-2 border-[#CBD7E3] hover:border-[#E0A11B] rounded-2xl p-8 flex flex-col justify-between transition-all duration-200 shadow-sm hover:shadow-lg">
                <div className="space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#E0A11B] text-[#2B1D16] flex items-center justify-center shadow-sm">
                    <BookOpen size={30} aria-hidden="true" />
                  </div>
                  <div className="space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#8A5E00]">
                      For Learners
                    </span>
                    <h3 className="text-2xl font-extrabold text-[#2B1D16]">
                      I&apos;m a Student
                    </h3>
                    <p className="text-sm text-[#565B64] leading-relaxed">
                      Access shared resources from your teachers and upload your own study materials with complete privacy.
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#E6ECF2] text-xs font-medium text-[#2B1D16] space-y-1.5">
                    <p>✓ Access materials shared with you</p>
                    <p>✓ Private uploads for personal study</p>
                    <p>✓ Tailored visual, audio, and simplified modes</p>
                  </div>
                </div>

                <div className="pt-6">
                  <Link
                    to="/student/login"
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-11 rounded-xl bg-[#E0A11B] hover:bg-[#C68B10] hover:text-white text-[#2B1D16] font-bold text-base transition-colors shadow-sm text-center"
                  >
                    <span>Continue as Student</span>
                    <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </PageContainer>
        </section>
      </main>

      {/* 7. Footer */}
      <Footer />
    </div>
  );
}
