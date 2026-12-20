// Hardcoded Portfolio Demo Dataset
// Preserves the existing October stock ledger chart series from StockBarChart.jsx
// and provides coherent domain records for all frontend views in Demo Mode only.

export const EXISTING_DEMO_LEDGER_CHART = [
  { period: "October 07", stockIn: 20, stockOut: 10, adjustments: 0, totalTransactions: 2 },
  { period: "October 08", stockIn: 360, stockOut: 300, adjustments: 0, totalTransactions: 23 },
  { period: "October 13", stockIn: 21, stockOut: 0, adjustments: 0, totalTransactions: 1 },
  { period: "October 19", stockIn: 40, stockOut: 25, adjustments: 5, totalTransactions: 4 },
  { period: "October 20", stockIn: 65, stockOut: 40, adjustments: 8, totalTransactions: 6 },
  { period: "October 22", stockIn: 94, stockOut: 0, adjustments: 0, totalTransactions: 2 },
  { period: "October 23", stockIn: 110, stockOut: 0, adjustments: 0, totalTransactions: 2 }
];

function addDaysIso(daysOffset, hours = 10) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + daysOffset);
  d.setUTCHours(hours, 0, 0, 0);
  return d.toISOString();
}

function addMonthsIso(monthsOffset) {
  const d = new Date();
  d.setUTCMonth(d.getUTCMonth() + monthsOffset);
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString();
}

export function createInitialDemoDataset() {
  const roles = [
    { id: 1, name: "Admin" },
    { id: 2, name: "StoreManager" },
    { id: 3, name: "Pharmacist" }
  ];

  const users = [
    {
      id: 9001,
      fullName: "Demo Administrator",
      email: "admin@psem.demo",
      phoneNumber: "+92-300-5550101",
      isActive: true,
      roleId: 1,
      createdAt: addDaysIso(-30)
    },
    {
      id: 9002,
      fullName: "Demo Store Manager",
      email: "manager@psem.demo",
      phoneNumber: "+92-300-5550102",
      isActive: true,
      roleId: 2,
      createdAt: addDaysIso(-28)
    },
    {
      id: 9003,
      fullName: "Demo Pharmacist",
      email: "pharmacist@psem.demo",
      phoneNumber: "+92-300-5550103",
      isActive: true,
      roleId: 3,
      createdAt: addDaysIso(-25)
    }
  ];

  const categories = [
    {
      id: 1,
      name: "Antibiotics",
      description: "Bacterial infection treatments and broad-spectrum antimicrobials.",
      isActive: true,
      isDeleted: false,
      createdAt: addDaysIso(-25),
      createdBy: "9001"
    },
    {
      id: 2,
      name: "Analgesics & Antipyretics",
      description: "Pain relief and fever-reducing medications.",
      isActive: true,
      isDeleted: false,
      createdAt: addDaysIso(-24),
      createdBy: "9001"
    },
    {
      id: 3,
      name: "Cardiovascular",
      description: "Blood pressure, lipid-lowering, and heart health therapies.",
      isActive: true,
      isDeleted: false,
      createdAt: addDaysIso(-22),
      createdBy: "9001"
    },
    {
      id: 4,
      name: "Antidiabetics",
      description: "Oral hypoglycemics and blood glucose management therapies.",
      isActive: true,
      isDeleted: false,
      createdAt: addDaysIso(-20),
      createdBy: "9001"
    },
    {
      id: 5,
      name: "Respiratory",
      description: "Bronchodilators, inhalers, and allergy relief treatments.",
      isActive: true,
      isDeleted: false,
      createdAt: addDaysIso(-18),
      createdBy: "9001"
    },
    {
      id: 6,
      name: "Vitamins & Supplements",
      description: "Essential micronutrients, minerals, and immunity boosters.",
      isActive: true,
      isDeleted: false,
      createdAt: addDaysIso(-16),
      createdBy: "9001"
    }
  ];

  const suppliers = [
    {
      id: 1,
      name: "MedCore Pharmaceuticals",
      contactPerson: "Dr. Tariq Mahmood",
      phone: "+92-321-5550101",
      email: "orders@medcorepharma.demo",
      address: "420 Life Sciences Blvd, Suite 300",
      isActive: true,
      isDeleted: false,
      createdAt: addDaysIso(-24),
      createdBy: "9001"
    },
    {
      id: 2,
      name: "Apex Health Distributors",
      contactPerson: "Sarah Jenkins",
      phone: "+92-321-5550142",
      email: "supply@apexhealth.demo",
      address: "88 Commerce Park Way, Building B",
      isActive: true,
      isDeleted: false,
      createdAt: addDaysIso(-22),
      createdBy: "9001"
    },
    {
      id: 3,
      name: "BioLife Supply Co.",
      contactPerson: "Kamran Siddiqui",
      phone: "+92-321-5550188",
      email: "dispatch@biolifesupply.demo",
      address: "15 Harbor Medical District",
      isActive: true,
      isDeleted: false,
      createdAt: addDaysIso(-20),
      createdBy: "9001"
    },
    {
      id: 4,
      name: "PrimeCare Medical Logistics",
      contactPerson: "Elena Rodriguez",
      phone: "+92-321-5550195",
      email: "logistics@primecaremed.demo",
      address: "710 Central Distribution Ave",
      isActive: true,
      isDeleted: false,
      createdAt: addDaysIso(-18),
      createdBy: "9001"
    }
  ];

  const medicines = [
    {
      id: 1,
      medicineCode: "MED-1001",
      name: "Amoxicillin 500mg",
      genericName: "Amoxicillin Trihydrate",
      description: "Broad-spectrum penicillin antibiotic capsules, 500mg.",
      categoryId: 1,
      reorderLevel: 50,
      isActive: true,
      isDeleted: false,
      createdAt: addDaysIso(-20)
    },
    {
      id: 2,
      medicineCode: "MED-1002",
      name: "Paracetamol 500mg",
      genericName: "Acetaminophen",
      description: "Fast-acting analgesic and antipyretic tablets, 500mg.",
      categoryId: 2,
      reorderLevel: 100,
      isActive: true,
      isDeleted: false,
      createdAt: addDaysIso(-19)
    },
    {
      id: 3,
      medicineCode: "MED-1003",
      name: "Ibuprofen 400mg",
      genericName: "Ibuprofen",
      description: "NSAID anti-inflammatory coated tablets, 400mg.",
      categoryId: 2,
      reorderLevel: 60,
      isActive: true,
      isDeleted: false,
      createdAt: addDaysIso(-18)
    },
    {
      id: 4,
      medicineCode: "MED-1004",
      name: "Atorvastatin 20mg",
      genericName: "Atorvastatin Calcium",
      description: "HMG-CoA reductase inhibitor for cholesterol control.",
      categoryId: 3,
      reorderLevel: 40,
      isActive: true,
      isDeleted: false,
      createdAt: addDaysIso(-17)
    },
    {
      id: 5,
      medicineCode: "MED-1005",
      name: "Metformin 850mg",
      genericName: "Metformin Hydrochloride",
      description: "First-line oral antidiabetic tablets for type 2 diabetes.",
      categoryId: 4,
      reorderLevel: 50,
      isActive: true,
      isDeleted: false,
      createdAt: addDaysIso(-16)
    },
    {
      id: 6,
      medicineCode: "MED-1006",
      name: "Salbutamol Inhaler 100mcg",
      genericName: "Albuterol Sulfate",
      description: "Metered-dose bronchodilator inhaler, 200 actuations.",
      categoryId: 5,
      reorderLevel: 25,
      isActive: true,
      isDeleted: false,
      createdAt: addDaysIso(-15)
    },
    {
      id: 7,
      medicineCode: "MED-1007",
      name: "Azithromycin 250mg",
      genericName: "Azithromycin Dihydrate",
      description: "Macrolide antibiotic film-coated tablets, 250mg.",
      categoryId: 1,
      reorderLevel: 30,
      isActive: true,
      isDeleted: false,
      createdAt: addDaysIso(-14)
    },
    {
      id: 8,
      medicineCode: "MED-1008",
      name: "Vitamin D3 1000 IU",
      genericName: "Cholecalciferol",
      description: "Daily vitamin D3 softgel supplement for bone & immune health.",
      categoryId: 6,
      reorderLevel: 40,
      isActive: true,
      isDeleted: false,
      createdAt: addDaysIso(-13)
    }
  ];

  const batches = [
    {
      id: 1,
      medicineId: 1,
      batchNumber: "AMX-2026-A1",
      manufacturingDate: addMonthsIso(-4),
      expiryDate: addMonthsIso(14),
      initialQuantity: 200,
      remainingQuantity: 145,
      unitCost: 2.4,
      isDeleted: false,
      createdAt: addDaysIso(-12)
    },
    {
      id: 2,
      medicineId: 2,
      batchNumber: "PCM-2026-B1",
      manufacturingDate: addMonthsIso(-8),
      expiryDate: addDaysIso(18, 0), // Near expiry
      initialQuantity: 150,
      remainingQuantity: 65,
      unitCost: 0.85,
      isDeleted: false,
      createdAt: addDaysIso(-12)
    },
    {
      id: 3,
      medicineId: 2,
      batchNumber: "PCM-2026-B2",
      manufacturingDate: addMonthsIso(-2),
      expiryDate: addMonthsIso(16),
      initialQuantity: 200,
      remainingQuantity: 180,
      unitCost: 0.85,
      isDeleted: false,
      createdAt: addDaysIso(-2)
    },
    {
      id: 4,
      medicineId: 3,
      batchNumber: "IBU-2026-C1",
      manufacturingDate: addMonthsIso(-5),
      expiryDate: addMonthsIso(10),
      initialQuantity: 120,
      remainingQuantity: 38, // Low stock
      unitCost: 1.4,
      isDeleted: false,
      createdAt: addDaysIso(-6)
    },
    {
      id: 5,
      medicineId: 4,
      batchNumber: "ATV-2026-D1",
      manufacturingDate: addMonthsIso(-3),
      expiryDate: addMonthsIso(18),
      initialQuantity: 150,
      remainingQuantity: 112,
      unitCost: 3.2,
      isDeleted: false,
      createdAt: addDaysIso(-8)
    },
    {
      id: 6,
      medicineId: 5,
      batchNumber: "MET-2025-E0",
      manufacturingDate: addMonthsIso(-18),
      expiryDate: addDaysIso(-14, 0), // Expired
      initialQuantity: 80,
      remainingQuantity: 18,
      unitCost: 1.6,
      isDeleted: false,
      createdAt: addDaysIso(-14)
    },
    {
      id: 7,
      medicineId: 5,
      batchNumber: "MET-2026-E1",
      manufacturingDate: addMonthsIso(-2),
      expiryDate: addMonthsIso(15),
      initialQuantity: 100,
      remainingQuantity: 84,
      unitCost: 1.6,
      isDeleted: false,
      createdAt: addDaysIso(-8)
    },
    {
      id: 8,
      medicineId: 6,
      batchNumber: "SLB-2026-F1",
      manufacturingDate: addMonthsIso(-10),
      expiryDate: addDaysIso(11, 0), // Near expiry + low stock
      initialQuantity: 40,
      remainingQuantity: 16,
      unitCost: 8.5,
      isDeleted: false,
      createdAt: addDaysIso(-4)
    },
    {
      id: 9,
      medicineId: 7,
      batchNumber: "AZM-2026-G1",
      manufacturingDate: addMonthsIso(-6),
      expiryDate: addMonthsIso(8),
      initialQuantity: 60,
      remainingQuantity: 0, // Out of stock
      unitCost: 4.5,
      isDeleted: false,
      createdAt: addDaysIso(-12)
    },
    {
      id: 10,
      medicineId: 8,
      batchNumber: "VTD-2026-H1",
      manufacturingDate: addMonthsIso(-1),
      expiryDate: addMonthsIso(22),
      initialQuantity: 220,
      remainingQuantity: 195,
      unitCost: 1.9,
      isDeleted: false,
      createdAt: addDaysIso(-1)
    }
  ];

  const purchases = [
    {
      id: 1,
      purchaseNumber: "PO-DEMO-1001",
      supplierId: 1,
      purchaseDate: addDaysIso(-12, 9),
      totalAmount: 1047.5,
      notes: "Monthly restock for antibiotics and pain management.",
      isDeleted: false,
      createdAt: addDaysIso(-12, 9),
      purchaseItems: [
        { medicineId: 1, quantity: 200, unitPrice: 2.4 },
        { medicineId: 2, quantity: 350, unitPrice: 0.85 },
        { medicineId: 7, quantity: 60, unitPrice: 4.5 }
      ]
    },
    {
      id: 2,
      purchaseNumber: "PO-DEMO-1002",
      supplierId: 2,
      purchaseDate: addDaysIso(-8, 11),
      totalAmount: 768,
      notes: "Chronic care and cardiovascular replenishment.",
      isDeleted: false,
      createdAt: addDaysIso(-8, 11),
      purchaseItems: [
        { medicineId: 4, quantity: 150, unitPrice: 3.2 },
        { medicineId: 5, quantity: 180, unitPrice: 1.6 }
      ]
    },
    {
      id: 3,
      purchaseNumber: "PO-DEMO-1003",
      supplierId: 3,
      purchaseDate: addDaysIso(-4, 14),
      totalAmount: 508,
      notes: "Respiratory inhalers and OTC analgesics order.",
      isDeleted: false,
      createdAt: addDaysIso(-4, 14),
      purchaseItems: [
        { medicineId: 3, quantity: 120, unitPrice: 1.4 },
        { medicineId: 6, quantity: 40, unitPrice: 8.5 }
      ]
    },
    {
      id: 4,
      purchaseNumber: "PO-DEMO-1004",
      supplierId: 4,
      purchaseDate: addDaysIso(-1, 10),
      totalAmount: 545.5,
      notes: "Wellness supplements and emergency paracetamol buffer.",
      isDeleted: false,
      createdAt: addDaysIso(-1, 10),
      purchaseItems: [
        { medicineId: 8, quantity: 220, unitPrice: 1.9 },
        { medicineId: 2, quantity: 150, unitPrice: 0.85 }
      ]
    }
  ];

  const stockTransactions = [
    {
      id: 101,
      medicineId: 1,
      batchId: 1,
      transactionType: "Stock In",
      quantity: 200,
      previousQuantity: 0,
      newQuantity: 200,
      reason: "Initial batch intake from PO-DEMO-1001",
      isAdminOverride: false,
      createdAt: addDaysIso(-5, 9),
      createdBy: "9002",
      createdByName: "Demo Store Manager",
      userFullName: "Demo Store Manager"
    },
    {
      id: 102,
      medicineId: 1,
      batchId: 1,
      transactionType: "Stock Out",
      quantity: 55,
      previousQuantity: 200,
      newQuantity: 145,
      reason: "Outpatient prescription dispensing",
      isAdminOverride: false,
      createdAt: addDaysIso(-3, 14),
      createdBy: "9003",
      createdByName: "Demo Pharmacist",
      userFullName: "Demo Pharmacist"
    },
    {
      id: 103,
      medicineId: 2,
      batchId: 2,
      transactionType: "Stock In",
      quantity: 150,
      previousQuantity: 0,
      newQuantity: 150,
      reason: "Batch intake from PO-DEMO-1001",
      isAdminOverride: false,
      createdAt: addDaysIso(-5, 10),
      createdBy: "9002",
      createdByName: "Demo Store Manager",
      userFullName: "Demo Store Manager"
    },
    {
      id: 104,
      medicineId: 2,
      batchId: 2,
      transactionType: "Stock Out",
      quantity: 85,
      previousQuantity: 150,
      newQuantity: 65,
      reason: "Retail counter & ward dispensing",
      isAdminOverride: false,
      createdAt: addDaysIso(-2, 11),
      createdBy: "9003",
      createdByName: "Demo Pharmacist",
      userFullName: "Demo Pharmacist"
    },
    {
      id: 105,
      medicineId: 3,
      batchId: 4,
      transactionType: "Stock Out",
      quantity: 82,
      previousQuantity: 120,
      newQuantity: 38,
      reason: "High demand clinic dispensing",
      isAdminOverride: false,
      createdAt: addDaysIso(-1, 15),
      createdBy: "9003",
      createdByName: "Demo Pharmacist",
      userFullName: "Demo Pharmacist"
    },
    {
      id: 106,
      medicineId: 4,
      batchId: 5,
      transactionType: "Stock Out",
      quantity: 38,
      previousQuantity: 150,
      newQuantity: 112,
      reason: "Chronic care monthly refills",
      isAdminOverride: false,
      createdAt: addDaysIso(-2, 16),
      createdBy: "9003",
      createdByName: "Demo Pharmacist",
      userFullName: "Demo Pharmacist"
    },
    {
      id: 107,
      medicineId: 5,
      batchId: 7,
      transactionType: "Adjustment",
      quantity: 84,
      previousQuantity: 100,
      newQuantity: 84,
      reason: "Cycle count reconciliation adjustment",
      isAdminOverride: true,
      createdAt: addDaysIso(-1, 12),
      createdBy: "9001",
      createdByName: "Demo Administrator",
      userFullName: "Demo Administrator"
    },
    {
      id: 108,
      medicineId: 6,
      batchId: 8,
      transactionType: "Stock Out",
      quantity: 24,
      previousQuantity: 40,
      newQuantity: 16,
      reason: "Respiratory clinic prescriptions",
      isAdminOverride: false,
      createdAt: addDaysIso(-1, 17),
      createdBy: "9003",
      createdByName: "Demo Pharmacist",
      userFullName: "Demo Pharmacist"
    },
    {
      id: 109,
      medicineId: 7,
      batchId: 9,
      transactionType: "Stock Out",
      quantity: 60,
      previousQuantity: 60,
      newQuantity: 0,
      reason: "Completed antibiotic course orders",
      isAdminOverride: false,
      createdAt: addDaysIso(0, 9),
      createdBy: "9003",
      createdByName: "Demo Pharmacist",
      userFullName: "Demo Pharmacist"
    },
    {
      id: 110,
      medicineId: 8,
      batchId: 10,
      transactionType: "Stock In",
      quantity: 220,
      previousQuantity: 0,
      newQuantity: 220,
      reason: "Batch intake from PO-DEMO-1004",
      isAdminOverride: false,
      createdAt: addDaysIso(-1, 9),
      createdBy: "9002",
      createdByName: "Demo Store Manager",
      userFullName: "Demo Store Manager"
    }
  ];

  const alerts = [
    {
      id: 1,
      medicineId: 5,
      batchId: 6,
      alertType: "Expired",
      message: "Batch MET-2025-E0 of Metformin 850mg expired 14 days ago with 18 units remaining in stock.",
      isRead: false,
      isResolved: false,
      resolvedAt: null,
      createdAt: addDaysIso(-2, 8),
      createdBy: "System"
    },
    {
      id: 2,
      medicineId: 6,
      batchId: 8,
      alertType: "Near Expiry",
      message: "Batch SLB-2026-F1 of Salbutamol Inhaler 100mcg is expiring in 11 days with 16 units remaining in stock.",
      isRead: false,
      isResolved: false,
      resolvedAt: null,
      createdAt: addDaysIso(-1, 8),
      createdBy: "System"
    },
    {
      id: 3,
      medicineId: 2,
      batchId: 2,
      alertType: "Near Expiry",
      message: "Batch PCM-2026-B1 of Paracetamol 500mg is expiring in 18 days with 65 units remaining in stock.",
      isRead: true,
      isResolved: false,
      resolvedAt: null,
      createdAt: addDaysIso(-1, 10),
      createdBy: "System"
    },
    {
      id: 4,
      medicineId: 3,
      batchId: 4,
      alertType: "Low Stock",
      message: "Ibuprofen 400mg stock (38 units) has fallen below reorder level (60 units).",
      isRead: false,
      isResolved: false,
      resolvedAt: null,
      createdAt: addDaysIso(0, 6),
      createdBy: "System"
    },
    {
      id: 5,
      medicineId: 7,
      batchId: 9,
      alertType: "Stock Out",
      message: "Azithromycin 250mg (Batch AZM-2026-G1) is completely out of stock (0 units remaining).",
      isRead: false,
      isResolved: false,
      resolvedAt: null,
      createdAt: addDaysIso(0, 9),
      createdBy: "System"
    },
    {
      id: 6,
      medicineId: 1,
      batchId: 1,
      alertType: "Low Stock",
      message: "Amoxicillin 500mg low stock alert resolved after PO-DEMO-1001 intake.",
      isRead: true,
      isResolved: true,
      resolvedAt: addDaysIso(-4, 15),
      createdAt: addDaysIso(-10, 8),
      createdBy: "System"
    }
  ];

  const predictions = [
    {
      id: 1,
      medicineId: 7,
      batchId: 9,
      averageDailyConsumption: 15,
      estimatedDaysRemaining: 0,
      predictionScore: 1.0,
      predictionType: "Stock-Out",
      explanation: "The medicine currently has no remaining stock.",
      predictedAt: addDaysIso(0, 8)
    },
    {
      id: 2,
      medicineId: 3,
      batchId: 4,
      averageDailyConsumption: 27.33,
      estimatedDaysRemaining: 1.39,
      predictionScore: 0.9,
      predictionType: "High Stock-Out Risk",
      explanation: "Based on recent consumption, the medicine may run out within approximately 1.4 days.",
      predictedAt: addDaysIso(0, 7)
    },
    {
      id: 3,
      medicineId: 6,
      batchId: 8,
      averageDailyConsumption: 8,
      estimatedDaysRemaining: 2,
      predictionScore: 0.9,
      predictionType: "High Stock-Out Risk",
      explanation: "Based on recent consumption, the medicine may run out within approximately 2.0 days.",
      predictedAt: addDaysIso(0, 6)
    },
    {
      id: 4,
      medicineId: 2,
      batchId: 2,
      averageDailyConsumption: 17,
      estimatedDaysRemaining: 3.82,
      predictionScore: 0.7,
      predictionType: "Medium Stock-Out Risk",
      explanation: "Based on recent consumption, the medicine may run out within approximately 3.8 days.",
      predictedAt: addDaysIso(-1, 14)
    },
    {
      id: 5,
      medicineId: 1,
      batchId: 1,
      averageDailyConsumption: 11,
      estimatedDaysRemaining: 13.18,
      predictionScore: 0.3,
      predictionType: "Low Stock-Out Risk",
      explanation: "Based on recent consumption, approximately 13.2 days of stock remain.",
      predictedAt: addDaysIso(-1, 12)
    },
    {
      id: 6,
      medicineId: 4,
      batchId: 5,
      averageDailyConsumption: 7.6,
      estimatedDaysRemaining: 14.74,
      predictionScore: 0.3,
      predictionType: "Low Stock-Out Risk",
      explanation: "Based on recent consumption, approximately 14.7 days of stock remain.",
      predictedAt: addDaysIso(-1, 10)
    }
  ];

  return {
    roles,
    users,
    categories,
    suppliers,
    medicines,
    batches,
    purchases,
    stockTransactions,
    alerts,
    predictions,
    stockLedgerChart: EXISTING_DEMO_LEDGER_CHART.map((pt) => ({ ...pt }))
  };
}
