import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronUp, Eye, FilePlus2, History, Search } from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import PrescriptionPreviewModal from '../../components/PrescriptionPreviewModal';

export default function PatientHistoryPage() {
  const { patients, prescriptions } = useHospital();
  const [query, setQuery] = useState('');
  const [expandedPatientId, setExpandedPatientId] = useState(null);
  const [showOlderForId, setShowOlderForId] = useState(null);
  const [selectedRx, setSelectedRx] = useState(null);
  const navigate = useNavigate();

  const filteredPatients = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter(
      (p) =>
        p.fullName.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.mobile.includes(q)
    );
  }, [patients, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Patient History</h2>
        </div>

        <search className="w-full sm:w-72">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search patient history"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search patient name or ID..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm"
            />
          </div>
        </search>
      </div>

      {filteredPatients.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <History
            className="mx-auto h-10 w-10 text-slate-400"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm font-semibold text-slate-800">
            No matching patients found
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredPatients.map((patient) => {
            const patientRx = prescriptions.filter(
              (rx) => rx.patientId === patient.id
            );
            const isExpanded = expandedPatientId === patient.id;

            return (
              <div
                key={patient.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedPatientId(isExpanded ? null : patient.id)
                    }
                    className="text-left"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">
                        {patient.fullName}
                      </h3>
                      <span className="rounded bg-blue-50 px-2 py-0.5 font-mono text-xs font-semibold text-blue-700">
                        {patient.id}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                        {patient.category}
                      </span>
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                        {patientRx.length} Rx
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {patient.age} yrs • {patient.sex} • Ph: {patient.mobile} •{' '}
                      {patient.address}
                    </p>
                  </button>

                  <div className="flex items-center gap-2">
                    {patientRx.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedPatientId(isExpanded ? null : patient.id)
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        {isExpanded ? (
                          <>
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                            Hide History
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                            View History ({patientRx.length})
                          </>
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        navigate('/doctor/prescription-builder', {
                          state: { patientId: patient.id },
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
                      New Prescription
                    </button>
                  </div>
                </div>

                {isExpanded && patientRx.length > 0 && (
                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                        {showOlderForId === patient.id
                          ? `All Visits (${patientRx.length})`
                          : `Latest Visit (1 of ${patientRx.length})`}
                      </p>
                      {patientRx.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setShowOlderForId(
                              showOlderForId === patient.id ? null : patient.id
                            )
                          }
                          className="text-xs font-semibold text-blue-600 hover:underline"
                        >
                          {showOlderForId === patient.id
                            ? 'Show Latest Only'
                            : `Show Older Visits (${patientRx.length - 1})`}
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {(showOlderForId === patient.id
                        ? patientRx
                        : patientRx.slice(0, 1)
                      ).map((rx) => (
                        <div
                          key={rx.id}
                          className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs"
                        >
                          <div>
                            <p className="font-semibold text-slate-900">
                              {rx.id} • {rx.date}
                            </p>
                            <p className="text-slate-600">
                              {rx.medicines.length} medicine(s) • ₹{' '}
                              {rx.consultationFees}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedRx(rx)}
                            className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-white px-2.5 py-1 font-semibold text-blue-700 hover:bg-blue-50"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            View
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <PrescriptionPreviewModal
        open={Boolean(selectedRx)}
        prescription={selectedRx}
        onClose={() => setSelectedRx(null)}
      />
    </div>
  );
}
