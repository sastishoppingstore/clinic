import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/providers/trpc";
import AdminLayout from "@/components/AdminLayout";
import { Plus, Search, CheckCircle } from "lucide-react";

export default function AdminBilling() {
  const { data: bills, isLoading, refetch } = trpc.bill.list.useQuery();
  const { data: patients } = trpc.patient.list.useQuery();
  const createBill = trpc.bill.create.useMutation({ onSuccess: () => { refetch(); setOpen(false); } });
  const updatePayment = trpc.bill.updatePayment.useMutation({ onSuccess: () => refetch() });
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    patientId: "", type: "opd" as const, bedCharges: "", doctorFees: "", labCharges: "",
    medicineCharges: "", otherCharges: "", discount: "", taxPercent: "", notes: "",
  });

  const filtered = bills?.filter((b) =>
    b.billNumber.toLowerCase().includes(search.toLowerCase()) ||
    b.patientName?.toLowerCase().includes(search.toLowerCase())
  );

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    partial: "bg-blue-100 text-blue-700",
    paid: "bg-green-100 text-green-700",
    refunded: "bg-red-100 text-red-700",
  };

  const subTotal = Number(form.bedCharges || 0) + Number(form.doctorFees || 0) + Number(form.labCharges || 0) + Number(form.medicineCharges || 0) + Number(form.otherCharges || 0);
  const discount = Number(form.discount || 0);
  const tax = (subTotal - discount) * (Number(form.taxPercent || 0) / 100);
  const grandTotal = subTotal - discount + tax;

  return (
    <AdminLayout>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Billing</h1>
          <p className="text-slate-500">Manage patient bills and payments</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-700 hover:bg-blue-800"><Plus className="w-4 h-4 mr-1" /> Create Bill</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Create New Bill</DialogTitle></DialogHeader>
            <div className="space-y-3 mt-2">
              <select className="w-full border rounded-md px-3 py-2 text-sm" value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })}>
                <option value="">Select Patient *</option>
                {patients?.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.patientId})</option>)}
              </select>
              <select className="w-full border rounded-md px-3 py-2 text-sm" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as any })}>
                <option value="opd">OPD</option><option value="ipd">IPD</option><option value="pharmacy">Pharmacy</option><option value="lab">Laboratory</option><option value="combined">Combined</option>
              </select>
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Bed Charges" type="number" value={form.bedCharges} onChange={(e) => setForm({ ...form, bedCharges: e.target.value })} />
                <Input placeholder="Doctor Fees" type="number" value={form.doctorFees} onChange={(e) => setForm({ ...form, doctorFees: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Lab Charges" type="number" value={form.labCharges} onChange={(e) => setForm({ ...form, labCharges: e.target.value })} />
                <Input placeholder="Medicine Charges" type="number" value={form.medicineCharges} onChange={(e) => setForm({ ...form, medicineCharges: e.target.value })} />
              </div>
              <Input placeholder="Other Charges" type="number" value={form.otherCharges} onChange={(e) => setForm({ ...form, otherCharges: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Discount" type="number" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} />
                <Input placeholder="Tax %" type="number" value={form.taxPercent} onChange={(e) => setForm({ ...form, taxPercent: e.target.value })} />
              </div>
              <Input placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              <div className="bg-slate-50 p-3 rounded-lg">
                <div className="flex justify-between text-sm"><span>Subtotal:</span><span>Rs. {subTotal}</span></div>
                <div className="flex justify-between text-sm"><span>Discount:</span><span>Rs. {discount}</span></div>
                <div className="flex justify-between text-sm"><span>Tax:</span><span>Rs. {tax.toFixed(2)}</span></div>
                <div className="flex justify-between font-bold text-blue-900 pt-2 border-t"><span>Grand Total:</span><span>Rs. {grandTotal.toFixed(2)}</span></div>
              </div>
              <Button className="w-full bg-blue-700 hover:bg-blue-800" disabled={!form.patientId || createBill.isPending}
                onClick={() => createBill.mutate({ patientId: Number(form.patientId), type: form.type, bedCharges: form.bedCharges || undefined, doctorFees: form.doctorFees || undefined, labCharges: form.labCharges || undefined, medicineCharges: form.medicineCharges || undefined, otherCharges: form.otherCharges || undefined, discount: form.discount || undefined, taxPercent: form.taxPercent || undefined, notes: form.notes })}>
                {createBill.isPending ? "Creating..." : "Create Bill"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input placeholder="Search bills..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          {isLoading ? (
            <div className="text-center py-8 text-slate-500">Loading bills...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-600"><tr>
                  <th className="text-left px-3 py-2 font-medium">Bill #</th>
                  <th className="text-left px-3 py-2 font-medium">Patient</th>
                  <th className="text-left px-3 py-2 font-medium">Type</th>
                  <th className="text-left px-3 py-2 font-medium">Grand Total</th>
                  <th className="text-left px-3 py-2 font-medium">Paid</th>
                  <th className="text-left px-3 py-2 font-medium">Status</th>
                  <th className="text-left px-3 py-2 font-medium">Date</th>
                  <th className="text-left px-3 py-2 font-medium">Actions</th>
                </tr></thead>
                <tbody className="divide-y">
                  {filtered?.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2 font-mono text-xs text-blue-600">{b.billNumber}</td>
                      <td className="px-3 py-2 font-medium">{b.patientName || "-"}</td>
                      <td className="px-3 py-2 uppercase">{b.type}</td>
                      <td className="px-3 py-2 font-medium">Rs. {b.grandTotal}</td>
                      <td className="px-3 py-2">Rs. {b.amountPaid}</td>
                      <td className="px-3 py-2"><Badge className={statusColors[b.paymentStatus] || "bg-gray-100"}>{b.paymentStatus}</Badge></td>
                      <td className="px-3 py-2">{new Date(b.createdAt).toLocaleDateString()}</td>
                      <td className="px-3 py-2">
                        <div className="flex gap-1">
                          {b.paymentStatus !== "paid" && (
                            <Button size="sm" className="h-7 text-xs bg-green-600" onClick={() => updatePayment.mutate({ id: b.id, amountPaid: String(b.grandTotal), paymentStatus: "paid", paymentMethod: "cash" })}>
                              <CheckCircle className="w-3 h-3 mr-1" /> Mark Paid
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered?.length === 0 && <p className="text-center py-8 text-slate-400">No bills found</p>}
            </div>
          )}
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
