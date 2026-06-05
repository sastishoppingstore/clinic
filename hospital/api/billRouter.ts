import { z } from "zod";
import { createRouter, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { eq, desc } from "drizzle-orm";
import { bills, billItems, patients, bedAllocations } from "@db/schema";

export const billRouter = createRouter({
  list: adminQuery.query(async () => {
    return getDb().query.bills.findMany({
      with: {
        patient: true,
        items: true,
      },
      orderBy: desc(bills.createdAt),
    });
  }),

  getById: adminQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return getDb().query.bills.findFirst({
        where: eq(bills.id, input.id),
        with: {
          patient: true,
          items: true,
        },
      });
    }),

  getByPatient: adminQuery
    .input(z.object({ patientId: z.number() }))
    .query(async ({ input }) => {
      return getDb().query.bills.findMany({
        where: eq(bills.patientId, input.patientId),
        with: {
          items: true,
        },
      });
    }),

  create: adminQuery
    .input(z.object({
      patientId: z.number(),
      patientName: z.string().optional(),
      type: z.enum(["opd", "ipd", "pharmacy", "lab", "combined"]).default("opd"),
      bedCharges: z.string().optional(),
      doctorFees: z.string().optional(),
      labCharges: z.string().optional(),
      medicineCharges: z.string().optional(),
      otherCharges: z.string().optional(),
      discount: z.string().optional(),
      taxPercent: z.string().optional(),
      notes: z.string().optional(),
      items: z.array(z.object({
        itemType: z.enum(["bed", "doctor", "lab", "medicine", "other"]),
        itemName: z.string(),
        description: z.string().optional(),
        quantity: z.number().default(1),
        unitPrice: z.string(),
        totalPrice: z.string(),
      })).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const { items, ...billData } = input;
      
      const bedCharges = Number(billData.bedCharges || 0);
      const doctorFees = Number(billData.doctorFees || 0);
      const labCharges = Number(billData.labCharges || 0);
      const medicineCharges = Number(billData.medicineCharges || 0);
      const otherCharges = Number(billData.otherCharges || 0);
      const subTotal = bedCharges + doctorFees + labCharges + medicineCharges + otherCharges;
      const discount = Number(billData.discount || 0);
      const taxPercent = Number(billData.taxPercent || 0);
      const tax = (subTotal - discount) * (taxPercent / 100);
      const grandTotal = subTotal - discount + tax;
      
      const billNumber = `BILL-${Date.now()}`;
      
      const result = await getDb().insert(bills).values({
        ...billData,
        billNumber,
        subTotal: String(subTotal),
        tax: String(tax),
        grandTotal: String(grandTotal),
        amountPaid: "0",
        paymentStatus: "pending",
        generatedBy: ctx.user.id,
      }).$returningId();
      
      const billId = result[0].id;
      
      if (items && items.length > 0) {
        for (const item of items) {
          await getDb().insert(billItems).values({
            ...item,
            billId,
          });
        }
      }
      
      return { id: billId, billNumber, success: true };
    }),

  updatePayment: adminQuery
    .input(z.object({
      id: z.number(),
      amountPaid: z.string(),
      paymentStatus: z.enum(["pending", "partial", "paid", "refunded"]),
      paymentMethod: z.enum(["cash", "card", "upi", "insurance", "online"]).optional(),
    }))
    .mutation(async ({ input }) => {
      await getDb().update(bills).set(input).where(eq(bills.id, input.id));
      return { success: true };
    }),

  autoGenerateIPD: adminQuery
    .input(z.object({
      patientId: z.number(),
      allocationId: z.number(),
    }))
    .mutation(async ({ input }) => {
      const allocation = await getDb().query.bedAllocations.findFirst({
        where: eq(bedAllocations.id, input.allocationId),
      });
      if (!allocation) throw new Error("Allocation not found");
      
      const patient = await getDb().query.patients.findFirst({
        where: eq(patients.id, input.patientId),
      });
      
      const days = allocation.dischargeDate
        ? Math.ceil((new Date(allocation.dischargeDate).getTime() - new Date(allocation.admissionDate).getTime()) / (1000 * 60 * 60 * 24))
        : Math.ceil((new Date().getTime() - new Date(allocation.admissionDate).getTime()) / (1000 * 60 * 60 * 24));
      
      const bedChargePerDay = 1000; // Default
      const bedCharges = days * bedChargePerDay;
      
      const billNumber = `BILL-IPD-${Date.now()}`;
      
      const result = await getDb().insert(bills).values({
        billNumber,
        patientId: input.patientId,
        patientName: patient?.name,
        type: "ipd",
        bedCharges: String(bedCharges),
        doctorFees: "0",
        labCharges: "0",
        medicineCharges: "0",
        otherCharges: "0",
        subTotal: String(bedCharges),
        discount: "0",
        tax: "0",
        taxPercent: "0",
        grandTotal: String(bedCharges),
        amountPaid: "0",
        paymentStatus: "pending",
      }).$returningId();
      
      await getDb().insert(billItems).values({
        billId: result[0].id,
        itemType: "bed",
        itemName: `Bed Charges (${days} days)`,
        quantity: days,
        unitPrice: String(bedChargePerDay),
        totalPrice: String(bedCharges),
      });
      
      return { id: result[0].id, billNumber, success: true };
    }),
});
