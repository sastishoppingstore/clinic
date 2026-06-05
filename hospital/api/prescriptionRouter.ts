import { z } from "zod";
import { createRouter, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { eq, desc } from "drizzle-orm";
import { prescriptions, prescriptionItems } from "@db/schema";

export const prescriptionRouter = createRouter({
  list: adminQuery.query(async () => {
    return getDb().query.prescriptions.findMany({
      with: {
        patient: true,
        doctor: true,
        items: {
          with: {
            medicine: true,
          },
        },
      },
      orderBy: desc(prescriptions.createdAt),
    });
  }),

  getByPatient: adminQuery
    .input(z.object({ patientId: z.number() }))
    .query(async ({ input }) => {
      return getDb().query.prescriptions.findMany({
        where: eq(prescriptions.patientId, input.patientId),
        with: {
          doctor: true,
          items: {
            with: {
              medicine: true,
            },
          },
        },
      });
    }),

  create: adminQuery
    .input(z.object({
      patientId: z.number(),
      doctorId: z.number(),
      appointmentId: z.number().optional(),
      diagnosis: z.string().optional(),
      symptoms: z.string().optional(),
      notes: z.string().optional(),
      followUpDate: z.string().optional(),
      items: z.array(z.object({
        medicineId: z.number().optional(),
        medicineName: z.string(),
        dosage: z.string().optional(),
        frequency: z.string().optional(),
        duration: z.string().optional(),
        instructions: z.string().optional(),
      })),
    }))
    .mutation(async ({ input }) => {
      const result = await getDb().insert(prescriptions).values({
        patientId: input.patientId,
        doctorId: input.doctorId,
        appointmentId: input.appointmentId,
        diagnosis: input.diagnosis,
        symptoms: input.symptoms,
        notes: input.notes,
        followUpDate: input.followUpDate ? new Date(input.followUpDate) : undefined,
        isActive: true,
      }).$returningId();
      
      const prescriptionId = result[0].id;
      
      if (input.items && input.items.length > 0) {
        for (const item of input.items) {
          await getDb().insert(prescriptionItems).values({
            ...item,
            prescriptionId,
          });
        }
      }
      
      return { id: prescriptionId, success: true };
    }),
});
