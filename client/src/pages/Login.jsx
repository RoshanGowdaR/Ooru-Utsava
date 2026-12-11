import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, LogIn, AlertCircle, Sparkles } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate(redirect);
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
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

        {error && (
          <div className="flex items-center gap-2 p-3 bg-rose-50 text-rose-700 text-xs rounded-xl border border-rose-200">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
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

        {/* Demo Quick Fills for Instant Evaluation */}
        <div className="pt-4 border-t border-surface-low space-y-2 text-center">
          <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider flex items-center justify-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-500" /> Quick Demo Fill
          </span>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => handleQuickLogin('organizer@ooruutsava.in', 'password123')}
              className="p-2 border border-outline-variant/60 rounded-xl hover:bg-surface-low text-primary font-semibold transition"
            >
              🎭 Organizer Login
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('admin@ooruutsava.in', 'password123')}
              className="p-2 border border-outline-variant/60 rounded-xl hover:bg-surface-low text-secondary font-semibold transition"
            >
              🛡️ Admin Login
            </button>
          </div>
        </div>

        <div className="text-center text-xs text-on-surface-variant">
          Don’t have an account?{' '}
          <Link to={`/register?redirect=${redirect}`} className="text-primary font-bold hover:underline">
            Register as Organizer / Citizen
          </Link>
        </div>
      </div>
    </div>
  );
}
