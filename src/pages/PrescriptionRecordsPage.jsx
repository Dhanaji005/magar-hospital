import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  FileText,
  FlaskConical,
  History,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import PrescriptionPreviewModal from '../components/PrescriptionPreviewModal';
import InvestigationPrintModal from '../components/InvestigationPrintModal';
import ConfirmDialog from '../components/ConfirmDialog';

function PatientRxHistoryModal({
  patientGroup,
  payments,
  isReception,
  modeByRx,
  onModeChange,
  onCollectPayment,
  onViewRx,
  onPrintInv,
  onDeleteRx,
  onClose,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const [showAllOlder, setShowAllOlder] = useState(false);

  useEffect(() => {
    setShowAllOlder(false);
  }, [patientGroup?.patientId]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (patientGroup && !dialog.open) {
      dialog.showModal();
    } else if (!patientGroup && dialog.open) {
      dialog.close();
    }
  }, [patientGroup]);

  if (!patientGroup) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto w-full max-w-4xl rounded-xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
        <div>
          <h1 id={titleId} className="text-base font-bold text-slate-900">
            {patientGroup.patientName} ({patientGroup.patientId})
          </h1>
          <p className="text-xs text-slate-500">
            All Prescriptions ({patientGroup.records.length}) •{' '}
            {patientGroup.age}y / {patientGroup.sex}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            dialogRef.current?.close();
            onClose();
          }}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200"
          aria-label="Close patient history"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="max-h-[70vh] overflow-y-auto p-6">
        <div className="table-wrapper">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
              <tr>
                <th className="px-3 py-2.5">Rx ID</th>
                <th className="px-3 py-2.5">Date</th>
                <th className="px-3 py-2.5">Medicines</th>
                <th className="px-3 py-2.5">Fees</th>
                <th className="px-3 py-2.5">Payment</th>
                <th className="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {(showAllOlder
                ? patientGroup.records
                : patientGroup.records.slice(0, 1)
              ).map((rx) => {
                const payment = payments.find((p) => p.prescriptionId === rx.id);
                const currentMode =
                  modeByRx[rx.id] || payment?.paymentMode || 'Cash';

                return (
                  <tr key={rx.id} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2.5 font-mono text-xs font-semibold text-blue-700">
                      {rx.id}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">{rx.date}</td>
                    <td className="px-3 py-2.5 text-slate-700">
                      {rx.medicines.length} item(s)
                    </td>
                    <td className="px-3 py-2.5 font-semibold text-slate-900">
                      ₹ {Number(rx.consultationFees || 0).toFixed(2)}
                    </td>
                    <td className="px-3 py-2.5">
                      {!payment ? (
                        <span className="text-xs text-slate-400">—</span>
                      ) : payment.status === 'Paid' ? (
                        <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          Paid ({payment.paymentMode})
                        </span>
                      ) : isReception ? (
                        <div className="flex items-center gap-1.5">
                          <select
                            aria-label={`Payment mode for ${rx.id}`}
                            value={currentMode}
                            onChange={(e) => onModeChange(rx.id, e.target.value)}
                            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium"
                          >
                            <option value="Cash">Cash</option>
                            <option value="UPI">UPI</option>
                            <option value="Card">Card</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => onCollectPayment(payment, rx.id)}
                            className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Collect
                          </button>
                        </div>
                      ) : (
                        <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onViewRx(rx)}
                          className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          View / Print
                        </button>
                        {rx.investigation && (
                          <button
                            type="button"
                            onClick={() => onPrintInv(rx)}
                            className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                          >
                            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                            Inv.
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteRx(rx)}
                          className="rounded-lg border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50"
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
        {patientGroup.records.length > 1 && (
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAllOlder((prev) => !prev)}
              className="rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              {showAllOlder
                ? 'Show Latest Visit Only'
                : `Show Older Visits (${patientGroup.records.length - 1})`}
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}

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
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [selectedRx, setSelectedRx] = useState(null);
  const [selectedInv, setSelectedInv] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [modeByRx, setModeByRx] = useState({});

  const isReception = auth?.role === 'reception';

  // Group prescriptions: 1 row per patient
  const groupedPatients = useMemo(() => {
    const q = query.trim().toLowerCase();
    const map = new Map();

    for (const rx of prescriptions) {
      if (!map.has(rx.patientId)) {
        map.set(rx.patientId, {
          patientId: rx.patientId,
          patientName: rx.patientName,
          age: rx.age,
          sex: rx.sex,
          latestRx: rx,
          records: [],
        });
      }
      map.get(rx.patientId).records.push(rx);
    }

    const list = Array.from(map.values());
    if (!q) return list;
    return list.filter(
      (g) =>
        g.patientName.toLowerCase().includes(q) ||
        g.patientId.toLowerCase().includes(q) ||
        g.records.some((r) => r.id.toLowerCase().includes(q))
    );
  }, [prescriptions, query]);

  const activePatientGroup = useMemo(
    () =>
      groupedPatients.find((g) => g.patientId === selectedPatientId) || null,
    [groupedPatients, selectedPatientId]
  );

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

      {groupedPatients.length === 0 ? (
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
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Latest Rx</th>
                  <th className="px-4 py-3">Total Visits / Rx</th>
                  <th className="px-4 py-3">Latest Fees</th>
                  <th className="px-4 py-3">Payment Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {groupedPatients.map((group) => {
                  const rx = group.latestRx;
                  const payment = payments.find(
                    (p) => p.prescriptionId === rx.id
                  );
                  const pendingCount = group.records.filter((r) => {
                    const p = payments.find((pay) => pay.prescriptionId === r.id);
                    return p && p.status !== 'Paid';
                  }).length;
                  const currentMode =
                    modeByRx[rx.id] || payment?.paymentMode || 'Cash';

                  return (
                    <tr
                      key={group.patientId}
                      onClick={() => setSelectedPatientId(group.patientId)}
                      className="cursor-pointer hover:bg-blue-50/40"
                    >
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">
                          {group.patientName}
                        </p>
                        <p className="text-xs text-slate-500">
                          <span className="font-mono text-blue-700">
                            {group.patientId}
                          </span>{' '}
                          • {group.age}y / {group.sex}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-mono text-xs font-semibold text-blue-700">
                          {rx.id}
                        </p>
                        <p className="text-xs text-slate-500">{rx.date}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                          {group.records.length} Rx
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        ₹ {Number(rx.consultationFees || 0).toFixed(2)}
                      </td>
                      <td
                        className="px-4 py-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {!payment ? (
                          <span className="text-xs text-slate-400">—</span>
                        ) : payment.status === 'Paid' && pendingCount === 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            Paid ({payment.paymentMode})
                          </span>
                        ) : isReception && payment.status !== 'Paid' ? (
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
                            Pending ({pendingCount})
                          </span>
                        )}
                      </td>
                      <td
                        className="px-4 py-3 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedPatientId(group.patientId)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <History className="h-3.5 w-3.5" aria-hidden="true" />
                            History ({group.records.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedRx(rx)}
                            className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            Latest Rx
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

      <PatientRxHistoryModal
        patientGroup={activePatientGroup}
        payments={payments}
        isReception={isReception}
        modeByRx={modeByRx}
        onModeChange={(rxId, mode) =>
          setModeByRx((prev) => ({ ...prev, [rxId]: mode }))
        }
        onCollectPayment={handleCollectPayment}
        onViewRx={(rx) => setSelectedRx(rx)}
        onPrintInv={handleOpenInvestigationPrint}
        onDeleteRx={(rx) => setDeleteTarget(rx)}
        onClose={() => setSelectedPatientId(null)}
      />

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
