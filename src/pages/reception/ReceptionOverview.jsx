import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  CreditCard,
  IndianRupee,
  UserPlus,
  Users,
} from 'lucide-react';
import StatCard from '../../components/StatCard';
import { useHospital } from '../../context/HospitalContext';

export default function ReceptionOverview() {
  const { patients, waitingList, payments, prescriptions } = useHospital();
  const today = new Date().toISOString().split('T')[0];

  const todaysPatients = patients.filter(
    (p) => p.registeredDate === today
  ).length;
  const waitingPatients = waitingList.filter(
    (w) => w.status === 'Waiting'
  ).length;
  const completedConsultations = waitingList.filter(
    (w) => w.status === 'Completed'
  ).length;
  const todaysCollection = payments
    .filter((p) => p.status === 'Paid' && p.date === today)
    .reduce((sum, p) => sum + Number(p.consultationFees || 0), 0);

  const recentWaiting = waitingList.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Reception Dashboard Overview
          </h2>
        </div>

        <Link
          to="/reception/new-patient"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-700"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          Patient Registration
        </Link>
      </div>

      {/* 5 Required Dashboard Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Total Patients"
          value={patients.length}
          subtitle="All registered records"
          icon={Users}
          accent="blue"
          to="/reception/patients"
        />
        <StatCard
          title="Today's Patients"
          value={todaysPatients}
          subtitle={`Registered on ${today}`}
          icon={UserPlus}
          accent="sky"
          to="/reception/patients"
        />
        <StatCard
          title="Waiting Patients"
          value={waitingPatients}
          subtitle="Currently in doctor queue"
          icon={Clock}
          accent="amber"
          to="/reception/waiting-list"
        />
        <StatCard
          title="Completed Consultations"
          value={completedConsultations}
          subtitle={`${prescriptions.length} total Rx issued`}
          icon={CheckCircle2}
          accent="emerald"
          to="/reception/prescriptions"
        />
        <StatCard
          title="Today's Collection"
          value={`₹ ${todaysCollection.toFixed(0)}`}
          subtitle="Paid consultation fees"
          icon={IndianRupee}
          accent="indigo"
          to="/reception/payments"
        />
      </div>

      {/* Quick Queue & Pending Payments */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">
              Current Waiting Queue
            </h3>
            <Link
              to="/reception/waiting-list"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              View All
            </Link>
          </div>
          {recentWaiting.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No patients in the waiting list yet.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentWaiting.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <span className="rounded-md bg-blue-50 px-2.5 py-1 font-mono text-xs font-bold text-blue-700">
                      {item.tokenNumber}
                    </span>
                    <div>
                      <p className="font-semibold text-slate-900">
                        {item.patientName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.age}y / {item.sex} • {item.registrationTime}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      item.status === 'Waiting'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {item.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">
              Recent Payments
            </h3>
            <Link
              to="/reception/payments"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              Manage Payments
            </Link>
          </div>
          {payments.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No payment records yet.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {payments.slice(0, 5).map((pay) => (
                <li
                  key={pay.id}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                      <CreditCard className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">
                        {pay.patientName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {pay.paymentMode} • {pay.date}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-900">
                      ₹ {Number(pay.consultationFees).toFixed(0)}
                    </p>
                    <span
                      className={`text-xs font-semibold ${
                        pay.status === 'Paid'
                          ? 'text-emerald-600'
                          : 'text-amber-600'
                      }`}
                    >
                      {pay.status}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
