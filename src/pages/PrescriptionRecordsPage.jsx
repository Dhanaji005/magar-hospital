import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  FileText,
  FlaskConical,
  Search,
  Trash2,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import PrescriptionPreviewModal from '../components/PrescriptionPreviewModal';
import InvestigationPrintModal from '../components/InvestigationPrintModal';
import ConfirmDialog from '../components/ConfirmDialog';

export default function PrescriptionRecordsPage() {
  const {
    auth,
    prescriptions,
    payments,
    investigations,
    updatePayment,
    deletePrescription,
  } = useHospital();
  const [query, setQuery] = useState('');
  const [selectedRx, setSelectedRx] = useState(null);
  const [selectedInv, setSelectedInv] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [modeByRx, setModeByRx] = useState({});

  const isReception = auth?.role === 'reception';

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return prescriptions;
    return prescriptions.filter(
      (rx) =>
        rx.patientName.toLowerCase().includes(q) ||
        rx.patientId.toLowerCase().includes(q) ||
        rx.id.toLowerCase().includes(q)
    );
  }, [prescriptions, query]);

  const handleCollectPayment = (payment, rxId) => {
    if (!payment) return;
    const chosenMode = modeByRx[rxId] || payment.paymentMode || 'Cash';
    updatePayment(payment.id, {
      paymentMode: chosenMode,
      status: 'Paid',
    });
  };

  const handleOpenInvestigationPrint = (rx) => {
    const linked = investigations.find((inv) => inv.prescriptionId === rx.id);
    if (linked) {
      setSelectedInv(linked);
      return;
    }
    setSelectedInv({
      id: `INV-${rx.id}`,
      prescriptionId: rx.id,
      patientId: rx.patientId,
      patientName: rx.patientName,
      age: rx.age,
      sex: rx.sex,
      mobile: rx.mobile,
      doctorName: rx.doctorName,
      date: rx.date,
      tests: rx.investigation,
      notes: '',
      status: 'Ordered',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Prescription Records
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
              aria-label="Search prescriptions"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search patient, ID, or Rx ID..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm"
            />
          </div>
        </search>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <FileText
            className="mx-auto h-10 w-10 text-slate-400"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm font-semibold text-slate-800">
            No prescription records found
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
          <div
            tabIndex={0}
            role="region"
            aria-label="Prescription records table"
            className="table-wrapper"
          >
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Rx ID</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Medicines</th>
                  <th className="px-4 py-3">Fees</th>
                  <th className="px-4 py-3">Payment Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filtered.map((rx) => {
                  const payment = payments.find(
                    (p) => p.prescriptionId === rx.id
                  );
                  const currentMode =
                    modeByRx[rx.id] || payment?.paymentMode || 'Cash';

                  return (
                    <tr key={rx.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-blue-700">
                        {rx.id}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{rx.date}</td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">
                          {rx.patientName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {rx.patientId} • {rx.age}y / {rx.sex}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {rx.medicines.length} item(s)
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        ₹ {Number(rx.consultationFees || 0).toFixed(2)}
                      </td>
                      <td className="px-4 py-3">
                        {!payment ? (
                          <span className="text-xs text-slate-400">—</span>
                        ) : payment.status === 'Paid' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            Paid ({payment.paymentMode})
                          </span>
                        ) : isReception ? (
                          <div className="flex items-center gap-1.5">
                            <select
                              aria-label={`Payment mode for ${rx.patientName}`}
                              value={currentMode}
                              onChange={(e) =>
                                setModeByRx((prev) => ({
                                  ...prev,
                                  [rx.id]: e.target.value,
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
                                handleCollectPayment(payment, rx.id)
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
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedRx(rx)}
                            className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            View / Print
                          </button>
                          {rx.investigation && (
                            <button
                              type="button"
                              onClick={() => handleOpenInvestigationPrint(rx)}
                              className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                            >
                              <FlaskConical
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              Print Inv.
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(rx)}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                            aria-label={`Delete prescription ${rx.id}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <PrescriptionPreviewModal
        open={Boolean(selectedRx)}
        prescription={selectedRx}
        onClose={() => setSelectedRx(null)}
      />

      <InvestigationPrintModal
        open={Boolean(selectedInv)}
        investigation={selectedInv}
        onClose={() => setSelectedInv(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Prescription Record?"
        message={`Are you sure you want to delete prescription ${deleteTarget?.id} for ${deleteTarget?.patientName}?`}
        confirmLabel="Delete Prescription"
        onConfirm={() => {
          if (deleteTarget) deletePrescription(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
