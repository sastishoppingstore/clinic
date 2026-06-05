import { z } from "zod";
import { createRouter, publicQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { eq } from "drizzle-orm";
import { labTests, labReports } from "@db/schema";

export const labTestRouter = createRouter({
  list: publicQuery.query(async () => {
    return getDb().query.labTests.findMany({
      where: eq(labTests.isActive, true),
      orderBy: (test, { asc }) => [asc(test.category), asc(test.name)],
    });
  }),

  getById: publicQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return getDb().query.labTests.findFirst({
        where: eq(labTests.id, input.id),
      });
    }),

  getByCategory: publicQuery
    .input(z.object({ category: z.string() }))
    .query(async ({ input }) => {
      return getDb().query.labTests.findMany({
        where: eq(labTests.category, input.category),
      });
    }),

  create: adminQuery
    .input(z.object({
      testCode: z.string().min(1),
      name: z.string().min(1),
      category: z.string().min(1),
      description: z.string().optional(),
      price: z.string(),
      normalRange: z.string().optional(),
      unit: z.string().optional(),
      preparation: z.string().optional(),
      turnaroundTime: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const result = await getDb().insert(labTests).values({
        ...input,
        isActive: true,
      }).$returningId();
      return { id: result[0].id, success: true };
    }),

  update: adminQuery
    .input(z.object({
      id: z.number(),
      testCode: z.string().min(1).optional(),
      name: z.string().min(1).optional(),
      category: z.string().min(1).optional(),
      description: z.string().optional(),
      price: z.string().optional(),
      normalRange: z.string().optional(),
      unit: z.string().optional(),
      preparation: z.string().optional(),
      turnaroundTime: z.string().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await getDb().update(labTests).set(data).where(eq(labTests.id, id));
      return { success: true };
    }),
});

export const labReportRouter = createRouter({
  list: adminQuery.query(async () => {
    return getDb().query.labReports.findMany({
      with: {
        patient: true,
        test: true,
        doctor: true,
      },
      orderBy: (report, { desc }) => [desc(report.createdAt)],
    });
  }),

  getByPatient: publicQuery
    .input(z.object({ patientId: z.number() }))
    .query(async ({ input }) => {
      return getDb().query.labReports.findMany({
        where: eq(labReports.patientId, input.patientId),
        with: {
          test: true,
          doctor: true,
        },
      });
    }),

  create: adminQuery
    .input(z.object({
      patientId: z.number(),
      testId: z.number(),
      doctorId: z.number().optional(),
      result: z.string().optional(),
      value: z.string().optional(),
      unit: z.string().optional(),
      normalRange: z.string().optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const result = await getDb().insert(labReports).values({
        ...input,
        status: "pending",
      }).$returningId();
      return { id: result[0].id, success: true };
    }),

  update: adminQuery
    .input(z.object({
      id: z.number(),
      result: z.string().optional(),
      value: z.string().optional(),
      unit: z.string().optional(),
      normalRange: z.string().optional(),
      status: z.enum(["pending", "in_progress", "completed", "delivered"]).optional(),
      reportUrl: z.string().optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await getDb().update(labReports).set(data).where(eq(labReports.id, id));
      return { success: true };
    }),
});
