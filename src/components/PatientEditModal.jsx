import { useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';

export default function PatientEditModal({ patient, onSave, onClose }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const [form, setForm] = useState({
    surname: '',
    firstName: '',
    middleName: '',
    address: '',
    mobile: '',
    age: '',
    sex: 'Male',
    category: 'OPD',
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (patient) {
      setForm({
        surname: patient.surname || '',
        firstName: patient.firstName || '',
        middleName: patient.middleName || '',
        address: patient.address || '',
        mobile: patient.mobile || '',
        age: String(patient.age ?? ''),
        sex: patient.sex || 'Male',
        category: patient.category || 'OPD',
      });
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [patient]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!patient) return;
    onSave(patient.id, {
      ...form,
      age: Number(form.age),
    });
    dialogRef.current?.close();
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto w-full max-w-xl rounded-xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
        <h1 id={titleId} className="text-lg font-semibold text-slate-900">
          Edit Patient Record ({patient?.id})
        </h1>
        <button
          type="button"
          onClick={() => {
            dialogRef.current?.close();
            onClose();
          }}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="edit-surname"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Surname *
            </label>
            <input
              id="edit-surname"
              type="text"
              required
              value={form.surname}
              onChange={(e) => setForm({ ...form, surname: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="edit-firstName"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              First Name *
            </label>
            <input
              id="edit-firstName"
              type="text"
              required
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="edit-middleName"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Middle Name
            </label>
            <input
              id="edit-middleName"
              type="text"
              value={form.middleName}
              onChange={(e) => setForm({ ...form, middleName: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="edit-mobile"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Mobile Number *
            </label>
            <input
              id="edit-mobile"
              type="tel"
              required
              pattern="[0-9]{10}"
              value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="edit-age"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Age *
            </label>
            <input
              id="edit-age"
              type="number"
              required
              min="0"
              max="120"
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="edit-sex"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Sex *
            </label>
            <select
              id="edit-sex"
              value={form.sex}
              onChange={(e) => setForm({ ...form, sex: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="edit-category"
            className="mb-1 block text-xs font-semibold text-slate-700"
          >
            Patient Category
          </label>
          <select
            id="edit-category"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="OPD">OPD Patient</option>
            <option value="Follow-up">Follow-up Patient</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="edit-address"
            className="mb-1 block text-xs font-semibold text-slate-700"
          >
            Full Address *
          </label>
          <textarea
            id="edit-address"
            rows={2}
            required
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => {
              dialogRef.current?.close();
              onClose();
            }}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Save Changes
          </button>
        </div>
      </form>
    </dialog>
  );
}
