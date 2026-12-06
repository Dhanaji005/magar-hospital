import { useMemo, useState } from 'react';
import { Edit2, Pill, Plus, Search, Trash2, X } from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import ConfirmDialog from '../../components/ConfirmDialog';

const EMPTY_MED = {
  name: '',
  strength: '',
  form: 'Tablet',
};

export default function MedicineManagementPage() {
  const { medicines, addMedicine, updateMedicine, deleteMedicine } =
    useHospital();
  const [query, setQuery] = useState('');
  const [form, setForm] = useState(EMPTY_MED);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return medicines;
    return medicines.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.strength.toLowerCase().includes(q) ||
        m.form.toLowerCase().includes(q)
    );
  }, [medicines, query]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      updateMedicine(editingId, {
        name: form.name.trim(),
        strength: form.strength.trim(),
        form: form.form,
      });
      setEditingId(null);
    } else {
      addMedicine(form);
    }
    setForm(EMPTY_MED);
  };

  const startEdit = (med) => {
    setEditingId(med.id);
    setForm({ name: med.name, strength: med.strength, form: med.form });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(EMPTY_MED);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Medicine Management
          </h2>
        </div>

        <search className="w-full sm:w-72">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search medicines"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search medicine, strength, form..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm"
            />
          </div>
        </search>
      </div>

      {/* Add / Edit Medicine Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
      >
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            {editingId ? 'Edit Medicine' : 'Add New Medicine'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <label
              htmlFor="med-name"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Medicine Name *
            </label>
            <input
              id="med-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Paracetamol"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="med-strength"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Strength *
            </label>
            <input
              id="med-strength"
              type="text"
              required
              value={form.strength}
              onChange={(e) => setForm({ ...form, strength: e.target.value })}
              placeholder="e.g. 500mg"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="med-form"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Form *
            </label>
            <select
              id="med-form"
              value={form.form}
              onChange={(e) => setForm({ ...form, form: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="Tablet">Tablet</option>
              <option value="Capsule">Capsule</option>
              <option value="Syrup">Syrup</option>
              <option value="Injection">Injection</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {editingId ? 'Update Medicine' : 'Add Medicine'}
          </button>
        </div>
      </form>

      {/* Medicine Table */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Pill
            className="mx-auto h-10 w-10 text-slate-400"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm font-semibold text-slate-800">
            No medicines found
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
          <div
            tabIndex={0}
            role="region"
            aria-label="Medicines table"
            className="table-wrapper"
          >
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Medicine Name</th>
                  <th className="px-4 py-3">Strength</th>
                  <th className="px-4 py-3">Form</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filtered.map((med) => (
                  <tr key={med.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {med.name}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{med.strength}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700">
                        {med.form}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(med)}
                          aria-label={`Edit ${med.name}`}
                          className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50"
                        >
                          <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(med)}
                          aria-label={`Delete ${med.name}`}
                          className="rounded-lg border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Medicine?"
        message={`Remove ${deleteTarget?.name} (${deleteTarget?.strength} ${deleteTarget?.form}) from the medicine database?`}
        confirmLabel="Delete Medicine"
        onConfirm={() => {
          if (deleteTarget) deleteMedicine(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
