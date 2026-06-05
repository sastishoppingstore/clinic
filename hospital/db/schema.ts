import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  text,
  timestamp,
  bigint,
  int,
  decimal,
  boolean,
  date,
  time,
  index,
} from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

// ==================== USERS ====================
export const users = mysqlTable("users", {
  id: serial("id").primaryKey(),
  unionId: varchar("unionId", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 320 }),
  avatar: text("avatar"),
  role: mysqlEnum("role", ["user", "admin", "doctor", "staff"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  lastSignInAt: timestamp("lastSignInAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ==================== DEPARTMENTS ====================
export const departments = mysqlTable("departments", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  icon: varchar("icon", { length: 50 }),
  color: varchar("color", { length: 20 }).default("#2563eb"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  nameIdx: index("dept_name_idx").on(table.name),
}));

export type Department = typeof departments.$inferSelect;

// ==================== DOCTORS ====================
export const doctors = mysqlTable("doctors", {
  id: serial("id").primaryKey(),
  userId: bigint("userId", { mode: "number", unsigned: true }),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  specialization: varchar("specialization", { length: 100 }).notNull(),
  departmentId: bigint("departmentId", { mode: "number", unsigned: true }).notNull(),
  qualification: varchar("qualification", { length: 255 }),
  experience: int("experience"),
  consultationFee: decimal("consultationFee", { precision: 10, scale: 2 }).default("0"),
  image: text("image"),
  bio: text("bio"),
  schedule: text("schedule"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  deptIdx: index("doc_dept_idx").on(table.departmentId),
  nameIdx: index("doc_name_idx").on(table.name),
}));

export type Doctor = typeof doctors.$inferSelect;

// ==================== PATIENTS ====================
export const patients = mysqlTable("patients", {
  id: serial("id").primaryKey(),
  patientId: varchar("patientId", { length: 50 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }).notNull(),
  gender: mysqlEnum("gender", ["male", "female", "other"]).notNull(),
  dateOfBirth: date("dateOfBirth"),
  age: int("age"),
  bloodGroup: varchar("bloodGroup", { length: 10 }),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  emergencyContact: varchar("emergencyContact", { length: 20 }),
  emergencyName: varchar("emergencyName", { length: 255 }),
  allergies: text("allergies"),
  medicalHistory: text("medicalHistory"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
}, (table) => ({
  patientIdIdx: index("pat_id_idx").on(table.patientId),
  phoneIdx: index("pat_phone_idx").on(table.phone),
}));

export type Patient = typeof patients.$inferSelect;

// ==================== WARDS ====================
export const wards = mysqlTable("wards", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  wardType: mysqlEnum("wardType", ["general", "private", "icu", "emergency", "maternity"]).notNull(),
  floor: varchar("floor", { length: 20 }),
  totalBeds: int("totalBeds").notNull().default(0),
  availableBeds: int("availableBeds").notNull().default(0),
  rentPerDay: decimal("rentPerDay", { precision: 10, scale: 2 }).default("0"),
  description: text("description"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  typeIdx: index("ward_type_idx").on(table.wardType),
}));

export type Ward = typeof wards.$inferSelect;

// ==================== BEDS ====================
export const beds = mysqlTable("beds", {
  id: serial("id").primaryKey(),
  bedNumber: varchar("bedNumber", { length: 20 }).notNull(),
  wardId: bigint("wardId", { mode: "number", unsigned: true }).notNull(),
  bedType: mysqlEnum("bedType", ["standard", "electric", "oxygen"]).default("standard").notNull(),
  status: mysqlEnum("status", ["available", "occupied", "maintenance", "reserved"]).default("available").notNull(),
  rentPerDay: decimal("rentPerDay", { precision: 10, scale: 2 }).default("0"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  wardIdx: index("bed_ward_idx").on(table.wardId),
  statusIdx: index("bed_status_idx").on(table.status),
}));

export type Bed = typeof beds.$inferSelect;

// ==================== BED ALLOCATIONS ====================
export const bedAllocations = mysqlTable("bed_allocations", {
  id: serial("id").primaryKey(),
  patientId: bigint("patientId", { mode: "number", unsigned: true }).notNull(),
  bedId: bigint("bedId", { mode: "number", unsigned: true }).notNull(),
  wardId: bigint("wardId", { mode: "number", unsigned: true }).notNull(),
  admissionDate: timestamp("admissionDate").defaultNow().notNull(),
  dischargeDate: timestamp("dischargeDate"),
  doctorId: bigint("doctorId", { mode: "number", unsigned: true }),
  diagnosis: text("diagnosis"),
  notes: text("notes"),
  status: mysqlEnum("status", ["active", "discharged", "transferred"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  patientIdx: index("alloc_patient_idx").on(table.patientId),
  bedIdx: index("alloc_bed_idx").on(table.bedId),
  statusIdx: index("alloc_status_idx").on(table.status),
}));

export type BedAllocation = typeof bedAllocations.$inferSelect;

// ==================== APPOINTMENTS ====================
export const appointments = mysqlTable("appointments", {
  id: serial("id").primaryKey(),
  patientId: bigint("patientId", { mode: "number", unsigned: true }),
  patientName: varchar("patientName", { length: 255 }).notNull(),
  patientPhone: varchar("patientPhone", { length: 20 }).notNull(),
  patientEmail: varchar("patientEmail", { length: 320 }),
  doctorId: bigint("doctorId", { mode: "number", unsigned: true }).notNull(),
  departmentId: bigint("departmentId", { mode: "number", unsigned: true }).notNull(),
  appointmentDate: date("appointmentDate").notNull(),
  appointmentTime: time("appointmentTime").notNull(),
  type: mysqlEnum("type", ["opd", "ipd", "followup", "emergency"]).default("opd").notNull(),
  status: mysqlEnum("status", ["pending", "confirmed", "completed", "cancelled", "no_show"]).default("pending").notNull(),
  symptoms: text("symptoms"),
  notes: text("notes"),
  fee: decimal("fee", { precision: 10, scale: 2 }).default("0"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  doctorIdx: index("app_doctor_idx").on(table.doctorId),
  dateIdx: index("app_date_idx").on(table.appointmentDate),
  statusIdx: index("app_status_idx").on(table.status),
}));

export type Appointment = typeof appointments.$inferSelect;

// ==================== LAB TESTS ====================
export const labTests = mysqlTable("lab_tests", {
  id: serial("id").primaryKey(),
  testCode: varchar("testCode", { length: 50 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  description: text("description"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  normalRange: text("normalRange"),
  unit: varchar("unit", { length: 50 }),
  preparation: text("preparation"),
  turnaroundTime: varchar("turnaroundTime", { length: 50 }),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  categoryIdx: index("labtest_cat_idx").on(table.category),
}));

export type LabTest = typeof labTests.$inferSelect;

// ==================== LAB REPORTS ====================
export const labReports = mysqlTable("lab_reports", {
  id: serial("id").primaryKey(),
  patientId: bigint("patientId", { mode: "number", unsigned: true }).notNull(),
  testId: bigint("testId", { mode: "number", unsigned: true }).notNull(),
  doctorId: bigint("doctorId", { mode: "number", unsigned: true }),
  result: text("result"),
  value: varchar("value", { length: 100 }),
  unit: varchar("unit", { length: 50 }),
  normalRange: text("normalRange"),
  status: mysqlEnum("status", ["pending", "in_progress", "completed", "delivered"]).default("pending").notNull(),
  reportUrl: text("reportUrl"),
  notes: text("notes"),
  reportDate: timestamp("reportDate").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  patientIdx: index("labrep_patient_idx").on(table.patientId),
  testIdx: index("labrep_test_idx").on(table.testId),
  statusIdx: index("labrep_status_idx").on(table.status),
}));

export type LabReport = typeof labReports.$inferSelect;

// ==================== MEDICINES ====================
export const medicines = mysqlTable("medicines", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  genericName: varchar("genericName", { length: 255 }),
  brand: varchar("brand", { length: 100 }),
  category: varchar("category", { length: 100 }),
  unit: varchar("unit", { length: 50 }),
  stockQuantity: int("stockQuantity").default(0).notNull(),
  minStockLevel: int("minStockLevel").default(10),
  purchasePrice: decimal("purchasePrice", { precision: 10, scale: 2 }).default("0"),
  salePrice: decimal("salePrice", { precision: 10, scale: 2 }).default("0"),
  expiryDate: date("expiryDate"),
  batchNumber: varchar("batchNumber", { length: 100 }),
  supplier: varchar("supplier", { length: 255 }),
  description: text("description"),
  barcode: varchar("barcode", { length: 100 }),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  nameIdx: index("med_name_idx").on(table.name),
  categoryIdx: index("med_cat_idx").on(table.category),
}));

export type Medicine = typeof medicines.$inferSelect;

// ==================== MEDICINE SALES ====================
export const medicineSales = mysqlTable("medicine_sales", {
  id: serial("id").primaryKey(),
  patientId: bigint("patientId", { mode: "number", unsigned: true }),
  patientName: varchar("patientName", { length: 255 }),
  billId: bigint("billId", { mode: "number", unsigned: true }),
  totalAmount: decimal("totalAmount", { precision: 10, scale: 2 }).default("0"),
  discount: decimal("discount", { precision: 10, scale: 2 }).default("0"),
  finalAmount: decimal("finalAmount", { precision: 10, scale: 2 }).default("0"),
  status: mysqlEnum("status", ["pending", "paid", "cancelled"]).default("pending").notNull(),
  soldBy: bigint("soldBy", { mode: "number", unsigned: true }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type MedicineSale = typeof medicineSales.$inferSelect;

// ==================== MEDICINE SALE ITEMS ====================
export const medicineSaleItems = mysqlTable("medicine_sale_items", {
  id: serial("id").primaryKey(),
  saleId: bigint("saleId", { mode: "number", unsigned: true }).notNull(),
  medicineId: bigint("medicineId", { mode: "number", unsigned: true }).notNull(),
  quantity: int("quantity").notNull(),
  unitPrice: decimal("unitPrice", { precision: 10, scale: 2 }).notNull(),
  totalPrice: decimal("totalPrice", { precision: 10, scale: 2 }).notNull(),
  dosage: varchar("dosage", { length: 100 }),
  instructions: text("instructions"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type MedicineSaleItem = typeof medicineSaleItems.$inferSelect;

// ==================== BILLS ====================
export const bills = mysqlTable("bills", {
  id: serial("id").primaryKey(),
  billNumber: varchar("billNumber", { length: 50 }).notNull().unique(),
  patientId: bigint("patientId", { mode: "number", unsigned: true }).notNull(),
  patientName: varchar("patientName", { length: 255 }),
  type: mysqlEnum("type", ["opd", "ipd", "pharmacy", "lab", "combined"]).default("opd").notNull(),
  bedCharges: decimal("bedCharges", { precision: 10, scale: 2 }).default("0"),
  doctorFees: decimal("doctorFees", { precision: 10, scale: 2 }).default("0"),
  labCharges: decimal("labCharges", { precision: 10, scale: 2 }).default("0"),
  medicineCharges: decimal("medicineCharges", { precision: 10, scale: 2 }).default("0"),
  otherCharges: decimal("otherCharges", { precision: 10, scale: 2 }).default("0"),
  subTotal: decimal("subTotal", { precision: 10, scale: 2 }).default("0"),
  discount: decimal("discount", { precision: 10, scale: 2 }).default("0"),
  tax: decimal("tax", { precision: 10, scale: 2 }).default("0"),
  taxPercent: decimal("taxPercent", { precision: 5, scale: 2 }).default("0"),
  grandTotal: decimal("grandTotal", { precision: 10, scale: 2 }).default("0"),
  amountPaid: decimal("amountPaid", { precision: 10, scale: 2 }).default("0"),
  paymentStatus: mysqlEnum("paymentStatus", ["pending", "partial", "paid", "refunded"]).default("pending").notNull(),
  paymentMethod: mysqlEnum("paymentMethod", ["cash", "card", "upi", "insurance", "online"]),
  notes: text("notes"),
  generatedBy: bigint("generatedBy", { mode: "number", unsigned: true }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  patientIdx: index("bill_patient_idx").on(table.patientId),
  billNumIdx: index("bill_num_idx").on(table.billNumber),
}));

export type Bill = typeof bills.$inferSelect;

// ==================== BILL ITEMS ====================
export const billItems = mysqlTable("bill_items", {
  id: serial("id").primaryKey(),
  billId: bigint("billId", { mode: "number", unsigned: true }).notNull(),
  itemType: mysqlEnum("itemType", ["bed", "doctor", "lab", "medicine", "other"]).notNull(),
  itemName: varchar("itemName", { length: 255 }).notNull(),
  description: text("description"),
  quantity: int("quantity").default(1),
  unitPrice: decimal("unitPrice", { precision: 10, scale: 2 }).notNull(),
  totalPrice: decimal("totalPrice", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type BillItem = typeof billItems.$inferSelect;

// ==================== PRESCRIPTIONS ====================
export const prescriptions = mysqlTable("prescriptions", {
  id: serial("id").primaryKey(),
  patientId: bigint("patientId", { mode: "number", unsigned: true }).notNull(),
  doctorId: bigint("doctorId", { mode: "number", unsigned: true }).notNull(),
  appointmentId: bigint("appointmentId", { mode: "number", unsigned: true }),
  diagnosis: text("diagnosis"),
  symptoms: text("symptoms"),
  notes: text("notes"),
  followUpDate: date("followUpDate"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Prescription = typeof prescriptions.$inferSelect;

// ==================== PRESCRIPTION ITEMS ====================
export const prescriptionItems = mysqlTable("prescription_items", {
  id: serial("id").primaryKey(),
  prescriptionId: bigint("prescriptionId", { mode: "number", unsigned: true }).notNull(),
  medicineId: bigint("medicineId", { mode: "number", unsigned: true }),
  medicineName: varchar("medicineName", { length: 255 }).notNull(),
  dosage: varchar("dosage", { length: 100 }),
  frequency: varchar("frequency", { length: 50 }),
  duration: varchar("duration", { length: 50 }),
  instructions: text("instructions"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PrescriptionItem = typeof prescriptionItems.$inferSelect;

// ==================== RELATIONS ====================
export const usersRelations = relations(users, ({ one }) => ({
  doctor: one(doctors, { fields: [users.id], references: [doctors.userId] }),
}));

export const departmentsRelations = relations(departments, ({ many }) => ({
  doctors: many(doctors),
}));

export const doctorsRelations = relations(doctors, ({ one, many }) => ({
  department: one(departments, { fields: [doctors.departmentId], references: [departments.id] }),
  appointments: many(appointments),
  prescriptions: many(prescriptions),
}));

export const patientsRelations = relations(patients, ({ many }) => ({
  appointments: many(appointments),
  bedAllocations: many(bedAllocations),
  labReports: many(labReports),
  bills: many(bills),
  prescriptions: many(prescriptions),
}));

export const wardsRelations = relations(wards, ({ many }) => ({
  beds: many(beds),
  bedAllocations: many(bedAllocations),
}));

export const bedsRelations = relations(beds, ({ one, many }) => ({
  ward: one(wards, { fields: [beds.wardId], references: [wards.id] }),
  allocations: many(bedAllocations),
}));

export const bedAllocationsRelations = relations(bedAllocations, ({ one }) => ({
  patient: one(patients, { fields: [bedAllocations.patientId], references: [patients.id] }),
  bed: one(beds, { fields: [bedAllocations.bedId], references: [beds.id] }),
  ward: one(wards, { fields: [bedAllocations.wardId], references: [wards.id] }),
  doctor: one(doctors, { fields: [bedAllocations.doctorId], references: [doctors.id] }),
}));

export const appointmentsRelations = relations(appointments, ({ one }) => ({
  patient: one(patients, { fields: [appointments.patientId], references: [patients.id] }),
  doctor: one(doctors, { fields: [appointments.doctorId], references: [doctors.id] }),
  department: one(departments, { fields: [appointments.departmentId], references: [departments.id] }),
}));

export const labTestsRelations = relations(labTests, ({ many }) => ({
  reports: many(labReports),
}));

export const labReportsRelations = relations(labReports, ({ one }) => ({
  patient: one(patients, { fields: [labReports.patientId], references: [patients.id] }),
  test: one(labTests, { fields: [labReports.testId], references: [labTests.id] }),
  doctor: one(doctors, { fields: [labReports.doctorId], references: [doctors.id] }),
}));

export const medicinesRelations = relations(medicines, ({ many }) => ({
  saleItems: many(medicineSaleItems),
}));

export const medicineSalesRelations = relations(medicineSales, ({ many }) => ({
  items: many(medicineSaleItems),
}));

export const medicineSaleItemsRelations = relations(medicineSaleItems, ({ one }) => ({
  sale: one(medicineSales, { fields: [medicineSaleItems.saleId], references: [medicineSales.id] }),
  medicine: one(medicines, { fields: [medicineSaleItems.medicineId], references: [medicines.id] }),
}));

export const billsRelations = relations(bills, ({ one, many }) => ({
  patient: one(patients, { fields: [bills.patientId], references: [patients.id] }),
  items: many(billItems),
}));

export const billItemsRelations = relations(billItems, ({ one }) => ({
  bill: one(bills, { fields: [billItems.billId], references: [bills.id] }),
}));

export const prescriptionsRelations = relations(prescriptions, ({ one, many }) => ({
  patient: one(patients, { fields: [prescriptions.patientId], references: [patients.id] }),
  doctor: one(doctors, { fields: [prescriptions.doctorId], references: [doctors.id] }),
  items: many(prescriptionItems),
}));

export const prescriptionItemsRelations = relations(prescriptionItems, ({ one }) => ({
  prescription: one(prescriptions, { fields: [prescriptionItems.prescriptionId], references: [prescriptions.id] }),
  medicine: one(medicines, { fields: [prescriptionItems.medicineId], references: [medicines.id] }),
}));
