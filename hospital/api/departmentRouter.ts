import { z } from "zod";
import { createRouter, publicQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { eq } from "drizzle-orm";
import { departments } from "@db/schema";

export const departmentRouter = createRouter({
  list: publicQuery.query(async () => {
    return getDb().query.departments.findMany({
      where: eq(departments.isActive, true),
      orderBy: (dept, { asc }) => [asc(dept.name)],
    });
  }),

  getById: publicQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return getDb().query.departments.findFirst({
        where: eq(departments.id, input.id),
      });
    }),

  create: adminQuery
    .input(z.object({
      name: z.string().min(1),
      description: z.string().optional(),
      icon: z.string().optional(),
      color: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const result = await getDb().insert(departments).values({
        ...input,
        isActive: true,
      }).$returningId();
      return { id: result[0].id, success: true };
    }),

  update: adminQuery
    .input(z.object({
      id: z.number(),
      name: z.string().min(1).optional(),
      description: z.string().optional(),
      icon: z.string().optional(),
      color: z.string().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await getDb().update(departments).set(data).where(eq(departments.id, id));
      return { success: true };
    }),

  delete: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await getDb().update(departments).set({ isActive: false }).where(eq(departments.id, input.id));
      return { success: true };
    }),
});
