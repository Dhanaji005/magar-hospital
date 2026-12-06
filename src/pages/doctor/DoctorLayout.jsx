import { Outlet } from 'react-router-dom';
import {
  BedDouble,
  Clock,
  FilePlus2,
  FileText,
  FlaskConical,
  History,
  LayoutDashboard,
  Pill,
} from 'lucide-react';
import SidebarLayout from '../../components/SidebarLayout';
import { useHospital } from '../../context/HospitalContext';

export default function DoctorLayout() {
  const { waitingList, ipdPatients } = useHospital();
  const waitingCount = waitingList.filter((w) => w.status === 'Waiting').length;
  const admittedIpdCount = ipdPatients.filter(
    (p) => p.status === 'Admitted'
  ).length;

  const navItems = [
    {
      to: '/doctor',
      label: 'Dashboard Overview',
      icon: LayoutDashboard,
      end: true,
    },
    {
      to: '/doctor/waiting-list',
      label: 'Live Waiting List',
      icon: Clock,
      badge: waitingCount,
    },
    {
      to: '/doctor/ipd-patients',
      label: 'IPD Patients',
      icon: BedDouble,
      badge: admittedIpdCount,
    },
    {
      to: '/doctor/patient-history',
      label: 'Patient History',
      icon: History,
    },
    {
      to: '/doctor/prescription-builder',
      label: 'Prescription Builder',
      icon: FilePlus2,
    },
    {
      to: '/doctor/investigations',
      label: 'Investigations',
      icon: FlaskConical,
    },
    {
      to: '/doctor/medicines',
      label: 'Medicine Management',
      icon: Pill,
    },
    {
      to: '/doctor/prescriptions',
      label: 'Prescription Records',
      icon: FileText,
    },
  ];

  return (
    <SidebarLayout roleLabel="Doctor Portal" navItems={navItems}>
      <Outlet />
    </SidebarLayout>
  );
}
