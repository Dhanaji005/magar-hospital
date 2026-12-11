import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronRight,
  Edit3,
  FolderOpen,
  Pill,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import ConfirmDialog from '../../components/ConfirmDialog';
import { ORTHOPEDIC_CATEGORIES } from '../../data/orthopedicMedicines';

const MEDICINE_CATEGORIES = [...ORTHOPEDIC_CATEGORIES, 'General'];

const DOSAGE_FORMS = [
  'Tablet',
  'Capsule',
  'Syrup',
  'Injection',
  'Infusion',
  'Gel',
  'Cream',
  'Ointment',
  'Solution',
  'Sachet',
  'Powder',
  'Spray',
  'Drops',
];

const ROUTES = [
  'Oral',
  'IV',
  'IM',
  'IV/IM',
  'Subcutaneous',
  'Topical',
  'Infiltration/Local',
];

const EMPTY_MED = {
  name: '',
  brandNames: '',
  strength: '',
  form: 'Tablet',
  route: 'Oral',
  category: 'Painkillers and Analgesics',
  requiresVerification: false,
  approvalStatus: 'Approved',
};

const APPROVAL_BADGE = {
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function MedicineManagementPage() {
  const {
    medicines,
    addMedicine,
    updateMedicine,
    approveMedicine,
    bulkApproveMedicines,
    deleteMedicine,
  } = useHospital();

  const [form, setForm] = useState(EMPTY_MED);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const stats = useMemo(() => {
    const approved = medicines.filter(
      (m) => (m.approvalStatus || 'Approved') === 'Approved'
    ).length;
    const pending = medicines.filter(
      (m) => m.approvalStatus === 'Pending'
    ).length;
    const verificationRequired = medicines.filter(
      (m) => m.requiresVerification
    ).length;
    return {
      total: medicines.length,
      approved,
      pending,
      verificationRequired,
    };
  }, [medicines]);

  const categorySummaries = useMemo(() => {
    const map = new Map();
    MEDICINE_CATEGORIES.forEach((cat) => {
      map.set(cat, { category: cat, total: 0, approved: 0, pending: 0 });
    });
    medicines.forEach((m) => {
      const cat = m.category || 'General';
      if (!map.has(cat)) {
        map.set(cat, { category: cat, total: 0, approved: 0, pending: 0 });
      }
      const entry = map.get(cat);
      entry.total += 1;
      if ((m.approvalStatus || 'Approved') === 'Approved') {
        entry.approved += 1;
      } else if (m.approvalStatus === 'Pending') {
        entry.pending += 1;
      }
    });
    return Array.from(map.values()).filter(
      (c) => c.category !== 'General' || c.total > 0
    );
  }, [medicines]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return medicines.filter((m) => {
      const status = m.approvalStatus || 'Approved';
      if (statusFilter !== 'ALL' && status !== statusFilter) return false;
      const cat = m.category || 'General';
      if (categoryFilter !== 'ALL' && cat !== categoryFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        (m.brandNames && m.brandNames.toLowerCase().includes(q)) ||
        m.strength.toLowerCase().includes(q) ||
        m.form.toLowerCase().includes(q) ||
        (m.route && m.route.toLowerCase().includes(q)) ||
        cat.toLowerCase().includes(q)
      );
    });
  }, [medicines, search, categoryFilter, statusFilter]);

  const pendingIds = useMemo(
    () =>
      filtered
        .filter((m) => m.approvalStatus === 'Pending')
        .map((m) => m.id),
    [filtered]
  );

  const handleSelectCategory = (cat) => {
    setCategoryFilter(cat);
    if (cat !== 'ALL' && !editingId) {
      setForm((prev) => ({ ...prev, category: cat }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.strength.trim()) {
      setError('Generic medicine name and strength are required.');
      return;
    }

    const normName = form.name.trim().toLowerCase();
    const normStrength = form.strength.trim().toLowerCase();
    const normForm = form.form.trim().toLowerCase();
    const duplicate = medicines.find(
      (m) =>
        m.id !== editingId &&
        m.name.trim().toLowerCase() === normName &&
        m.strength.trim().toLowerCase() === normStrength &&
        m.form.trim().toLowerCase() === normForm
    );
    if (duplicate) {
      setError(
        `Duplicate formulation: "${form.name.trim()} ${form.strength.trim()} ${form.form}" already exists in Medicine Master.`
      );
      return;
    }

    setError('');
    setSaving(true);
    try {
      if (editingId) {
        await updateMedicine(editingId, form);
        setEditingId(null);
      } else {
        await addMedicine(form);
      }
      setForm({
        ...EMPTY_MED,
        category:
          categoryFilter !== 'ALL'
            ? categoryFilter
            : EMPTY_MED.category,
      });
    } catch (err) {
      setError(err.message || 'Unable to save medicine.');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (med) => {
    setEditingId(med.id);
    setForm({
      name: med.name,
      brandNames: med.brandNames || '',
      strength: med.strength,
      form: med.form,
      route: med.route || 'Oral',
      category: med.category || 'General',
      requiresVerification: Boolean(med.requiresVerification),
      approvalStatus: med.approvalStatus || 'Approved',
    });
    setError('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_MED,
      category:
        categoryFilter !== 'ALL' ? categoryFilter : EMPTY_MED.category,
    });
    setError('');
  };

  const handleApproval = async (id, nextStatus) => {
    setError('');
    try {
      await approveMedicine(id, nextStatus);
    } catch (err) {
      setError(err.message || 'Unable to update approval status.');
    }
  };

  const handleBulkApprove = async () => {
    if (!pendingIds.length) return;
    setError('');
    setSaving(true);
    try {
      await bulkApproveMedicines(pendingIds, 'Approved');
    } catch (err) {
      setError(err.message || 'Unable to approve pending medicines.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Stats */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Orthopedic &amp; Trauma Medicine Master
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Select any category below to view its medicines. Only{' '}
            <span className="font-semibold text-emerald-700">Approved</span>{' '}
            medicines are active in Prescription Builder.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-semibold">
            Total: {stats.total}
          </span>
          <span className="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
            Approved: {stats.approved}
          </span>
          <span className="px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 font-semibold">
            Pending Review: {stats.pending}
          </span>
          <span className="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-semibold">
            High-Alert / Verify: {stats.verificationRequired}
          </span>
        </div>
      </div>

      {/* Add / Edit Medicine Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-slate-200 shadow-sm p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Pill className="w-4 h-4 text-blue-600" />
            {editingId ? 'Edit Medicine Entry' : 'Add New Medicine'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              className="text-xs font-medium text-slate-500 hover:text-slate-800 flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" /> Cancel Edit
            </button>
          )}
        </div>

        {error && (
          <div className="mb-3 px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label
              htmlFor="med-name"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Generic Medicine Name *
            </label>
            <input
              id="med-name"
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Aceclofenac + Paracetamol"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="med-brands"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Common Indian Brands
            </label>
            <input
              id="med-brands"
              type="text"
              value={form.brandNames}
              onChange={(e) => setForm({ ...form, brandNames: e.target.value })}
              placeholder="e.g. Zerodol-P, Hifenac-P"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="med-strength"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Strength *
            </label>
            <input
              id="med-strength"
              type="text"
              value={form.strength}
              onChange={(e) => setForm({ ...form, strength: e.target.value })}
              placeholder="e.g. 100 mg + 325 mg"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="med-category"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Medicine Category *
            </label>
            <select
              id="med-category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            >
              {MEDICINE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="med-form"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Dosage Form *
            </label>
            <select
              id="med-form"
              value={form.form}
              onChange={(e) => setForm({ ...form, form: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            >
              {DOSAGE_FORMS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="med-route"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Route of Administration *
            </label>
            <select
              id="med-route"
              value={form.route}
              onChange={(e) => setForm({ ...form, route: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            >
              {ROUTES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end pb-1">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.requiresVerification}
                onChange={(e) =>
                  setForm({ ...form, requiresVerification: e.target.checked })
                }
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              Requires Doctor/Pharmacist Verification
            </label>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Save Changes'
                  : 'Add Medicine'}
            </button>
          </div>
        </div>
      </form>

      {/* Category-Wise Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <FolderOpen className="w-4 h-4 text-blue-600" />
            Medicine Categories ({categorySummaries.length})
          </h3>
          {categoryFilter !== 'ALL' && (
            <button
              type="button"
              onClick={() => handleSelectCategory('ALL')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Show All Categories
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {categorySummaries.map((cat) => {
            const active = categoryFilter === cat.category;
            return (
              <button
                key={cat.category}
                type="button"
                onClick={() =>
                  handleSelectCategory(active ? 'ALL' : cat.category)
                }
                className={`text-left rounded-xl border p-3.5 transition-all flex flex-col justify-between gap-2 ${
                  active
                    ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20 shadow-sm'
                    : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`text-xs font-bold leading-snug ${
                      active ? 'text-blue-900' : 'text-slate-800'
                    }`}
                  >
                    {cat.category}
                  </span>
                  <ChevronRight
                    className={`w-4 h-4 shrink-0 mt-0.5 transition-transform ${
                      active ? 'rotate-90 text-blue-600' : 'text-slate-400'
                    }`}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                    {cat.total} items
                  </span>
                  {cat.approved > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                      {cat.approved} Approved
                    </span>
                  )}
                  {cat.pending > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-semibold">
                      {cat.pending} Pending
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Search & Category / Approval Filters */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search generic name, Indian brand, strength, form, route..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => handleSelectCategory(e.target.value)}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="ALL">All Categories ({medicines.length})</option>
            {MEDICINE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by approval status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="ALL">All Approval Statuses</option>
            <option value="Approved">Approved (Active in Rx)</option>
            <option value="Pending">Pending Verification</option>
            <option value="Rejected">Rejected</option>
          </select>

          {pendingIds.length > 0 && (
            <button
              type="button"
              disabled={saving}
              onClick={handleBulkApprove}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition disabled:opacity-50"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Approve Visible Pending ({pendingIds.length})
            </button>
          )}
        </div>
      </div>

      {/* Medicine List Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold text-slate-800">
            {categoryFilter === 'ALL'
              ? `All Medicines (${filtered.length})`
              : `${categoryFilter} — ${filtered.length} Medicine(s)`}
          </p>
          {categoryFilter !== 'ALL' && (
            <button
              type="button"
              onClick={() => handleSelectCategory('ALL')}
              className="text-xs font-medium text-blue-600 hover:underline"
            >
              View All Categories
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="px-5 py-3">Generic Name &amp; Brands</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Strength / Form / Route</th>
                <th className="px-5 py-3">Status &amp; Safety</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-slate-400"
                  >
                    No medicines found matching your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((med) => {
                  const status = med.approvalStatus || 'Approved';
                  return (
                    <tr
                      key={med.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-slate-800">
                          {med.name}
                        </div>
                        {med.brandNames && (
                          <div className="text-xs text-slate-500 mt-0.5">
                            Brands: {med.brandNames}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-block px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-medium">
                          {med.category || 'General'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="text-slate-700 font-medium">
                          {med.strength}
                        </div>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-medium">
                            {med.form}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-medium">
                            {med.route || 'Oral'}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-col items-start gap-1">
                          <span
                            className={`px-2 py-0.5 rounded-full border text-[11px] font-semibold ${
                              APPROVAL_BADGE[status] || APPROVAL_BADGE.Approved
                            }`}
                          >
                            {status}
                          </span>
                          {med.requiresVerification && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-medium">
                              <ShieldAlert className="w-3 h-3" />
                              Verify Before Use
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                        {status !== 'Approved' && (
                          <button
                            type="button"
                            onClick={() => handleApproval(med.id, 'Approved')}
                            title="Approve for Prescription Selection"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold transition"
                          >
                            <Check className="w-3.5 h-3.5" /> Approve
                          </button>
                        )}
                        {status === 'Pending' && (
                          <button
                            type="button"
                            onClick={() => handleApproval(med.id, 'Rejected')}
                            title="Reject Medicine"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold transition"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Reject
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => startEdit(med)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-medium transition"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(med)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-medium transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Medicine"
        message={
          deleteTarget
            ? `Remove "${deleteTarget.name} (${deleteTarget.strength} ${deleteTarget.form})" from the Medicine Master?`
            : ''
        }
        confirmLabel="Delete Medicine"
        onConfirm={() => {
          if (deleteTarget) {
            deleteMedicine(deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
