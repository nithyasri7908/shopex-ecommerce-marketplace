import React, { useEffect, useState } from 'react';
import { LogOut, Package, Save, ShieldCheck, User as UserIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Profile() {
  const { user, isAdmin, preferences, orders, logout, updateProfile, updatePreferences } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [city, setCity] = useState(user?.city || '');
  const [stateVal, setStateVal] = useState(user?.state || '');
  const [postalCode, setPostalCode] = useState(user?.postalCode || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setPhone(user.phone || '');
    setAddress(user.address || '');
    setCity(user.city || '');
    setStateVal(user.state || '');
    setPostalCode(user.postalCode || '');
  }, [user]);

  if (!user) return null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Name cannot be empty', 'error');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
        state: stateVal.trim(),
        postalCode: postalCode.trim(),
      });
      showToast('Profile details saved');
    } catch {
      showToast('Unable to save profile right now', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    showToast('Signed out of SHOPNEX', 'info');
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0B192C] text-white shrink-0">
            <UserIcon className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              {user.authProvider === 'firebase-google'
                ? 'Google Account · Cloud Firestore Sync'
                : 'Simulated Demo Profile'}
            </p>
            <h1 className="font-display text-2xl font-bold text-[#0B192C] sm:text-3xl">
              {user.name}
            </h1>
            <p className="text-sm text-slate-500">{user.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Admin Console</span>
            </Link>
          )}
          <Link
            to="/orders"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
          >
            <Package className="h-4 w-4 text-blue-600" aria-hidden="true" />
            <span>Orders ({orders.length})</span>
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 text-sm font-semibold text-rose-700 hover:bg-rose-100 transition-colors"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Log Out</span>
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={(e) => void handleSaveProfile(e)}
          className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7"
        >
          <h2 className="font-display text-lg font-bold text-[#0B192C]">
            Default Shipping Information
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {user.authProvider === 'firebase-google'
              ? 'Synced securely to Cloud Firestore to prefill checkout.'
              : 'Saved locally in your browser to prefill demo checkout.'}
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="prof-name" className="block text-sm font-medium text-slate-700">
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="prof-phone" className="block text-sm font-medium text-slate-700">
                Phone Number
              </label>
              <input
                id="prof-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="prof-address" className="block text-sm font-medium text-slate-700">
                Street Address
              </label>
              <input
                id="prof-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="420 Market Street"
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-city" className="block text-sm font-medium text-slate-700">
                City
              </label>
              <input
                id="prof-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="San Francisco"
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-state" className="block text-sm font-medium text-slate-700">
                State / Province
              </label>
              <input
                id="prof-state"
                type="text"
                value={stateVal}
                onChange={(e) => setStateVal(e.target.value)}
                placeholder="California"
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="prof-postal" className="block text-sm font-medium text-slate-700">
                Postal Code
              </label>
              <input
                id="prof-postal"
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="94105"
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-[#0B192C] px-5 text-sm font-semibold text-white hover:bg-blue-600 disabled:opacity-50 transition-colors"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </form>

        <aside className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-5 h-fit">
          <h2 className="font-display text-lg font-bold text-[#0B192C]">Preferences</h2>
          <p className="mt-1 text-xs text-slate-500">
            Storefront display and notification preferences.
          </p>

          <div className="mt-5 space-y-4">
            <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">Newsletter Updates</p>
                <p className="text-xs text-slate-500">Receive seasonal release announcements</p>
              </div>
              <input
                type="checkbox"
                checked={preferences.newsletterSubscribed}
                onChange={(e) =>
                  updatePreferences({ newsletterSubscribed: e.target.checked })
                }
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
            </label>

            <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">Order Status Alerts</p>
                <p className="text-xs text-slate-500">Show shipment notifications in storefront</p>
              </div>
              <input
                type="checkbox"
                checked={preferences.shippingUpdates}
                onChange={(e) =>
                  updatePreferences({ shippingUpdates: e.target.checked })
                }
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
            </label>
          </div>
        </aside>
      </div>
    </div>
  );
}
