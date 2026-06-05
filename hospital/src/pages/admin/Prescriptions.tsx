import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { trpc } from "@/providers/trpc";
import AdminLayout from "@/components/AdminLayout";
import { Plus } from "lucide-react";

export default function AdminPrescriptions() {
  const { data: prescriptions, isLoading, refetch } = trpc.prescription.list.useQuery();
  const { data: patients } = trpc.patient.list.useQuery();
  const { data: doctors } = trpc.doctor.list.useQuery();
  const { data: medicines } = trpc.medicine.list.useQuery();
  const createPrescription = trpc.prescription.create.useMutation({ onSuccess: () => { refetch(); setOpen(false); } });
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ patientId: "", doctorId: "", diagnosis: "", symptoms: "", notes: "", followUpDate: "" });
  const [items, setItems] = useState<{ medicineId: string; medicineName: string; dosage: string; frequency: string; duration: string; instructions: string }[]>([{ medicineId: "", medicineName: "", dosage: "", frequency: "", duration: "", instructions: "" }]);

  const addItem = () => setItems([...items, { medicineId: "", medicineName: "", dosage: "", frequency: "", duration: "", instructions: "" }]);
  const updateItem = (i: number, field: string, value: string) => {
    const newItems = [...items];
    newItems[i] = { ...newItems[i], [field]: value };
    if (field === "medicineId") {
      const med = medicines?.find((m) => m.id === Number(value));
      if (med) newItems[i].medicineName = med.name;
    }
    setItems(newItems);
  };

  return (
    <AdminLayout>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Prescriptions</h1>
          <p className="text-slate-500">Manage patient prescriptions</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-700 hover:bg-blue-800"><Plus className="w-4 h-4 mr-1" /> New Prescription</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Create Prescription</DialogTitle></DialogHeader>
            <div className="space-y-3 mt-2">
              <select className="w-full border rounded-md px-3 py-2 text-sm" value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })}>
                <option value="">Select Patient *</option>
                {patients?.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <select className="w-full border rounded-md px-3 py-2 text-sm" value={form.doctorId} onChange={(e) => setForm({ ...form, doctorId: e.target.value })}>
                <option value="">Select Doctor *</option>
                {doctors?.map((d) => <option key={d.id} value={d.id}>{d.name} - {d.specialization}</option>)}
              </select>
              <Input placeholder="Diagnosis" value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} />
              <Input placeholder="Symptoms" value={form.symptoms} onChange={(e) => setForm({ ...form, symptoms: e.target.value })} />
              <Input placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              <Input placeholder="Follow-up Date" type="date" value={form.followUpDate} onChange={(e) => setForm({ ...form, followUpDate: e.target.value })} />
              <div className="space-y-2">
                <p className="text-sm font-medium text-slate-700">Medicines</p>
                {items.map((item, i) => (
                  <div key={i} className="p-3 bg-slate-50 rounded-lg space-y-2">
                    <select className="w-full border rounded-md px-3 py-2 text-sm" value={item.medicineId} onChange={(e) => updateItem(i, "medicineId", e.target.value)}>
                      <option value="">Select Medicine</option>
                      {medicines?.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </select>
                    <div className="grid grid-cols-2 gap-2">
                      <Input placeholder="Dosage" value={item.dosage} onChange={(e) => updateItem(i, "dosage", e.target.value)} />
                      <Input placeholder="Frequency" value={item.frequency} onChange={(e) => updateItem(i, "frequency", e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Input placeholder="Duration" value={item.duration} onChange={(e) => updateItem(i, "duration", e.target.value)} />
                      <Input placeholder="Instructions" value={item.instructions} onChange={(e) => updateItem(i, "instructions", e.target.value)} />
                    </div>
                  </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={addItem}>+ Add Medicine</Button>
              </div>
              <Button className="w-full bg-blue-700 hover:bg-blue-800" disabled={!form.patientId || !form.doctorId || createPrescription.isPending}
                onClick={() => createPrescription.mutate({ patientId: Number(form.patientId), doctorId: Number(form.doctorId), diagnosis: form.diagnosis, symptoms: form.symptoms, notes: form.notes, followUpDate: form.followUpDate, items: items.filter((i) => i.medicineName).map((i) => ({ medicineId: i.medicineId ? Number(i.medicineId) : undefined, medicineName: i.medicineName, dosage: i.dosage, frequency: i.frequency, duration: i.duration, instructions: i.instructions })) })}>
                {createPrescription.isPending ? "Creating..." : "Create Prescription"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-4">
          {isLoading ? (
            <div className="text-center py-8 text-slate-500">Loading prescriptions...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-600"><tr>
                  <th className="text-left px-3 py-2 font-medium">ID</th>
                  <th className="text-left px-3 py-2 font-medium">Patient</th>
                  <th className="text-left px-3 py-2 font-medium">Doctor</th>
                  <th className="text-left px-3 py-2 font-medium">Diagnosis</th>
                  <th className="text-left px-3 py-2 font-medium">Items</th>
                  <th className="text-left px-3 py-2 font-medium">Date</th>
                </tr></thead>
                <tbody className="divide-y">
                  {prescriptions?.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2 font-mono text-xs">#{p.id}</td>
                      <td className="px-3 py-2 font-medium">{p.patient?.name}</td>
                      <td className="px-3 py-2">{p.doctor?.name}</td>
                      <td className="px-3 py-2">{p.diagnosis || "-"}</td>
                      <td className="px-3 py-2">{p.items?.length || 0} medicines</td>
                      <td className="px-3 py-2">{new Date(p.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {prescriptions?.length === 0 && <p className="text-center py-8 text-slate-400">No prescriptions found</p>}
            </div>
          )}
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
