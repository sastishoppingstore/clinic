import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/providers/trpc";
import AdminLayout from "@/components/AdminLayout";
import { Plus, Search, ShoppingCart, AlertTriangle } from "lucide-react";

export default function AdminPharmacy() {
  const { data: medicines, isLoading, refetch } = trpc.medicine.list.useQuery();
  const { data: lowStock } = trpc.medicine.getLowStock.useQuery();
  const { data: sales, refetch: refetchSales } = trpc.medicineSale.list.useQuery();
  const createMedicine = trpc.medicine.create.useMutation({ onSuccess: () => { refetch(); setMedOpen(false); } });
  const createSale = trpc.medicineSale.create.useMutation({ onSuccess: () => refetchSales() });
  const [medOpen, setMedOpen] = useState(false);
  const [saleOpen, setSaleOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [medForm, setMedForm] = useState({ name: "", genericName: "", brand: "", category: "", unit: "", stockQuantity: "", minStockLevel: "", purchasePrice: "", salePrice: "", supplier: "" });
  const [saleItems, setSaleItems] = useState<{ medicineId: string; quantity: string; unitPrice: string; totalPrice: string }[]>([{ medicineId: "", quantity: "", unitPrice: "", totalPrice: "" }]);
  const [patientName, setPatientName] = useState("");

  const filtered = medicines?.filter((m) => m.name.toLowerCase().includes(search.toLowerCase()));

  const addSaleItem = () => setSaleItems([...saleItems, { medicineId: "", quantity: "", unitPrice: "", totalPrice: "" }]);
  const updateSaleItem = (i: number, field: string, value: string) => {
    const items = [...saleItems];
    items[i] = { ...items[i], [field]: value };
    if (field === "quantity" || field === "unitPrice") {
      const qty = Number(items[i].quantity) || 0;
      const price = Number(items[i].unitPrice) || 0;
      items[i].totalPrice = String(qty * price);
    }
    setSaleItems(items);
  };

  const totalAmount = saleItems.reduce((sum, item) => sum + (Number(item.totalPrice) || 0), 0);

  return (
    <AdminLayout>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Pharmacy</h1>
          <p className="text-slate-500">Manage medicine inventory and sales</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={medOpen} onOpenChange={setMedOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="border-blue-600 text-blue-700"><Plus className="w-4 h-4 mr-1" /> Add Medicine</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>Add Medicine</DialogTitle></DialogHeader>
              <div className="space-y-3 mt-2">
                <Input placeholder="Medicine Name *" value={medForm.name} onChange={(e) => setMedForm({ ...medForm, name: e.target.value })} />
                <div className="grid grid-cols-2 gap-3">
                  <Input placeholder="Generic Name" value={medForm.genericName} onChange={(e) => setMedForm({ ...medForm, genericName: e.target.value })} />
                  <Input placeholder="Brand" value={medForm.brand} onChange={(e) => setMedForm({ ...medForm, brand: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Input placeholder="Category" value={medForm.category} onChange={(e) => setMedForm({ ...medForm, category: e.target.value })} />
                  <Input placeholder="Unit" value={medForm.unit} onChange={(e) => setMedForm({ ...medForm, unit: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Input placeholder="Stock Qty" type="number" value={medForm.stockQuantity} onChange={(e) => setMedForm({ ...medForm, stockQuantity: e.target.value })} />
                  <Input placeholder="Min Stock Level" type="number" value={medForm.minStockLevel} onChange={(e) => setMedForm({ ...medForm, minStockLevel: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Input placeholder="Purchase Price" value={medForm.purchasePrice} onChange={(e) => setMedForm({ ...medForm, purchasePrice: e.target.value })} />
                  <Input placeholder="Sale Price" value={medForm.salePrice} onChange={(e) => setMedForm({ ...medForm, salePrice: e.target.value })} />
                </div>
                <Input placeholder="Supplier" value={medForm.supplier} onChange={(e) => setMedForm({ ...medForm, supplier: e.target.value })} />
                <Button className="w-full bg-blue-700 hover:bg-blue-800" disabled={!medForm.name || createMedicine.isPending}
                  onClick={() => createMedicine.mutate({ ...medForm, stockQuantity: Number(medForm.stockQuantity) || 0, minStockLevel: Number(medForm.minStockLevel) || 10 })}>
                  {createMedicine.isPending ? "Adding..." : "Add Medicine"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          <Dialog open={saleOpen} onOpenChange={setSaleOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-700 hover:bg-blue-800"><ShoppingCart className="w-4 h-4 mr-1" /> New Sale</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>Create Medicine Sale</DialogTitle></DialogHeader>
              <div className="space-y-3 mt-2">
                <Input placeholder="Patient Name" value={patientName} onChange={(e) => setPatientName(e.target.value)} />
                {saleItems.map((item, i) => (
                  <div key={i} className="space-y-2 p-3 bg-slate-50 rounded-lg">
                    <select className="w-full border rounded-md px-3 py-2 text-sm" value={item.medicineId} onChange={(e) => updateSaleItem(i, "medicineId", e.target.value)}>
                      <option value="">Select Medicine</option>
                      {medicines?.map((m) => <option key={m.id} value={m.id}>{m.name} (Stock: {m.stockQuantity})</option>)}
                    </select>
                    <div className="grid grid-cols-3 gap-2">
                      <Input placeholder="Qty" type="number" value={item.quantity} onChange={(e) => updateSaleItem(i, "quantity", e.target.value)} />
                      <Input placeholder="Price" type="number" value={item.unitPrice} onChange={(e) => updateSaleItem(i, "unitPrice", e.target.value)} />
                      <Input placeholder="Total" value={item.totalPrice} readOnly />
                    </div>
                  </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={addSaleItem}>+ Add Item</Button>
                <div className="flex justify-between font-semibold text-lg pt-2 border-t">
                  <span>Total:</span>
                  <span>Rs. {totalAmount}</span>
                </div>
                <Button className="w-full bg-blue-700 hover:bg-blue-800" disabled={saleItems.some((i) => !i.medicineId || !i.quantity) || createSale.isPending}
                  onClick={() => createSale.mutate({ patientName, totalAmount: String(totalAmount), discount: "0", finalAmount: String(totalAmount), items: saleItems.filter((i) => i.medicineId).map((i) => ({ medicineId: Number(i.medicineId), quantity: Number(i.quantity), unitPrice: i.unitPrice, totalPrice: i.totalPrice })) })}>
                  {createSale.isPending ? "Processing..." : "Complete Sale"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStock && lowStock.length > 0 && (
        <Card className="mb-6 border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2 text-red-700">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="font-semibold">Low Stock Alert</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {lowStock.map((m) => (
                <Badge key={m.id} variant="outline" className="border-red-300 text-red-700 bg-white">
                  {m.name} ({m.stockQuantity} left)
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Medicines */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input placeholder="Search medicines..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          {isLoading ? (
            <div className="text-center py-8 text-slate-500">Loading medicines...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-600"><tr>
                  <th className="text-left px-3 py-2 font-medium">Name</th>
                  <th className="text-left px-3 py-2 font-medium">Generic</th>
                  <th className="text-left px-3 py-2 font-medium">Category</th>
                  <th className="text-left px-3 py-2 font-medium">Stock</th>
                  <th className="text-left px-3 py-2 font-medium">Price</th>
                  <th className="text-left px-3 py-2 font-medium">Status</th>
                </tr></thead>
                <tbody className="divide-y">
                  {filtered?.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2 font-medium">{m.name}</td>
                      <td className="px-3 py-2">{m.genericName || "-"}</td>
                      <td className="px-3 py-2">{m.category || "-"}</td>
                      <td className="px-3 py-2">
                        <span className={m.stockQuantity <= (m.minStockLevel || 0) ? "text-red-600 font-medium" : ""}>{m.stockQuantity}</span>
                      </td>
                      <td className="px-3 py-2">Rs. {m.salePrice}</td>
                      <td className="px-3 py-2">
                        <Badge className={m.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}>{m.isActive ? "Active" : "Inactive"}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered?.length === 0 && <p className="text-center py-8 text-slate-400">No medicines found</p>}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Sales */}
      <Card>
        <CardContent className="p-4">
          <h3 className="font-semibold text-blue-900 mb-3">Recent Sales</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600"><tr>
                <th className="text-left px-3 py-2 font-medium">ID</th>
                <th className="text-left px-3 py-2 font-medium">Patient</th>
                <th className="text-left px-3 py-2 font-medium">Amount</th>
                <th className="text-left px-3 py-2 font-medium">Status</th>
                <th className="text-left px-3 py-2 font-medium">Date</th>
              </tr></thead>
              <tbody className="divide-y">
                {sales?.slice(0, 10).map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2 font-mono text-xs">#{s.id}</td>
                    <td className="px-3 py-2">{s.patientName || "Walk-in"}</td>
                    <td className="px-3 py-2 font-medium">Rs. {s.finalAmount}</td>
                    <td className="px-3 py-2"><Badge className={s.status === "paid" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}>{s.status}</Badge></td>
                    <td className="px-3 py-2">{new Date(s.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {sales?.length === 0 && <p className="text-center py-8 text-slate-400">No sales yet</p>}
          </div>
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
