import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Search,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';

const EMPTY_FORM = {
  surname: '',
  firstName: '',
  middleName: '',
  address: '',
  mobile: '',
  age: '',
  sex: 'Male',
  category: 'OPD',
};

export default function NewPatientPage() {
  const { patients, registerPatient, addToWaitingList, updatePatient } =
    useHospital();

  const [patientType, setPatientType] = useState('new'); // 'new' | 'old'
  const [form, setForm] = useState(EMPTY_FORM);
  const [registeredInfo, setRegisteredInfo] = useState(null);
  const [alreadyWaitingInfo, setAlreadyWaitingInfo] = useState(null);

  // Old patient detection state
  const [oldSearch, setOldSearch] = useState('');
  const [selectedOldId, setSelectedOldId] = useState('');
  const [oldVisitCategory, setOldVisitCategory] = useState('OPD');

  const matchedOldPatients = useMemo(() => {
    const q = oldSearch.trim().toLowerCase();
    if (!q) return patients.slice(0, 6);
    return patients.filter(
      (p) =>
        p.fullName.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.mobile.includes(q)
    );
  }, [patients, oldSearch]);

  const detectedOldPatient = useMemo(() => {
    if (selectedOldId) {
      return patients.find((p) => p.id === selectedOldId) || null;
    }
    const q = oldSearch.trim().toLowerCase();
    if (!q) return null;
    const exactMatch = patients.find(
      (p) => p.mobile === q || p.id.toLowerCase() === q
    );
    return exactMatch || null;
  }, [patients, selectedOldId, oldSearch]);

  const handleOldSearchChange = (value) => {
    setOldSearch(value);
    setSelectedOldId('');
    setRegisteredInfo(null);
    setAlreadyWaitingInfo(null);

    const q = value.trim().toLowerCase();
    const exact = patients.find(
      (p) => p.mobile === q || p.id.toLowerCase() === q
    );
    if (exact) {
      setSelectedOldId(exact.id);
      setOldVisitCategory(exact.category || 'OPD');
    }
  };

  const handleSelectOldPatient = (patient) => {
    setSelectedOldId(patient.id);
    setOldVisitCategory(patient.category || 'OPD');
    setRegisteredInfo(null);
    setAlreadyWaitingInfo(null);
  };

  const handleNewSubmit = async (e) => {
    e.preventDefault();
    setAlreadyWaitingInfo(null);
    const result = await registerPatient(form);
    if (!result) return;
    setRegisteredInfo({
      ...result,
      isOldVisit: false,
    });
    setForm(EMPTY_FORM);
  };

  const handleOldSubmit = async (e) => {
    e.preventDefault();
    if (!detectedOldPatient) return;

    setRegisteredInfo(null);
    setAlreadyWaitingInfo(null);

    if (detectedOldPatient.category !== oldVisitCategory) {
      await updatePatient(detectedOldPatient.id, { category: oldVisitCategory });
    }

    const res = await addToWaitingList(detectedOldPatient.id);
    if (res?.alreadyWaiting) {
      setAlreadyWaitingInfo({
        patient: detectedOldPatient,
        entry: res.entry,
      });
      return;
    }

    setRegisteredInfo({
      patient: { ...detectedOldPatient, category: oldVisitCategory },
      waitingEntry: res.entry,
      isOldVisit: true,
    });
    setOldSearch('');
    setSelectedOldId('');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            OPD Patient Registration
          </h2>
          <p className="text-xs text-slate-500">
            Select New Patient or Old Patient to detect existing records.
          </p>
        </div>

        {/* New / Old Patient Toggle */}
        <div
          role="group"
          aria-label="Patient registration type"
          className="inline-flex rounded-xl border border-slate-300 bg-white p-1 shadow-2xs"
        >
          <button
            type="button"
            onClick={() => {
              setPatientType('new');
              setRegisteredInfo(null);
              setAlreadyWaitingInfo(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              patientType === 'new'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            New Patient
          </button>
          <button
            type="button"
            onClick={() => {
              setPatientType('old');
              setRegisteredInfo(null);
              setAlreadyWaitingInfo(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              patientType === 'old'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Old Patient
          </button>
        </div>
      </div>

      {registeredInfo && (
        <div
          role="status"
          className="flex flex-col justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-bold">
                {registeredInfo.isOldVisit
                  ? 'Old Patient OPD Visit Registered!'
                  : 'New Patient Registered Successfully!'}
              </p>
              <p className="text-xs text-emerald-800">
                <strong>{registeredInfo.patient.fullName}</strong> • ID:{' '}
                <span className="font-mono font-semibold">
                  {registeredInfo.patient.id}
                </span>{' '}
                • Token:{' '}
                <span className="font-mono font-semibold">
                  {registeredInfo.waitingEntry.tokenNumber}
                </span>{' '}
                (Added to Doctor Waiting List)
              </p>
            </div>
          </div>
          <Link
            to="/reception/waiting-list"
            className="shrink-0 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            View Waiting List
          </Link>
        </div>
      )}

      {alreadyWaitingInfo && (
        <div
          role="status"
          className="flex flex-col justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-bold">
                Patient Already in Waiting List
              </p>
              <p className="text-xs text-amber-800">
                <strong>{alreadyWaitingInfo.patient.fullName}</strong> (
                {alreadyWaitingInfo.patient.id}) is already waiting with Token{' '}
                <span className="font-mono font-semibold">
                  {alreadyWaitingInfo.entry.tokenNumber}
                </span>
                .
              </p>
            </div>
          </div>
          <Link
            to="/reception/waiting-list"
            className="shrink-0 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
          >
            View Waiting List
          </Link>
        </div>
      )}

      {patientType === 'old' ? (
        <form
          onSubmit={handleOldSubmit}
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <div>
            <label
              htmlFor="old-patient-search"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Detect Old Patient (Search by Mobile Number, Patient ID, or Name)
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="old-patient-search"
                type="text"
                value={oldSearch}
                onChange={(e) => handleOldSearchChange(e.target.value)}
                placeholder="Enter mobile (e.g. 9823011223), ID (MH-2026-1001), or patient name..."
                className="w-full rounded-lg border border-slate-300 py-2.5 pr-3 pl-9 text-sm"
              />
            </div>
          </div>

          {/* Matching Existing Patients List */}
          <div>
            <p className="mb-2 text-xs font-semibold text-slate-600">
              {oldSearch.trim()
                ? `Matching Existing Patients (${matchedOldPatients.length})`
                : 'Recent Registered Patients (Click to select)'}
            </p>
            {matchedOldPatients.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-xs text-slate-500">
                No existing patient found matching &ldquo;{oldSearch}&rdquo;.{' '}
                <button
                  type="button"
                  onClick={() => setPatientType('new')}
                  className="font-semibold text-blue-600 hover:underline"
                >
                  Register as New Patient
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {matchedOldPatients.map((p) => {
                  const isSelected = detectedOldPatient?.id === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectOldPatient(p)}
                      className={`flex items-start justify-between rounded-lg border p-3 text-left transition-colors ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600'
                          : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {p.fullName}
                        </p>
                        <p className="text-xs text-slate-500">
                          <span className="font-mono font-semibold text-blue-700">
                            {p.id}
                          </span>{' '}
                          • {p.mobile}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {p.age} yrs • {p.sex} • {p.category}
                        </p>
                      </div>
                      {isSelected && (
                        <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                          Detected
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {detectedOldPatient && (
            <div className="space-y-4 rounded-xl border border-blue-200 bg-blue-50/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <UserCheck
                    className="h-5 w-5 text-blue-600"
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-bold text-slate-900">
                    Old Patient Detected: {detectedOldPatient.fullName}
                  </h3>
                </div>
                <span className="rounded-md bg-blue-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-blue-800">
                  {detectedOldPatient.id}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs text-slate-700 sm:grid-cols-4">
                <div>
                  <span className="block text-slate-500">Mobile</span>
                  <span className="font-semibold">
                    {detectedOldPatient.mobile}
                  </span>
                </div>
                <div>
                  <span className="block text-slate-500">Age / Sex</span>
                  <span className="font-semibold">
                    {detectedOldPatient.age} yrs / {detectedOldPatient.sex}
                  </span>
                </div>
                <div>
                  <span className="block text-slate-500">First Registered</span>
                  <span className="font-semibold">
                    {detectedOldPatient.registeredDate}
                  </span>
                </div>
                <div>
                  <label
                    htmlFor="old-visit-category"
                    className="block text-slate-500"
                  >
                    Visit Category
                  </label>
                  <select
                    id="old-visit-category"
                    value={oldVisitCategory}
                    onChange={(e) => setOldVisitCategory(e.target.value)}
                    className="mt-0.5 w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-900"
                  >
                    <option value="OPD">OPD Patient</option>
                    <option value="Follow-up">Follow-up Patient</option>
                  </select>
                </div>
              </div>

              <div className="text-xs text-slate-600">
                <span className="text-slate-500">Address: </span>
                {detectedOldPatient.address}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => {
                setOldSearch('');
                setSelectedOldId('');
              }}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Clear
            </button>
            <button
              type="submit"
              disabled={!detectedOldPatient}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <UserCheck className="h-4 w-4" aria-hidden="true" />
              Add Old Patient to Waiting List
            </button>
          </div>
        </form>
      ) : (
        <form
          onSubmit={handleNewSubmit}
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="reg-surname"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Surname *
              </label>
              <input
                id="reg-surname"
                name="surname"
                type="text"
                required
                value={form.surname}
                onChange={(e) => setForm({ ...form, surname: e.target.value })}
                placeholder="e.g. Patil"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="reg-firstName"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                First Name *
              </label>
              <input
                id="reg-firstName"
                name="firstName"
                type="text"
                required
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                placeholder="e.g. Aarav"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="reg-middleName"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Middle Name
              </label>
              <input
                id="reg-middleName"
                name="middleName"
                type="text"
                value={form.middleName}
                onChange={(e) =>
                  setForm({ ...form, middleName: e.target.value })
                }
                placeholder="e.g. Suresh"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="reg-mobile"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Mobile Number (10 digits) *
              </label>
              <input
                id="reg-mobile"
                name="mobile"
                type="tel"
                inputMode="numeric"
                required
                pattern="[0-9]{10}"
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                placeholder="9823011223"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="reg-age"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Age (Years) *
              </label>
              <input
                id="reg-age"
                name="age"
                type="number"
                required
                min="0"
                max="120"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                placeholder="e.g. 34"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="reg-sex"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Sex *
              </label>
              <select
                id="reg-sex"
                name="sex"
                value={form.sex}
                onChange={(e) => setForm({ ...form, sex: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-category"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Patient Category
            </label>
            <select
              id="reg-category"
              name="category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm sm:max-w-xs"
            >
              <option value="OPD">OPD Patient</option>
              <option value="Follow-up">Follow-up Patient</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="reg-address"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Full Address *
            </label>
            <textarea
              id="reg-address"
              name="address"
              rows={3}
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="House/Flat No, Street, Area, City, PIN"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setForm(EMPTY_FORM)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Clear Form
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-700"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              Register &amp; Add to Waiting List
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
