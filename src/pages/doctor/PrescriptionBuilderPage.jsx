import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  Plus,
  Printer,
  Search,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import SpeechInputPanel from '../../components/SpeechInputPanel';
import PrescriptionPreviewModal from '../../components/PrescriptionPreviewModal';

const getDefaultMedItem = () => ({
  medicineName: '',
  dosage: '',
  frequency: '',
  timing: '',
  duration: '',
});

export default function PrescriptionBuilderPage() {
  const location = useLocation();
  const { auth, patients, waitingList, medicines, confirmPrescription } =
    useHospital();

  const initialPatientId =
    location.state?.patientId ||
    waitingList.find((w) => w.status === 'Waiting')?.patientId ||
    patients[0]?.id ||
    '';

  const [selectedPatientId, setSelectedPatientId] = useState(initialPatientId);
  const [waitingId, setWaitingId] = useState(location.state?.waitingId || '');

  useEffect(() => {
    if (location.state?.patientId) {
      setSelectedPatientId(location.state.patientId);
      setWaitingId(location.state.waitingId || '');
    }
  }, [location.state]);

  const selectedPatient = useMemo(
    () => patients.find((p) => p.id === selectedPatientId) || null,
    [patients, selectedPatientId]
  );

  // Searchable medicine dropdown state (Medicine names remain in English)
  const medDropdownRef = useRef(null);
  const [voiceLang, setVoiceLang] = useState('mr');
  const [medSearch, setMedSearch] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [medForm, setMedForm] = useState(() => getDefaultMedItem());

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (medDropdownRef.current && !medDropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const [rxMedicines, setRxMedicines] = useState([]);
  const [investigation, setInvestigation] = useState('');
  const [consultationFees, setConsultationFees] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [printingRx, setPrintingRx] = useState(null);
  const [confirmedRx, setConfirmedRx] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const approvedMedicines = useMemo(
    () =>
      medicines.filter((m) => (m.approvalStatus || 'Approved') === 'Approved'),
    [medicines]
  );

  const filteredMedicines = useMemo(() => {
    const q = medSearch.trim().toLowerCase();
    if (!q) return approvedMedicines;
    return approvedMedicines.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        (m.brandNames && m.brandNames.toLowerCase().includes(q)) ||
        m.strength.toLowerCase().includes(q) ||
        m.form.toLowerCase().includes(q) ||
        (m.category && m.category.toLowerCase().includes(q))
    );
  }, [approvedMedicines, medSearch]);

  const handlePickMedicine = (med) => {
    const label = `${med.name} (${med.strength} ${med.form})`;
    setMedForm((prev) => ({ ...prev, medicineName: label }));
    setMedSearch(label);
    setDropdownOpen(false);
  };

  const handleApplyParsedFields = (parsed) => {
    setMedForm((prev) => ({
      ...prev,
      dosage: parsed.dosage || prev.dosage,
      frequency: parsed.frequency || prev.frequency,
      timing: parsed.timing || prev.timing,
      duration: parsed.duration || prev.duration,
    }));
    if (parsed.consultationFees) {
      setConsultationFees(parsed.consultationFees);
    }
  };

  const handleAddMedicineToRx = (e) => {
    e.preventDefault();
    setFormError('');
    if (!medForm.medicineName.trim()) {
      setFormError('Please select or enter a medicine name.');
      return;
    }
    setRxMedicines((prev) => [
      ...prev,
      {
        ...medForm,
        medicineName: medForm.medicineName.trim(),
      },
    ]);
    setMedForm(getDefaultMedItem());
    setMedSearch('');
  };

  const handleRemoveMedicine = (index) => {
    setRxMedicines((prev) => prev.filter((_, i) => i !== index));
  };

  const effectiveMedicines = useMemo(() => {
    if (rxMedicines.length > 0) return rxMedicines;
    if (medForm.medicineName.trim()) {
      return [
        {
          ...medForm,
          medicineName: medForm.medicineName.trim(),
        },
      ];
    }
    return [];
  }, [rxMedicines, medForm]);

  const draftPrescription = useMemo(() => {
    if (!selectedPatient) return null;
    return {
      patientId: selectedPatient.id,
      patientName: selectedPatient.fullName,
      age: selectedPatient.age,
      sex: selectedPatient.sex,
      mobile: selectedPatient.mobile,
      doctorName: auth?.name || 'Dr. Rajesh Magar',
      date: new Date().toISOString().split('T')[0],
      medicines: effectiveMedicines,
      investigation,
      consultationFees: Number(consultationFees) || 0,
    };
  }, [
    selectedPatient,
    auth,
    effectiveMedicines,
    investigation,
    consultationFees,
  ]);

  const validateBeforeSave = () => {
    setFormError('');
    if (!selectedPatient) {
      setFormError('Please select a patient first.');
      return false;
    }
    if (effectiveMedicines.length === 0) {
      setFormError('Please add at least one medicine to the prescription.');
      return false;
    }
    return true;
  };

  const handleOpenPreview = () => {
    if (!validateBeforeSave()) return;
    setPrintingRx(null);
    setPreviewOpen(true);
  };

  const handleConfirmPrescription = async () => {
    if (isSubmitting || !validateBeforeSave()) return null;
    setIsSubmitting(true);
    try {
      const saved = await confirmPrescription({
        patient: selectedPatient,
        waitingId,
        medicines: effectiveMedicines,
        investigation,
        consultationFees,
      });
      setPreviewOpen(false);
      setPrintingRx(null);
      setConfirmedRx(saved);
      setRxMedicines([]);
      setMedForm(getDefaultMedItem());
      setMedSearch('');
      setInvestigation('');
      setWaitingId('');
      return saved;
    } catch (err) {
      setFormError(err.message || 'Failed to confirm prescription.');
      return null;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveAndPrint = async () => {
    const saved = await handleConfirmPrescription();
    if (!saved) return;
    setPrintingRx(saved);
    setPreviewOpen(true);
    requestAnimationFrame(() => {
      setTimeout(() => {
        window.print();
      }, 150);
    });
  };

  const dosageOptions =
    voiceLang === 'en'
      ? [
          '1/2 Tablet',
          '1 Tablet',
          '2 Tablets',
          '3 Tablets',
          '4 Tablets',
          '5 Tablets',
          '5 ml',
          '10 ml',
          '1 Spoon',
          '2 Spoons',
        ]
      : [
          'अर्धी गोळी',
          '१ गोळी',
          '२ गोळ्या',
          '३ गोळ्या',
          '४ गोळ्या',
          '५ गोळ्या',
          '६ गोळ्या',
          '७ गोळ्या',
          '८ गोळ्या',
          '९ गोळ्या',
          '१० गोळ्या',
          '५ ml',
          '१० ml',
          '१ चमचा',
          '२ चमचे',
        ];

  const frequencyOptions =
    voiceLang === 'en'
      ? [
          '1-0-0 (Once daily)',
          '1-0-1 (Twice daily)',
          '1-1-1 (Thrice daily)',
          '0-0-1 (At night)',
          '0-1-0 (Afternoon)',
          'Every 6 hours',
          'Every 8 hours',
          'SOS (As needed)',
        ]
      : [
          'सकाळी १ वेळा (1-0-0)',
          'सकाळ-संध्याकाळ (1-0-1)',
          'सकाळ-दुपार-संध्याकाळ (1-1-1)',
          'रात्री १ वेळा (0-0-1)',
          'दुपारी १ वेळा (0-1-0)',
          'सकाळ-रात्र (1-0-1)',
          'दर ६ तासांनी',
          'दर ८ तासांनी',
          'गरज पडल्यास (SOS)',
        ];

  const timingOptions =
    voiceLang === 'en'
      ? ['After Food', 'Before Food', 'With Food', 'Empty Stomach', 'Before Sleep']
      : [
          'जेवणानंतर',
          'जेवणापूर्वी',
          'जेवणासोबत',
          'उपाशीपोटी',
          'झोपण्यापूर्वी',
        ];

  const durationOptions =
    voiceLang === 'en'
      ? [
          '1 Day',
          '2 Days',
          '3 Days',
          '4 Days',
          '5 Days',
          '7 Days',
          '10 Days',
          '15 Days',
          '21 Days',
          '30 Days',
          '1 Week',
          '2 Weeks',
          '1 Month',
        ]
      : [
          '१ दिवस',
          '२ दिवस',
          '३ दिवस',
          '४ दिवस',
          '५ दिवस',
          '७ दिवस',
          '१० दिवस',
          '१५ दिवस',
          '२१ दिवस',
          '३० दिवस',
          '१ आठवडा',
          '२ आठवडे',
          '१ महिना',
        ];

  const investigationOptions = [
    'CBC',
    'Blood Sugar (Fasting)',
    'Blood Sugar (PP)',
    'HbA1c',
    'Lipid Profile',
    'Thyroid Panel (TSH)',
    'LFT',
    'KFT',
    'Urine Routine',
    'X-Ray Chest',
    'ECG',
    'USG Abdomen',
    'Dengue NS1 / IgM',
    'Malaria Antigen',
    'CRP',
    'Widal Test',
  ];

  const selectedInvestigations = useMemo(
    () =>
      investigation
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    [investigation]
  );

  const toggleInvestigationOption = (testName) => {
    const exists = selectedInvestigations.includes(testName);
    const next = exists
      ? selectedInvestigations.filter((item) => item !== testName)
      : [...selectedInvestigations, testName];
    setInvestigation(next.join(', '));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Prescription Builder
          </h2>
        </div>

        <Link
          to="/doctor/waiting-list"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Back to Waiting List
        </Link>
      </div>

      {confirmedRx && (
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
                Prescription {confirmedRx.id} Confirmed &amp; Saved!
              </p>
              <p className="text-xs text-emerald-800">
                Sent to Reception for ₹{confirmedRx.consultationFees} payment
                collection.
              </p>
            </div>
          </div>
          <Link
            to="/doctor/prescriptions"
            className="shrink-0 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            View Records
          </Link>
        </div>
      )}

      {/* Patient Selection Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:items-center">
          <div>
            <label
              htmlFor="rx-patient-select"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Select Patient *
            </label>
            <select
              id="rx-patient-select"
              value={selectedPatientId}
              onChange={(e) => {
                setSelectedPatientId(e.target.value);
                const w = waitingList.find(
                  (item) =>
                    item.patientId === e.target.value &&
                    item.status === 'Waiting'
                );
                setWaitingId(w?.id || '');
                setConfirmedRx(null);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
            >
              <option value="">-- Choose a patient --</option>
              {patients.map((p) => {
                const isWaiting = waitingList.some(
                  (w) => w.patientId === p.id && w.status === 'Waiting'
                );
                return (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.id}) {isWaiting ? '— [Waiting]' : ''}
                  </option>
                );
              })}
            </select>
          </div>

          {selectedPatient && (
            <div className="flex items-center gap-3 rounded-lg border border-blue-100 bg-blue-50/70 p-3.5 text-sm">
              <UserCheck
                className="h-5 w-5 shrink-0 text-blue-600"
                aria-hidden="true"
              />
              <div>
                <p className="font-bold text-slate-900">
                  {selectedPatient.fullName}{' '}
                  <span className="font-mono text-xs text-blue-700">
                    ({selectedPatient.id})
                  </span>
                </p>
                <p className="text-xs text-slate-600">
                  {selectedPatient.age} yrs • {selectedPatient.sex} • Ph:{' '}
                  {selectedPatient.mobile} • {selectedPatient.category}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Voice Dictation (English Tablet Name + Marathi/English Instructions) */}
      <SpeechInputPanel
        voiceLang={voiceLang}
        onVoiceLangChange={(nextLang) => {
          setVoiceLang(nextLang);
          setMedForm((prev) => ({
            ...getDefaultMedItem(),
            medicineName: prev.medicineName,
          }));
        }}
        medicines={approvedMedicines}
        onSelectMatchedMedicine={handlePickMedicine}
        onApplyParsedFields={handleApplyParsedFields}
        onClearVoiceFields={() => {
          setMedForm(getDefaultMedItem());
          setMedSearch('');
        }}
      />

      {/* Medicine Entry Form */}
      <form
        onSubmit={handleAddMedicineToRx}
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
      >
        <h3 className="text-base font-semibold text-slate-900">
          Add Medicine to Prescription
        </h3>

        {formError && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700"
          >
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
          {/* Searchable Medicine Dropdown (English) */}
          <div ref={medDropdownRef} className="relative lg:col-span-2">
            <label
              htmlFor="rx-medicine-search"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              1. Medicine Name *
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="rx-medicine-search"
                type="text"
                value={medSearch}
                onFocus={() => setDropdownOpen(true)}
                onChange={(e) => {
                  setMedSearch(e.target.value);
                  setMedForm((prev) => ({
                    ...prev,
                    medicineName: e.target.value,
                  }));
                  setDropdownOpen(true);
                }}
                placeholder="Search or type medicine..."
                className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm"
              />
            </div>

            {dropdownOpen && filteredMedicines.length > 0 && (
              <ul className="absolute z-20 mt-1 max-h-52 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
                {filteredMedicines.map((med) => (
                  <li key={med.id}>
                    <button
                      type="button"
                      onClick={() => handlePickMedicine(med)}
                      className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-blue-50"
                    >
                      <span className="font-medium text-slate-900">
                        {med.name}
                      </span>
                      <span className="text-xs text-slate-500">
                        {med.strength} • {med.form}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <label
              htmlFor="rx-dosage"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              2. Dosage *
            </label>
            <select
              id="rx-dosage"
              required
              value={medForm.dosage}
              onChange={(e) =>
                setMedForm({ ...medForm, dosage: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">-- Select Dosage --</option>
              {!dosageOptions.includes(medForm.dosage) && medForm.dosage && (
                <option value={medForm.dosage}>{medForm.dosage}</option>
              )}
              {dosageOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="rx-frequency"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              3. Frequency *
            </label>
            <select
              id="rx-frequency"
              required
              value={medForm.frequency}
              onChange={(e) =>
                setMedForm({ ...medForm, frequency: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">-- Select Frequency --</option>
              {!frequencyOptions.includes(medForm.frequency) &&
                medForm.frequency && (
                  <option value={medForm.frequency}>{medForm.frequency}</option>
                )}
              {frequencyOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="rx-timing"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              4. Timing *
            </label>
            <select
              id="rx-timing"
              required
              value={medForm.timing}
              onChange={(e) =>
                setMedForm({ ...medForm, timing: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">-- Select Timing --</option>
              {timingOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="rx-duration"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              5. Duration *
            </label>
            <select
              id="rx-duration"
              required
              value={medForm.duration}
              onChange={(e) =>
                setMedForm({ ...medForm, duration: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">-- Select Duration --</option>
              {!durationOptions.includes(medForm.duration) &&
                medForm.duration && (
                  <option value={medForm.duration}>{medForm.duration}</option>
                )}
              {durationOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end lg:col-span-4">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Medicine to Rx
            </button>
          </div>
        </div>
      </form>

      {/* Added Medicines List */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="mb-3 text-base font-semibold text-slate-900">
          Current Prescription Medicines ({rxMedicines.length})
        </h3>

        {rxMedicines.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-200 py-6 text-center text-sm text-slate-500">
            No medicines added yet.
          </p>
        ) : (
          <div className="table-wrapper">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-3 py-2.5">Medicine</th>
                  <th className="px-3 py-2.5">Dosage</th>
                  <th className="px-3 py-2.5">Frequency</th>
                  <th className="px-3 py-2.5">Timing</th>
                  <th className="px-3 py-2.5">Duration</th>
                  <th className="px-3 py-2.5 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {rxMedicines.map((item, idx) => (
                  <tr key={`${item.medicineName}-${idx}`}>
                    <td className="px-3 py-2.5 font-semibold text-slate-900">
                      {item.medicineName}
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">
                      {item.dosage}
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">
                      {item.frequency}
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">
                      {item.timing}
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">
                      {item.duration}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleRemoveMedicine(idx)}
                        aria-label={`Remove ${item.medicineName}`}
                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Investigation & Consultation Fees */}
        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label
              htmlFor="rx-investigation"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              6. Investigation / Lab Tests (Select options or type)
            </label>
            <input
              id="rx-investigation"
              type="text"
              value={investigation}
              onChange={(e) => setInvestigation(e.target.value)}
              placeholder="Select from options below or type e.g. CBC, Blood Sugar..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {investigationOptions.map((test) => {
                const active = selectedInvestigations.includes(test);
                return (
                  <button
                    key={test}
                    type="button"
                    onClick={() => toggleInvestigationOption(test)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:bg-blue-50'
                    }`}
                  >
                    {active ? `✓ ${test}` : `+ ${test}`}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="rx-fees"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              7. Consultation Fees (₹) *
            </label>
            <input
              id="rx-fees"
              type="number"
              min="0"
              required
              value={consultationFees}
              onChange={(e) => setConsultationFees(e.target.value)}
              placeholder="e.g. 100"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={handleOpenPreview}
            className="inline-flex items-center gap-2 rounded-lg border border-blue-600 bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-50"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            Preview Prescription
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleConfirmPrescription}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:bg-slate-300"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            {isSubmitting ? 'Saving...' : 'Confirm Prescription'}
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSaveAndPrint}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-700 disabled:bg-slate-300"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            {isSubmitting ? 'Saving...' : 'Save & Print'}
          </button>
        </div>
      </section>

      <PrescriptionPreviewModal
        open={previewOpen}
        prescription={printingRx || draftPrescription}
        onConfirm={printingRx ? undefined : handleConfirmPrescription}
        onSaveAndPrint={printingRx ? undefined : handleSaveAndPrint}
        onClose={() => {
          setPreviewOpen(false);
          setPrintingRx(null);
        }}
      />
    </div>
  );
}
