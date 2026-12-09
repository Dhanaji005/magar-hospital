import { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Search, Trash2 } from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import ConfirmDialog from '../../components/ConfirmDialog';

export default function WaitingListPage() {
  const {
    waitingList,
    payments,
    updateWaitingStatus,
    removeFromWaitingList,
    updatePayment,
  } = useHospital();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modeByPatient, setModeByPatient] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Waiting List</h2>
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
                aria-label="Search waiting list"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search token or patient..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm"
              />
            </div>
          </search>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700"
          >
            <option value="ALL">All Statuses</option>
            <option value="Waiting">Waiting</option>
            <option value="Completed">Completed</option>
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
            No waiting list entries found
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Register a new patient or adjust your search/status filters.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
          <div
            tabIndex={0}
            role="region"
            aria-label="Waiting list table"
            className="table-wrapper"
          >
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Token Number</th>
                  <th className="px-4 py-3">Patient Name</th>
                  <th className="px-4 py-3">Age / Sex</th>
                  <th className="px-4 py-3">Reg. Time</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Payment Mode</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filtered.map((item) => {
                  const latestPayment = payments.find(
                    (p) => p.patientId === item.patientId
                  );
                  const chosenMode =
                    modeByPatient[item.patientId] ||
                    latestPayment?.paymentMode ||
                    'Cash';

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <span className="rounded-md bg-blue-50 px-2.5 py-1 font-mono text-xs font-bold text-blue-700">
                          {item.tokenNumber}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">
                          {item.patientName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.patientId}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {item.age} yrs / {item.sex}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {item.registrationTime}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Status for ${item.patientName}`}
                          value={item.status}
                          onChange={(e) =>
                            updateWaitingStatus(item.id, e.target.value)
                          }
                          className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${
                            item.status === 'Waiting'
                              ? 'border-amber-200 bg-amber-50 text-amber-800'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          }`}
                        >
                          <option value="Waiting">Waiting</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        {!latestPayment ? (
                          <span className="text-xs text-slate-400">
                            No fee yet
                          </span>
                        ) : latestPayment.status === 'Paid' ? (
                          <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            Paid ({latestPayment.paymentMode})
                          </span>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <select
                              aria-label={`Payment mode for ${item.patientName}`}
                              value={chosenMode}
                              onChange={(e) =>
                                setModeByPatient((prev) => ({
                                  ...prev,
                                  [item.patientId]: e.target.value,
                                }))
                              }
                              className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium"
                            >
                              <option value="Cash">Cash</option>
                              <option value="UPI">UPI</option>
                              <option value="Card">Card</option>
                            </select>
                            <button
                              type="button"
                              onClick={() =>
                                updatePayment(latestPayment.id, {
                                  paymentMode: chosenMode,
                                  status: 'Paid',
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                            >
                              <CheckCircle2
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              Collect
                            </button>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Remove ${item.patientName} from waiting list`}
                          className="rounded-lg border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove from Waiting List?"
        message={`Remove ${deleteTarget?.patientName} (Token ${deleteTarget?.tokenNumber}) from the waiting queue?`}
        confirmLabel="Remove"
        onConfirm={() => {
          if (deleteTarget) removeFromWaitingList(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
