import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import { getCurrentUser, logout } from '../services/authService';

export default function RequireAuth({ children, role }) {
  const location = useLocation();
  const navigate = useNavigate();
  const loginPath = role === 'teacher' ? '/teacher/login' : '/student/login';
  const [user, setUser] = useState(null);
  const [isChecking, setIsChecking] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [logoutError, setLogoutError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const handleSessionExpired = () => {
      navigate(loginPath, {
        replace: true,
        state: { from: location }
      });
    };

    window.addEventListener('authentication-expired', handleSessionExpired);

    getCurrentUser()
      .then((authenticatedUser) => {
        if (!cancelled) {
          setUser(authenticatedUser);
        }
      })
      .catch((error) => {
        if (!cancelled && error.status !== 401) {
          setErrorMessage(error.message || 'Unable to verify your session.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsChecking(false);
        }
      });

    return () => {
      cancelled = true;
      window.removeEventListener(
        'authentication-expired',
        handleSessionExpired
      );
    };
  }, [location, loginPath, navigate]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    setLogoutError('');

    try {
      await logout();
      navigate(loginPath, { replace: true });
    } catch (error) {
      setLogoutError(error.message || 'Unable to log out. Please try again.');
      setIsLoggingOut(false);
    }
  };

  if (isChecking) {
    return (
      <main className="min-h-screen bg-[#F2F4F7] p-8 text-center text-[#565B64]">
        <p role="status">Verifying your session...</p>
      </main>
    );
  }

  if (errorMessage) {
    return (
      <main className="min-h-screen bg-[#F2F4F7] p-8 text-center text-[#2B1D16]">
        <p role="alert" className="mb-4 text-[#A62837]">{errorMessage}</p>
        <Link
          to={loginPath}
          className="font-semibold text-[#0D3B66] underline underline-offset-2"
        >
          Return to login
        </Link>
      </main>
    );
  }

  if (!user) {
    return (
      <Navigate
        to={loginPath}
        replace
        state={{ from: location }}
      />
    );
  }

  if (role && user.role !== role) {
    return (
      <Navigate
        to={user.role === 'teacher' ? '/teacher' : '/student'}
        replace
      />
    );
  }

  return (
    <>
      <Navbar
        user={user}
        onLogout={handleLogout}
        isLoggingOut={isLoggingOut}
      />
      {logoutError && (
        <div
          role="alert"
          className="border-b border-[#C93B4B]/30 bg-white px-4 py-3 text-center text-sm font-semibold text-[#A62837]"
        >
          {logoutError}
        </div>
      )}
      {children}
    </>
  );
}
