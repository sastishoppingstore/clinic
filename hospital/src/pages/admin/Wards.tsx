import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/providers/trpc";
import AdminLayout from "@/components/AdminLayout";
import { Plus, BedDouble, CheckCircle } from "lucide-react";

export default function AdminWards() {
  const { data: wards, refetch } = trpc.ward.list.useQuery();
  const { data: beds } = trpc.bed.list.useQuery();
  const { data: availableBeds } = trpc.bed.getAvailable.useQuery();
  const { data: patients } = trpc.patient.list.useQuery();
  const allocateBed = trpc.bedAllocation.allocate.useMutation({ onSuccess: () => { refetch(); setAllocOpen(false); } });
  const dischargePatient = trpc.bedAllocation.discharge.useMutation({ onSuccess: () => refetch() });
  const [allocOpen, setAllocOpen] = useState(false);
  const [selectedWard, setSelectedWard] = useState<number | null>(null);
  const [allocForm, setAllocForm] = useState({ patientId: "", bedId: "", wardId: "", doctorId: "", diagnosis: "", notes: "" });
  const { data: activeAllocations } = trpc.bedAllocation.getActive.useQuery();

  const wardBeds = selectedWard ? beds?.filter((b) => b.wardId === selectedWard) : [];

  return (
    <AdminLayout>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Wards & Beds</h1>
          <p className="text-slate-500">Manage ward occupancy and bed allocations</p>
        </div>
        <Dialog open={allocOpen} onOpenChange={setAllocOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-700 hover:bg-blue-800"><Plus className="w-4 h-4 mr-1" /> Allocate Bed</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Allocate Bed to Patient</DialogTitle></DialogHeader>
            <div className="space-y-3 mt-2">
              <select className="w-full border rounded-md px-3 py-2 text-sm" value={allocForm.patientId} onChange={(e) => setAllocForm({ ...allocForm, patientId: e.target.value })}>
                <option value="">Select Patient *</option>
                {patients?.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.patientId})</option>)}
              </select>
              <select className="w-full border rounded-md px-3 py-2 text-sm" value={allocForm.wardId} onChange={(e) => { setAllocForm({ ...allocForm, wardId: e.target.value, bedId: "" }); }}>
                <option value="">Select Ward *</option>
                {wards?.map((w) => <option key={w.id} value={w.id}>{w.name} ({w.wardType})</option>)}
              </select>
              <select className="w-full border rounded-md px-3 py-2 text-sm" value={allocForm.bedId} onChange={(e) => setAllocForm({ ...allocForm, bedId: e.target.value })}>
                <option value="">Select Bed *</option>
                {availableBeds?.filter((b) => b.wardId === Number(allocForm.wardId)).map((b) => (
                  <option key={b.id} value={b.id}>{b.bedNumber} ({b.bedType})</option>
                ))}
              </select>
              <Input placeholder="Diagnosis" value={allocForm.diagnosis} onChange={(e) => setAllocForm({ ...allocForm, diagnosis: e.target.value })} />
              <Input placeholder="Notes" value={allocForm.notes} onChange={(e) => setAllocForm({ ...allocForm, notes: e.target.value })} />
              <Button className="w-full bg-blue-700 hover:bg-blue-800" disabled={!allocForm.patientId || !allocForm.bedId || !allocForm.wardId || allocateBed.isPending}
                onClick={() => allocateBed.mutate({ patientId: Number(allocForm.patientId), bedId: Number(allocForm.bedId), wardId: Number(allocForm.wardId), doctorId: allocForm.doctorId ? Number(allocForm.doctorId) : undefined, diagnosis: allocForm.diagnosis, notes: allocForm.notes })}>
                {allocateBed.isPending ? "Allocating..." : "Allocate Bed"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Ward Overview */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {wards?.map((w) => (
          <Card key={w.id} className={`cursor-pointer transition ${selectedWard === w.id ? "ring-2 ring-blue-500" : ""}`} onClick={() => setSelectedWard(selectedWard === w.id ? null : w.id)}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-blue-900">{w.name}</h3>
                <Badge variant="outline">{w.wardType}</Badge>
              </div>
              <p className="text-xs text-slate-500 mb-3">Floor: {w.floor || "N/A"} | Rent: Rs. {w.rentPerDay}/day</p>
              <div className="flex gap-2 text-sm">
                <span className="text-green-600 font-medium">{w.availableBeds} Available</span>
                <span className="text-slate-400">/</span>
                <span className="text-slate-600">{w.totalBeds} Total</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Bed Detail */}
      {selectedWard && (
        <Card className="mb-8">
          <CardContent className="p-4">
            <h3 className="font-semibold text-blue-900 mb-3">Beds in {wards?.find((w) => w.id === selectedWard)?.name}</h3>
            <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2">
              {wardBeds?.map((b) => (
                <div key={b.id} className={`text-center p-2 rounded-lg border text-xs ${b.status === "available" ? "bg-green-50 border-green-200 text-green-700" : b.status === "occupied" ? "bg-red-50 border-red-200 text-red-700" : "bg-gray-50 border-gray-200 text-gray-600"}`}>
                  <BedDouble className="w-4 h-4 mx-auto mb-1" />
                  <p className="font-medium">{b.bedNumber}</p>
                  <p className="text-[10px] capitalize">{b.status}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Active Allocations */}
      <Card>
        <CardContent className="p-4">
          <h3 className="font-semibold text-blue-900 mb-3">Active Bed Allocations</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600"><tr>
                <th className="text-left px-3 py-2 font-medium">Patient</th>
                <th className="text-left px-3 py-2 font-medium">Bed</th>
                <th className="text-left px-3 py-2 font-medium">Ward</th>
                <th className="text-left px-3 py-2 font-medium">Admitted</th>
                <th className="text-left px-3 py-2 font-medium">Diagnosis</th>
                <th className="text-left px-3 py-2 font-medium">Action</th>
              </tr></thead>
              <tbody className="divide-y">
                {activeAllocations?.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2 font-medium">{a.patient?.name}</td>
                    <td className="px-3 py-2">{a.bed?.bedNumber}</td>
                    <td className="px-3 py-2">{a.ward?.name}</td>
                    <td className="px-3 py-2">{new Date(a.admissionDate).toLocaleDateString()}</td>
                    <td className="px-3 py-2">{a.diagnosis || "-"}</td>
                    <td className="px-3 py-2">
                      <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => dischargePatient.mutate({ id: a.id })} disabled={dischargePatient.isPending}>
                        <CheckCircle className="w-3 h-3 mr-1" /> Discharge
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {activeAllocations?.length === 0 && <p className="text-center py-8 text-slate-400">No active allocations</p>}
          </div>
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
