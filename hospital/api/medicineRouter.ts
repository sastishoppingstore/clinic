import { z } from "zod";
import { createRouter, publicQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { eq, like, sql } from "drizzle-orm";
import { medicines, medicineSales, medicineSaleItems } from "@db/schema";

export const medicineRouter = createRouter({
  list: publicQuery.query(async () => {
    return getDb().query.medicines.findMany({
      where: eq(medicines.isActive, true),
      orderBy: (med, { asc }) => [asc(med.name)],
    });
  }),

  getLowStock: adminQuery.query(async () => {
    return getDb().query.medicines.findMany({
      where: sql`${medicines.stockQuantity} <= ${medicines.minStockLevel}`,
    });
  }),

  search: publicQuery
    .input(z.object({ query: z.string() }))
    .query(async ({ input }) => {
      return getDb().query.medicines.findMany({
        where: like(medicines.name, `%${input.query}%`),
        limit: 20,
      });
    }),

  create: adminQuery
    .input(z.object({
      name: z.string().min(1),
      genericName: z.string().optional(),
      brand: z.string().optional(),
      category: z.string().optional(),
      unit: z.string().optional(),
      stockQuantity: z.number().default(0),
      minStockLevel: z.number().default(10),
      purchasePrice: z.string().optional(),
      salePrice: z.string().optional(),
      expiryDate: z.string().optional(),
      batchNumber: z.string().optional(),
      supplier: z.string().optional(),
      description: z.string().optional(),
      barcode: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const result = await getDb().insert(medicines).values({
        name: input.name,
        genericName: input.genericName,
        brand: input.brand,
        category: input.category,
        unit: input.unit,
        stockQuantity: input.stockQuantity,
        minStockLevel: input.minStockLevel,
        purchasePrice: input.purchasePrice,
        salePrice: input.salePrice,
        expiryDate: input.expiryDate ? new Date(input.expiryDate) : undefined,
        batchNumber: input.batchNumber,
        supplier: input.supplier,
        description: input.description,
        barcode: input.barcode,
        isActive: true,
      }).$returningId();
      return { id: result[0].id, success: true };
    }),

  update: adminQuery
    .input(z.object({
      id: z.number(),
      name: z.string().min(1).optional(),
      genericName: z.string().optional(),
      brand: z.string().optional(),
      category: z.string().optional(),
      unit: z.string().optional(),
      stockQuantity: z.number().optional(),
      minStockLevel: z.number().optional(),
      purchasePrice: z.string().optional(),
      salePrice: z.string().optional(),
      expiryDate: z.string().optional(),
      batchNumber: z.string().optional(),
      supplier: z.string().optional(),
      description: z.string().optional(),
      barcode: z.string().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await getDb().update(medicines).set({
        ...data,
        expiryDate: data.expiryDate ? new Date(data.expiryDate) : undefined,
      }).where(eq(medicines.id, id));
      return { success: true };
    }),
});

export const medicineSaleRouter = createRouter({
  list: adminQuery.query(async () => {
    return getDb().query.medicineSales.findMany({
      with: {
        items: {
          with: {
            medicine: true,
          },
        },
      },
      orderBy: (sale, { desc }) => [desc(sale.createdAt)],
    });
  }),

  create: adminQuery
    .input(z.object({
      patientName: z.string().optional(),
      totalAmount: z.string(),
      discount: z.string().optional(),
      finalAmount: z.string(),
      notes: z.string().optional(),
      items: z.array(z.object({
        medicineId: z.number(),
        quantity: z.number(),
        unitPrice: z.string(),
        totalPrice: z.string(),
        dosage: z.string().optional(),
        instructions: z.string().optional(),
      })),
    }))
    .mutation(async ({ input, ctx }) => {
      const { items, ...saleData } = input;
      
      const result = await getDb().insert(medicineSales).values({
        ...saleData,
        status: "paid",
        soldBy: ctx.user.id,
      }).$returningId();
      
      const saleId = result[0].id;
      
      for (const item of items) {
        await getDb().insert(medicineSaleItems).values({
          ...item,
          saleId,
        });
        
        // Update stock
        const medicine = await getDb().query.medicines.findFirst({
          where: eq(medicines.id, item.medicineId),
        });
        if (medicine) {
          await getDb().update(medicines).set({
            stockQuantity: Math.max(0, medicine.stockQuantity - item.quantity),
          }).where(eq(medicines.id, item.medicineId));
        }
      }
      
      return { id: saleId, success: true };
    }),
});
