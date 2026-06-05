import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/providers/trpc";
import AdminLayout from "@/components/AdminLayout";
import { CheckCircle, XCircle } from "lucide-react";

export default function AdminAppointments() {
  const { data: appointments, isLoading, refetch } = trpc.appointment.list.useQuery();
  const updateStatus = trpc.appointment.updateStatus.useMutation({ onSuccess: () => refetch() });
  const [filter, setFilter] = useState("all");

  const filtered = appointments?.filter((a) => filter === "all" || a.status === filter);

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    confirmed: "bg-blue-100 text-blue-700",
    completed: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
    no_show: "bg-gray-100 text-gray-700",
  };

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Appointments</h1>
        <p className="text-slate-500">Manage patient appointments and bookings</p>
      </div>

      <div className="flex gap-2 mb-4 flex-wrap">
        {["all", "pending", "confirmed", "completed", "cancelled"].map((s) => (
          <Button key={s} size="sm" variant={filter === s ? "default" : "outline"} className={filter === s ? "bg-blue-700" : ""} onClick={() => setFilter(s)}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </Button>
        ))}
      </div>

      <Card>
        <CardContent className="p-4">
          {isLoading ? (
            <div className="text-center py-8 text-slate-500">Loading appointments...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-600"><tr>
                  <th className="text-left px-3 py-2 font-medium">Patient</th>
                  <th className="text-left px-3 py-2 font-medium">Phone</th>
                  <th className="text-left px-3 py-2 font-medium">Doctor</th>
                  <th className="text-left px-3 py-2 font-medium">Department</th>
                  <th className="text-left px-3 py-2 font-medium">Date</th>
                  <th className="text-left px-3 py-2 font-medium">Time</th>
                  <th className="text-left px-3 py-2 font-medium">Status</th>
                  <th className="text-left px-3 py-2 font-medium">Actions</th>
                </tr></thead>
                <tbody className="divide-y">
                  {filtered?.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2 font-medium">{a.patientName}</td>
                      <td className="px-3 py-2">{a.patientPhone}</td>
                      <td className="px-3 py-2">{a.doctor?.name}</td>
                      <td className="px-3 py-2">{a.department?.name}</td>
                      <td className="px-3 py-2">{new Date(a.appointmentDate).toLocaleDateString()}</td>
                      <td className="px-3 py-2">{a.appointmentTime}</td>
                      <td className="px-3 py-2"><Badge className={statusColors[a.status] || "bg-gray-100"}>{a.status}</Badge></td>
                      <td className="px-3 py-2">
                        <div className="flex gap-1">
                          {a.status === "pending" && (
                            <Button size="sm" className="h-7 text-xs bg-blue-600" onClick={() => updateStatus.mutate({ id: a.id, status: "confirmed" })}>
                              <CheckCircle className="w-3 h-3 mr-1" /> Confirm
                            </Button>
                          )}
                          {a.status === "confirmed" && (
                            <Button size="sm" className="h-7 text-xs bg-green-600" onClick={() => updateStatus.mutate({ id: a.id, status: "completed" })}>
                              <CheckCircle className="w-3 h-3 mr-1" /> Complete
                            </Button>
                          )}
                          {(a.status === "pending" || a.status === "confirmed") && (
                            <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => updateStatus.mutate({ id: a.id, status: "cancelled" })}>
                              <XCircle className="w-3 h-3 mr-1" /> Cancel
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered?.length === 0 && <p className="text-center py-8 text-slate-400">No appointments found</p>}
            </div>
          )}
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
