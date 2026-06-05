import { useState } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Clock, User, Phone, Mail, Stethoscope, ChevronLeft, CheckCircle } from "lucide-react";
import PublicLayout from "@/components/PublicLayout";
import { trpc } from "@/providers/trpc";

export default function Appointment() {
  const { data: doctors } = trpc.doctor.list.useQuery();
  const { data: departments } = trpc.department.list.useQuery();
  const createAppointment = trpc.appointment.create.useMutation();

  const [form, setForm] = useState({
    patientName: "",
    patientPhone: "",
    patientEmail: "",
    doctorId: "",
    departmentId: "",
    appointmentDate: "",
    appointmentTime: "",
    symptoms: "",
    type: "opd" as const,
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.doctorId || !form.departmentId) return;
    createAppointment.mutate({
      ...form,
      doctorId: Number(form.doctorId),
      departmentId: Number(form.departmentId),
    }, {
      onSuccess: () => setSubmitted(true),
    });
  };

  return (
    <PublicLayout>
      <section className="bg-blue-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-4">Book Appointment</h1>
          <p className="text-blue-100 max-w-2xl">
            Schedule your consultation with our expert doctors. Quick, easy, and hassle-free.
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          {submitted ? (
            <Card className="border-green-200 bg-green-50">
              <CardContent className="p-8 text-center">
                <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-green-800 mb-2">Appointment Request Submitted!</h2>
                <p className="text-green-700 mb-6">
                  We have received your appointment request. Our team will contact you shortly to confirm your booking.
                </p>
                <Button asChild className="bg-blue-700 hover:bg-blue-800">
                  <Link to="/">Back to Home</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-blue-100">
              <CardContent className="p-6 lg:p-8">
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        <User className="w-3 h-3 inline mr-1" /> Full Name *
                      </label>
                      <input
                        required
                        type="text"
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                        value={form.patientName}
                        onChange={(e) => setForm({ ...form, patientName: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        <Phone className="w-3 h-3 inline mr-1" /> Phone Number *
                      </label>
                      <input
                        required
                        type="tel"
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                        value={form.patientPhone}
                        onChange={(e) => setForm({ ...form, patientPhone: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      <Mail className="w-3 h-3 inline mr-1" /> Email (optional)
                    </label>
                    <input
                      type="email"
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      value={form.patientEmail}
                      onChange={(e) => setForm({ ...form, patientEmail: e.target.value })}
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        <Stethoscope className="w-3 h-3 inline mr-1" /> Department *
                      </label>
                      <select
                        required
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                        value={form.departmentId}
                        onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
                      >
                        <option value="">Select Department</option>
                        {departments?.map((d) => (
                          <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        <User className="w-3 h-3 inline mr-1" /> Doctor *
                      </label>
                      <select
                        required
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                        value={form.doctorId}
                        onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
                      >
                        <option value="">Select Doctor</option>
                        {doctors?.map((d) => (
                          <option key={d.id} value={d.id}>{d.name} - {d.specialization}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        <Calendar className="w-3 h-3 inline mr-1" /> Preferred Date *
                      </label>
                      <input
                        required
                        type="date"
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                        value={form.appointmentDate}
                        onChange={(e) => setForm({ ...form, appointmentDate: e.target.value })}
                        min={new Date().toISOString().split("T")[0]}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        <Clock className="w-3 h-3 inline mr-1" /> Preferred Time *
                      </label>
                      <input
                        required
                        type="time"
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                        value={form.appointmentTime}
                        onChange={(e) => setForm({ ...form, appointmentTime: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Symptoms / Reason for Visit
                    </label>
                    <textarea
                      rows={3}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      value={form.symptoms}
                      onChange={(e) => setForm({ ...form, symptoms: e.target.value })}
                      placeholder="Describe your symptoms or reason for visit..."
                    />
                  </div>

                  <div className="flex gap-4">
                    <Button
                      type="submit"
                      className="flex-1 bg-blue-700 hover:bg-blue-800"
                      disabled={createAppointment.isPending}
                    >
                      {createAppointment.isPending ? "Submitting..." : "Book Appointment"}
                    </Button>
                    <Button asChild variant="outline" className="border-gray-300">
                      <Link to="/">
                        <ChevronLeft className="w-4 h-4 mr-1" /> Back
                      </Link>
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
