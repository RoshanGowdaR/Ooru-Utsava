import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User as UserIcon, Phone, AlertCircle, Building } from 'lucide-react';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('organizer');
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get('redirect') || '/';
  const redirect = rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    setLoading(true);
    try {
      const res = await register({ name, email, password, phone, role });
      if (res?.requiresEmailVerification) {
        setInfoMsg(res.message);
      } else {
        navigate(redirect);
      }
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="bg-white p-8 rounded-3xl border border-outline-variant/40 shadow-elevated max-w-md w-full space-y-6">
        <div className="text-center space-y-2">
          <img src="/logo.svg" alt="Ooru Utsava" className="h-10 mx-auto" />
          <h2 className="font-headline font-bold text-2xl text-on-surface">Join Ooru Utsava</h2>
          <p className="text-xs text-on-surface-variant">
            Create an account to publish events or bookmark gatherings
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 bg-rose-50 text-rose-700 text-xs rounded-xl border border-rose-200">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {infoMsg && (
          <div className="p-3 bg-emerald-50 text-emerald-700 text-xs rounded-xl border border-emerald-200 font-medium">
            {infoMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-on-surface mb-1.5">Full Name</label>
            <div className="relative">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Suresh Gowda"
                className="w-full pl-9 pr-3 py-2.5 border border-outline-variant/60 rounded-xl focus:outline-none focus:border-primary"
              />
              <UserIcon className="w-4 h-4 text-on-surface-variant absolute left-3 top-3" />
            </div>
          </div>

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
            <label className="block font-bold text-on-surface mb-1.5">Phone Number</label>
            <div className="relative">
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98450 12345"
                className="w-full pl-9 pr-3 py-2.5 border border-outline-variant/60 rounded-xl focus:outline-none focus:border-primary"
              />
              <Phone className="w-4 h-4 text-on-surface-variant absolute left-3 top-3" />
            </div>
          </div>

          <div>
            <label className="block font-bold text-on-surface mb-1.5">Password</label>
            <div className="relative">
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="w-full pl-9 pr-3 py-2.5 border border-outline-variant/60 rounded-xl focus:outline-none focus:border-primary"
              />
              <Lock className="w-4 h-4 text-on-surface-variant absolute left-3 top-3" />
            </div>
          </div>

          <div>
            <label className="block font-bold text-on-surface mb-1.5">Account Role</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole('organizer')}
                className={`py-2 px-3 rounded-xl border text-center transition font-semibold ${
                  role === 'organizer'
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-outline-variant/60 hover:bg-surface-low text-on-surface'
                }`}
              >
                Event Organizer
              </button>
              <button
                type="button"
                onClick={() => setRole('user')}
                className={`py-2 px-3 rounded-xl border text-center transition font-semibold ${
                  role === 'user'
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-outline-variant/60 hover:bg-surface-low text-on-surface'
                }`}
              >
                Citizen Devotee
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-primary text-white font-bold rounded-pill shadow hover:bg-primary-container transition flex items-center justify-center gap-2 disabled:opacity-50 text-xs mt-2"
          >
            <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
          </button>
        </form>

        <div className="text-center text-xs text-on-surface-variant">
          Already have an account?{' '}
          <Link to={`/login?redirect=${encodeURIComponent(redirect)}`} className="text-primary font-bold hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
