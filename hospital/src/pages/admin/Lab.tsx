import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/providers/trpc";
import AdminLayout from "@/components/AdminLayout";
import { Plus, Search, CheckCircle } from "lucide-react";

export default function AdminLab() {
  const { data: tests, isLoading, refetch } = trpc.labTest.list.useQuery();
  const { data: reports, refetch: refetchReports } = trpc.labReport.list.useQuery();
  const { data: patients } = trpc.patient.list.useQuery();
  const createTest = trpc.labTest.create.useMutation({ onSuccess: () => { refetch(); setTestOpen(false); } });
  const createReport = trpc.labReport.create.useMutation({ onSuccess: () => refetchReports() });
  const updateReport = trpc.labReport.update.useMutation({ onSuccess: () => refetchReports() });
  const [testOpen, setTestOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [testForm, setTestForm] = useState({ testCode: "", name: "", category: "", price: "", description: "", normalRange: "", unit: "", preparation: "", turnaroundTime: "" });
  const [reportForm, setReportForm] = useState({ patientId: "", testId: "", result: "", value: "", unit: "", normalRange: "", notes: "" });

  const filtered = tests?.filter((t) => t.name.toLowerCase().includes(search.toLowerCase()) || t.testCode.toLowerCase().includes(search.toLowerCase()));

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    in_progress: "bg-blue-100 text-blue-700",
    completed: "bg-green-100 text-green-700",
    delivered: "bg-purple-100 text-purple-700",
  };

  return (
    <AdminLayout>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Laboratory</h1>
          <p className="text-slate-500">Manage lab tests and patient reports</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={testOpen} onOpenChange={setTestOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="border-blue-600 text-blue-700"><Plus className="w-4 h-4 mr-1" /> Add Test</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>Add Lab Test</DialogTitle></DialogHeader>
              <div className="space-y-3 mt-2">
                <div className="grid grid-cols-2 gap-3">
                  <Input placeholder="Test Code *" value={testForm.testCode} onChange={(e) => setTestForm({ ...testForm, testCode: e.target.value })} />
                  <Input placeholder="Test Name *" value={testForm.name} onChange={(e) => setTestForm({ ...testForm, name: e.target.value })} />
                </div>
                <Input placeholder="Category *" value={testForm.category} onChange={(e) => setTestForm({ ...testForm, category: e.target.value })} />
                <Input placeholder="Price *" type="number" value={testForm.price} onChange={(e) => setTestForm({ ...testForm, price: e.target.value })} />
                <Input placeholder="Normal Range" value={testForm.normalRange} onChange={(e) => setTestForm({ ...testForm, normalRange: e.target.value })} />
                <Input placeholder="Unit" value={testForm.unit} onChange={(e) => setTestForm({ ...testForm, unit: e.target.value })} />
                <Input placeholder="Preparation Instructions" value={testForm.preparation} onChange={(e) => setTestForm({ ...testForm, preparation: e.target.value })} />
                <Input placeholder="Turnaround Time" value={testForm.turnaroundTime} onChange={(e) => setTestForm({ ...testForm, turnaroundTime: e.target.value })} />
                <Button className="w-full bg-blue-700 hover:bg-blue-800" disabled={!testForm.testCode || !testForm.name || !testForm.category || !testForm.price || createTest.isPending}
                  onClick={() => createTest.mutate(testForm)}>
                  {createTest.isPending ? "Adding..." : "Add Test"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          <Dialog open={reportOpen} onOpenChange={setReportOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-700 hover:bg-blue-800"><Plus className="w-4 h-4 mr-1" /> New Report</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>Create Lab Report</DialogTitle></DialogHeader>
              <div className="space-y-3 mt-2">
                <select className="w-full border rounded-md px-3 py-2 text-sm" value={reportForm.patientId} onChange={(e) => setReportForm({ ...reportForm, patientId: e.target.value })}>
                  <option value="">Select Patient *</option>
                  {patients?.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <select className="w-full border rounded-md px-3 py-2 text-sm" value={reportForm.testId} onChange={(e) => setReportForm({ ...reportForm, testId: e.target.value })}>
                  <option value="">Select Test *</option>
                  {tests?.map((t) => <option key={t.id} value={t.id}>{t.name} (Rs. {t.price})</option>)}
                </select>
                <Input placeholder="Result" value={reportForm.result} onChange={(e) => setReportForm({ ...reportForm, result: e.target.value })} />
                <Input placeholder="Value" value={reportForm.value} onChange={(e) => setReportForm({ ...reportForm, value: e.target.value })} />
                <Input placeholder="Unit" value={reportForm.unit} onChange={(e) => setReportForm({ ...reportForm, unit: e.target.value })} />
                <Input placeholder="Normal Range" value={reportForm.normalRange} onChange={(e) => setReportForm({ ...reportForm, normalRange: e.target.value })} />
                <Input placeholder="Notes" value={reportForm.notes} onChange={(e) => setReportForm({ ...reportForm, notes: e.target.value })} />
                <Button className="w-full bg-blue-700 hover:bg-blue-800" disabled={!reportForm.patientId || !reportForm.testId || createReport.isPending}
                  onClick={() => createReport.mutate({ patientId: Number(reportForm.patientId), testId: Number(reportForm.testId), result: reportForm.result, value: reportForm.value, unit: reportForm.unit, normalRange: reportForm.normalRange, notes: reportForm.notes })}>
                  {createReport.isPending ? "Creating..." : "Create Report"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Tests */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input placeholder="Search tests..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          {isLoading ? (
            <div className="text-center py-8 text-slate-500">Loading tests...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-600"><tr>
                  <th className="text-left px-3 py-2 font-medium">Code</th>
                  <th className="text-left px-3 py-2 font-medium">Name</th>
                  <th className="text-left px-3 py-2 font-medium">Category</th>
                  <th className="text-left px-3 py-2 font-medium">Price</th>
                  <th className="text-left px-3 py-2 font-medium">Turnaround</th>
                </tr></thead>
                <tbody className="divide-y">
                  {filtered?.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2 font-mono text-xs text-blue-600">{t.testCode}</td>
                      <td className="px-3 py-2 font-medium">{t.name}</td>
                      <td className="px-3 py-2">{t.category}</td>
                      <td className="px-3 py-2">Rs. {t.price}</td>
                      <td className="px-3 py-2">{t.turnaroundTime}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered?.length === 0 && <p className="text-center py-8 text-slate-400">No tests found</p>}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reports */}
      <Card>
        <CardContent className="p-4">
          <h3 className="font-semibold text-blue-900 mb-3">Lab Reports</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600"><tr>
                <th className="text-left px-3 py-2 font-medium">Patient</th>
                <th className="text-left px-3 py-2 font-medium">Test</th>
                <th className="text-left px-3 py-2 font-medium">Result</th>
                <th className="text-left px-3 py-2 font-medium">Value</th>
                <th className="text-left px-3 py-2 font-medium">Status</th>
                <th className="text-left px-3 py-2 font-medium">Date</th>
                <th className="text-left px-3 py-2 font-medium">Action</th>
              </tr></thead>
              <tbody className="divide-y">
                {reports?.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2">{r.patient?.name}</td>
                    <td className="px-3 py-2">{r.test?.name}</td>
                    <td className="px-3 py-2">{r.result || "-"}</td>
                    <td className="px-3 py-2">{r.value || "-"} {r.unit}</td>
                    <td className="px-3 py-2"><Badge className={statusColors[r.status] || "bg-gray-100"}>{r.status}</Badge></td>
                    <td className="px-3 py-2">{new Date(r.reportDate).toLocaleDateString()}</td>
                    <td className="px-3 py-2">
                      {r.status !== "completed" && r.status !== "delivered" && (
                        <Button size="sm" className="h-7 text-xs bg-green-600" onClick={() => updateReport.mutate({ id: r.id, status: "completed" })}>
                          <CheckCircle className="w-3 h-3 mr-1" /> Complete
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {reports?.length === 0 && <p className="text-center py-8 text-slate-400">No reports found</p>}
          </div>
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
