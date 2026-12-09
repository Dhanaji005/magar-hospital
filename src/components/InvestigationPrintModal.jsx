import { useEffect, useId, useRef } from 'react';
import { Building2, FlaskConical, Printer, X } from 'lucide-react';

export default function InvestigationPrintModal({
  open,
  investigation,
  onClose,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && investigation && !dialog.open) {
      dialog.showModal();
    } else if ((!open || !investigation) && dialog.open) {
      dialog.close();
    }
  }, [open, investigation]);

  if (!investigation) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto w-full max-w-2xl rounded-xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl"
    >
      <div className="no-print flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-3.5">
        <h1 id={titleId} className="text-base font-semibold text-slate-900">
          Investigation Requisition Slip
        </h1>
        <button
          type="button"
          onClick={() => {
            dialogRef.current?.close();
            onClose();
          }}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 hover:text-slate-700"
          aria-label="Close investigation print preview"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Printable Investigation Slip */}
      <div className="print-area max-h-[75vh] overflow-y-auto p-6 sm:p-8 print:max-h-none print:overflow-visible">
        <div className="flex flex-col justify-between gap-4 border-b-2 border-blue-700 pb-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border-2 border-blue-200 bg-blue-50 text-blue-700">
              <Building2 className="h-8 w-8" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
                मगर अॅक्सिडेंट आणि डोळ्यांचे हॉस्पिटल
              </h2>
              <p className="text-xs font-semibold text-blue-700 uppercase">
                Pathology &amp; Diagnostic Investigation Slip
              </p>
              <p className="text-xs text-slate-500">
                कालठण रोड, इंदापूर, जि. पुणे ४१३१०६ • मो. नं. ९४०५८७५४०४
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-sm font-bold text-slate-900">
              {investigation.doctorName || 'Dr. Rajesh Magar'}
            </p>
            <p className="text-xs text-slate-600">
              MD (General Medicine) • Reg. MH-40921
            </p>
            <p className="mt-1 text-xs font-medium text-slate-700">
              Date: {investigation.date}
            </p>
            <p className="text-xs font-semibold text-blue-700">
              Inv ID: {investigation.id}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-sm sm:grid-cols-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Patient Name</p>
            <p className="font-semibold text-slate-900">
              {investigation.patientName}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Patient ID</p>
            <p className="font-semibold text-slate-900">
              {investigation.patientId}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Age / Sex</p>
            <p className="font-semibold text-slate-900">
              {investigation.age} yrs / {investigation.sex}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Mobile</p>
            <p className="font-semibold text-slate-900">
              {investigation.mobile || '—'}
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-2.5">
            <FlaskConical
              className="h-5 w-5 text-blue-700"
              aria-hidden="true"
            />
            <h3 className="text-sm font-bold tracking-wider text-slate-800 uppercase">
              Advised Investigations / Lab Tests
            </h3>
          </div>

          <p className="mt-3 text-base font-semibold text-slate-900">
            {investigation.tests}
          </p>

          {investigation.notes && (
            <div className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
              <span className="font-semibold">Clinical Notes:</span>{' '}
              {investigation.notes}
            </div>
          )}

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600">
            <span>
              Linked Rx:{' '}
              <strong className="font-mono">
                {investigation.prescriptionId || '-'}
              </strong>
            </span>
            <span>
              Status: <strong>{investigation.status}</strong>
            </span>
          </div>
        </div>

        <div className="mt-10 flex items-end justify-between border-t border-slate-200 pt-5 text-xs text-slate-500">
          <p>Magar Hospital • Diagnostic Department</p>
          <div className="text-right">
            <div className="mb-1 h-8 w-36 border-b border-slate-400" />
            <p className="font-semibold text-slate-700">
              {investigation.doctorName || 'Dr. Rajesh Magar'}
            </p>
            <p>Authorized Signature</p>
          </div>
        </div>
      </div>

      <div className="no-print flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-4">
        <button
          type="button"
          onClick={() => {
            dialogRef.current?.close();
            onClose();
          }}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Close
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          Print Investigation Slip
        </button>
      </div>
    </dialog>
  );
}
