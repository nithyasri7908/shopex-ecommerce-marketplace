import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Boxes,
  DollarSign,
  FolderPlus,
  KeyRound,
  LogOut,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useToast } from '../context/ToastContext';
import { apiClient, type AdminOverviewData } from '../services/apiClient';
import type { OrderStatus, PaymentStatus } from '../types';
import { formatCurrency, formatOrderDate } from '../utils/format';

type AdminTab = 'overview' | 'products' | 'orders' | 'customers';

export default function AdminDashboard() {
  const {
    user,
    isAdmin,
    adminToken,
    setAdminToken,
    getIdToken,
    signInWithGoogle,
  } = useAuth();
  const { products, categories, refreshCatalog } = useCatalog();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [needsFirstRunSetup, setNeedsFirstRunSetup] = useState(false);
  const [statusLoading, setStatusLoading] = useState(true);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [productQuery, setProductQuery] = useState('');

  // New Product Form
  const [newProd, setNewProd] = useState({
    name: '',
    brand: '',
    categorySlug: 'mobiles-electronics',
    subcategory: 'Smartphones',
    description: '',
    price: '',
    discountPrice: '',
    stockCount: '25',
  });

  // New Category Form
  const [newCat, setNewCat] = useState({
    name: '',
    description: '',
    subcategories: '',
  });

  const resolveBearerToken = useCallback(async (): Promise<string | null> => {
    if (adminToken) return adminToken;
    if (user?.authProvider === 'firebase-google' && isAdmin) {
      return await getIdToken();
    }
    return null;
  }, [adminToken, user, isAdmin, getIdToken]);

  const loadOverview = useCallback(async () => {
    const token = await resolveBearerToken();
    if (!token) return;
    setLoadingOverview(true);
    try {
      const data = await apiClient.getAdminOverview(token);
      setOverview(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to load admin metrics.';
      setAuthError(msg);
      if (msg.toLowerCase().includes('expired') || msg.toLowerCase().includes('invalid')) {
        setAdminToken(null);
      }
    } finally {
      setLoadingOverview(false);
    }
  }, [resolveBearerToken, setAdminToken]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const status = await apiClient.getAdminStatus();
        if (active) setNeedsFirstRunSetup(status.needsFirstRunSetup);
      } catch {
        // Ignore
      } finally {
        if (active) setStatusLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (adminToken || (user?.authProvider === 'firebase-google' && isAdmin)) {
      void loadOverview();
    }
  }, [adminToken, user, isAdmin, loadOverview]);

  const handlePasscodeAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = needsFirstRunSetup
        ? await apiClient.claimAdminPasscode(passcodeInput)
        : await apiClient.loginAdminPasscode(passcodeInput);
      setAdminToken(res.token);
      setPasscodeInput('');
      setNeedsFirstRunSetup(false);
      showToast('Admin session unlocked');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = await resolveBearerToken();
    if (!token) return;
    try {
      await apiClient.adminCreateProduct(token, {
        name: newProd.name,
        brand: newProd.brand,
        categorySlug: newProd.categorySlug,
        subcategory: newProd.subcategory,
        description: newProd.description,
        price: Number(newProd.price),
        discountPrice: newProd.discountPrice ? Number(newProd.discountPrice) : undefined,
        stockCount: Number(newProd.stockCount),
      });
      setNewProd({
        name: '',
        brand: '',
        categorySlug: categories[0]?.id || 'mobiles-electronics',
        subcategory: 'General',
        description: '',
        price: '',
        discountPrice: '',
        stockCount: '25',
      });
      await Promise.all([refreshCatalog(), loadOverview()]);
      showToast('Product added to catalog');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create product', 'error');
    }
  };

  const handleAdjustStock = async (productId: string, nextStock: number) => {
    const token = await resolveBearerToken();
    if (!token) return;
    try {
      await apiClient.adminUpdateProduct(token, productId, { stockCount: Math.max(0, nextStock) });
      await Promise.all([refreshCatalog(), loadOverview()]);
      showToast('Inventory updated');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update stock', 'error');
    }
  };

  const handleDeleteProduct = async (productId: string, name: string) => {
    const token = await resolveBearerToken();
    if (!token) return;
    try {
      await apiClient.adminDeleteProduct(token, productId);
      await Promise.all([refreshCatalog(), loadOverview()]);
      showToast(`Deleted ${name}`, 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete product', 'error');
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = await resolveBearerToken();
    if (!token) return;
    try {
      await apiClient.adminCreateCategory(token, newCat);
      setNewCat({ name: '', description: '', subcategories: '' });
      await Promise.all([refreshCatalog(), loadOverview()]);
      showToast('Department category created');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create category', 'error');
    }
  };

  const handleUpdateOrder = async (
    orderId: string,
    payload: { status?: OrderStatus; paymentStatus?: PaymentStatus }
  ) => {
    const token = await resolveBearerToken();
    if (!token) return;
    try {
      await apiClient.adminUpdateOrder(token, orderId, payload);
      await loadOverview();
      showToast('Order updated');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update order', 'error');
    }
  };

  const hasUnlockedAdmin = Boolean(adminToken || (user?.authProvider === 'firebase-google' && isAdmin));

  if (!hasUnlockedAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0B192C] text-white">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-[#0B192C]">
            {needsFirstRunSetup ? 'Claim Admin Access' : 'SHOPNEX Admin Console'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            {needsFirstRunSetup
              ? 'Set an administrator passcode (minimum 8 characters) for this server session, or sign in with the authorized Google Admin account.'
              : 'Enter the server administrator passcode or sign in with your authorized Google Admin account.'}
          </p>

          {authError && (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {authError}
            </div>
          )}

          <form onSubmit={(e) => void handlePasscodeAuth(e)} className="mt-6 space-y-4">
            <div>
              <label htmlFor="adm-passcode" className="block text-sm font-medium text-slate-700">
                {needsFirstRunSetup ? 'Create Admin Passcode' : 'Administrator Passcode'}
              </label>
              <input
                id="adm-passcode"
                type="password"
                required
                minLength={8}
                disabled={statusLoading}
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="Minimum 8 characters"
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={statusLoading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0B192C] text-sm font-semibold text-white hover:bg-blue-600 disabled:opacity-50 transition-colors"
            >
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              <span>{needsFirstRunSetup ? 'Set Passcode & Open Console' : 'Unlock Admin Console'}</span>
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
            <div className="h-px flex-1 bg-slate-200" />
            <span>OR GOOGLE ADMIN</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
          >
            <span>Sign in with Authorized Google Account</span>
          </button>
        </div>
      </div>
    );
  }

  const filteredAdminProducts = products
    .filter((p) => {
      const q = productQuery.trim().toLowerCase();
      if (!q) return true;
      return `${p.name} ${p.brand} ${p.sku} ${p.category}`.toLowerCase().includes(q);
    })
    .slice(0, 40);

  const maxCategoryRev = Math.max(
    1,
    ...(overview?.salesByCategory.map((c) => c.revenue) || [1])
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Role-Protected Operations
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#0B192C]">
            SHOPNEX Admin Console
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage catalog inventory, categories, Razorpay test orders, and store metrics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={loadingOverview}
            onClick={() => void loadOverview()}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`h-4 w-4 ${loadingOverview ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          {adminToken && (
            <button
              type="button"
              onClick={() => setAdminToken(null)}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 text-sm font-semibold text-rose-700 hover:bg-rose-100"
            >
              <LogOut className="h-4 w-4" />
              <span>Lock Session</span>
            </button>
          )}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-4">
        {[
          { id: 'overview' as const, label: 'Overview & Analytics', icon: BarChart3 },
          { id: 'products' as const, label: `Products & Inventory (${products.length})`, icon: Boxes },
          {
            id: 'orders' as const,
            label: `Orders & Payments (${overview?.recentOrders.length ?? 0})`,
            icon: ShoppingCart,
          },
          {
            id: 'customers' as const,
            label: `Customers (${overview?.customers.length ?? 0})`,
            icon: Users,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors ${
                active
                  ? 'bg-[#0B192C] text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'overview' && overview && (
        <div className="mt-8 space-y-8">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
                <span>Total Demo Sales</span>
                <DollarSign className="h-4 w-4 text-blue-600" />
              </div>
              <p className="mt-3 font-mono text-2xl font-bold text-[#0B192C] tabular-nums">
                {formatCurrency(overview.metrics.totalDemoSales)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Across {overview.metrics.successfulPayments} verified payments
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
                <span>Total Orders</span>
                <ShoppingCart className="h-4 w-4 text-blue-600" />
              </div>
              <p className="mt-3 font-mono text-2xl font-bold text-[#0B192C] tabular-nums">
                {overview.metrics.totalOrders}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {overview.metrics.totalCustomers} unique customer emails
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
                <span>Active Catalog</span>
                <Boxes className="h-4 w-4 text-blue-600" />
              </div>
              <p className="mt-3 font-mono text-2xl font-bold text-[#0B192C] tabular-nums">
                {overview.metrics.totalProducts}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Across {overview.metrics.totalCategories} departments
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
                <span>Stock Alerts</span>
                <AlertTriangle className="h-4 w-4 text-amber-600" />
              </div>
              <p className="mt-3 font-mono text-2xl font-bold text-[#0B192C] tabular-nums">
                {overview.metrics.lowStockCount} / {overview.metrics.outOfStockCount}
              </p>
              <p className="mt-1 text-xs text-slate-500">Low stock / Out of stock SKUs</p>
            </div>
          </div>

          {/* CSS Revenue Chart */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-[#0B192C]">
              Sales Revenue by Department
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Aggregated from verified Razorpay test transactions
            </p>
            <div className="mt-6 space-y-4">
              {overview.salesByCategory.length === 0 ? (
                <p className="text-sm text-slate-500">No verified sales data yet.</p>
              ) : (
                overview.salesByCategory.map((row) => (
                  <div key={row.category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-slate-700">{row.category}</span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(row.revenue)}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-blue-600"
                        style={{ width: `${Math.max(6, (row.revenue / maxCategoryRev) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'products' && (
        <div className="mt-8 space-y-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Add Product */}
            <form
              onSubmit={(e) => void handleCreateProduct(e)}
              className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
            >
              <div className="flex items-center gap-2">
                <Plus className="h-5 w-5 text-blue-600" />
                <h2 className="font-display text-lg font-bold text-[#0B192C]">Add Demo Product</h2>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Product Name"
                  value={newProd.name}
                  onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                  className="h-10 rounded-lg border border-slate-300 px-3 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Brand Name"
                  value={newProd.brand}
                  onChange={(e) => setNewProd({ ...newProd, brand: e.target.value })}
                  className="h-10 rounded-lg border border-slate-300 px-3 text-sm"
                />
                <select
                  value={newProd.categorySlug}
                  onChange={(e) => setNewProd({ ...newProd, categorySlug: e.target.value })}
                  className="h-10 rounded-lg border border-slate-300 px-3 text-sm bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Subcategory"
                  value={newProd.subcategory}
                  onChange={(e) => setNewProd({ ...newProd, subcategory: e.target.value })}
                  className="h-10 rounded-lg border border-slate-300 px-3 text-sm"
                />
                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  placeholder="Original Price ($)"
                  value={newProd.price}
                  onChange={(e) => setNewProd({ ...newProd, price: e.target.value })}
                  className="h-10 rounded-lg border border-slate-300 px-3 text-sm font-mono"
                />
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Discount Price (optional)"
                  value={newProd.discountPrice}
                  onChange={(e) => setNewProd({ ...newProd, discountPrice: e.target.value })}
                  className="h-10 rounded-lg border border-slate-300 px-3 text-sm font-mono"
                />
                <input
                  type="number"
                  required
                  min="0"
                  placeholder="Stock Count"
                  value={newProd.stockCount}
                  onChange={(e) => setNewProd({ ...newProd, stockCount: e.target.value })}
                  className="h-10 rounded-lg border border-slate-300 px-3 text-sm font-mono"
                />
                <input
                  type="text"
                  placeholder="Short Description"
                  value={newProd.description}
                  onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
                  className="h-10 rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>

              <button
                type="submit"
                className="h-10 rounded-lg bg-[#0B192C] px-5 text-sm font-semibold text-white hover:bg-blue-600 transition-colors"
              >
                Create Product
              </button>
            </form>

            {/* Add Category */}
            <form
              onSubmit={(e) => void handleCreateCategory(e)}
              className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
            >
              <div className="flex items-center gap-2">
                <FolderPlus className="h-5 w-5 text-blue-600" />
                <h2 className="font-display text-lg font-bold text-[#0B192C]">
                  Add Department Category
                </h2>
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Department Name (e.g. Smart Home Security)"
                  value={newCat.name}
                  onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
                  className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Subcategories (comma-separated: Cameras, Sensors, Locks)"
                  value={newCat.subcategories}
                  onChange={(e) => setNewCat({ ...newCat, subcategories: e.target.value })}
                  className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
                <input
                  type="text"
                  placeholder="Short Department Description"
                  value={newCat.description}
                  onChange={(e) => setNewCat({ ...newCat, description: e.target.value })}
                  className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>

              <button
                type="submit"
                className="h-10 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
              >
                Add Category
              </button>
            </form>
          </div>

          {/* Inventory Table */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="font-display text-lg font-bold text-[#0B192C]">
                Inventory Management
              </h2>
              <input
                type="search"
                value={productQuery}
                onChange={(e) => setProductQuery(e.target.value)}
                placeholder="Filter by SKU, name, brand..."
                className="h-10 w-full rounded-lg border border-slate-300 px-3.5 text-sm sm:w-72"
              />
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-3 pr-4">Product</th>
                    <th className="py-3 pr-4">Department</th>
                    <th className="py-3 pr-4">Price</th>
                    <th className="py-3 pr-4">Stock</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAdminProducts.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-slate-900">{p.name}</p>
                        <p className="font-mono text-xs text-slate-500">
                          {p.sku} · {p.brand}
                        </p>
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-600">{p.category}</td>
                      <td className="py-3 pr-4 font-mono text-xs font-semibold tabular-nums">
                        {formatCurrency(p.discountPrice ?? p.price)}
                      </td>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void handleAdjustStock(p.id, p.stockCount - 1)}
                            className="h-7 w-7 rounded border border-slate-200 text-xs font-semibold hover:bg-slate-100"
                          >
                            −
                          </button>
                          <span className="min-w-[2.5rem] text-center font-mono text-xs font-semibold tabular-nums">
                            {p.stockCount}
                          </span>
                          <button
                            type="button"
                            onClick={() => void handleAdjustStock(p.id, p.stockCount + 5)}
                            className="h-7 px-2 rounded border border-slate-200 text-xs font-semibold hover:bg-slate-100"
                          >
                            +5
                          </button>
                        </div>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => void handleDeleteProduct(p.id, p.name)}
                          aria-label={`Delete ${p.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'orders' && overview && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-lg font-bold text-[#0B192C]">
            Order &amp; Payment Status Controls
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-3 pr-4">Reference</th>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Total</th>
                  <th className="py-3 pr-4">Payment Status</th>
                  <th className="py-3 pr-4">Order Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {overview.recentOrders.map((ord) => (
                  <tr key={ord.id}>
                    <td className="py-3 pr-4">
                      <p className="font-mono text-xs font-semibold text-slate-900">
                        {ord.reference}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {formatOrderDate(ord.createdAt)}
                      </p>
                    </td>
                    <td className="py-3 pr-4 text-xs">
                      <p className="font-semibold text-slate-900">{ord.shipping.fullName}</p>
                      <p className="text-slate-500">{ord.shipping.email}</p>
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold tabular-nums">
                      {formatCurrency(ord.total)}
                    </td>
                    <td className="py-3 pr-4">
                      <select
                        value={ord.paymentStatus}
                        onChange={(e) =>
                          void handleUpdateOrder(ord.id, {
                            paymentStatus: e.target.value as PaymentStatus,
                          })
                        }
                        className="h-8 rounded border border-slate-300 bg-white px-2 text-xs font-medium"
                      >
                        <option value="Successful">Successful</option>
                        <option value="Pending">Pending</option>
                        <option value="Failed">Failed</option>
                        <option value="Cancelled">Cancelled</option>
                        <option value="Refunded">Refunded</option>
                      </select>
                    </td>
                    <td className="py-3 pr-4">
                      <select
                        value={ord.status}
                        onChange={(e) =>
                          void handleUpdateOrder(ord.id, {
                            status: e.target.value as OrderStatus,
                          })
                        }
                        className="h-8 rounded border border-slate-300 bg-white px-2 text-xs font-medium"
                      >
                        <option value="Confirmed">Confirmed</option>
                        <option value="Preparing Shipment">Preparing Shipment</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'customers' && overview && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-lg font-bold text-[#0B192C]">Customer Directory</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-3 pr-4">Name</th>
                  <th className="py-3 pr-4">Email</th>
                  <th className="py-3 pr-4">Orders</th>
                  <th className="py-3 text-right">Verified Demo Spend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {overview.customers.map((cust) => (
                  <tr key={cust.email}>
                    <td className="py-3 pr-4 font-semibold text-slate-900">{cust.name}</td>
                    <td className="py-3 pr-4 text-xs text-slate-600">{cust.email}</td>
                    <td className="py-3 pr-4 font-mono text-xs tabular-nums">{cust.orders}</td>
                    <td className="py-3 text-right font-mono text-xs font-semibold tabular-nums">
                      {formatCurrency(cust.spent)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
