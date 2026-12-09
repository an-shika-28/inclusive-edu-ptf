import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  BookOpen,
  LockKeyhole,
  Mail,
  User
} from 'lucide-react';
import PageContainer from '../components/ui/PageContainer';
import Badge from '../components/ui/Badge';
import { login, registerAccount } from '../services/authService';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage({ role, mode }) {
  const navigate = useNavigate();
  const location = useLocation();

  const isRegistering = mode === 'signup';
  const roleName = role === 'teacher' ? 'Teacher' : 'Student';
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [teacherSignupCode, setTeacherSignupCode] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const cleanedEmail = email.trim().toLowerCase();

    if (!cleanedEmail) {
      setErrorMessage('Email address is required.');
      return;
    }

    if (!EMAIL_PATTERN.test(cleanedEmail)) {
      setErrorMessage('Enter a valid email address.');
      return;
    }

    if (!password) {
      setErrorMessage('Password is required.');
      return;
    }

    if (isRegistering && (password.length < 8 || !password.trim())) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }

    if (isRegistering && role === 'teacher' && !teacherSignupCode.trim()) {
      setErrorMessage('Teacher invitation code is required.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const response = isRegistering
        ? await registerAccount({
          email: cleanedEmail,
          password,
          displayName,
          teacherSignupCode: role === 'teacher'
            ? teacherSignupCode
            : undefined
        }, role)
        : await login({
          email: cleanedEmail,
          password,
          role
        });

      const user = response.user;
      const dashboardPath = user.role === 'teacher'
        ? '/teacher'
        : '/student';
      const requestedPath = location.state?.from?.pathname;
      const canReturnToRequestedPath =
        requestedPath?.startsWith('/workspace/') ||
        requestedPath === dashboardPath;

      navigate(
        canReturnToRequestedPath ? requestedPath : dashboardPath,
        { replace: true }
      );
    } catch (error) {
      setErrorMessage(error.message || 'Unable to authenticate. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#E6EFF7] via-[#F2F4F7] to-[#FDF3D7] text-[#2B1D16]">
      <header className="border-b border-[#CBD7E3] bg-white/95 backdrop-blur-md py-4">
        <PageContainer>
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="flex items-center gap-2.5 group focus-visible:outline-3 focus-visible:outline-[#E0A11B] rounded-xl p-1 transition-colors"
              aria-label="Inclusive Education Platform - Return to homepage"
            >
              <div className="relative w-9 h-9 rounded-xl bg-[#0D3B66] text-white flex items-center justify-center">
                <BookOpen size={20} aria-hidden="true" />
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#E0A11B] border-2 border-white" />
              </div>
              <span className="font-bold text-lg text-[#0D3B66] tracking-tight">
                InclusiveEdu
              </span>
            </Link>

            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#565B64] hover:text-[#0D3B66] px-3 py-2 rounded-xl transition-colors focus-visible:outline-3 focus-visible:outline-[#E0A11B]"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Back to home</span>
            </Link>
          </div>
        </PageContainer>
      </header>

      <main className="flex-1 flex items-center justify-center py-10 sm:py-16">
        <PageContainer>
          <div className="max-w-xl mx-auto">
            <div className="bg-white border-2 border-[#CBD7E3] rounded-2xl p-6 sm:p-10 shadow-lg space-y-8">
              <div className="text-center space-y-2">
                <div className="inline-block mb-1">
                  <Badge variant="goldenrod">Secure account access</Badge>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0D3B66] tracking-tight">
                  {roleName} {isRegistering ? 'Signup' : 'Login'}
                </h1>
                <p className="text-sm sm:text-base text-[#565B64]">
                  {isRegistering
                    ? `Create your ${role} account with your email address and password.`
                    : `Log in with your registered ${role} account.`}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {isRegistering && (
                  <>
                    <div>
                      <label
                        htmlFor="display-name"
                        className="block text-xs font-bold text-[#0D3B66] uppercase tracking-wide mb-1.5"
                      >
                        Display Name <span className="text-[#565B64] normal-case font-normal">(optional)</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8DA9C4]">
                          <User size={16} aria-hidden="true" />
                        </div>
                        <input
                          id="display-name"
                          type="text"
                          maxLength={120}
                          autoComplete="name"
                          placeholder="e.g. Alex"
                          value={displayName}
                          onChange={(event) => setDisplayName(event.target.value)}
                          className="w-full pl-10 pr-3.5 py-2.5 min-h-11 rounded-xl border border-[#CBD7E3] bg-[#F8FAFC] focus:bg-white text-sm text-[#2B1D16] placeholder-[#9AA2AD]"
                        />
                      </div>
                    </div>

                  </>
                )}

                {isRegistering && role === 'teacher' && (
                  <div>
                    <label
                      htmlFor="teacher-signup-code"
                      className="block text-xs font-bold text-[#0D3B66] uppercase tracking-wide mb-1.5"
                    >
                      Teacher Invitation Code *
                    </label>
                    <input
                      id="teacher-signup-code"
                      type="password"
                      required
                      maxLength={256}
                      autoComplete="off"
                      value={teacherSignupCode}
                      onChange={(event) => setTeacherSignupCode(event.target.value)}
                      className="w-full px-3.5 py-2.5 min-h-11 rounded-xl border border-[#CBD7E3] bg-[#F8FAFC] focus:bg-white text-sm text-[#2B1D16]"
                    />
                    <p className="mt-1.5 text-xs text-[#565B64]">
                      Enter the invitation code provided by your administrator.
                    </p>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="email-address"
                    className="block text-xs font-bold text-[#0D3B66] uppercase tracking-wide mb-1.5"
                  >
                    Email Address *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8DA9C4]">
                      <Mail size={16} aria-hidden="true" />
                    </div>
                    <input
                      id="email-address"
                      type="email"
                      required
                      maxLength={254}
                      autoComplete="email"
                      autoCapitalize="none"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 min-h-11 rounded-xl border border-[#CBD7E3] bg-[#F8FAFC] focus:bg-white text-sm text-[#2B1D16] placeholder-[#9AA2AD]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="block text-xs font-bold text-[#0D3B66] uppercase tracking-wide mb-1.5"
                  >
                    Password *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8DA9C4]">
                      <LockKeyhole size={16} aria-hidden="true" />
                    </div>
                    <input
                      id="password"
                      type="password"
                      required
                      minLength={isRegistering ? 8 : undefined}
                      maxLength={128}
                      autoComplete={isRegistering ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 min-h-11 rounded-xl border border-[#CBD7E3] bg-[#F8FAFC] focus:bg-white text-sm text-[#2B1D16]"
                    />
                  </div>
                  {isRegistering && (
                    <p className="mt-1.5 text-xs text-[#565B64]">
                      Use at least 8 characters.
                    </p>
                  )}
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="p-3 rounded-xl bg-[#FDF3D7] border border-[#E0A11B] text-xs font-semibold text-[#2B1D16] flex items-center gap-2"
                  >
                    <AlertCircle size={16} className="shrink-0 text-[#8A5E00]" aria-hidden="true" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="space-y-3 pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-11 rounded-xl bg-[#0D3B66] hover:bg-[#082744] text-white font-bold text-base transition-colors shadow-sm cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-3 focus-visible:outline-[#E0A11B]"
                  >
                    <span>
                      {isSubmitting
                        ? 'Please wait...'
                        : isRegistering
                          ? `Create ${roleName} Account`
                          : `Login as ${roleName}`}
                    </span>
                    <ArrowRight size={18} className="text-[#E0A11B]" aria-hidden="true" />
                  </button>
                </div>
              </form>

              <p className="text-center text-xs text-[#565B64]">
                {isRegistering ? 'Already have an account?' : 'Need an account?'}{' '}
                <Link
                  to={`/${role}/${isRegistering ? 'login' : 'signup'}`}
                  className="font-bold text-[#0D3B66] underline underline-offset-2 focus-visible:outline-3 focus-visible:outline-[#E0A11B]"
                >
                  {isRegistering ? 'Log in' : 'Sign up'}
                </Link>
              </p>
            </div>
          </div>
        </PageContainer>
      </main>

      <footer className="py-6 border-t border-[#CBD7E3] bg-white/80 text-center text-xs text-[#565B64]">
        <PageContainer>
          <p>Passwords are stored as salted, slow scrypt hashes and are never saved in plain text.</p>
        </PageContainer>
      </footer>
    </div>
  );
}
