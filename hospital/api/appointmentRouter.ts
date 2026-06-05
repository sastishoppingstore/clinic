import { z } from "zod";
import { createRouter, publicQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { eq, gte, desc } from "drizzle-orm";
import { appointments, doctors } from "@db/schema";

export const appointmentRouter = createRouter({
  list: adminQuery.query(async () => {
    return getDb().query.appointments.findMany({
      with: {
        doctor: true,
        department: true,
      },
      orderBy: desc(appointments.createdAt),
    });
  }),

  getByDoctor: publicQuery
    .input(z.object({ doctorId: z.number() }))
    .query(async ({ input }) => {
      return getDb().query.appointments.findMany({
        where: eq(appointments.doctorId, input.doctorId),
        with: {
          doctor: true,
          department: true,
        },
      });
    }),

  getToday: adminQuery.query(async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return getDb().query.appointments.findMany({
      where: gte(appointments.appointmentDate, today),
      with: {
        doctor: true,
        department: true,
      },
      orderBy: desc(appointments.appointmentTime),
    });
  }),

  create: publicQuery
    .input(z.object({
      patientName: z.string().min(1),
      patientPhone: z.string().min(1),
      patientEmail: z.string().email().optional(),
      doctorId: z.number(),
      departmentId: z.number(),
      appointmentDate: z.string(),
      appointmentTime: z.string(),
      type: z.enum(["opd", "ipd", "followup", "emergency"]).default("opd"),
      symptoms: z.string().optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const doctor = await getDb().query.doctors.findFirst({
        where: eq(doctors.id, input.doctorId),
      });
      
      const result = await getDb().insert(appointments).values({
        patientName: input.patientName,
        patientPhone: input.patientPhone,
        patientEmail: input.patientEmail,
        doctorId: input.doctorId,
        departmentId: input.departmentId,
        appointmentDate: new Date(input.appointmentDate),
        appointmentTime: input.appointmentTime,
        type: input.type,
        symptoms: input.symptoms,
        notes: input.notes,
        status: "pending",
        fee: doctor?.consultationFee || "0",
      }).$returningId();
      
      return { id: result[0].id, success: true };
    }),

  updateStatus: adminQuery
    .input(z.object({
      id: z.number(),
      status: z.enum(["pending", "confirmed", "completed", "cancelled", "no_show"]),
    }))
    .mutation(async ({ input }) => {
      await getDb().update(appointments).set({ status: input.status }).where(eq(appointments.id, input.id));
      return { success: true };
    }),

  delete: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await getDb().update(appointments).set({ status: "cancelled" }).where(eq(appointments.id, input.id));
      return { success: true };
    }),
});
