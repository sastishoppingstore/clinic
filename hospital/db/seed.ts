import {
  users,
  departments,
  doctors,
  patients,
  wards,
  beds,
  labTests,
  medicines,
} from "./schema";
import { getDb } from "../api/queries/connection";

export async function seed() {
  const db = getDb();

  // Seed Departments
  const deptData = [
    { name: "General Medicine", description: "Comprehensive general healthcare services", color: "#2563eb", icon: "Stethoscope" },
    { name: "Gynecology", description: "Women's health, maternity and delivery care", color: "#ec4899", icon: "Heart" },
    { name: "Orthopedics", description: "Bone, joint and musculoskeletal care", color: "#f59e0b", icon: "Bone" },
    { name: "Laboratory", description: "Diagnostic tests and pathology services", color: "#10b981", icon: "FlaskConical" },
    { name: "Pharmacy", description: "Medicines and pharmaceutical services", color: "#8b5cf6", icon: "Pill" },
    { name: "Emergency", description: "24/7 emergency and trauma care", color: "#ef4444", icon: "Siren" },
    { name: "Pediatrics", description: "Child healthcare and vaccination", color: "#06b6d4", icon: "Baby" },
    { name: "Surgery", description: "General and specialized surgical services", color: "#f97316", icon: "Scissors" },
  ];

  for (const dept of deptData) {
    await db.insert(departments).values(dept).onDuplicateKeyUpdate({ set: { name: dept.name } });
  }

  // Seed Wards
  const wardData = [
    { name: "General Ward A", wardType: "general" as const, floor: "1st", totalBeds: 20, availableBeds: 20, rentPerDay: "800" },
    { name: "General Ward B", wardType: "general" as const, floor: "1st", totalBeds: 20, availableBeds: 20, rentPerDay: "800" },
    { name: "Private Ward", wardType: "private" as const, floor: "2nd", totalBeds: 15, availableBeds: 15, rentPerDay: "2500" },
    { name: "ICU", wardType: "icu" as const, floor: "2nd", totalBeds: 10, availableBeds: 10, rentPerDay: "5000" },
    { name: "Emergency Ward", wardType: "emergency" as const, floor: "Ground", totalBeds: 12, availableBeds: 12, rentPerDay: "1500" },
    { name: "Maternity Ward", wardType: "maternity" as const, floor: "3rd", totalBeds: 15, availableBeds: 15, rentPerDay: "2000" },
  ];

  for (const ward of wardData) {
    await db.insert(wards).values(ward).onDuplicateKeyUpdate({ set: { name: ward.name } });
  }

  // Get inserted wards for bed creation
  const insertedWards = await db.select().from(wards);

  // Seed Beds
  for (const ward of insertedWards) {
    for (let i = 1; i <= ward.totalBeds; i++) {
      const bedNumber = `${ward.wardType.toUpperCase()}-${String(i).padStart(2, '0')}`;
      await db.insert(beds).values({
        bedNumber,
        wardId: ward.id,
        bedType: ward.wardType === "icu" ? "oxygen" : "standard",
        status: "available",
        rentPerDay: ward.rentPerDay,
      }).onDuplicateKeyUpdate({ set: { bedNumber } });
    }
  }

  // Seed Doctors
  const doctorData = [
    { name: "Dr. Rajesh Sharma", specialization: "General Physician", departmentId: 1, qualification: "MBBS, MD", experience: 15, consultationFee: "500", bio: "Experienced general physician with 15+ years in primary healthcare" },
    { name: "Dr. Priya Patel", specialization: "Gynecologist", departmentId: 2, qualification: "MBBS, MS (Gynec)", experience: 12, consultationFee: "700", bio: "Expert in women's health, maternity care and laparoscopic surgery" },
    { name: "Dr. Amit Kumar", specialization: "Orthopedic Surgeon", departmentId: 3, qualification: "MBBS, MS (Ortho)", experience: 18, consultationFee: "800", bio: "Specialist in joint replacement, spine surgery and sports injuries" },
    { name: "Dr. Sunita Verma", specialization: "Pathologist", departmentId: 4, qualification: "MBBS, MD (Pathology)", experience: 10, consultationFee: "0", bio: "Head of laboratory services with expertise in clinical pathology" },
    { name: "Dr. Vikram Singh", specialization: "Pediatrician", departmentId: 7, qualification: "MBBS, MD (Pediatrics)", experience: 14, consultationFee: "600", bio: "Child health specialist focusing on neonatal care and vaccinations" },
    { name: "Dr. Anjali Gupta", specialization: "General Surgeon", departmentId: 8, qualification: "MBBS, MS (Surgery)", experience: 16, consultationFee: "900", bio: "Experienced surgeon specializing in laparoscopic and general surgery" },
    { name: "Dr. Rahul Mehta", specialization: "Cardiologist", departmentId: 1, qualification: "MBBS, DM (Cardiology)", experience: 20, consultationFee: "1000", bio: "Interventional cardiologist with expertise in cardiac emergencies" },
    { name: "Dr. Neha Sharma", specialization: "Gynecologist", departmentId: 2, qualification: "MBBS, DGO", experience: 8, consultationFee: "600", bio: "Dedicated to women's reproductive health and family planning" },
  ];

  for (const doc of doctorData) {
    await db.insert(doctors).values(doc).onDuplicateKeyUpdate({ set: { name: doc.name } });
  }

  // Seed Lab Tests
  const labTestData = [
    { testCode: "CBC001", name: "Complete Blood Count (CBC)", category: "Blood", price: "350", normalRange: "Hb: 12-16 g/dL, WBC: 4000-11000", unit: "various", turnaroundTime: "2 hours", preparation: "No special preparation" },
    { testCode: "GLU001", name: "Blood Glucose (Fasting)", category: "Blood", price: "150", normalRange: "70-100 mg/dL", unit: "mg/dL", turnaroundTime: "1 hour", preparation: "8-10 hours fasting" },
    { testCode: "GLU002", name: "Blood Glucose (PP)", category: "Blood", price: "150", normalRange: "<140 mg/dL", unit: "mg/dL", turnaroundTime: "2 hours", preparation: "2 hours after meal" },
    { testCode: "HBA1C", name: "HbA1c", category: "Blood", price: "450", normalRange: "<5.7%", unit: "%", turnaroundTime: "4 hours", preparation: "No special preparation" },
    { testCode: "LIP001", name: "Lipid Profile", category: "Blood", price: "600", normalRange: "Total Cholesterol <200 mg/dL", unit: "mg/dL", turnaroundTime: "4 hours", preparation: "12 hours fasting" },
    { testCode: "LFT001", name: "Liver Function Test", category: "Blood", price: "800", normalRange: "Bilirubin: 0.1-1.2 mg/dL", unit: "various", turnaroundTime: "4 hours", preparation: "No special preparation" },
    { testCode: "KFT001", name: "Kidney Function Test", category: "Blood", price: "700", normalRange: "Creatinine: 0.6-1.2 mg/dL", unit: "various", turnaroundTime: "4 hours", preparation: "No special preparation" },
    { testCode: "THY001", name: "Thyroid Profile", category: "Blood", price: "650", normalRange: "TSH: 0.4-4.0 mIU/L", unit: "various", turnaroundTime: "6 hours", preparation: "Morning sample preferred" },
    { testCode: "URN001", name: "Urine Routine", category: "Urine", price: "200", normalRange: "pH: 4.5-8.0", unit: "various", turnaroundTime: "2 hours", preparation: "Morning midstream sample" },
    { testCode: "URN002", name: "Urine Culture", category: "Urine", price: "500", normalRange: "No growth", unit: "CFU/mL", turnaroundTime: "48 hours", preparation: "Sterile container, midstream" },
    { testCode: "USG001", name: "Ultrasound Abdomen", category: "Imaging", price: "1200", normalRange: "Normal anatomy", unit: "N/A", turnaroundTime: "Same day", preparation: "4-6 hours fasting, full bladder" },
    { testCode: "XRAY001", name: "Chest X-Ray", category: "Imaging", price: "400", normalRange: "Normal lungs", unit: "N/A", turnaroundTime: "Same day", preparation: "Remove metallic objects" },
    { testCode: "ECG001", name: "ECG", category: "Cardiac", price: "300", normalRange: "Normal sinus rhythm", unit: "N/A", turnaroundTime: "30 minutes", preparation: "Relax before test" },
    { testCode: "COVID001", name: "COVID-19 RT-PCR", category: "Molecular", price: "800", normalRange: "Negative", unit: "N/A", turnaroundTime: "24 hours", preparation: "No preparation needed" },
    { testCode: "BGRP", name: "Blood Group + Rh", category: "Blood", price: "150", normalRange: "A, B, AB, O", unit: "N/A", turnaroundTime: "1 hour", preparation: "No special preparation" },
  ];

  for (const test of labTestData) {
    await db.insert(labTests).values(test).onDuplicateKeyUpdate({ set: { testCode: test.testCode } });
  }

  // Seed Medicines
  const medicineData = [
    { name: "Paracetamol 500mg", genericName: "Paracetamol", brand: "Crocin", category: "Analgesic", unit: "Tablet", stockQuantity: 500, minStockLevel: 50, purchasePrice: "2.50", salePrice: "5.00", supplier: "Sun Pharma" },
    { name: "Amoxicillin 500mg", genericName: "Amoxicillin", brand: "Mox", category: "Antibiotic", unit: "Capsule", stockQuantity: 300, minStockLevel: 30, purchasePrice: "8.00", salePrice: "15.00", supplier: "Cipla" },
    { name: "Omeprazole 20mg", genericName: "Omeprazole", brand: "Omez", category: "Antacid", unit: "Capsule", stockQuantity: 400, minStockLevel: 40, purchasePrice: "6.00", salePrice: "12.00", supplier: "Dr. Reddy's" },
    { name: "Metformin 500mg", genericName: "Metformin", brand: "Glycomet", category: "Antidiabetic", unit: "Tablet", stockQuantity: 350, minStockLevel: 35, purchasePrice: "4.50", salePrice: "9.00", supplier: "USV" },
    { name: "Amlodipine 5mg", genericName: "Amlodipine", brand: "Amlokind", category: "Antihypertensive", unit: "Tablet", stockQuantity: 250, minStockLevel: 25, purchasePrice: "5.00", salePrice: "10.00", supplier: "Mankind" },
    { name: "Cetirizine 10mg", genericName: "Cetirizine", brand: "Cetzine", category: "Antihistamine", unit: "Tablet", stockQuantity: 450, minStockLevel: 45, purchasePrice: "3.00", salePrice: "6.00", supplier: "Glaxo" },
    { name: "Azithromycin 500mg", genericName: "Azithromycin", brand: "Azithral", category: "Antibiotic", unit: "Tablet", stockQuantity: 200, minStockLevel: 20, purchasePrice: "25.00", salePrice: "45.00", supplier: "Alembic" },
    { name: "Vitamin D3 60K", genericName: "Cholecalciferol", brand: "D-Rise", category: "Vitamin", unit: "Capsule", stockQuantity: 300, minStockLevel: 30, purchasePrice: "15.00", salePrice: "28.00", supplier: "Torrent" },
    { name: "Salbutamol Inhaler", genericName: "Salbutamol", brand: "Asthalin", category: "Respiratory", unit: "Inhaler", stockQuantity: 100, minStockLevel: 15, purchasePrice: "45.00", salePrice: "85.00", supplier: "Cipla" },
    { name: "ORS Powder", genericName: "Oral Rehydration Salts", brand: "Electral", category: "Electrolyte", unit: "Sachet", stockQuantity: 600, minStockLevel: 60, purchasePrice: "8.00", salePrice: "15.00", supplier: "FDC" },
    { name: "Ibuprofen 400mg", genericName: "Ibuprofen", brand: "Brufen", category: "Analgesic", unit: "Tablet", stockQuantity: 400, minStockLevel: 40, purchasePrice: "4.00", salePrice: "8.00", supplier: "Abbott" },
    { name: "Atorvastatin 10mg", genericName: "Atorvastatin", brand: "Atorva", category: "Statin", unit: "Tablet", stockQuantity: 280, minStockLevel: 28, purchasePrice: "12.00", salePrice: "22.00", supplier: "Zydus" },
  ];

  for (const med of medicineData) {
    await db.insert(medicines).values(med).onDuplicateKeyUpdate({ set: { name: med.name } });
  }

  console.log("Seed completed successfully!");
}
