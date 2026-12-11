import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { ORTHOPEDIC_MEDICINE_CATALOG } from '../data/orthopedicMedicines';

const medKey = (m) =>
  `${(m.name || '').trim().toLowerCase()}|${(m.strength || '').trim().toLowerCase()}|${(m.form || '').trim().toLowerCase()}`;

const mergeCatalogMedicines = (dbMedicines) => {
  const seenIds = new Set(dbMedicines.map((m) => m.id));
  const seenKeys = new Set(dbMedicines.map(medKey));
  const unseeded = ORTHOPEDIC_MEDICINE_CATALOG.filter(
    (item) => !seenIds.has(item.id) && !seenKeys.has(medKey(item))
  ).map((item) => ({ ...item, isCatalogSeed: true }));
  return [...dbMedicines, ...unseeded];
};

const formatTimeNow = () =>
  new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

const todayISO = () => new Date().toISOString().split('T')[0];

const mapPatient = (row) => ({
  id: row.id,
  surname: row.surname,
  firstName: row.first_name,
  middleName: row.middle_name || '',
  fullName: row.full_name,
  address: row.address,
  mobile: row.mobile,
  age: Number(row.age),
  sex: row.sex,
  category: row.category,
  registeredDate: row.registered_date,
  registeredTime: row.registered_time,
});

const mapWaiting = (row) => ({
  id: row.id,
  tokenNumber: row.token_number,
  patientId: row.patient_id,
  patientName: row.patient_name,
  age: Number(row.age),
  sex: row.sex,
  category: row.category,
  registrationTime: row.registration_time,
  date: row.visit_date,
  status: row.status,
});

const mapMedicine = (row) => ({
  id: row.id,
  name: row.name,
  brandNames: row.brand_names || '',
  strength: row.strength,
  form: row.form,
  route: row.route || 'Oral',
  category: row.category || 'General',
  requiresVerification: Boolean(row.requires_verification),
  approvalStatus: row.approval_status || 'Approved',
});

const mapPrescription = (row) => ({
  id: row.id,
  patientId: row.patient_id,
  patientName: row.patient_name,
  age: Number(row.age),
  sex: row.sex,
  mobile: row.mobile || '',
  doctorName: row.doctor_name,
  date: row.rx_date,
  investigation: row.investigation || '',
  consultationFees: Number(row.consultation_fees || 0),
  medicines: Array.isArray(row.medicines) ? row.medicines : [],
});

const mapPayment = (row) => ({
  id: row.id,
  patientId: row.patient_id,
  patientName: row.patient_name,
  prescriptionId: row.prescription_id,
  consultationFees: Number(row.consultation_fees || 0),
  paymentMode: row.payment_mode,
  status: row.status,
  date: row.payment_date,
});

const mapInvestigation = (row) => ({
  id: row.id,
  prescriptionId: row.prescription_id,
  patientId: row.patient_id,
  patientName: row.patient_name,
  age: Number(row.age),
  sex: row.sex,
  mobile: row.mobile || '',
  doctorName: row.doctor_name,
  date: row.inv_date,
  tests: row.tests,
  notes: row.notes || '',
  status: row.status,
});

const mapIpd = (row) => ({
  id: row.id,
  patientId: row.patient_id,
  patientName: row.patient_name,
  age: Number(row.age),
  sex: row.sex,
  mobile: row.mobile || '',
  ward: row.ward,
  bedNumber: row.bed_number,
  admitDate: row.admit_date,
  admitTime: row.admit_time,
  diagnosis: row.diagnosis,
  attendingDoctor: row.attending_doctor,
  status: row.status,
  notes: row.notes || '',
  dischargeDate: row.discharge_date || '',
});

const HospitalContext = createContext(null);

export function HospitalProvider({ children }) {
  const [auth, setAuth] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [patients, setPatients] = useState([]);
  const [waitingList, setWaitingList] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [payments, setPayments] = useState([]);
  const [investigations, setInvestigations] = useState([]);
  const [ipdPatients, setIpdPatients] = useState([]);

  const clearState = () => {
    setPatients([]);
    setWaitingList([]);
    setMedicines([]);
    setPrescriptions([]);
    setPayments([]);
    setInvestigations([]);
    setIpdPatients([]);
  };

  const fetchAllData = useCallback(async () => {
    if (!supabase) return;
    const [
      patientsRes,
      waitingRes,
      medicinesRes,
      rxRes,
      paymentsRes,
      invRes,
      ipdRes,
    ] = await Promise.all([
      supabase
        .from('patients')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('waiting_list')
        .select('*')
        .order('created_at', { ascending: true }),
      supabase
        .from('medicines')
        .select('*')
        .order('name', { ascending: true }),
      supabase
        .from('prescriptions')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('payments')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('investigations')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('ipd_patients')
        .select('*')
        .order('created_at', { ascending: false }),
    ]);

    if (!patientsRes.error) setPatients((patientsRes.data || []).map(mapPatient));
    if (!waitingRes.error) setWaitingList((waitingRes.data || []).map(mapWaiting));
    if (!medicinesRes.error) {
      setMedicines(
        mergeCatalogMedicines((medicinesRes.data || []).map(mapMedicine))
      );
    }
    if (!rxRes.error) setPrescriptions((rxRes.data || []).map(mapPrescription));
    if (!paymentsRes.error) setPayments((paymentsRes.data || []).map(mapPayment));
    if (!invRes.error) setInvestigations((invRes.data || []).map(mapInvestigation));
    if (!ipdRes.error) setIpdPatients((ipdRes.data || []).map(mapIpd));
  }, []);

  const loadUserProfile = useCallback(async (user) => {
    if (!supabase || !user) return null;
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, title, role')
      .eq('id', user.id)
      .single();

    if (error || !data) return null;
    return {
      id: data.id,
      email: user.email,
      role: data.role,
      name: data.full_name,
      title: data.title,
    };
  }, []);

  // Restore session & subscribe to auth state changes
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return undefined;
    }

    let mounted = true;

    const initSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!mounted) return;
      if (session?.user) {
        const profile = await loadUserProfile(session.user);
        if (profile && mounted) {
          setAuth(profile);
          await fetchAllData();
        } else {
          await supabase.auth.signOut();
          if (mounted) setAuth(null);
        }
      }
      if (mounted) setAuthLoading(false);
    };

    initSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return;
      if (!session?.user) {
        setAuth(null);
        clearState();
        return;
      }
      const profile = await loadUserProfile(session.user);
      if (profile && mounted) {
        setAuth(profile);
        await fetchAllData();
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchAllData, loadUserProfile]);

  // Realtime multi-device sync when authenticated
  useEffect(() => {
    if (!supabase || !auth) return undefined;

    const channel = supabase
      .channel('magar-hms-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public' },
        () => {
          fetchAllData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [auth, fetchAllData]);

  const login = async (expectedRole, email, password) => {
    if (!supabase) {
      return { ok: false };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (error) {
      const isRateLimit =
        error.status === 429 ||
        error.message?.toLowerCase().includes('rate limit');
      return { ok: false, rateLimited: isRateLimit };
    }

    const profile = await loadUserProfile(data.user);
    if (!profile || profile.role !== expectedRole) {
      await supabase.auth.signOut();
      return { ok: false };
    }

    setAuth(profile);
    await fetchAllData();
    return { ok: true, user: profile };
  };

  const logout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setAuth(null);
    clearState();
  };

  const registerPatient = async (data) => {
    if (!supabase) return null;
    const fullName = [data.firstName, data.middleName, data.surname]
      .filter(Boolean)
      .join(' ')
      .trim();
    const normMobile = data.mobile.trim();
    const normName = fullName.toLowerCase();

    // Reuse existing patient ID if same mobile and name already registered
    const existing = patients.find(
      (p) =>
        p.mobile.trim() === normMobile &&
        p.fullName.trim().toLowerCase() === normName
    );
    if (existing) {
      const waitRes = await addToWaitingList(existing.id);
      return {
        patient: existing,
        waitingEntry: waitRes?.entry || null,
        alreadyWaiting: Boolean(waitRes?.alreadyWaiting),
        reusedExisting: true,
      };
    }

    const year = new Date().getFullYear();
    const maxSeq = patients.reduce((max, p) => {
      const m = String(p.id || '').match(/-(\d+)$/);
      const num = m ? Number(m[1]) : 0;
      return num > max && num < 1000 ? num : max;
    }, 0);
    const id = `MH-${year}-${String(maxSeq + 1).padStart(3, '0')}`;
    const regDate = todayISO();
    const regTime = formatTimeNow();

    const patientRow = {
      id,
      surname: data.surname.trim(),
      first_name: data.firstName.trim(),
      middle_name: (data.middleName || '').trim(),
      full_name: fullName,
      address: data.address.trim(),
      mobile: data.mobile.trim(),
      age: Number(data.age),
      sex: data.sex,
      category: data.category || 'OPD',
      registered_date: regDate,
      registered_time: regTime,
      created_by: auth?.id || null,
    };

    const { data: insertedPatient, error: pErr } = await supabase
      .from('patients')
      .insert(patientRow)
      .select()
      .single();

    if (pErr) throw new Error(pErr.message);

    const tokenNumber = `T-${String(waitingList.length + 1).padStart(2, '0')}`;
    const waitingRow = {
      id: `wait-${Date.now()}`,
      token_number: tokenNumber,
      patient_id: id,
      patient_name: fullName,
      age: Number(data.age),
      sex: data.sex,
      category: patientRow.category,
      registration_time: regTime,
      visit_date: regDate,
      status: 'Waiting',
    };

    const { data: insertedWaiting, error: wErr } = await supabase
      .from('waiting_list')
      .insert(waitingRow)
      .select()
      .single();

    if (wErr) throw new Error(wErr.message);

    const mappedPatient = mapPatient(insertedPatient);
    const mappedWaiting = mapWaiting(insertedWaiting);

    setPatients((prev) => [mappedPatient, ...prev]);
    setWaitingList((prev) => [...prev, mappedWaiting]);

    return { patient: mappedPatient, waitingEntry: mappedWaiting };
  };

  const updatePatient = async (id, updates) => {
    if (!supabase) return;
    const fullName = [updates.firstName, updates.middleName, updates.surname]
      .filter(Boolean)
      .join(' ')
      .trim();

    const payload = {
      ...(updates.surname !== undefined && { surname: updates.surname.trim() }),
      ...(updates.firstName !== undefined && {
        first_name: updates.firstName.trim(),
      }),
      ...(updates.middleName !== undefined && {
        middle_name: updates.middleName.trim(),
      }),
      ...(fullName && { full_name: fullName }),
      ...(updates.address !== undefined && { address: updates.address.trim() }),
      ...(updates.mobile !== undefined && { mobile: updates.mobile.trim() }),
      ...(updates.age !== undefined && { age: Number(updates.age) }),
      ...(updates.sex !== undefined && { sex: updates.sex }),
      ...(updates.category !== undefined && { category: updates.category }),
    };

    const { data, error } = await supabase
      .from('patients')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (!error && data) {
      const mapped = mapPatient(data);
      setPatients((prev) => prev.map((p) => (p.id === id ? mapped : p)));
    }
  };

  const deletePatient = async (id) => {
    if (!supabase) return;
    const { error } = await supabase.from('patients').delete().eq('id', id);
    if (!error) {
      setPatients((prev) => prev.filter((p) => p.id !== id));
      setWaitingList((prev) => prev.filter((w) => w.patientId !== id));
    }
  };

  const addToWaitingList = async (patientId) => {
    if (!supabase) return null;
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) return null;

    const existingWaiting = waitingList.find(
      (w) => w.patientId === patientId && w.status === 'Waiting'
    );
    if (existingWaiting) {
      return { alreadyWaiting: true, entry: existingWaiting };
    }

    const tokenNumber = `T-${String(waitingList.length + 1).padStart(2, '0')}`;
    const waitingRow = {
      id: `wait-${Date.now()}`,
      token_number: tokenNumber,
      patient_id: patient.id,
      patient_name: patient.fullName,
      age: patient.age,
      sex: patient.sex,
      category: patient.category,
      registration_time: formatTimeNow(),
      visit_date: todayISO(),
      status: 'Waiting',
    };

    const { data, error } = await supabase
      .from('waiting_list')
      .insert(waitingRow)
      .select()
      .single();

    if (error) throw new Error(error.message);

    const mapped = mapWaiting(data);
    setWaitingList((prev) => [...prev, mapped]);
    return { alreadyWaiting: false, entry: mapped };
  };

  const updateWaitingStatus = async (waitingId, status) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('waiting_list')
      .update({ status })
      .eq('id', waitingId);
    if (!error) {
      setWaitingList((prev) =>
        prev.map((w) => (w.id === waitingId ? { ...w, status } : w))
      );
    }
  };

  const removeFromWaitingList = async (waitingId) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('waiting_list')
      .delete()
      .eq('id', waitingId);
    if (!error) {
      setWaitingList((prev) => prev.filter((w) => w.id !== waitingId));
    }
  };

  const addMedicine = async (med) => {
    if (!supabase) return null;
    const row = {
      id: `med-${Date.now()}`,
      name: med.name.trim(),
      brand_names: (med.brandNames || '').trim(),
      strength: med.strength.trim(),
      form: med.form,
      route: (med.route || 'Oral').trim(),
      category: (med.category || 'General').trim(),
      requires_verification: Boolean(med.requiresVerification),
      approval_status: med.approvalStatus || 'Approved',
    };
    const { data, error } = await supabase
      .from('medicines')
      .insert(row)
      .select()
      .single();
    if (error) throw new Error(error.message);
    const mapped = mapMedicine(data);
    setMedicines((prev) => [mapped, ...prev]);
    return mapped;
  };

  const updateMedicine = async (id, updates) => {
    if (!supabase) return;
    const payload = {
      name: updates.name.trim(),
      brand_names: (updates.brandNames || '').trim(),
      strength: updates.strength.trim(),
      form: updates.form,
      route: (updates.route || 'Oral').trim(),
      category: (updates.category || 'General').trim(),
      requires_verification: Boolean(updates.requiresVerification),
    };
    if (updates.approvalStatus) {
      payload.approval_status = updates.approvalStatus;
    }
    const { data, error } = await supabase
      .from('medicines')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    if (data) {
      const mapped = mapMedicine(data);
      setMedicines((prev) => prev.map((m) => (m.id === id ? mapped : m)));
    }
  };

  const formatMedError = (error) => {
    if (
      error?.message?.includes('column') ||
      error?.message?.includes('schema cache')
    ) {
      return 'Database schema update required: Please run supabase/migrations/002_orthopedic_medicine_master.sql in Supabase SQL Editor.';
    }
    return error?.message || 'Unable to update medicine.';
  };

  const approveMedicine = async (id, status) => {
    if (!supabase) return;
    const target = medicines.find((m) => m.id === id);
    if (target?.isCatalogSeed) {
      const { data, error } = await supabase
        .from('medicines')
        .upsert(
          {
            id: target.id,
            name: target.name,
            brand_names: target.brandNames || '',
            strength: target.strength,
            form: target.form,
            route: target.route || 'Oral',
            category: target.category || 'General',
            requires_verification: Boolean(target.requiresVerification),
            approval_status: status,
          },
          { onConflict: 'id' }
        )
        .select()
        .single();
      if (error) throw new Error(formatMedError(error));
      if (data) {
        const mapped = mapMedicine(data);
        setMedicines((prev) => prev.map((m) => (m.id === id ? mapped : m)));
      }
      return;
    }

    const { data, error } = await supabase
      .from('medicines')
      .update({ approval_status: status })
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(formatMedError(error));
    if (data) {
      const mapped = mapMedicine(data);
      setMedicines((prev) => prev.map((m) => (m.id === id ? mapped : m)));
    }
  };

  const bulkApproveMedicines = async (ids, status = 'Approved') => {
    if (!supabase || !ids.length) return;
    const idSet = new Set(ids);
    const targets = medicines.filter((m) => idSet.has(m.id));
    const seedTargets = targets.filter((m) => m.isCatalogSeed);
    const dbIds = targets.filter((m) => !m.isCatalogSeed).map((m) => m.id);

    const updatedMap = new Map();

    if (seedTargets.length) {
      const rows = seedTargets.map((t) => ({
        id: t.id,
        name: t.name,
        brand_names: t.brandNames || '',
        strength: t.strength,
        form: t.form,
        route: t.route || 'Oral',
        category: t.category || 'General',
        requires_verification: Boolean(t.requiresVerification),
        approval_status: status,
      }));
      const { data, error } = await supabase
        .from('medicines')
        .upsert(rows, { onConflict: 'id' })
        .select();
      if (error) throw new Error(formatMedError(error));
      (data || []).forEach((row) => updatedMap.set(row.id, mapMedicine(row)));
    }

    if (dbIds.length) {
      const { data, error } = await supabase
        .from('medicines')
        .update({ approval_status: status })
        .in('id', dbIds)
        .select();
      if (error) throw new Error(formatMedError(error));
      (data || []).forEach((row) => updatedMap.set(row.id, mapMedicine(row)));
    }

    if (updatedMap.size) {
      setMedicines((prev) => prev.map((m) => updatedMap.get(m.id) || m));
    }
  };

  const deleteMedicine = async (id) => {
    if (!supabase) return;
    const { error } = await supabase.from('medicines').delete().eq('id', id);
    if (!error) {
      setMedicines((prev) => prev.filter((m) => m.id !== id));
    }
  };

  const confirmPrescription = async ({
    patient,
    waitingId,
    medicines: rxMedicines,
    investigation,
    consultationFees,
  }) => {
    if (!supabase) return null;
    const year = new Date().getFullYear();
    const suffix = String(Date.now()).slice(-4);
    const rxId = `RX-${year}-${String(prescriptions.length + 1).padStart(3, '0')}-${suffix}`;
    const paymentId = `PAY-${year}-${String(payments.length + 1).padStart(3, '0')}-${suffix}`;
    const invId = `INV-${year}-${String(investigations.length + 1).padStart(3, '0')}-${suffix}`;
    const rxDate = todayISO();
    const fees = Number(consultationFees) || 0;
    const doctorName = auth?.name || 'Dr. Rajesh Magar';

    const { error } = await supabase.rpc('confirm_prescription', {
      p_rx_id: rxId,
      p_patient_id: patient.id,
      p_patient_name: patient.fullName,
      p_age: patient.age,
      p_sex: patient.sex,
      p_mobile: patient.mobile || '',
      p_doctor_name: doctorName,
      p_rx_date: rxDate,
      p_investigation: investigation.trim(),
      p_consultation_fees: fees,
      p_medicines: rxMedicines,
      p_waiting_id: waitingId || '',
      p_payment_id: paymentId,
      p_inv_id: invId,
    });

    if (error) throw new Error(error.message);

    await fetchAllData();

    return {
      id: rxId,
      patientId: patient.id,
      patientName: patient.fullName,
      age: patient.age,
      sex: patient.sex,
      mobile: patient.mobile,
      doctorName,
      date: rxDate,
      investigation: investigation.trim(),
      consultationFees: fees,
      medicines: rxMedicines,
    };
  };

  const deletePrescription = async (id) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('prescriptions')
      .delete()
      .eq('id', id);
    if (!error) {
      setPrescriptions((prev) => prev.filter((rx) => rx.id !== id));
    }
  };

  const addPayment = async (payment) => {
    if (!supabase) return null;
    const row = {
      id: `PAY-${new Date().getFullYear()}-${String(payments.length + 1).padStart(3, '0')}-${String(Date.now()).slice(-3)}`,
      patient_id: payment.patientId || 'WALK-IN',
      patient_name: payment.patientName.trim(),
      prescription_id: payment.prescriptionId || '-',
      consultation_fees: Number(payment.consultationFees) || 0,
      payment_mode: payment.paymentMode || 'Cash',
      status: payment.status || 'Paid',
      payment_date: payment.date || todayISO(),
    };
    const { data, error } = await supabase
      .from('payments')
      .insert(row)
      .select()
      .single();
    if (error) throw new Error(error.message);
    const mapped = mapPayment(data);
    setPayments((prev) => [mapped, ...prev]);
    return mapped;
  };

  const updatePayment = async (id, updates) => {
    if (!supabase) return;
    const payload = {
      ...(updates.paymentMode !== undefined && {
        payment_mode: updates.paymentMode,
      }),
      ...(updates.status !== undefined && { status: updates.status }),
      ...(updates.consultationFees !== undefined && {
        consultation_fees: Number(updates.consultationFees),
      }),
    };
    const { data, error } = await supabase
      .from('payments')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (!error && data) {
      const mapped = mapPayment(data);
      setPayments((prev) => prev.map((p) => (p.id === id ? mapped : p)));
    }
  };

  const deletePayment = async (id) => {
    if (!supabase) return;
    const { error } = await supabase.from('payments').delete().eq('id', id);
    if (!error) {
      setPayments((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const addInvestigation = async ({ patient, tests, notes }) => {
    if (!supabase) return null;
    const row = {
      id: `INV-${new Date().getFullYear()}-${String(investigations.length + 1).padStart(3, '0')}-${String(Date.now()).slice(-3)}`,
      prescription_id: '-',
      patient_id: patient.id,
      patient_name: patient.fullName,
      age: patient.age,
      sex: patient.sex,
      mobile: patient.mobile || '',
      doctor_name: auth?.name || 'Dr. Rajesh Magar',
      inv_date: todayISO(),
      tests: tests.trim(),
      notes: (notes || '').trim(),
      status: 'Ordered',
    };
    const { data, error } = await supabase
      .from('investigations')
      .insert(row)
      .select()
      .single();
    if (error) throw new Error(error.message);
    const mapped = mapInvestigation(data);
    setInvestigations((prev) => [mapped, ...prev]);
    return mapped;
  };

  const updateInvestigation = async (id, updates) => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from('investigations')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (!error && data) {
      const mapped = mapInvestigation(data);
      setInvestigations((prev) =>
        prev.map((inv) => (inv.id === id ? mapped : inv))
      );
    }
  };

  const deleteInvestigation = async (id) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('investigations')
      .delete()
      .eq('id', id);
    if (!error) {
      setInvestigations((prev) => prev.filter((inv) => inv.id !== id));
    }
  };

  const admitIpdPatient = async ({
    patientId,
    ward,
    bedNumber,
    diagnosis,
    attendingDoctor,
    notes,
  }) => {
    if (!supabase) return null;
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) return null;

    const row = {
      id: `IPD-${new Date().getFullYear()}-${String(ipdPatients.length + 1).padStart(3, '0')}-${String(Date.now()).slice(-3)}`,
      patient_id: patient.id,
      patient_name: patient.fullName,
      age: patient.age,
      sex: patient.sex,
      mobile: patient.mobile || '',
      ward: ward.trim(),
      bed_number: bedNumber.trim(),
      admit_date: todayISO(),
      admit_time: formatTimeNow(),
      diagnosis: diagnosis.trim(),
      attending_doctor: attendingDoctor?.trim() || 'Dr. Rajesh Magar',
      status: 'Admitted',
      notes: (notes || '').trim(),
      discharge_date: '',
    };

    const { data, error } = await supabase
      .from('ipd_patients')
      .insert(row)
      .select()
      .single();
    if (error) throw new Error(error.message);
    const mapped = mapIpd(data);
    setIpdPatients((prev) => [mapped, ...prev]);
    return mapped;
  };

  const updateIpdPatient = async (id, updates) => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from('ipd_patients')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (!error && data) {
      const mapped = mapIpd(data);
      setIpdPatients((prev) =>
        prev.map((item) => (item.id === id ? mapped : item))
      );
    }
  };

  const dischargeIpdPatient = async (id) => {
    if (!supabase) return;
    const dischargeDate = todayISO();
    const { data, error } = await supabase
      .from('ipd_patients')
      .update({ status: 'Discharged', discharge_date: dischargeDate })
      .eq('id', id)
      .select()
      .single();
    if (!error && data) {
      const mapped = mapIpd(data);
      setIpdPatients((prev) =>
        prev.map((item) => (item.id === id ? mapped : item))
      );
    }
  };

  const deleteIpdPatient = async (id) => {
    if (!supabase) return;
    const { error } = await supabase.from('ipd_patients').delete().eq('id', id);
    if (!error) {
      setIpdPatients((prev) => prev.filter((item) => item.id !== id));
    }
  };

  return (
    <HospitalContext.Provider
      value={{
        auth,
        authLoading,
        patients,
        waitingList,
        medicines,
        prescriptions,
        payments,
        investigations,
        ipdPatients,
        login,
        logout,
        registerPatient,
        updatePatient,
        deletePatient,
        addToWaitingList,
        updateWaitingStatus,
        removeFromWaitingList,
        addMedicine,
        updateMedicine,
        approveMedicine,
        bulkApproveMedicines,
        deleteMedicine,
        confirmPrescription,
        deletePrescription,
        addPayment,
        updatePayment,
        deletePayment,
        addInvestigation,
        updateInvestigation,
        deleteInvestigation,
        admitIpdPatient,
        updateIpdPatient,
        dischargeIpdPatient,
        deleteIpdPatient,
      }}
    >
      {children}
    </HospitalContext.Provider>
  );
}

export function useHospital() {
  const ctx = useContext(HospitalContext);
  if (!ctx) {
    throw new Error('useHospital must be used inside HospitalProvider');
  }
  return ctx;
}
