import { authRouter } from "./auth-router";
import { createRouter, publicQuery } from "./middleware";
import { dashboardRouter } from "./dashboardRouter";
import { departmentRouter } from "./departmentRouter";
import { doctorRouter } from "./doctorRouter";
import { patientRouter } from "./patientRouter";
import { wardRouter, bedRouter, bedAllocationRouter } from "./wardRouter";
import { appointmentRouter } from "./appointmentRouter";
import { labTestRouter, labReportRouter } from "./labRouter";
import { medicineRouter, medicineSaleRouter } from "./medicineRouter";
import { billRouter } from "./billRouter";
import { prescriptionRouter } from "./prescriptionRouter";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  dashboard: dashboardRouter,
  department: departmentRouter,
  doctor: doctorRouter,
  patient: patientRouter,
  ward: wardRouter,
  bed: bedRouter,
  bedAllocation: bedAllocationRouter,
  appointment: appointmentRouter,
  labTest: labTestRouter,
  labReport: labReportRouter,
  medicine: medicineRouter,
  medicineSale: medicineSaleRouter,
  bill: billRouter,
  prescription: prescriptionRouter,
});

export type AppRouter = typeof appRouter;
