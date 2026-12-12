import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { isFirebaseClientConfigured } from '../services/firebaseClient.js';

export function LoginPage() {
  const navigate = useNavigate();
  const { user, bootstrapStatus, loginWithFirebase } = useAuth();

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/admin', { replace: true });
    }
  }, [user, navigate]);

  const handleFirebaseGoogle = async () => {
    setError('');
    setSubmitting(true);
    try {
      await loginWithFirebase();
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Firebase authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  const firebaseAvailable = isFirebaseClientConfigured() && bootstrapStatus.firebaseEnabled;

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-6 py-14">
      <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-8 space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#8C650D] dark:text-[#F3D26A]">
            <span>Sign In</span>
          </div>
          <h1 className="font-display text-3xl font-bold text-[#0B1D3A] dark:text-white">
            Sign In to INAGURA
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Continue with your Google account to access the INAGURA administration dashboard.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-xs">
            {error}
          </div>
        )}

        {firebaseAvailable ? (
          <button
            type="button"
            onClick={handleFirebaseGoogle}
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 disabled:opacity-60"
          >
            {submitting ? 'Signing In...' : 'Continue with Google'}
          </button>
        ) : (
          <p
            role="status"
            className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200"
          >
            Google sign-in is unavailable. Please contact the site administrator.
          </p>
        )}

        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400">
            New institution? Awaiting Super Admin approval:
          </span>
          <Link
            to="/register"
            className="font-semibold text-[#0B1D3A] dark:text-[#F3D26A] hover:underline whitespace-nowrap"
          >
            Register Organization
          </Link>
        </div>
      </div>
    </div>
  );
}
