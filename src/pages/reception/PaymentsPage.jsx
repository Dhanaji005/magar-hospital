import { useMemo, useState } from 'react';
import { CheckCircle2, CreditCard, Plus, Search, Trash2 } from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import ConfirmDialog from '../../components/ConfirmDialog';

export default function PaymentsPage() {
  const { payments, patients, addPayment, updatePayment, deletePayment } =
    useHospital();

  const [query, setQuery] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    patientName: '',
    consultationFees: '500',
    paymentMode: 'Cash',
    status: 'Paid',
    date: new Date().toISOString().split('T')[0],
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return payments;
    return payments.filter(
      (p) =>
        p.patientName.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.paymentMode.toLowerCase().includes(q)
    );
  }, [payments, query]);

  const totalPaid = useMemo(
    () =>
      payments
        .filter((p) => p.status === 'Paid')
        .reduce((sum, p) => sum + Number(p.consultationFees || 0), 0),
    [payments]
  );

  const handleCreate = (e) => {
    e.preventDefault();
    addPayment(form);
    setForm({
      patientName: '',
      consultationFees: '500',
      paymentMode: 'Cash',
      status: 'Paid',
      date: new Date().toISOString().split('T')[0],
    });
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Consultation Payments
          </h2>
          <p className="text-sm text-slate-500">
            Total Collected:{' '}
            <strong className="text-emerald-700">
              ₹ {totalPaid.toFixed(2)}
            </strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <search className="w-full sm:w-64">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search payments"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search patient or mode..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm"
              />
            </div>
          </search>

          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Record Payment
          </button>
        </div>
      </div>

      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="grid grid-cols-1 gap-4 rounded-xl border border-blue-200 bg-blue-50/40 p-5 sm:grid-cols-2 lg:grid-cols-5"
        >
          <div className="lg:col-span-2">
            <label
              htmlFor="pay-patient"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Patient Name *
            </label>
            <input
              id="pay-patient"
              list="pay-patients-list"
              type="text"
              required
              value={form.patientName}
              onChange={(e) =>
                setForm({ ...form, patientName: e.target.value })
              }
              placeholder="Select or type patient name"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <datalist id="pay-patients-list">
              {patients.map((p) => (
                <option key={p.id} value={p.fullName} />
              ))}
            </datalist>
          </div>

          <div>
            <label
              htmlFor="pay-fees"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Consultation Fees (₹) *
            </label>
            <input
              id="pay-fees"
              type="number"
              min="0"
              required
              value={form.consultationFees}
              onChange={(e) =>
                setForm({ ...form, consultationFees: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="pay-mode"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Payment Mode
            </label>
            <select
              id="pay-mode"
              value={form.paymentMode}
              onChange={(e) =>
                setForm({ ...form, paymentMode: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="pay-date"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Payment Date
            </label>
            <input
              id="pay-date"
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div className="flex items-end justify-end gap-2 sm:col-span-2 lg:col-span-5">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Save Payment
            </button>
          </div>
        </form>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <CreditCard
            className="mx-auto h-10 w-10 text-slate-400"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm font-semibold text-slate-800">
            No payment records found
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
          <div
            tabIndex={0}
            role="region"
            aria-label="Payments table"
            className="table-wrapper"
          >
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Payment ID</th>
                  <th className="px-4 py-3">Patient Name</th>
                  <th className="px-4 py-3">Consultation Fees</th>
                  <th className="px-4 py-3">Payment Mode</th>
                  <th className="px-4 py-3">Payment Status</th>
                  <th className="px-4 py-3">Payment Date</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filtered.map((pay) => (
                  <tr key={pay.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-blue-700">
                      {pay.id}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {pay.patientName}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      ₹ {Number(pay.consultationFees).toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Payment mode for ${pay.patientName}`}
                        value={pay.paymentMode}
                        onChange={(e) =>
                          updatePayment(pay.id, { paymentMode: e.target.value })
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
                      >
                        <option value="Cash">Cash</option>
                        <option value="UPI">UPI</option>
                        <option value="Card">Card</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          pay.status === 'Paid'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {pay.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{pay.date}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        {pay.status !== 'Paid' && (
                          <button
                            type="button"
                            onClick={() =>
                              updatePayment(pay.id, { status: 'Paid' })
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                          >
                            <CheckCircle2
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            Mark Paid
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(pay)}
                          aria-label={`Delete payment ${pay.id}`}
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
        title="Delete Payment Record?"
        message={`Delete payment ${deleteTarget?.id} for ${deleteTarget?.patientName} (₹${deleteTarget?.consultationFees})?`}
        confirmLabel="Delete Payment"
        onConfirm={() => {
          if (deleteTarget) deletePayment(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
