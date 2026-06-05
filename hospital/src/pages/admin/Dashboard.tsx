import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/providers/trpc";
import AdminLayout from "@/components/AdminLayout";
import { Link } from "react-router";
import {
  Users, UserCog, BedDouble, CalendarDays, Pill, Receipt,
  TrendingUp, Activity, ChevronRight
} from "lucide-react";

export default function AdminDashboard() {
  const { data: stats, isLoading } = trpc.dashboard.stats.useQuery();
  const { data: chartData } = trpc.dashboard.chartData.useQuery();

  const statCards = [
    { label: "Total Patients", value: stats?.totalPatients ?? 0, icon: Users, color: "bg-blue-50 text-blue-600", link: "/admin/patients" },
    { label: "Doctors", value: stats?.totalDoctors ?? 0, icon: UserCog, color: "bg-green-50 text-green-600", link: "/admin/doctors" },
    { label: "Today's Appointments", value: stats?.todayAppointments ?? 0, icon: CalendarDays, color: "bg-purple-50 text-purple-600", link: "/admin/appointments" },
    { label: "Available Beds", value: `${stats?.availableBeds ?? 0}/${stats?.totalBeds ?? 0}`, icon: BedDouble, color: "bg-orange-50 text-orange-600", link: "/admin/wards" },
    { label: "Low Stock Items", value: stats?.lowStockMedicines ?? 0, icon: Pill, color: "bg-red-50 text-red-600", link: "/admin/pharmacy" },
    { label: "Today's Revenue", value: `Rs. ${(stats?.todayRevenue ?? 0).toLocaleString()}`, icon: Receipt, color: "bg-emerald-50 text-emerald-600", link: "/admin/billing" },
  ];

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500">Overview of hospital operations</p>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-slate-500">Loading dashboard...</div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {statCards.map((card, i) => (
              <Card key={i} className="hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-slate-500 mb-1">{card.label}</p>
                      <p className="text-2xl font-bold text-slate-900">{card.value}</p>
                    </div>
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${card.color}`}>
                      <card.icon className="w-5 h-5" />
                    </div>
                  </div>
                  <Button asChild variant="ghost" size="sm" className="mt-3 p-0 h-auto text-xs text-blue-600 hover:text-blue-800">
                    <Link to={card.link}>View details <ChevronRight className="w-3 h-3 ml-1" /></Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Charts Row */}
          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" /> Revenue (Last 7 Days)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {chartData?.revenueChart?.map((day, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="text-xs text-slate-500 w-10">{day.date}</span>
                      <div className="flex-1 bg-slate-100 rounded-full h-6 overflow-hidden">
                        <div
                          className="bg-blue-600 h-full rounded-full transition-all"
                          style={{
                            width: `${Math.min(100, (day.revenue / (Math.max(...(chartData?.revenueChart?.map(d => d.revenue) || [1]))) * 100))}%`,
                            minWidth: day.revenue > 0 ? "4%" : "0%",
                          }}
                        />
                      </div>
                      <span className="text-xs font-medium w-16 text-right">Rs. {day.revenue.toLocaleString()}</span>
                    </div>
                  )) || <p className="text-sm text-slate-400">No data available</p>}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Activity className="w-4 h-4" /> Department Appointments
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {chartData?.departmentAppointments?.map((dept, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="text-xs text-slate-500 w-24 truncate">Dept #{dept.departmentId}</span>
                      <div className="flex-1 bg-slate-100 rounded-full h-6 overflow-hidden">
                        <div
                          className="bg-purple-600 h-full rounded-full transition-all"
                          style={{
                            width: `${Math.min(100, (dept.count / (Math.max(...(chartData?.departmentAppointments?.map(d => d.count) || [1]))) * 100))}%`,
                            minWidth: dept.count > 0 ? "4%" : "0%",
                          }}
                        />
                      </div>
                      <span className="text-xs font-medium w-10 text-right">{dept.count}</span>
                    </div>
                  )) || <p className="text-sm text-slate-400">No data available</p>}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button asChild className="bg-blue-700 hover:bg-blue-800 h-auto py-3">
              <Link to="/admin/patients">
                <Users className="w-4 h-4 mr-2" /> Register Patient
              </Link>
            </Button>
            <Button asChild className="bg-green-700 hover:bg-green-800 h-auto py-3">
              <Link to="/admin/appointments">
                <CalendarDays className="w-4 h-4 mr-2" /> New Appointment
              </Link>
            </Button>
            <Button asChild className="bg-purple-700 hover:bg-purple-800 h-auto py-3">
              <Link to="/admin/billing">
                <Receipt className="w-4 h-4 mr-2" /> Create Bill
              </Link>
            </Button>
            <Button asChild className="bg-orange-700 hover:bg-orange-800 h-auto py-3">
              <Link to="/admin/pharmacy">
                <Pill className="w-4 h-4 mr-2" /> Medicine Sale
              </Link>
            </Button>
          </div>
        </>
      )}
    </AdminLayout>
  );
}
