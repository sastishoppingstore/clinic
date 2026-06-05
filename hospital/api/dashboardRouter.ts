import { createRouter, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { eq, count, sql, gte, lte, and } from "drizzle-orm";
import {
  patients, doctors, appointments, beds,
  bills, medicines,
} from "@db/schema";

export const dashboardRouter = createRouter({
  stats: adminQuery.query(async () => {
    const db = getDb();
    
    const totalPatients = await db.select({ count: count() }).from(patients);
    const totalDoctors = await db.select({ count: count() }).from(doctors);
    const totalAppointments = await db.select({ count: count() }).from(appointments);
    const totalBeds = await db.select({ count: count() }).from(beds);
    const availableBeds = await db.select({ count: count() }).from(beds).where(eq(beds.status, "available"));
    const occupiedBeds = await db.select({ count: count() }).from(beds).where(eq(beds.status, "occupied"));
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayAppointments = await db.select({ count: count() }).from(appointments)
      .where(gte(appointments.appointmentDate, today));
    
    const pendingAppointments = await db.select({ count: count() }).from(appointments)
      .where(eq(appointments.status, "pending"));
    
    const lowStockMedicines = await db.select({ count: count() }).from(medicines)
      .where(sql`${medicines.stockQuantity} <= ${medicines.minStockLevel}`);
    
    const totalRevenue = await db.select({ 
      total: sql`COALESCE(SUM(${bills.grandTotal}), 0)` 
    }).from(bills).where(eq(bills.paymentStatus, "paid"));
    
    const todayRevenue = await db.select({ 
      total: sql`COALESCE(SUM(${bills.grandTotal}), 0)` 
    }).from(bills).where(and(
      eq(bills.paymentStatus, "paid"),
      gte(bills.createdAt, today)
    ));

    return {
      totalPatients: totalPatients[0]?.count ?? 0,
      totalDoctors: totalDoctors[0]?.count ?? 0,
      totalAppointments: totalAppointments[0]?.count ?? 0,
      totalBeds: totalBeds[0]?.count ?? 0,
      availableBeds: availableBeds[0]?.count ?? 0,
      occupiedBeds: occupiedBeds[0]?.count ?? 0,
      todayAppointments: todayAppointments[0]?.count ?? 0,
      pendingAppointments: pendingAppointments[0]?.count ?? 0,
      lowStockMedicines: lowStockMedicines[0]?.count ?? 0,
      totalRevenue: Number(totalRevenue[0]?.total ?? 0),
      todayRevenue: Number(todayRevenue[0]?.total ?? 0),
    };
  }),

  chartData: adminQuery.query(async () => {
    const db = getDb();
    
    // Get last 7 days revenue
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);
      
      const revenue = await db.select({ 
        total: sql`COALESCE(SUM(${bills.grandTotal}), 0)` 
      }).from(bills).where(and(
        gte(bills.createdAt, date),
        lte(bills.createdAt, nextDate),
        eq(bills.paymentStatus, "paid")
      ));
      
      last7Days.push({
        date: date.toLocaleDateString("en-US", { weekday: "short" }),
        revenue: Number(revenue[0]?.total ?? 0),
      });
    }
    
    // Get department-wise appointments
    const deptAppointments = await db.select({
      departmentId: appointments.departmentId,
      count: count(),
    }).from(appointments).groupBy(appointments.departmentId);
    
    return {
      revenueChart: last7Days,
      departmentAppointments: deptAppointments,
    };
  }),
});
