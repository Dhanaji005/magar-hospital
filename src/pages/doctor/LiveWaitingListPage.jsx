import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Search, Stethoscope } from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';

export default function LiveWaitingListPage() {
  const { waitingList } = useHospital();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Waiting');
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return waitingList.filter((w) => {
      if (statusFilter !== 'ALL' && w.status !== statusFilter) return false;
      if (!q) return true;
      return (
        w.patientName.toLowerCase().includes(q) ||
        w.tokenNumber.toLowerCase().includes(q) ||
        w.patientId.toLowerCase().includes(q)
      );
    });
  }, [waitingList, query, statusFilter]);

  const handleSelectPatient = (entry) => {
    navigate('/doctor/prescription-builder', {
      state: { patientId: entry.patientId, waitingId: entry.id },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Live Waiting List
          </h2>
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
                aria-label="Search waiting patients"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search token or patient..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm"
              />
            </div>
          </search>

          <select
            aria-label="Filter waiting list status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700"
          >
            <option value="Waiting">Waiting Only</option>
            <option value="Completed">Completed</option>
            <option value="ALL">All Entries</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Clock
            className="mx-auto h-10 w-10 text-slate-400"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm font-semibold text-slate-800">
            No patients in this view
          </p>
          <p className="mt-1 text-xs text-slate-500">
            New patients registered in the Reception Dashboard appear here
            immediately.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
          <div
            tabIndex={0}
            role="region"
            aria-label="Doctor live waiting list table"
            className="table-wrapper"
          >
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Token</th>
                  <th className="px-4 py-3">Patient Name</th>
                  <th className="px-4 py-3">Age / Sex</th>
                  <th className="px-4 py-3">Reg. Time</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filtered.map((entry) => (
                  <tr
                    key={entry.id}
                    onClick={() => handleSelectPatient(entry)}
                    onDoubleClick={() => handleSelectPatient(entry)}
                    className="cursor-pointer transition-colors hover:bg-blue-50/70"
                  >
                    <td className="px-4 py-3">
                      <span className="rounded-md bg-blue-50 px-2.5 py-1 font-mono text-xs font-bold text-blue-700">
                        {entry.tokenNumber}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">
                        {entry.patientName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {entry.patientId} • {entry.category}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {entry.age} yrs / {entry.sex}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {entry.registrationTime}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          entry.status === 'Waiting'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {entry.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectPatient(entry);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        <Stethoscope
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        Write Rx
                      </button>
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
