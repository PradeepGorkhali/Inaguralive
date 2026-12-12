import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../services/api.js';

export function RegisterOrganizationPage() {
  const [form, setForm] = useState({
    organizationName: '',
    organizationNameNe: '',
    organizationType: 'Municipality',
    address: '',
    contactEmail: '',
    contactPhone: '',
    adminName: '',
    adminEmail: '',
    password: '',
    confirmPassword: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest('/api/public/register-organization', {
        method: 'POST',
        body: JSON.stringify({
          organizationName: form.organizationName,
          organizationNameNe: form.organizationNameNe,
          organizationType: form.organizationType,
          address: form.address,
          contactEmail: form.contactEmail,
          contactPhone: form.contactPhone,
          adminName: form.adminName,
          adminEmail: form.adminEmail,
          password: form.password,
        }),
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Unable to submit organization registration.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-14">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-10 space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#8C650D] dark:text-[#F3D26A]">
            <Building2 className="w-4 h-4" />
            <span>Institutional Onboarding</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1D3A] dark:text-white">
            Register Your Organization
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Submit your municipality, ministry, school, or hospital for INAGURA digital inauguration
            access. Once reviewed and approved by the Super Admin, you can sign in immediately.
          </p>
        </div>

        {submitted ? (
          <div className="py-8 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Registration Submitted for Approval
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
              Your organization request has been queued for Super Admin review. After approval, you
              will be able to sign in with <span className="font-semibold">{form.adminEmail}</span>.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Link
                to="/login"
                className="px-5 py-2.5 rounded-lg bg-[#0B1D3A] dark:bg-[#C99A2E] text-white dark:text-[#090D16] text-xs font-semibold"
              >
                Go to Admin Login
              </Link>
              <Link
                to="/"
                className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold"
              >
                Back to Home
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-xs">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-2">
                01. Organization Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Organization Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Pokhara Metropolitan City"
                    value={form.organizationName}
                    onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Nepali Name (Devanagari optional)
                  </label>
                  <input
                    type="text"
                    placeholder="उदाहरण: पोखरा महानगरपालिका"
                    value={form.organizationNameNe}
                    onChange={(e) => setForm({ ...form, organizationNameNe: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Organization Type *</label>
                  <select
                    value={form.organizationType}
                    onChange={(e) => setForm({ ...form, organizationType: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-xs"
                  >
                    <option value="Municipality">Municipality</option>
                    <option value="Government Office">Government Office</option>
                    <option value="School / College">School / College</option>
                    <option value="Hospital">Hospital</option>
                    <option value="Public Enterprise">Public Enterprise</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Office Address *</label>
                  <input
                    type="text"
                    required
                    placeholder="City / Ward / District"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Official Contact Email</label>
                  <input
                    type="email"
                    placeholder="info@organization.gov.np"
                    value={form.contactEmail}
                    onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Contact Phone</label>
                  <input
                    type="tel"
                    placeholder="98XXXXXXXX"
                    value={form.contactPhone}
                    onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-2">
                02. Organization Administrator Account
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Administrator Full Name *</label>
                  <input
                    type="text"
                    required
                    value={form.adminName}
                    onChange={(e) => setForm({ ...form, adminName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Administrator Login Email *</label>
                  <input
                    type="email"
                    required
                    value={form.adminEmail}
                    onChange={(e) => setForm({ ...form, adminEmail: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Password (min 6 chars) *</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Confirm Password *</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={form.confirmPassword}
                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-lg bg-[#0B1D3A] hover:bg-[#132B52] dark:bg-[#C99A2E] dark:text-[#090D16] text-white text-xs font-semibold disabled:opacity-60"
              >
                {submitting ? 'Submitting Registration...' : 'Submit Organization Registration'}
              </button>
              <Link
                to="/login"
                className="text-xs font-semibold text-[#0B1D3A] dark:text-[#F3D26A] hover:underline"
              >
                Already approved? Sign In
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
