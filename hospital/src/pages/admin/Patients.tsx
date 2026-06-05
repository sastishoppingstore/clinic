import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { trpc } from "@/providers/trpc";
import AdminLayout from "@/components/AdminLayout";
import { Plus, Search } from "lucide-react";

export default function AdminPatients() {
  const { data: patients, isLoading, refetch } = trpc.patient.list.useQuery();
  const createPatient = trpc.patient.create.useMutation({ onSuccess: () => { refetch(); setOpen(false); } });
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    name: "", phone: "", email: "", gender: "male" as "male" | "female" | "other",
    dateOfBirth: "", age: "", bloodGroup: "", address: "", city: "",
    emergencyContact: "", emergencyName: "", allergies: "", medicalHistory: "",
  });

  const filtered = patients?.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.patientId.toLowerCase().includes(search.toLowerCase()) ||
    p.phone.includes(search)
  );

  return (
    <AdminLayout>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Patients</h1>
          <p className="text-slate-500">Manage patient registrations and records</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-700 hover:bg-blue-800">
              <Plus className="w-4 h-4 mr-1" /> Add Patient
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Register New Patient</DialogTitle></DialogHeader>
            <div className="space-y-3 mt-2">
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <Input placeholder="Phone *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <Input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <select className="border rounded-md px-3 py-2 text-sm" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as any })}>
                  <option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                </select>
                <Input placeholder="Blood Group" value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Date of Birth" type="date" value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} />
                <Input placeholder="Age" type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
              </div>
              <Input placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              <Input placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Emergency Contact" value={form.emergencyContact} onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })} />
                <Input placeholder="Emergency Contact Name" value={form.emergencyName} onChange={(e) => setForm({ ...form, emergencyName: e.target.value })} />
              </div>
              <Input placeholder="Allergies (if any)" value={form.allergies} onChange={(e) => setForm({ ...form, allergies: e.target.value })} />
              <Input placeholder="Medical History" value={form.medicalHistory} onChange={(e) => setForm({ ...form, medicalHistory: e.target.value })} />
              <Button
                className="w-full bg-blue-700 hover:bg-blue-800"
                disabled={!form.name || !form.phone || createPatient.isPending}
                onClick={() => createPatient.mutate({ ...form, age: form.age ? Number(form.age) : undefined })}
              >
                {createPatient.isPending ? "Registering..." : "Register Patient"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input placeholder="Search patients..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          {isLoading ? (
            <div className="text-center py-8 text-slate-500">Loading patients...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="text-left px-3 py-2 font-medium">Patient ID</th>
                    <th className="text-left px-3 py-2 font-medium">Name</th>
                    <th className="text-left px-3 py-2 font-medium">Phone</th>
                    <th className="text-left px-3 py-2 font-medium">Gender</th>
                    <th className="text-left px-3 py-2 font-medium">Age</th>
                    <th className="text-left px-3 py-2 font-medium">Blood</th>
                    <th className="text-left px-3 py-2 font-medium">Registered</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filtered?.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2 font-mono text-xs text-blue-600">{p.patientId}</td>
                      <td className="px-3 py-2 font-medium">{p.name}</td>
                      <td className="px-3 py-2">{p.phone}</td>
                      <td className="px-3 py-2 capitalize">{p.gender}</td>
                      <td className="px-3 py-2">{p.age || "-"}</td>
                      <td className="px-3 py-2">{p.bloodGroup || "-"}</td>
                      <td className="px-3 py-2 text-slate-500">{new Date(p.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered?.length === 0 && <p className="text-center py-8 text-slate-400">No patients found</p>}
            </div>
          )}
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
