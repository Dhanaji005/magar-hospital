import { useEffect, useId, useRef } from 'react';
import { Building2, CheckCircle2, Printer, X } from 'lucide-react';
import { useHospital } from '../context/HospitalContext';

export default function PrescriptionPreviewModal({
  open,
  prescription,
  onConfirm,
  onSaveAndPrint,
  onClose,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const { payments } = useHospital();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && prescription && !dialog.open) {
      dialog.showModal();
    } else if ((!open || !prescription) && dialog.open) {
      dialog.close();
    }
  }, [open, prescription]);

  if (!prescription) return null;

  const linkedPayment = prescription.id
    ? payments.find((p) => p.prescriptionId === prescription.id)
    : null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto w-full max-w-3xl rounded-xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl"
    >
      {/* Modal header (hidden when printing) */}
      <div className="no-print flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-3.5">
        <h1 id={titleId} className="text-base font-semibold text-slate-900">
          Prescription Preview (Parchi)
        </h1>
        <button
          type="button"
          onClick={() => {
            dialogRef.current?.close();
            onClose();
          }}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 hover:text-slate-700"
          aria-label="Close preview"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Printable A4 Prescription Sheet */}
      <div className="print-area max-h-[75vh] overflow-y-auto p-6 sm:p-8 print:max-h-none print:overflow-visible">
        {/* Hospital Header */}
        <div className="flex flex-col justify-between gap-4 border-b-2 border-blue-700 pb-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border-2 border-blue-200 bg-blue-50 text-blue-700">
              <Building2 className="h-8 w-8" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                MAGAR HOSPITAL
              </h2>
              <p className="text-xs font-medium text-blue-700">
                Multi-Specialty Outpatient &amp; General Care Center
              </p>
              <p className="text-xs text-slate-500">
                Pune, Maharashtra • Ph: +91 20 2550 1100
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-sm font-bold text-slate-900">
              {prescription.doctorName || 'Dr. Rajesh Magar'}
            </p>
            <p className="text-xs text-slate-600">
              MD (General Medicine) • Reg. MH-40921
            </p>
            <p className="mt-1 text-xs font-medium text-slate-700">
              Date: {prescription.date}
            </p>
            {prescription.id && (
              <p className="text-xs font-semibold text-blue-700">
                Rx ID: {prescription.id}
              </p>
            )}
          </div>
        </div>

        {/* Patient Details */}
        <div className="mt-5 grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-sm sm:grid-cols-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Patient Name</p>
            <p className="font-semibold text-slate-900">
              {prescription.patientName}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Patient ID</p>
            <p className="font-semibold text-slate-900">
              {prescription.patientId}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Age / Sex</p>
            <p className="font-semibold text-slate-900">
              {prescription.age} yrs / {prescription.sex}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Mobile</p>
            <p className="font-semibold text-slate-900">
              {prescription.mobile || '—'}
            </p>
          </div>
        </div>

        {/* Rx Section */}
        <div className="mt-6">
          <div className="mb-3 flex items-center gap-2">
            <span className="text-2xl font-serif font-bold text-blue-700">
              ℞
            </span>
            <h3 className="text-sm font-bold tracking-wider text-slate-700 uppercase">
              Prescribed Medicines
            </h3>
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-slate-100 text-xs font-semibold text-slate-700 uppercase">
                <tr>
                  <th className="px-4 py-2.5">#</th>
                  <th className="px-4 py-2.5">Medicine Name</th>
                  <th className="px-4 py-2.5">Dosage</th>
                  <th className="px-4 py-2.5">Frequency</th>
                  <th className="px-4 py-2.5">Timing</th>
                  <th className="px-4 py-2.5">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {prescription.medicines.map((med, index) => (
                  <tr key={`${med.medicineName}-${index}`}>
                    <td className="px-4 py-3 text-slate-500">{index + 1}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {med.medicineName}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{med.dosage}</td>
                    <td className="px-4 py-3 text-slate-700">
                      {med.frequency}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{med.timing}</td>
                    <td className="px-4 py-3 text-slate-700">{med.duration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Investigation & Fees */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 p-4">
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Investigation / Advice
            </p>
            <p className="mt-1.5 text-sm text-slate-800">
              {prescription.investigation || 'None specified'}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 p-4">
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Consultation Fees &amp; Payment
            </p>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <p className="text-lg font-bold text-slate-900">
                ₹ {Number(prescription.consultationFees || 0).toFixed(2)}
              </p>
              {linkedPayment && (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    linkedPayment.status === 'Paid'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {linkedPayment.status === 'Paid'
                    ? `Paid (${linkedPayment.paymentMode})`
                    : 'Pending'}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Signature Footer */}
        <div className="mt-10 flex items-end justify-between border-t border-slate-200 pt-5 text-xs text-slate-500">
          <p>Magar Hospital • Get Well Soon</p>
          <div className="text-right">
            <div className="mb-1 h-8 w-36 border-b border-slate-400" />
            <p className="font-semibold text-slate-700">
              {prescription.doctorName || 'Dr. Rajesh Magar'}
            </p>
            <p>Authorized Signature</p>
          </div>
        </div>
      </div>

      {/* Action Buttons (hidden when printing) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
        <button
          type="button"
          onClick={() => {
            dialogRef.current?.close();
            onClose();
          }}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Back / Close
        </button>

        <div className="flex flex-wrap items-center gap-3">
          {!onConfirm && (
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print Prescription
            </button>
          )}

          {onConfirm && (
            <button
              type="button"
              onClick={onConfirm}
              className="inline-flex items-center gap-2 rounded-lg border border-blue-600 bg-white px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Confirm Prescription
            </button>
          )}

          {onSaveAndPrint && (
            <button
              type="button"
              onClick={onSaveAndPrint}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Save &amp; Print
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
