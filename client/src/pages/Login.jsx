import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, LogIn, AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [showResend, setShowResend] = useState(false);
  const [resending, setResending] = useState(false);
  const [loading, setLoading] = useState(false);

  const { login, resendVerificationEmail, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get('redirect') || '/';
  const redirect = rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '/';

  // Handle Supabase email verification callback hash parameters cleanly
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash || hash.length < 2) return;

    const params = new URLSearchParams(hash.substring(1));
    const errorCode = params.get('error_code');
    const errorDesc = params.get('error_description');
    const authType = params.get('type');
    const hasToken = params.has('access_token');

    if (errorDesc || errorCode) {
      const friendly =
        errorCode === 'otp_expired'
          ? 'Your verification link has expired or was already used. Enter your email below and click "Resend Verification Email".'
          : errorDesc.replace(/\+/g, ' ');
      setError(friendly);
      setShowResend(true);
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    } else if (hasToken || authType === 'signup') {
      setInfoMsg('Email verified successfully! Signing you in...');
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated && infoMsg) {
      const timer = setTimeout(() => navigate(redirect), 900);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, infoMsg, navigate, redirect]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    setLoading(true);
    try {
      await login(email, password);
      navigate(redirect);
    } catch (err) {
      const msg = err.message || 'Invalid credentials';
      setError(msg);
      if (msg.toLowerCase().includes('email not confirmed')) {
        setShowResend(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setInfoMsg('');
    setResending(true);
    try {
      const res = await resendVerificationEmail(email.trim());
      setInfoMsg(res.message);
      setShowResend(false);
    } catch (err) {
      setError(err.message || 'Failed to resend verification email');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="bg-white p-8 rounded-3xl border border-outline-variant/40 shadow-elevated max-w-md w-full space-y-6">
        {/* Brand header */}
        <div className="text-center space-y-2">
          <img src="/logo.svg" alt="Ooru Utsava" className="h-10 mx-auto" />
          <h2 className="font-headline font-bold text-2xl text-on-surface">Welcome Back</h2>
          <p className="text-xs text-on-surface-variant">
            Sign in to manage your events, RSVPs, and bookmarks
          </p>
        </div>

        {infoMsg && (
          <div className="flex items-start gap-2 p-3 bg-emerald-50 text-emerald-700 text-xs rounded-xl border border-emerald-200">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{infoMsg}</span>
          </div>
        )}

        {error && (
          <div className="space-y-2 p-3 bg-rose-50 text-rose-700 text-xs rounded-xl border border-rose-200">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
            {showResend && (
              <button
                type="button"
                disabled={resending}
                onClick={handleResend}
                className="inline-flex items-center gap-1.5 text-[11px] font-bold text-primary hover:underline disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
                <span>{resending ? 'Sending...' : 'Resend Verification Email'}</span>
              </button>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-on-surface mb-1.5">Email Address</label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-9 pr-3 py-2.5 border border-outline-variant/60 rounded-xl focus:outline-none focus:border-primary"
              />
              <Mail className="w-4 h-4 text-on-surface-variant absolute left-3 top-3" />
            </div>
          </div>

          <div>
            <label className="block font-bold text-on-surface mb-1.5">Password</label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2.5 border border-outline-variant/60 rounded-xl focus:outline-none focus:border-primary"
              />
              <Lock className="w-4 h-4 text-on-surface-variant absolute left-3 top-3" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-primary text-white font-bold rounded-pill shadow hover:bg-primary-container transition flex items-center justify-center gap-2 disabled:opacity-50 text-xs"
          >
            <LogIn className="w-4 h-4" />
            <span>{loading ? 'Signing in...' : 'Sign In'}</span>
          </button>
        </form>

        <div className="text-center text-xs text-on-surface-variant">
          Don’t have an account?{' '}
          <Link to={`/register?redirect=${encodeURIComponent(redirect)}`} className="text-primary font-bold hover:underline">
            Register as Organizer / Citizen
          </Link>
        </div>
      </div>
    </div>
  );
}
