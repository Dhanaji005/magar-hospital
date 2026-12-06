import { Outlet } from 'react-router-dom';
import {
  BedDouble,
  Clock,
  CreditCard,
  FileText,
  FlaskConical,
  LayoutDashboard,
  UserCheck,
  UserPlus,
  Users,
  Stethoscope,
} from 'lucide-react';
import SidebarLayout from '../../components/SidebarLayout';
import { useHospital } from '../../context/HospitalContext';

export default function ReceptionLayout() {
  const { waitingList, ipdPatients } = useHospital();
  const waitingCount = waitingList.filter((w) => w.status === 'Waiting').length;
  const admittedIpdCount = ipdPatients.filter(
    (p) => p.status === 'Admitted'
  ).length;

  const navItems = [
    { to: '/reception', label: 'Dashboard', icon: LayoutDashboard, end: true },
    {
      to: '/reception/new-patient',
      label: 'Patient Registration',
      icon: UserPlus,
    },
    { to: '/reception/patients', label: 'Patient List', icon: Users },
    {
      to: '/reception/waiting-list',
      label: 'Waiting List',
      icon: Clock,
      badge: waitingCount,
    },
    { to: '/reception/opd-patients', label: 'OPD Patients', icon: Stethoscope },
    {
      to: '/reception/ipd-patients',
      label: 'IPD Patients',
      icon: BedDouble,
      badge: admittedIpdCount,
    },
    {
      to: '/reception/regular-patients',
      label: 'Follow-up Patients',
      icon: UserCheck,
    },
    { to: '/reception/payments', label: 'Payments', icon: CreditCard },
    {
      to: '/reception/investigations',
      label: 'Investigations',
      icon: FlaskConical,
    },
    {
      to: '/reception/prescriptions',
      label: 'Prescription Records',
      icon: FileText,
    },
  ];

  return (
    <SidebarLayout roleLabel="Reception Desk" navItems={navItems}>
      <Outlet />
    </SidebarLayout>
  );
}
