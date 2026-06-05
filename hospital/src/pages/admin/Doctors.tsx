import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { trpc } from "@/providers/trpc";
import AdminLayout from "@/components/AdminLayout";
import { Plus, Search } from "lucide-react";

export default function AdminDoctors() {
  const { data: doctors, isLoading, refetch } = trpc.doctor.list.useQuery();
  const { data: departments } = trpc.department.list.useQuery();
  const createDoctor = trpc.doctor.create.useMutation({ onSuccess: () => { refetch(); setOpen(false); } });
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    name: "", email: "", phone: "", specialization: "", departmentId: "",
    qualification: "", experience: "", consultationFee: "", bio: "",
  });

  const filtered = doctors?.filter((d) => d.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <AdminLayout>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Doctors</h1>
          <p className="text-slate-500">Manage doctors and their schedules</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-700 hover:bg-blue-800"><Plus className="w-4 h-4 mr-1" /> Add Doctor</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Add New Doctor</DialogTitle></DialogHeader>
            <div className="space-y-3 mt-2">
              <Input placeholder="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                <Input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <Input placeholder="Specialization *" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} />
              <select className="w-full border rounded-md px-3 py-2 text-sm" value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })}>
                <option value="">Select Department *</option>
                {departments?.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <Input placeholder="Qualification" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Experience (years)" type="number" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} />
                <Input placeholder="Consultation Fee" value={form.consultationFee} onChange={(e) => setForm({ ...form, consultationFee: e.target.value })} />
              </div>
              <Input placeholder="Bio / About" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
              <Button className="w-full bg-blue-700 hover:bg-blue-800" disabled={!form.name || !form.specialization || !form.departmentId || createDoctor.isPending}
                onClick={() => createDoctor.mutate({ ...form, departmentId: Number(form.departmentId), experience: form.experience ? Number(form.experience) : undefined })}>
                {createDoctor.isPending ? "Adding..." : "Add Doctor"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input placeholder="Search doctors..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          {isLoading ? (
            <div className="text-center py-8 text-slate-500">Loading doctors...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-600"><tr>
                  <th className="text-left px-3 py-2 font-medium">Name</th>
                  <th className="text-left px-3 py-2 font-medium">Department</th>
                  <th className="text-left px-3 py-2 font-medium">Specialization</th>
                  <th className="text-left px-3 py-2 font-medium">Qualification</th>
                  <th className="text-left px-3 py-2 font-medium">Exp</th>
                  <th className="text-left px-3 py-2 font-medium">Fee</th>
                  <th className="text-left px-3 py-2 font-medium">Status</th>
                </tr></thead>
                <tbody className="divide-y">
                  {filtered?.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2 font-medium">{d.name}</td>
                      <td className="px-3 py-2">{d.department?.name}</td>
                      <td className="px-3 py-2">{d.specialization}</td>
                      <td className="px-3 py-2">{d.qualification || "-"}</td>
                      <td className="px-3 py-2">{d.experience ? `${d.experience} yrs` : "-"}</td>
                      <td className="px-3 py-2">Rs. {d.consultationFee}</td>
                      <td className="px-3 py-2"><span className={`text-xs px-2 py-1 rounded-full ${d.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>{d.isActive ? "Active" : "Inactive"}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered?.length === 0 && <p className="text-center py-8 text-slate-400">No doctors found</p>}
            </div>
          )}
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
