import { useMemo, useState } from 'react';
import { FlaskConical, Plus, Printer, Search, Trash2 } from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import InvestigationPrintModal from '../components/InvestigationPrintModal';
import ConfirmDialog from '../components/ConfirmDialog';

const INVESTIGATION_OPTIONS = [
  'CBC',
  'Blood Sugar (Fasting)',
  'Blood Sugar (PP)',
  'HbA1c',
  'Lipid Profile',
  'Thyroid Panel (TSH)',
  'LFT',
  'KFT',
  'Urine Routine',
  'X-Ray Chest',
  'ECG',
  'USG Abdomen',
  'Dengue NS1 / IgM',
  'Malaria Antigen',
  'CRP',
  'Widal Test',
];

export default function InvestigationsPage() {
  const {
    patients,
    investigations,
    addInvestigation,
    updateInvestigation,
    deleteInvestigation,
  } = useHospital();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showAdd, setShowAdd] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState(
    patients[0]?.id || ''
  );
  const [tests, setTests] = useState('');
  const [notes, setNotes] = useState('');
  const [printTarget, setPrintTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const selectedTests = useMemo(
    () =>
      tests
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    [tests]
  );

  const toggleTestOption = (testName) => {
    const exists = selectedTests.includes(testName);
    const next = exists
      ? selectedTests.filter((item) => item !== testName)
      : [...selectedTests, testName];
    setTests(next.join(', '));
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return investigations.filter((inv) => {
      if (statusFilter !== 'ALL' && inv.status !== statusFilter) return false;
      if (!q) return true;
      return (
        inv.patientName.toLowerCase().includes(q) ||
        inv.patientId.toLowerCase().includes(q) ||
        inv.id.toLowerCase().includes(q) ||
        inv.tests.toLowerCase().includes(q)
      );
    });
  }, [investigations, query, statusFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const patient = patients.find((p) => p.id === selectedPatientId);
    if (!patient || !tests.trim()) return;
    await addInvestigation({ patient, tests, notes });
    setTests('');
    setNotes('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Investigations</h2>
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
                aria-label="Search investigations"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search patient, test, or Inv ID..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm"
              />
            </div>
          </search>

          <select
            aria-label="Filter investigation status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700"
          >
            <option value="ALL">All Statuses</option>
            <option value="Ordered">Ordered</option>
            <option value="Sample Collected">Sample Collected</option>
            <option value="Report Ready">Report Ready</option>
          </select>

          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Investigation
          </button>
        </div>
      </div>

      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-xl border border-blue-200 bg-blue-50/40 p-5"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="inv-patient"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Patient *
              </label>
              <select
                id="inv-patient"
                required
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Select patient --</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="inv-tests"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Tests / Investigation (Select or type) *
              </label>
              <input
                id="inv-tests"
                type="text"
                required
                value={tests}
                onChange={(e) => setTests(e.target.value)}
                placeholder="Select below or type e.g. CBC, Lipid Profile..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="inv-notes"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Clinical Notes
              </label>
              <input
                id="inv-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Fasting sample"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-semibold text-slate-700">
              Quick Select Investigations:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {INVESTIGATION_OPTIONS.map((test) => {
                const active = selectedTests.includes(test);
                return (
                  <button
                    key={test}
                    type="button"
                    onClick={() => toggleTestOption(test)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50'
                    }`}
                  >
                    {active ? `✓ ${test}` : `+ ${test}`}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2">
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
              Save Investigation
            </button>
          </div>
        </form>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <FlaskConical
            className="mx-auto h-10 w-10 text-slate-400"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm font-semibold text-slate-800">
            No investigation orders found
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
          <div
            tabIndex={0}
            role="region"
            aria-label="Investigations table"
            className="table-wrapper"
          >
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Inv ID</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Tests Advised</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filtered.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-blue-700">
                      {inv.id}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{inv.date}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">
                        {inv.patientName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {inv.patientId} • {inv.age}y / {inv.sex}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{inv.tests}</p>
                      {inv.notes && (
                        <p className="text-xs text-slate-500">{inv.notes}</p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Status for ${inv.id}`}
                        value={inv.status}
                        onChange={(e) =>
                          updateInvestigation(inv.id, {
                            status: e.target.value,
                          })
                        }
                        className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${
                          inv.status === 'Report Ready'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : inv.status === 'Sample Collected'
                              ? 'border-blue-200 bg-blue-50 text-blue-800'
                              : 'border-amber-200 bg-amber-50 text-amber-800'
                        }`}
                      >
                        <option value="Ordered">Ordered</option>
                        <option value="Sample Collected">
                          Sample Collected
                        </option>
                        <option value="Report Ready">Report Ready</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPrintTarget(inv)}
                          className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                        >
                          <Printer
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          Print Slip
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(inv)}
                          aria-label={`Delete investigation ${inv.id}`}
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

      <InvestigationPrintModal
        open={Boolean(printTarget)}
        investigation={printTarget}
        onClose={() => setPrintTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Investigation Order?"
        message={`Are you sure you want to delete investigation ${deleteTarget?.id} for ${deleteTarget?.patientName}?`}
        confirmLabel="Delete Investigation"
        onConfirm={() => {
          if (deleteTarget) deleteInvestigation(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
