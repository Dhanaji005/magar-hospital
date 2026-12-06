import { useMemo, useState } from 'react';
import {
  BedDouble,
  CheckCircle2,
  Plus,
  Search,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';

const WARD_OPTIONS = [
  'General Ward - Male',
  'General Ward - Female',
  'Semi-Private Room',
  'Private Room',
  'ICU',
  'Maternity Ward',
];

export default function IpdPatientsPage() {
  const {
    patients,
    ipdPatients,
    admitIpdPatient,
    dischargeIpdPatient,
    deleteIpdPatient,
  } = useHospital();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showAdmitForm, setShowAdmitForm] = useState(false);

  const [form, setForm] = useState({
    patientId: patients[0]?.id || '',
    ward: 'General Ward - Male',
    bedNumber: '',
    diagnosis: '',
    attendingDoctor: 'Dr. Rajesh Magar',
    notes: '',
  });

  const filteredIpd = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ipdPatients.filter((item) => {
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.patientName.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.patientId.toLowerCase().includes(q) ||
        item.ward.toLowerCase().includes(q) ||
        item.bedNumber.toLowerCase().includes(q) ||
        item.diagnosis.toLowerCase().includes(q)
      );
    });
  }, [ipdPatients, search, statusFilter]);

  const admittedCount = ipdPatients.filter(
    (item) => item.status === 'Admitted'
  ).length;
  const dischargedCount = ipdPatients.filter(
    (item) => item.status === 'Discharged'
  ).length;

  const handleAdmitSubmit = (e) => {
    e.preventDefault();
    if (!form.patientId || !form.bedNumber.trim() || !form.diagnosis.trim()) {
      return;
    }
    admitIpdPatient(form);
    setForm({
      patientId: patients[0]?.id || '',
      ward: 'General Ward - Male',
      bedNumber: '',
      diagnosis: '',
      attendingDoctor: 'Dr. Rajesh Magar',
      notes: '',
    });
    setShowAdmitForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            IPD Patients (In-Patient Department)
          </h2>
          <p className="text-xs text-slate-500">
            Manage ward admissions, bed allocations, and patient discharges.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdmitForm((prev) => !prev)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-700"
        >
          {showAdmitForm ? (
            <>
              <X className="h-4 w-4" aria-hidden="true" />
              Close Form
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Admit IPD Patient
            </>
          )}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <p className="text-xs font-medium text-slate-500">
            Currently Admitted
          </p>
          <p className="mt-1 text-2xl font-bold text-blue-700">
            {admittedCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <p className="text-xs font-medium text-slate-500">Discharged</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">
            {dischargedCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <p className="text-xs font-medium text-slate-500">
            Total IPD Records
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {ipdPatients.length}
          </p>
        </div>
      </div>

      {/* Admit IPD Patient Form */}
      {showAdmitForm && (
        <form
          onSubmit={handleAdmitSubmit}
          className="space-y-4 rounded-xl border border-blue-200 bg-blue-50/40 p-5 shadow-xs"
        >
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <BedDouble className="h-4 w-4 text-blue-600" aria-hidden="true" />
            New IPD Admission
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="ipd-patient"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Select Patient *
              </label>
              <select
                id="ipd-patient"
                required
                value={form.patientId}
                onChange={(e) =>
                  setForm({ ...form, patientId: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Choose Patient --</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ipd-ward"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Ward / Room *
              </label>
              <select
                id="ipd-ward"
                value={form.ward}
                onChange={(e) => setForm({ ...form, ward: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {WARD_OPTIONS.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ipd-bed"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Bed Number *
              </label>
              <input
                id="ipd-bed"
                type="text"
                required
                value={form.bedNumber}
                onChange={(e) =>
                  setForm({ ...form, bedNumber: e.target.value })
                }
                placeholder="e.g. GW-05, SP-03, ICU-02"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ipd-diagnosis"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Admission Diagnosis *
              </label>
              <input
                id="ipd-diagnosis"
                type="text"
                required
                value={form.diagnosis}
                onChange={(e) =>
                  setForm({ ...form, diagnosis: e.target.value })
                }
                placeholder="e.g. Viral Fever with Dehydration"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="ipd-doctor"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Attending Doctor
              </label>
              <input
                id="ipd-doctor"
                type="text"
                value={form.attendingDoctor}
                onChange={(e) =>
                  setForm({ ...form, attendingDoctor: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="ipd-notes"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Clinical / Nursing Notes
            </label>
            <input
              id="ipd-notes"
              type="text"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="e.g. Vitals every 4 hours, IV fluids started"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdmitForm(false)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Confirm IPD Admission
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by patient name, IPD ID, ward, bed, or diagnosis..."
            className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm"
          />
        </div>

        <div className="flex items-center gap-2">
          {['ALL', 'Admitted', 'Discharged'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === st
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {st === 'ALL' ? 'All' : st}
            </button>
          ))}
        </div>
      </div>

      {/* IPD Patients Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                <th className="px-4 py-3">IPD ID / Admit</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Ward &amp; Bed</th>
                <th className="px-4 py-3">Diagnosis &amp; Notes</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredIpd.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-sm text-slate-500"
                  >
                    No IPD patient records found.
                  </td>
                </tr>
              ) : (
                filteredIpd.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 align-top">
                      <p className="font-mono text-xs font-bold text-blue-700">
                        {item.id}
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.admitDate} • {item.admitTime}
                      </p>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <p className="font-semibold text-slate-900">
                        {item.patientName}
                      </p>
                      <p className="text-xs text-slate-500">
                        <span className="font-mono">{item.patientId}</span> •{' '}
                        {item.age}y/{item.sex} • {item.mobile}
                      </p>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                        <BedDouble className="h-3.5 w-3.5" aria-hidden="true" />
                        {item.bedNumber}
                      </span>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {item.ward}
                      </p>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <p className="font-medium text-slate-800">
                        {item.diagnosis}
                      </p>
                      {item.notes && (
                        <p className="text-xs text-slate-500">{item.notes}</p>
                      )}
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Doctor: {item.attendingDoctor}
                      </p>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.status === 'Admitted'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {item.status}
                      </span>
                      {item.dischargeDate && (
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          Discharged: {item.dischargeDate}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right align-top">
                      <div className="inline-flex items-center gap-2">
                        {item.status === 'Admitted' && (
                          <button
                            type="button"
                            onClick={() => dischargeIpdPatient(item.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                          >
                            <CheckCircle2
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            Discharge
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteIpdPatient(item.id)}
                          aria-label={`Delete ${item.id}`}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
