import { Routes, Route } from 'react-router'
import Home from './pages/Home'
import About from './pages/About'
import Departments from './pages/Departments'
import Doctors from './pages/Doctors'
import LabTests from './pages/LabTests'
import Appointment from './pages/Appointment'
import Contact from './pages/Contact'
import Login from './pages/Login'
import AdminDashboard from './pages/admin/Dashboard'
import AdminPatients from './pages/admin/Patients'
import AdminDoctors from './pages/admin/Doctors'
import AdminWards from './pages/admin/Wards'
import AdminAppointments from './pages/admin/Appointments'
import AdminLab from './pages/admin/Lab'
import AdminPharmacy from './pages/admin/Pharmacy'
import AdminBilling from './pages/admin/Billing'
import AdminPrescriptions from './pages/admin/Prescriptions'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/departments" element={<Departments />} />
      <Route path="/doctors" element={<Doctors />} />
      <Route path="/lab-tests" element={<LabTests />} />
      <Route path="/appointment" element={<Appointment />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/login" element={<Login />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/admin/patients" element={<AdminPatients />} />
      <Route path="/admin/doctors" element={<AdminDoctors />} />
      <Route path="/admin/wards" element={<AdminWards />} />
      <Route path="/admin/appointments" element={<AdminAppointments />} />
      <Route path="/admin/lab" element={<AdminLab />} />
      <Route path="/admin/pharmacy" element={<AdminPharmacy />} />
      <Route path="/admin/billing" element={<AdminBilling />} />
      <Route path="/admin/prescriptions" element={<AdminPrescriptions />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
