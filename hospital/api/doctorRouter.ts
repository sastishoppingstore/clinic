import { z } from "zod";
import { createRouter, publicQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { eq } from "drizzle-orm";
import { doctors } from "@db/schema";

export const doctorRouter = createRouter({
  list: publicQuery.query(async () => {
    return getDb().query.doctors.findMany({
      where: eq(doctors.isActive, true),
      with: {
        department: true,
      },
      orderBy: (doc, { asc }) => [asc(doc.name)],
    });
  }),

  getById: publicQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return getDb().query.doctors.findFirst({
        where: eq(doctors.id, input.id),
        with: {
          department: true,
        },
      });
    }),

  getByDepartment: publicQuery
    .input(z.object({ departmentId: z.number() }))
    .query(async ({ input }) => {
      return getDb().query.doctors.findMany({
        where: eq(doctors.departmentId, input.departmentId),
        with: {
          department: true,
        },
      });
    }),

  create: adminQuery
    .input(z.object({
      name: z.string().min(1),
      email: z.string().email().optional(),
      phone: z.string().optional(),
      specialization: z.string().min(1),
      departmentId: z.number(),
      qualification: z.string().optional(),
      experience: z.number().optional(),
      consultationFee: z.string().optional(),
      bio: z.string().optional(),
      schedule: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const result = await getDb().insert(doctors).values({
        ...input,
        isActive: true,
      }).$returningId();
      return { id: result[0].id, success: true };
    }),

  update: adminQuery
    .input(z.object({
      id: z.number(),
      name: z.string().min(1).optional(),
      email: z.string().email().optional(),
      phone: z.string().optional(),
      specialization: z.string().min(1).optional(),
      departmentId: z.number().optional(),
      qualification: z.string().optional(),
      experience: z.number().optional(),
      consultationFee: z.string().optional(),
      bio: z.string().optional(),
      schedule: z.string().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await getDb().update(doctors).set(data).where(eq(doctors.id, id));
      return { success: true };
    }),

  delete: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await getDb().update(doctors).set({ isActive: false }).where(eq(doctors.id, input.id));
      return { success: true };
    }),
});
