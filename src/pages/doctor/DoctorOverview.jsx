import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  CreditCard,
  FilePlus2,
  FileText,
  Pill,
  Stethoscope,
} from 'lucide-react';
import StatCard from '../../components/StatCard';
import { useHospital } from '../../context/HospitalContext';

export default function DoctorOverview() {
  const { waitingList, prescriptions, medicines, payments } = useHospital();
  const navigate = useNavigate();

  const waitingPatients = waitingList.filter((w) => w.status === 'Waiting');
  const completedCount = waitingList.filter(
    (w) => w.status === 'Completed'
  ).length;

  const openBuilderFor = (entry) => {
    navigate('/doctor/prescription-builder', {
      state: { patientId: entry.patientId, waitingId: entry.id },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Doctor Dashboard Overview
          </h2>
        </div>

        <Link
          to="/doctor/prescription-builder"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-700"
        >
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          Open Prescription Builder
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Waiting Patients"
          value={waitingPatients.length}
          subtitle="Ready for consultation"
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title="Completed Today"
          value={completedCount}
          subtitle="Consultations finished"
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Total Prescriptions"
          value={prescriptions.length}
          subtitle="Confirmed & synced"
          icon={FileText}
          accent="blue"
        />
        <StatCard
          title="Medicine Database"
          value={medicines.length}
          subtitle="Active medicines"
          icon={Pill}
          accent="indigo"
        />
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Next Patients in Queue
            </h3>
          </div>
          <Link
            to="/doctor/waiting-list"
            className="text-xs font-semibold text-blue-600 hover:underline"
          >
            Full Live Queue
          </Link>
        </div>

        {waitingPatients.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-200 p-8 text-center">
            <Stethoscope
              className="mx-auto h-8 w-8 text-slate-400"
              aria-hidden="true"
            />
            <p className="mt-2 text-sm font-medium text-slate-700">
              No patients currently waiting
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {waitingPatients.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => openBuilderFor(entry)}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-left transition-colors hover:border-blue-400 hover:bg-blue-50/60"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-blue-100 px-2 py-0.5 font-mono text-xs font-bold text-blue-800">
                      {entry.tokenNumber}
                    </span>
                    <span className="text-xs text-slate-500">
                      {entry.registrationTime}
                    </span>
                  </div>
                  <p className="mt-1.5 font-semibold text-slate-900">
                    {entry.patientName}
                  </p>
                  <p className="text-xs text-slate-500">
                    {entry.age} yrs • {entry.sex} • {entry.category}
                  </p>
                </div>
                <span className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white">
                  Consult
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Patient Payment Status synced from Reception */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <CreditCard className="h-4 w-4 text-blue-600" aria-hidden="true" />
            Patient Payment Status
          </h3>
          <Link
            to="/doctor/prescriptions"
            className="text-xs font-semibold text-blue-600 hover:underline"
          >
            All Prescriptions
          </Link>
        </div>

        {payments.length === 0 ? (
          <p className="py-4 text-center text-sm text-slate-500">
            No payment records yet.
          </p>
        ) : (
          <div className="table-wrapper">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-2.5">Patient Name</th>
                  <th className="px-4 py-2.5">Rx ID</th>
                  <th className="px-4 py-2.5">Fees</th>
                  <th className="px-4 py-2.5">Payment Mode</th>
                  <th className="px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {payments.slice(0, 6).map((pay) => (
                  <tr key={pay.id}>
                    <td className="px-4 py-2.5 font-semibold text-slate-900">
                      {pay.patientName}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs text-blue-700">
                      {pay.prescriptionId}
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-slate-900">
                      ₹ {Number(pay.consultationFees || 0).toFixed(0)}
                    </td>
                    <td className="px-4 py-2.5 text-slate-700">
                      {pay.status === 'Paid' ? pay.paymentMode : '—'}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          pay.status === 'Paid'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {pay.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
