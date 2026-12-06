import { useMemo, useState } from 'react';
import { Clock, Edit2, Search, Trash2, Users } from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import PatientEditModal from '../../components/PatientEditModal';
import ConfirmDialog from '../../components/ConfirmDialog';

export default function PatientListPage({ categoryFilter = 'ALL', title, subtitle }) {
  const {
    patients,
    updatePatient,
    deletePatient,
    addToWaitingList,
  } = useHospital();

  const [query, setQuery] = useState('');
  const [editingPatient, setEditingPatient] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [notice, setNotice] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return patients.filter((p) => {
      if (categoryFilter !== 'ALL' && p.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.fullName.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.mobile.includes(q)
      );
    });
  }, [patients, categoryFilter, query]);

  const handleQueue = async (patient) => {
    const res = await addToWaitingList(patient.id);
    if (!res) return;
    if (res.alreadyWaiting) {
      setNotice(
        `${patient.fullName} is already in the waiting list (Token ${res.entry.tokenNumber}).`
      );
    } else {
      setNotice(
        `Added ${patient.fullName} to waiting list as Token ${res.entry.tokenNumber}.`
      );
    }
    setTimeout(() => setNotice(''), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            {title || 'Patient List'}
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
              aria-label="Search patients"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, ID, or mobile..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm"
            />
          </div>
        </search>
      </div>

      {notice && (
        <div
          role="status"
          className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-medium text-blue-800"
        >
          {notice}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Users
            className="mx-auto h-10 w-10 text-slate-400"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm font-semibold text-slate-800">
            No patients found
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {query
              ? 'Try adjusting your search query.'
              : 'Register a new patient to see records here.'}
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
          <div
            tabIndex={0}
            role="region"
            aria-label="Patients table"
            className="table-wrapper"
          >
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Patient ID</th>
                  <th className="px-4 py-3">Full Name</th>
                  <th className="px-4 py-3">Age / Sex</th>
                  <th className="px-4 py-3">Mobile</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Registered</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-blue-700">
                      {p.id}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">
                        {p.fullName}
                      </p>
                      <p className="max-w-xs truncate text-xs text-slate-500">
                        {p.address}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {p.age} yrs / {p.sex}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{p.mobile}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          p.category === 'Follow-up' || p.category === 'Regular'
                            ? 'bg-indigo-50 text-indigo-700'
                            : 'bg-sky-50 text-sky-700'
                        }`}
                      >
                        {p.category === 'Regular' ? 'Follow-up' : p.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {p.registeredDate}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleQueue(p)}
                          title="Add to Waiting List"
                          className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                        >
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          Queue
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingPatient(p)}
                          aria-label={`Edit ${p.fullName}`}
                          className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50"
                        >
                          <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          aria-label={`Delete ${p.fullName}`}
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

      <PatientEditModal
        patient={editingPatient}
        onSave={updatePatient}
        onClose={() => setEditingPatient(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Patient Record?"
        message={`Are you sure you want to delete ${deleteTarget?.fullName} (${deleteTarget?.id})? This will also remove them from the waiting list.`}
        confirmLabel="Delete Patient"
        onConfirm={() => {
          if (deleteTarget) deletePatient(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
