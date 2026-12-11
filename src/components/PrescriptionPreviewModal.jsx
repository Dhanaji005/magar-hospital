import { useEffect, useId, useRef } from 'react';
import { CheckCircle2, Printer, X } from 'lucide-react';
import { useHospital } from '../context/HospitalContext';

function MagarLogoSvg({ className = 'h-12 w-14' }) {
  return (
    <svg
      viewBox="0 0 120 100"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Curved grey swoosh base */}
      <path
        d="M12 68 C20 92, 92 94, 108 62 C92 78, 34 80, 18 60 Z"
        fill="#94a3b8"
        opacity="0.7"
      />
      {/* Left figure head */}
      <circle cx="34" cy="20" r="8.5" fill="#d97757" />
      {/* Right figure head */}
      <circle cx="84" cy="24" r="8" fill="#d97757" />
      {/* Left & center M body */}
      <path
        d="M22 76 L31 32 L45 34 L59 64 L74 36 L88 37 L96 76 L83 76 L79 52 L60 80 L55 80 L40 50 L35 76 Z"
        fill="#335c67"
      />
      {/* Subtle cross arms */}
      <path
        d="M20 44 C36 52, 64 52, 86 42"
        stroke="#475569"
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.55"
      />
    </svg>
  );
}

function NabhTriangleBadgeSvg({ className = 'h-12 w-14' }) {
  return (
    <svg
      viewBox="0 0 110 96"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <polygon
        points="55,6 104,88 6,88"
        fill="#ffffff"
        stroke="#1e293b"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <polygon
        points="55,16 93,82 17,82"
        fill="#0f766e"
        opacity="0.14"
      />
      <path d="M55 24 L69 48 L41 48 Z" fill="#0f766e" />
      <rect x="33" y="54" width="44" height="14" rx="2" fill="#0f172a" />
      <text
        x="55"
        y="64"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="9"
        fontWeight="bold"
        fontFamily="sans-serif"
      >
        NABH
      </text>
      <text
        x="55"
        y="79"
        textAnchor="middle"
        fill="#0f172a"
        fontSize="6.5"
        fontWeight="700"
        fontFamily="sans-serif"
      >
        CERTIFIED
      </text>
    </svg>
  );
}

const ORTHO_SERVICES = [
  'सर्व प्रकारच्या शस्त्रक्रिया',
  'सी.आर्म. इमेज इन्टेन्सिफायर',
  'डिजिटल एक्सरे',
  'फिजिओथेरपी',
  'आर्थोस्कोपी',
  'दुर्बिणीद्वारे सांध्यांची शस्त्रक्रिया',
  'मणक्याचे उपचार व शस्त्रक्रिया',
  'अद्यावत ऑपरेशन थिएटर संधिवात',
  'सांधेदुखी आजारांवरील उपचार',
  'सुसज्ज आंतररुग्ण विभाग',
];

const EYE_SERVICES = [
  'कॉम्प्युराईज्ड नेत्रतपासणी',
  'ए स्कॅन अल्ट्रासोनोग्राफी',
  'कॅरॅटोमेटरी',
  'बिनटाक्याची मोतीबिंदूची शस्त्रक्रिया',
  'आय.ओ.एल. लेन्स शस्त्रक्रिया',
  'सुई न टोचता शस्त्रक्रिया',
  'लासूर निदान व उपचार',
  'मधुमेहीरुग्णांच्या डोळ्याचे उपचार',
  'Vitreo retinal Services',
  'OCT SCAN',
  'Diabetic Eye Clinic',
  'Glaucoma Clinic (काचबिंदू उपचार)',
  'Contact Lens Clinic',
  'Pediatric Ophthalmology Clinic',
];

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
      className="m-auto w-full max-w-4xl rounded-xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl"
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
      <div className="print-area max-h-[78vh] overflow-y-auto bg-white p-5 sm:p-6 print:flex print:h-full print:max-h-none print:flex-col print:overflow-hidden print:p-0">
        {/* Top Letterhead Header matching Magar Hospital Parchi */}
        <header className="flex items-center justify-between gap-3 border-b-2 border-slate-800 pb-2.5">
          <div className="shrink-0">
            <MagarLogoSvg className="h-12 w-14 sm:h-14 sm:w-16" />
          </div>

          <div className="flex-1 text-center">
            <h2 className="text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl print:text-[22px]">
              मगर अ‍ॅक्सिडेंट आणि डोळ्यांचे हॉस्पिटल
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-slate-800 print:text-[11px]">
              कालठण रोड, इंदापूर, जि.पुणे ४१३१०६ मो. नं. ९४०५८७५४०४
            </p>
            <p className="text-[11px] font-medium text-slate-700 print:text-[10.5px]">
              Email : magarhospitalindapur@gmail.com
            </p>
          </div>

          <div className="shrink-0">
            <NabhTriangleBadgeSvg className="h-12 w-14 sm:h-14 sm:w-16" />
          </div>
        </header>

        {/* Two-column Body with Vertical Divider Line */}
        <div className="mt-2.5 grid flex-1 grid-cols-1 gap-4 sm:grid-cols-12 print:mt-3 print:flex-1 print:grid-cols-12 print:gap-3">
          {/* Left Letterhead Column */}
          <aside className="flex flex-col justify-between gap-3 border-b border-slate-800 pb-3 text-[10.5px] leading-[1.35] text-slate-900 sm:col-span-4 sm:border-r sm:border-b-0 sm:pr-3 sm:pb-0 print:col-span-4 print:h-full print:justify-between print:border-r print:border-b-0 print:border-slate-800 print:pr-3 print:pb-2 print:text-[10.5px] print:leading-[1.38]">
            <div>
              <p className="text-[12px] font-extrabold text-slate-950 print:text-[11px]">
                डॉ. समीर मगर
              </p>
              <p className="font-medium">एम.बी.बी.एस. डी.ऑर्थो.</p>
              <p>कन्सल्टंट ऑर्थोपेडिक अ‍ॅण्ड ट्रॉमा सर्जन</p>
              <p>रजि.नं. ७९३८५ अस्थिरोग तज्ञ</p>
            </div>

            <div className="pt-0.5">
              <p className="text-[12px] font-extrabold text-slate-950 print:text-[11px]">
                डॉ. सौ. गीता मगर
              </p>
              <p className="font-medium">एम.बी.बी.एस. डी.ओ.एम.एस.</p>
              <p>नेत्ररोगतज्ञ</p>
              <p>रजि.नं. २०००/०८/२९२७</p>
            </div>

            <div className="pt-0.5">
              <p className="mb-0.5 text-[11.5px] font-extrabold text-slate-950 print:text-[10.5px]">
                अस्थिरोग विभाग
              </p>
              <ul className="space-y-[1px]">
                {ORTHO_SERVICES.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="pt-0.5">
              <p className="mb-0.5 text-[11.5px] font-extrabold text-slate-950 print:text-[10.5px]">
                नेत्ररोग विभाग
              </p>
              <ul className="space-y-[1px]">
                {EYE_SERVICES.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="pt-1 font-bold text-slate-950">
              <p>दर शनिवारी दवाखाना बंद राहिल</p>
              <p className="mt-0.5">वेळ - सकाळी १० ते ३</p>
              <p>सायंकाळी ५ ते ७.३० पर्यंत</p>
            </div>
          </aside>

          {/* Right Prescription Area */}
          <div className="relative flex flex-col justify-between sm:col-span-8 print:col-span-8">
            {/* Background Watermark */}
            <div
              className="pointer-events-none absolute inset-0 flex items-center justify-center pt-20 opacity-[0.08] select-none"
              aria-hidden="true"
            >
              <MagarLogoSvg className="h-64 w-72" />
            </div>

            <div className="relative z-10">
              {/* Date & RX ID */}
              <div className="mb-2 flex items-center justify-between text-xs">
                <div>
                  {prescription.id && (
                    <span className="font-mono font-bold text-slate-800">
                      {prescription.id}
                    </span>
                  )}
                </div>
                <p className="font-semibold text-slate-800">
                  Date: {prescription.date}
                </p>
              </div>

              {/* Patient Details */}
              <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-300 bg-white/85 p-2.5 text-xs sm:grid-cols-4">
                <div>
                  <p className="text-[10px] font-medium text-slate-500">
                    Patient
                  </p>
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
                  <p className="text-[10px] font-medium text-slate-500">
                    Mobile
                  </p>
                  <p className="font-semibold text-slate-900">
                    {prescription.mobile || '—'}
                  </p>
                </div>
              </div>

              {/* Rx Medicines List */}
              <div className="mt-3">
                <div className="mb-1.5 flex items-center gap-1.5">
                  <span className="font-serif text-xl font-bold text-slate-900">
                    ℞
                  </span>
                  <h3 className="text-xs font-bold tracking-wider text-slate-800 uppercase">
                    Prescribed Medicines
                  </h3>
                </div>

                <div className="rounded-lg border border-slate-300 bg-white/85">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="bg-slate-100/90 text-[10.5px] font-semibold text-slate-700 uppercase">
                      <tr>
                        <th className="px-2 py-1.5">#</th>
                        <th className="px-2 py-1.5">Medicine</th>
                        <th className="px-2 py-1.5">Qty / Dose</th>
                        <th className="px-2 py-1.5">Frequency</th>
                        <th className="px-2 py-1.5">Timing</th>
                        <th className="px-2 py-1.5">Duration</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {prescription.medicines.map((med, index) => (
                        <tr key={`${med.medicineName}-${index}`}>
                          <td className="px-2 py-1.5 text-slate-600">
                            {index + 1}
                          </td>
                          <td className="px-2 py-1.5 font-semibold text-slate-900">
                            {med.medicineName}
                          </td>
                          <td className="px-2 py-1.5 text-slate-800">
                            {med.dosage}
                          </td>
                          <td className="px-2 py-1.5 text-slate-800">
                            {med.frequency}
                          </td>
                          <td className="px-2 py-1.5 text-slate-800">
                            {med.timing}
                          </td>
                          <td className="px-2 py-1.5 text-slate-800">
                            {med.duration}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Investigation & Fees */}
              <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-slate-300 bg-white/85 p-2.5">
                  <p className="text-[10px] font-semibold text-slate-500 uppercase">
                    Investigation / Advice
                  </p>
                  <p className="mt-0.5 font-medium text-slate-900">
                    {prescription.investigation || 'None'}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-300 bg-white/85 p-2.5">
                  <p className="text-[10px] font-semibold text-slate-500 uppercase">
                    Consultation Fees
                  </p>
                  <div className="mt-0.5 flex items-center justify-between gap-2">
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
            </div>

            {/* Signature */}
            <div className="relative z-10 mt-6 flex items-end justify-end print:mt-4">
              <div className="text-right text-xs">
                <div className="mb-1 h-5 w-36 border-b border-slate-500" />
                <p className="font-bold text-slate-900">
                  {prescription.doctorName || 'डॉ. समीर मगर'}
                </p>
                <p className="text-[10px] text-slate-600">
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
