import { z } from "zod";
import { createRouter, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { eq, like, desc } from "drizzle-orm";
import { patients, bedAllocations, bills, appointments, labReports } from "@db/schema";

export const patientRouter = createRouter({
  list: adminQuery.query(async () => {
    return getDb().query.patients.findMany({
      orderBy: desc(patients.createdAt),
    });
  }),

  search: adminQuery
    .input(z.object({ query: z.string() }))
    .query(async ({ input }) => {
      return getDb().query.patients.findMany({
        where: like(patients.name, `%${input.query}%`),
        limit: 20,
      });
    }),

  getById: adminQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const patient = await getDb().query.patients.findFirst({
        where: eq(patients.id, input.id),
      });
      if (!patient) return null;

      const allocations = await getDb().query.bedAllocations.findMany({
        where: eq(bedAllocations.patientId, input.id),
        with: {
          bed: true,
          ward: true,
          doctor: true,
        },
      });

      const patientBills = await getDb().query.bills.findMany({
        where: eq(bills.patientId, input.id),
      });

      const patientAppointments = await getDb().query.appointments.findMany({
        where: eq(appointments.patientId, input.id),
      });

      const reports = await getDb().query.labReports.findMany({
        where: eq(labReports.patientId, input.id),
      });

      return {
        ...patient,
        allocations,
        bills: patientBills,
        appointments: patientAppointments,
        labReports: reports,
      };
    }),

  create: adminQuery
    .input(z.object({
      name: z.string().min(1),
      email: z.string().email().optional(),
      phone: z.string().min(1),
      gender: z.enum(["male", "female", "other"]),
      dateOfBirth: z.string().optional(),
      age: z.number().optional(),
      bloodGroup: z.string().optional(),
      address: z.string().optional(),
      city: z.string().optional(),
      emergencyContact: z.string().optional(),
      emergencyName: z.string().optional(),
      allergies: z.string().optional(),
      medicalHistory: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const patientId = `PAT-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const result = await getDb().insert(patients).values({
        name: input.name,
        email: input.email,
        phone: input.phone,
        gender: input.gender,
        dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : undefined,
        age: input.age,
        bloodGroup: input.bloodGroup,
        address: input.address,
        city: input.city,
        emergencyContact: input.emergencyContact,
        emergencyName: input.emergencyName,
        allergies: input.allergies,
        medicalHistory: input.medicalHistory,
        patientId,
        isActive: true,
      }).$returningId();
      return { id: result[0].id, patientId, success: true };
    }),

  update: adminQuery
    .input(z.object({
      id: z.number(),
      name: z.string().min(1).optional(),
      email: z.string().email().optional(),
      phone: z.string().optional(),
      gender: z.enum(["male", "female", "other"]).optional(),
      dateOfBirth: z.string().optional(),
      age: z.number().optional(),
      bloodGroup: z.string().optional(),
      address: z.string().optional(),
      city: z.string().optional(),
      emergencyContact: z.string().optional(),
      emergencyName: z.string().optional(),
      allergies: z.string().optional(),
      medicalHistory: z.string().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await getDb().update(patients).set({
        ...data,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
      }).where(eq(patients.id, id));
      return { success: true };
    }),
});
