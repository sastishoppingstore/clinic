import { z } from "zod";
import { createRouter, publicQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { eq, and, count } from "drizzle-orm";
import { wards, beds, bedAllocations } from "@db/schema";

export const wardRouter = createRouter({
  list: publicQuery.query(async () => {
    return getDb().query.wards.findMany({
      where: eq(wards.isActive, true),
      with: {
        beds: true,
      },
      orderBy: (ward, { asc }) => [asc(ward.name)],
    });
  }),

  getById: publicQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return getDb().query.wards.findFirst({
        where: eq(wards.id, input.id),
        with: {
          beds: true,
        },
      });
    }),

  create: adminQuery
    .input(z.object({
      name: z.string().min(1),
      wardType: z.enum(["general", "private", "icu", "emergency", "maternity"]),
      floor: z.string().optional(),
      totalBeds: z.number().default(0),
      rentPerDay: z.string().default("0"),
      description: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const result = await getDb().insert(wards).values({
        ...input,
        availableBeds: input.totalBeds,
        isActive: true,
      }).$returningId();
      return { id: result[0].id, success: true };
    }),

  update: adminQuery
    .input(z.object({
      id: z.number(),
      name: z.string().min(1).optional(),
      floor: z.string().optional(),
      rentPerDay: z.string().optional(),
      description: z.string().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await getDb().update(wards).set(data).where(eq(wards.id, id));
      return { success: true };
    }),
});

export const bedRouter = createRouter({
  list: publicQuery.query(async () => {
    return getDb().query.beds.findMany({
      where: eq(beds.isActive, true),
      with: {
        ward: true,
      },
    });
  }),

  getByWard: publicQuery
    .input(z.object({ wardId: z.number() }))
    .query(async ({ input }) => {
      return getDb().query.beds.findMany({
        where: and(eq(beds.wardId, input.wardId), eq(beds.isActive, true)),
        with: {
          ward: true,
        },
      });
    }),

  getAvailable: publicQuery.query(async () => {
    return getDb().query.beds.findMany({
      where: and(eq(beds.status, "available"), eq(beds.isActive, true)),
      with: {
        ward: true,
      },
    });
  }),

  create: adminQuery
    .input(z.object({
      bedNumber: z.string().min(1),
      wardId: z.number(),
      bedType: z.enum(["standard", "electric", "oxygen"]).default("standard"),
      rentPerDay: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const result = await getDb().insert(beds).values({
        ...input,
        status: "available",
        isActive: true,
      }).$returningId();
      
      // Update ward available beds count
      const wardBeds = await getDb().select({ count: count() }).from(beds)
        .where(eq(beds.wardId, input.wardId));
      const availableBeds = await getDb().select({ count: count() }).from(beds)
        .where(and(eq(beds.wardId, input.wardId), eq(beds.status, "available")));
      
      await getDb().update(wards).set({
        totalBeds: wardBeds[0].count,
        availableBeds: availableBeds[0].count,
      }).where(eq(wards.id, input.wardId));
      
      return { id: result[0].id, success: true };
    }),

  updateStatus: adminQuery
    .input(z.object({
      id: z.number(),
      status: z.enum(["available", "occupied", "maintenance", "reserved"]),
    }))
    .mutation(async ({ input }) => {
      const { id, status } = input;
      const bed = await getDb().query.beds.findFirst({ where: eq(beds.id, id) });
      if (!bed) throw new Error("Bed not found");
      
      await getDb().update(beds).set({ status }).where(eq(beds.id, id));
      
      // Update ward counts
      const wardBeds = await getDb().select({ count: count() }).from(beds)
        .where(eq(beds.wardId, bed.wardId));
      const availableBeds = await getDb().select({ count: count() }).from(beds)
        .where(and(eq(beds.wardId, bed.wardId), eq(beds.status, "available")));
      
      await getDb().update(wards).set({
        totalBeds: wardBeds[0].count,
        availableBeds: availableBeds[0].count,
      }).where(eq(wards.id, bed.wardId));
      
      return { success: true };
    }),
});

export const bedAllocationRouter = createRouter({
  list: adminQuery.query(async () => {
    return getDb().query.bedAllocations.findMany({
      with: {
        patient: true,
        bed: true,
        ward: true,
        doctor: true,
      },
      orderBy: (alloc, { desc }) => [desc(alloc.createdAt)],
    });
  }),

  getActive: adminQuery.query(async () => {
    return getDb().query.bedAllocations.findMany({
      where: eq(bedAllocations.status, "active"),
      with: {
        patient: true,
        bed: true,
        ward: true,
        doctor: true,
      },
    });
  }),

  allocate: adminQuery
    .input(z.object({
      patientId: z.number(),
      bedId: z.number(),
      wardId: z.number(),
      doctorId: z.number().optional(),
      diagnosis: z.string().optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const { bedId } = input;
      
      // Check bed availability
      const bed = await getDb().query.beds.findFirst({ where: eq(beds.id, bedId) });
      if (!bed || bed.status !== "available") {
        throw new Error("Bed is not available");
      }
      
      // Create allocation
      const result = await getDb().insert(bedAllocations).values({
        ...input,
        status: "active",
      }).$returningId();
      
      // Update bed status
      await getDb().update(beds).set({ status: "occupied" }).where(eq(beds.id, bedId));
      
      // Update ward counts
      const availableBeds = await getDb().select({ count: count() }).from(beds)
        .where(and(eq(beds.wardId, input.wardId), eq(beds.status, "available")));
      await getDb().update(wards).set({
        availableBeds: availableBeds[0].count,
      }).where(eq(wards.id, input.wardId));
      
      return { id: result[0].id, success: true };
    }),

  discharge: adminQuery
    .input(z.object({
      id: z.number(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const allocation = await getDb().query.bedAllocations.findFirst({
        where: eq(bedAllocations.id, input.id),
      });
      if (!allocation) throw new Error("Allocation not found");
      
      await getDb().update(bedAllocations).set({
        status: "discharged",
        dischargeDate: new Date(),
        notes: input.notes,
      }).where(eq(bedAllocations.id, input.id));
      
      // Free the bed
      await getDb().update(beds).set({ status: "available" }).where(eq(beds.id, allocation.bedId));
      
      // Update ward counts
      const availableBeds = await getDb().select({ count: count() }).from(beds)
        .where(and(eq(beds.wardId, allocation.wardId), eq(beds.status, "available")));
      await getDb().update(wards).set({
        availableBeds: availableBeds[0].count,
      }).where(eq(wards.id, allocation.wardId));
      
      return { success: true };
    }),
});
