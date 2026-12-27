import React, { useEffect, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export const PortalSettings: React.FC = () => {
  const { user, profile, updateAccountProfile } = useAuth();
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [company, setCompany] = useState(profile?.company || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [billingAddress, setBillingAddress] = useState(profile?.billingAddress || '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setDisplayName(profile?.displayName || '');
    setCompany(profile?.company || '');
    setPhone(profile?.phone || '');
    setBillingAddress(profile?.billingAddress || '');
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError('');
    try {
      await updateAccountProfile({ displayName, company, phone, billingAddress });
      setSaved(true);
    } catch {
      setError('Could not update profile settings. Ensure Firestore rules are published.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="bg-white border border-[#E4E4E0] rounded-xl p-6 sm:p-8">
        <div className="border-b border-[#E4E4E0] pb-4 mb-6">
          <h2 className="font-display text-xl font-semibold text-[#111113]">
            Account &amp; Billing Profile
          </h2>
          <p className="text-xs text-[#5A5A62] mt-1">
            Contact email, phone, and billing address are stored privately for your account only.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#111113] mb-1">Full Name</label>
              <input
                type="text"
                required
                maxLength={100}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#E4E4E0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111113] mb-1">Company</label>
              <input
                type="text"
                maxLength={120}
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#E4E4E0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#111113] mb-1">Email Address</label>
              <input
                type="email"
                disabled
                value={user?.email || profile?.email || ''}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] text-[#5A5A62] border border-[#E4E4E0] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111113] mb-1">Phone Number</label>
              <input
                type="tel"
                maxLength={40}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 234-5678"
                className="w-full px-3.5 py-2.5 text-sm border border-[#E4E4E0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#111113] mb-1">Billing Address</label>
            <textarea
              rows={2}
              maxLength={240}
              value={billingAddress}
              onChange={(e) => setBillingAddress(e.target.value)}
              placeholder="Street address, city, state, postal code"
              className="w-full px-3.5 py-2.5 text-sm border border-[#E4E4E0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
            />
          </div>

          {error && (
            <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          {saved && (
            <p className="inline-flex items-center gap-1.5 text-xs text-[#15803D] font-medium">
              <Check className="w-3.5 h-3.5" />
              Profile updated successfully.
            </p>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors disabled:opacity-60 cursor-pointer"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Changes
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white border border-[#E4E4E0] rounded-xl p-6 text-sm">
        <p className="font-medium text-[#111113]">Account Role</p>
        <p className="text-xs text-[#5A5A62] mt-1">
          Signed in as <span className="font-mono text-[#111113]">{profile?.role === 'admin' ? 'Agency Administrator' : 'Client'}</span>.
          {user && !user.emailVerified && (
            <span className="block mt-2 text-[#B45309]">
              Please verify your email address from your inbox to unlock full admin permissions where applicable.
            </span>
          )}
        </p>
      </div>
    </div>
  );
};
