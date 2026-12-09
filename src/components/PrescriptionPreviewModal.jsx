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

      {/* Printable Single-Page A4 Letterhead Parchi */}
      <div className="print-area max-h-[75vh] overflow-y-auto p-6 print:max-h-none print:overflow-visible print:p-0">
        {/* Top Letterhead Header */}
        <div className="flex items-center justify-between gap-3 border-b-2 border-blue-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-blue-200 bg-blue-50 text-blue-700">
              <Building2 className="h-7 w-7" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
                मगर अॅक्सिडेंट आणि डोळ्यांचे हॉस्पिटल
              </h2>
              <p className="text-xs font-medium text-slate-700">
                कालठण रोड, इंदापूर, जि. पुणे ४१३१०६ • मो. नं. ९४०५८७५४०४
              </p>
              <p className="text-[11px] text-blue-700">
                Email: magarhospitalindapur@gmail.com
              </p>
            </div>
          </div>

          <div className="text-right text-xs">
            <p className="font-semibold text-slate-800">
              Date: {prescription.date}
            </p>
            {prescription.id && (
              <p className="font-mono font-bold text-blue-700">
                {prescription.id}
              </p>
            )}
          </div>
        </div>

        {/* Two-column Letterhead Body: Doctors & Timings on Left | Patient & Rx on Right */}
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12 print:grid-cols-12">
          {/* Left Letterhead Column */}
          <aside className="space-y-3 border-b border-slate-200 pb-3 text-[11px] leading-snug text-slate-700 sm:col-span-4 sm:border-r sm:border-b-0 sm:pr-3 sm:pb-0 print:col-span-4 print:border-r print:border-b-0 print:pr-3">
            <div>
              <p className="text-xs font-bold text-slate-900">डॉ. समीर मगर</p>
              <p>एम.बी.बी.एस., डी. ऑर्थो.</p>
              <p>कन्सल्टंट ऑर्थोपेडिक अँड ट्रॉमा सर्जन</p>
              <p className="text-slate-500">रजि. नं. ८७३८५</p>
            </div>

            <div className="border-t border-slate-200 pt-2">
              <p className="text-xs font-bold text-slate-900">डॉ. गीता मगर</p>
              <p>एम.बी.बी.एस., डी.ओ.एम.एस.</p>
              <p>नेत्रतज्ज्ञ</p>
              <p className="text-slate-500">रजि. नं. २०००/०८/२९२७</p>
            </div>

            <div className="border-t border-slate-200 pt-2">
              <p className="font-bold text-slate-900">विभाग व सेवा:</p>
              <p>• अस्थिरोग व ट्रॉमा विभाग</p>
              <p>• नेत्ररोग व शस्त्रक्रिया विभाग</p>
              <p>• डिजिटल एक्स-रे, सी-आर्म, OCT</p>
            </div>

            <div className="rounded-lg bg-slate-50 p-2 text-[11px] text-slate-800">
              <p className="font-bold text-red-700">दर शनिवारी दवाखाना बंद राहील</p>
              <p className="mt-0.5 font-semibold">वेळ:</p>
              <p>सकाळी १० ते ३</p>
              <p>सायंकाळी ५ ते ७.३० पर्यंत</p>
            </div>
          </aside>

          {/* Right Prescription Content */}
          <div className="sm:col-span-8 print:col-span-8">
            {/* Patient Details */}
            <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs sm:grid-cols-4">
              <div>
                <p className="text-[10px] font-medium text-slate-500">Patient</p>
                <p className="font-bold text-slate-900">
                  {prescription.patientName}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-medium text-slate-500">ID</p>
                <p className="font-mono font-semibold text-slate-900">
                  {prescription.patientId}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-medium text-slate-500">
                  Age / Sex
                </p>
                <p className="font-semibold text-slate-900">
                  {prescription.age}y / {prescription.sex}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-medium text-slate-500">Mobile</p>
                <p className="font-semibold text-slate-900">
                  {prescription.mobile || '—'}
                </p>
              </div>
            </div>

            {/* Rx Medicines List */}
            <div className="mt-4">
              <div className="mb-2 flex items-center gap-1.5">
                <span className="font-serif text-xl font-bold text-blue-700">
                  ℞
                </span>
                <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                  Prescribed Medicines
                </h3>
              </div>

              <div className="rounded-lg border border-slate-200">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="bg-slate-100 text-[11px] font-semibold text-slate-700 uppercase">
                    <tr>
                      <th className="px-2.5 py-2">#</th>
                      <th className="px-2.5 py-2">Medicine</th>
                      <th className="px-2.5 py-2">Qty / Dose</th>
                      <th className="px-2.5 py-2">Frequency</th>
                      <th className="px-2.5 py-2">Timing</th>
                      <th className="px-2.5 py-2">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {prescription.medicines.map((med, index) => (
                      <tr key={`${med.medicineName}-${index}`}>
                        <td className="px-2.5 py-2 text-slate-500">
                          {index + 1}
                        </td>
                        <td className="px-2.5 py-2 font-semibold text-slate-900">
                          {med.medicineName}
                        </td>
                        <td className="px-2.5 py-2 text-slate-700">
                          {med.dosage}
                        </td>
                        <td className="px-2.5 py-2 text-slate-700">
                          {med.frequency}
                        </td>
                        <td className="px-2.5 py-2 text-slate-700">
                          {med.timing}
                        </td>
                        <td className="px-2.5 py-2 text-slate-700">
                          {med.duration}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Investigation & Fees */}
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-slate-200 p-2.5">
                <p className="text-[10px] font-semibold text-slate-500 uppercase">
                  Investigation / Advice
                </p>
                <p className="mt-1 font-medium text-slate-800">
                  {prescription.investigation || 'None'}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 p-2.5">
                <p className="text-[10px] font-semibold text-slate-500 uppercase">
                  Consultation Fees
                </p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-slate-900">
                    ₹ {Number(prescription.consultationFees || 0).toFixed(2)}
                  </p>
                  {linkedPayment && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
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

            {/* Signature */}
            <div className="mt-8 flex items-end justify-end">
              <div className="text-right text-xs">
                <div className="mb-1 h-6 w-32 border-b border-slate-400" />
                <p className="font-semibold text-slate-800">
                  {prescription.doctorName || 'डॉ. समीर मगर'}
                </p>
                <p className="text-[10px] text-slate-500">
                  Authorized Signature
                </p>
              </div>
            </div>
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
