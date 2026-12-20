using Microsoft.EntityFrameworkCore;
using PharmacyStockExpiryMonitor.Api.Entities;
using PharmacyStockExpiryMonitor.Api.Enums;

namespace PharmacyStockExpiryMonitor.Api.Data
{
    public static class DataSeeder
    {
        public static async Task SeedAsync(ApplicationDbContext context)
        {
            var now = DateTime.UtcNow;
            var today = now.Date;

            var adminUserId = await context.Users
                .Where(u => u.Email == "admin@pharmacy.com")
                .Select(u => (int?)u.Id)
                .FirstOrDefaultAsync();

            var createdById = (adminUserId ?? 1).ToString();

            // 1. Categories
            if (!await context.Categories.AnyAsync())
            {
                var categories = new List<Category>
                {
                    new()
                    {
                        Name = "Antibiotics",
                        Description = "Bacterial infection treatments and broad-spectrum antimicrobials.",
                        IsActive = true,
                        IsDeleted = false,
                        CreatedAt = now.AddDays(-20),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        Name = "Analgesics & Antipyretics",
                        Description = "Pain relief and fever-reducing medications.",
                        IsActive = true,
                        IsDeleted = false,
                        CreatedAt = now.AddDays(-20),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        Name = "Cardiovascular",
                        Description = "Blood pressure, lipid-lowering, and heart health therapies.",
                        IsActive = true,
                        IsDeleted = false,
                        CreatedAt = now.AddDays(-19),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        Name = "Antidiabetics",
                        Description = "Oral hypoglycemics and blood glucose management medications.",
                        IsActive = true,
                        IsDeleted = false,
                        CreatedAt = now.AddDays(-18),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        Name = "Respiratory",
                        Description = "Bronchodilators, inhalers, and allergy relief treatments.",
                        IsActive = true,
                        IsDeleted = false,
                        CreatedAt = now.AddDays(-18),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        Name = "Vitamins & Supplements",
                        Description = "Essential micronutrients, minerals, and wellness supplements.",
                        IsActive = true,
                        IsDeleted = false,
                        CreatedAt = now.AddDays(-17),
                        CreatedBy = createdById
                    }
                };

                await context.Categories.AddRangeAsync(categories);
                await context.SaveChangesAsync();
            }

            // 2. Suppliers
            if (!await context.Suppliers.AnyAsync())
            {
                var suppliers = new List<Supplier>
                {
                    new()
                    {
                        Name = "MedCore Pharmaceuticals",
                        ContactPerson = "Dr. Tariq Mahmood",
                        Phone = "+1-555-0101",
                        Email = "orders@medcorepharma.com",
                        Address = "420 Life Sciences Blvd, Suite 300",
                        IsActive = true,
                        IsDeleted = false,
                        CreatedAt = now.AddDays(-20),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        Name = "Apex Health Distributors",
                        ContactPerson = "Sarah Jenkins",
                        Phone = "+1-555-0142",
                        Email = "supply@apexhealth.com",
                        Address = "88 Commerce Park Way, Building B",
                        IsActive = true,
                        IsDeleted = false,
                        CreatedAt = now.AddDays(-19),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        Name = "BioLife Supply Co.",
                        ContactPerson = "Kamran Siddiqui",
                        Phone = "+1-555-0188",
                        Email = "dispatch@biolifesupply.com",
                        Address = "15 Harbor Medical District",
                        IsActive = true,
                        IsDeleted = false,
                        CreatedAt = now.AddDays(-18),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        Name = "PrimeCare Medical Logistics",
                        ContactPerson = "Elena Rodriguez",
                        Phone = "+1-555-0195",
                        Email = "logistics@primecaremed.com",
                        Address = "710 Central Distribution Ave",
                        IsActive = true,
                        IsDeleted = false,
                        CreatedAt = now.AddDays(-17),
                        CreatedBy = createdById
                    }
                };

                await context.Suppliers.AddRangeAsync(suppliers);
                await context.SaveChangesAsync();
            }

            // Load category & supplier maps by name for reliable FK lookup
            var categoryMap = await context.Categories
                .Where(c => !c.IsDeleted)
                .ToDictionaryAsync(c => c.Name, c => c.Id);

            var supplierMap = await context.Suppliers
                .Where(s => !s.IsDeleted)
                .ToDictionaryAsync(s => s.Name, s => s.Id);

            // 3. Medicines
            if (!await context.Medicines.AnyAsync() && categoryMap.Count > 0)
            {
                int CatId(string name) => categoryMap.TryGetValue(name, out var id) ? id : categoryMap.Values.First();

                var medicines = new List<Medicine>
                {
                    new()
                    {
                        MedicineCode = "MED-1001",
                        Name = "Amoxicillin 500mg",
                        GenericName = "Amoxicillin Trihydrate",
                        CategoryId = CatId("Antibiotics"),
                        Manufacturer = "GSK Pharma",
                        Description = "Broad-spectrum penicillin antibiotic capsules, 500mg.",
                        ReorderLevel = 50,
                        IsActive = true,
                        IsDeleted = false,
                        CreatedAt = now.AddDays(-16),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineCode = "MED-1002",
                        Name = "Paracetamol 500mg",
                        GenericName = "Acetaminophen",
                        CategoryId = CatId("Analgesics & Antipyretics"),
                        Manufacturer = "Panadol Labs",
                        Description = "Fast-acting analgesic and antipyretic tablets, 500mg.",
                        ReorderLevel = 100,
                        IsActive = true,
                        IsDeleted = false,
                        CreatedAt = now.AddDays(-16),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineCode = "MED-1003",
                        Name = "Ibuprofen 400mg",
                        GenericName = "Ibuprofen",
                        CategoryId = CatId("Analgesics & Antipyretics"),
                        Manufacturer = "Abbott Healthcare",
                        Description = "NSAID anti-inflammatory coated tablets, 400mg.",
                        ReorderLevel = 60,
                        IsActive = true,
                        IsDeleted = false,
                        CreatedAt = now.AddDays(-15),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineCode = "MED-1004",
                        Name = "Atorvastatin 20mg",
                        GenericName = "Atorvastatin Calcium",
                        CategoryId = CatId("Cardiovascular"),
                        Manufacturer = "Pfizer Medical",
                        Description = "HMG-CoA reductase inhibitor for cholesterol control.",
                        ReorderLevel = 40,
                        IsActive = true,
                        IsDeleted = false,
                        CreatedAt = now.AddDays(-15),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineCode = "MED-1005",
                        Name = "Metformin 850mg",
                        GenericName = "Metformin Hydrochloride",
                        CategoryId = CatId("Antidiabetics"),
                        Manufacturer = "Merck Serono",
                        Description = "First-line oral antidiabetic tablets for type 2 diabetes.",
                        ReorderLevel = 50,
                        IsActive = true,
                        IsDeleted = false,
                        CreatedAt = now.AddDays(-14),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineCode = "MED-1006",
                        Name = "Salbutamol Inhaler 100mcg",
                        GenericName = "Albuterol Sulfate",
                        CategoryId = CatId("Respiratory"),
                        Manufacturer = "Ventolin Respira",
                        Description = "Metered-dose bronchodilator inhaler, 200 actuations.",
                        ReorderLevel = 25,
                        IsActive = true,
                        IsDeleted = false,
                        CreatedAt = now.AddDays(-14),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineCode = "MED-1007",
                        Name = "Azithromycin 250mg",
                        GenericName = "Azithromycin Dihydrate",
                        CategoryId = CatId("Antibiotics"),
                        Manufacturer = "ZithroMed Corp",
                        Description = "Macrolide antibiotic film-coated tablets, 250mg.",
                        ReorderLevel = 30,
                        IsActive = true,
                        IsDeleted = false,
                        CreatedAt = now.AddDays(-13),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineCode = "MED-1008",
                        Name = "Vitamin D3 1000 IU",
                        GenericName = "Cholecalciferol",
                        CategoryId = CatId("Vitamins & Supplements"),
                        Manufacturer = "NutraLife Sciences",
                        Description = "Daily vitamin D3 softgel supplement for bone & immune health.",
                        ReorderLevel = 40,
                        IsActive = true,
                        IsDeleted = false,
                        CreatedAt = now.AddDays(-13),
                        CreatedBy = createdById
                    }
                };

                await context.Medicines.AddRangeAsync(medicines);
                await context.SaveChangesAsync();
            }

            var medicineMap = await context.Medicines
                .Where(m => !m.IsDeleted)
                .ToDictionaryAsync(m => m.MedicineCode, m => m);

            // 4. Purchases & PurchaseItems
            if (!await context.Purchases.AnyAsync() && supplierMap.Count > 0 && medicineMap.Count > 0)
            {
                int SupId(string name) => supplierMap.TryGetValue(name, out var id) ? id : supplierMap.Values.First();

                var purchases = new List<Purchase>
                {
                    new()
                    {
                        PurchaseNumber = "PO-2026-1001",
                        SupplierId = SupId("MedCore Pharmaceuticals"),
                        PurchaseDate = now.AddDays(-12),
                        Notes = "Monthly restock for antibiotics and pain management.",
                        CreatedAt = now.AddDays(-12),
                        CreatedBy = createdById,
                        PurchaseItems = new List<PurchaseItem>
                        {
                            new()
                            {
                                MedicineId = medicineMap["MED-1001"].Id,
                                Quantity = 200,
                                UnitPrice = 2.40m,
                                TotalPrice = 480.00m,
                                CreatedAt = now.AddDays(-12)
                            },
                            new()
                            {
                                MedicineId = medicineMap["MED-1002"].Id,
                                Quantity = 350,
                                UnitPrice = 0.85m,
                                TotalPrice = 297.50m,
                                CreatedAt = now.AddDays(-12)
                            },
                            new()
                            {
                                MedicineId = medicineMap["MED-1007"].Id,
                                Quantity = 60,
                                UnitPrice = 4.50m,
                                TotalPrice = 270.00m,
                                CreatedAt = now.AddDays(-12)
                            }
                        }
                    },
                    new()
                    {
                        PurchaseNumber = "PO-2026-1002",
                        SupplierId = SupId("Apex Health Distributors"),
                        PurchaseDate = now.AddDays(-8),
                        Notes = "Chronic care and cardiovascular replenishment.",
                        CreatedAt = now.AddDays(-8),
                        CreatedBy = createdById,
                        PurchaseItems = new List<PurchaseItem>
                        {
                            new()
                            {
                                MedicineId = medicineMap["MED-1004"].Id,
                                Quantity = 150,
                                UnitPrice = 3.20m,
                                TotalPrice = 480.00m,
                                CreatedAt = now.AddDays(-8)
                            },
                            new()
                            {
                                MedicineId = medicineMap["MED-1005"].Id,
                                Quantity = 180,
                                UnitPrice = 1.60m,
                                TotalPrice = 288.00m,
                                CreatedAt = now.AddDays(-8)
                            }
                        }
                    },
                    new()
                    {
                        PurchaseNumber = "PO-2026-1003",
                        SupplierId = SupId("BioLife Supply Co."),
                        PurchaseDate = now.AddDays(-4),
                        Notes = "Respiratory inhalers and OTC analgesics order.",
                        CreatedAt = now.AddDays(-4),
                        CreatedBy = createdById,
                        PurchaseItems = new List<PurchaseItem>
                        {
                            new()
                            {
                                MedicineId = medicineMap["MED-1003"].Id,
                                Quantity = 120,
                                UnitPrice = 1.40m,
                                TotalPrice = 168.00m,
                                CreatedAt = now.AddDays(-4)
                            },
                            new()
                            {
                                MedicineId = medicineMap["MED-1006"].Id,
                                Quantity = 40,
                                UnitPrice = 8.50m,
                                TotalPrice = 340.00m,
                                CreatedAt = now.AddDays(-4)
                            }
                        }
                    },
                    new()
                    {
                        PurchaseNumber = "PO-2026-1004",
                        SupplierId = SupId("PrimeCare Medical Logistics"),
                        PurchaseDate = now.AddDays(-1),
                        Notes = "Wellness supplements and emergency paracetamol buffer.",
                        CreatedAt = now.AddDays(-1),
                        CreatedBy = createdById,
                        PurchaseItems = new List<PurchaseItem>
                        {
                            new()
                            {
                                MedicineId = medicineMap["MED-1008"].Id,
                                Quantity = 220,
                                UnitPrice = 1.90m,
                                TotalPrice = 418.00m,
                                CreatedAt = now.AddDays(-1)
                            },
                            new()
                            {
                                MedicineId = medicineMap["MED-1002"].Id,
                                Quantity = 150,
                                UnitPrice = 0.85m,
                                TotalPrice = 127.50m,
                                CreatedAt = now.AddDays(-1)
                            }
                        }
                    }
                };

                foreach (var purchase in purchases)
                {
                    purchase.TotalAmount = purchase.PurchaseItems.Sum(i => i.TotalPrice);
                }

                await context.Purchases.AddRangeAsync(purchases);
                await context.SaveChangesAsync();
            }

            // 5. Batches (covering healthy, low-stock, near-expiry, expired, and stocked-out scenarios)
            if (!await context.Batches.AnyAsync() && medicineMap.Count > 0)
            {
                var batches = new List<Batch>
                {
                    new()
                    {
                        MedicineId = medicineMap["MED-1001"].Id,
                        BatchNumber = "AMX-2026-A1",
                        ManufacturingDate = today.AddMonths(-4),
                        ExpiryDate = today.AddMonths(14),
                        InitialQuantity = 200,
                        RemainingQuantity = 145,
                        UnitCost = 2.40m,
                        CreatedAt = now.AddDays(-12),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1002"].Id,
                        BatchNumber = "PCM-2026-B1",
                        ManufacturingDate = today.AddMonths(-8),
                        ExpiryDate = today.AddDays(18), // Near expiry
                        InitialQuantity = 150,
                        RemainingQuantity = 65,
                        UnitCost = 0.85m,
                        CreatedAt = now.AddDays(-12),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1002"].Id,
                        BatchNumber = "PCM-2026-B2",
                        ManufacturingDate = today.AddMonths(-2),
                        ExpiryDate = today.AddMonths(16),
                        InitialQuantity = 200,
                        RemainingQuantity = 180,
                        UnitCost = 0.85m,
                        CreatedAt = now.AddDays(-1),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1003"].Id,
                        BatchNumber = "IBU-2026-C1",
                        ManufacturingDate = today.AddMonths(-5),
                        ExpiryDate = today.AddMonths(10),
                        InitialQuantity = 120,
                        RemainingQuantity = 38, // Low stock (ReorderLevel = 60)
                        UnitCost = 1.40m,
                        CreatedAt = now.AddDays(-4),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1004"].Id,
                        BatchNumber = "ATV-2026-D1",
                        ManufacturingDate = today.AddMonths(-3),
                        ExpiryDate = today.AddMonths(18),
                        InitialQuantity = 150,
                        RemainingQuantity = 112,
                        UnitCost = 3.20m,
                        CreatedAt = now.AddDays(-8),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1005"].Id,
                        BatchNumber = "MET-2025-E0",
                        ManufacturingDate = today.AddMonths(-18),
                        ExpiryDate = today.AddDays(-14), // Expired
                        InitialQuantity = 80,
                        RemainingQuantity = 18,
                        UnitCost = 1.60m,
                        CreatedAt = now.AddDays(-14),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1005"].Id,
                        BatchNumber = "MET-2026-E1",
                        ManufacturingDate = today.AddMonths(-2),
                        ExpiryDate = today.AddMonths(15),
                        InitialQuantity = 100,
                        RemainingQuantity = 84,
                        UnitCost = 1.60m,
                        CreatedAt = now.AddDays(-8),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1006"].Id,
                        BatchNumber = "SLB-2026-F1",
                        ManufacturingDate = today.AddMonths(-10),
                        ExpiryDate = today.AddDays(11), // Near expiry + low stock (ReorderLevel = 25)
                        InitialQuantity = 40,
                        RemainingQuantity = 16,
                        UnitCost = 8.50m,
                        CreatedAt = now.AddDays(-4),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1007"].Id,
                        BatchNumber = "AZM-2026-G1",
                        ManufacturingDate = today.AddMonths(-6),
                        ExpiryDate = today.AddMonths(8),
                        InitialQuantity = 60,
                        RemainingQuantity = 0, // Stocked out
                        UnitCost = 4.50m,
                        CreatedAt = now.AddDays(-12),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1008"].Id,
                        BatchNumber = "VTD-2026-H1",
                        ManufacturingDate = today.AddMonths(-1),
                        ExpiryDate = today.AddMonths(22),
                        InitialQuantity = 220,
                        RemainingQuantity = 195,
                        UnitCost = 1.90m,
                        CreatedAt = now.AddDays(-1),
                        CreatedBy = createdById
                    }
                };

                await context.Batches.AddRangeAsync(batches);
                await context.SaveChangesAsync();
            }

            var batchMap = await context.Batches
                .Where(b => !b.IsDeleted)
                .ToDictionaryAsync(b => b.BatchNumber, b => b);

            // 6. StockTransactions (anchored in the recent days of the current month for chart & intelligence data)
            if (!await context.StockTransactions.AnyAsync() && batchMap.Count > 0)
            {
                DateTime DayInMonth(int daysBack, int hour)
                {
                    var candidate = now.AddDays(-daysBack);
                    if (candidate.Month != now.Month || candidate.Year != now.Year)
                    {
                        candidate = new DateTime(now.Year, now.Month, 1, hour, 0, 0, DateTimeKind.Utc);
                    }
                    else
                    {
                        candidate = new DateTime(candidate.Year, candidate.Month, candidate.Day, hour, 0, 0, DateTimeKind.Utc);
                    }
                    return candidate;
                }

                var transactions = new List<StockTransaction>
                {
                    new()
                    {
                        MedicineId = medicineMap["MED-1001"].Id,
                        BatchId = batchMap["AMX-2026-A1"].Id,
                        TransactionType = StockTransactionType.StockIn,
                        Quantity = 200,
                        PreviousQuantity = 0,
                        NewQuantity = 200,
                        Reason = "Initial batch intake from PO-2026-1001",
                        IsAdminOverride = false,
                        CreatedAt = DayInMonth(4, 9),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1001"].Id,
                        BatchId = batchMap["AMX-2026-A1"].Id,
                        TransactionType = StockTransactionType.StockOut,
                        Quantity = 55,
                        PreviousQuantity = 200,
                        NewQuantity = 145,
                        Reason = "Outpatient prescription dispensing",
                        IsAdminOverride = false,
                        CreatedAt = DayInMonth(3, 14),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1002"].Id,
                        BatchId = batchMap["PCM-2026-B1"].Id,
                        TransactionType = StockTransactionType.StockIn,
                        Quantity = 150,
                        PreviousQuantity = 0,
                        NewQuantity = 150,
                        Reason = "Batch intake from PO-2026-1001",
                        IsAdminOverride = false,
                        CreatedAt = DayInMonth(4, 10),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1002"].Id,
                        BatchId = batchMap["PCM-2026-B1"].Id,
                        TransactionType = StockTransactionType.StockOut,
                        Quantity = 85,
                        PreviousQuantity = 150,
                        NewQuantity = 65,
                        Reason = "Retail counter & ward dispensing",
                        IsAdminOverride = false,
                        CreatedAt = DayInMonth(2, 11),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1003"].Id,
                        BatchId = batchMap["IBU-2026-C1"].Id,
                        TransactionType = StockTransactionType.StockIn,
                        Quantity = 120,
                        PreviousQuantity = 0,
                        NewQuantity = 120,
                        Reason = "Batch intake from PO-2026-1003",
                        IsAdminOverride = false,
                        CreatedAt = DayInMonth(3, 10),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1003"].Id,
                        BatchId = batchMap["IBU-2026-C1"].Id,
                        TransactionType = StockTransactionType.StockOut,
                        Quantity = 82,
                        PreviousQuantity = 120,
                        NewQuantity = 38,
                        Reason = "High demand clinic dispensing",
                        IsAdminOverride = false,
                        CreatedAt = DayInMonth(1, 15),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1004"].Id,
                        BatchId = batchMap["ATV-2026-D1"].Id,
                        TransactionType = StockTransactionType.StockOut,
                        Quantity = 38,
                        PreviousQuantity = 150,
                        NewQuantity = 112,
                        Reason = "Chronic care monthly refills",
                        IsAdminOverride = false,
                        CreatedAt = DayInMonth(2, 16),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1005"].Id,
                        BatchId = batchMap["MET-2026-E1"].Id,
                        TransactionType = StockTransactionType.Adjustment,
                        Quantity = 16,
                        PreviousQuantity = 100,
                        NewQuantity = 84,
                        Reason = "Cycle count reconciliation adjustment",
                        IsAdminOverride = true,
                        CreatedAt = DayInMonth(1, 12),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1006"].Id,
                        BatchId = batchMap["SLB-2026-F1"].Id,
                        TransactionType = StockTransactionType.StockOut,
                        Quantity = 24,
                        PreviousQuantity = 40,
                        NewQuantity = 16,
                        Reason = "Respiratory clinic prescriptions",
                        IsAdminOverride = false,
                        CreatedAt = DayInMonth(1, 17),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1007"].Id,
                        BatchId = batchMap["AZM-2026-G1"].Id,
                        TransactionType = StockTransactionType.StockOut,
                        Quantity = 60,
                        PreviousQuantity = 60,
                        NewQuantity = 0,
                        Reason = "Completed antibiotic course orders",
                        IsAdminOverride = false,
                        CreatedAt = DayInMonth(0, 10),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1008"].Id,
                        BatchId = batchMap["VTD-2026-H1"].Id,
                        TransactionType = StockTransactionType.StockIn,
                        Quantity = 220,
                        PreviousQuantity = 0,
                        NewQuantity = 220,
                        Reason = "Batch intake from PO-2026-1004",
                        IsAdminOverride = false,
                        CreatedAt = DayInMonth(1, 9),
                        CreatedBy = createdById
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1008"].Id,
                        BatchId = batchMap["VTD-2026-H1"].Id,
                        TransactionType = StockTransactionType.StockOut,
                        Quantity = 25,
                        PreviousQuantity = 220,
                        NewQuantity = 195,
                        Reason = "Daily supplement sales",
                        IsAdminOverride = false,
                        CreatedAt = DayInMonth(0, 13),
                        CreatedBy = createdById
                    }
                };

                await context.StockTransactions.AddRangeAsync(transactions);
                await context.SaveChangesAsync();
            }

            // 7. Alerts
            if (!await context.Alerts.AnyAsync() && batchMap.Count > 0)
            {
                var alerts = new List<Alert>
                {
                    new()
                    {
                        MedicineId = medicineMap["MED-1005"].Id,
                        BatchId = batchMap["MET-2025-E0"].Id,
                        AlertType = AlertType.Expired,
                        Message = $"Batch MET-2025-E0 of Metformin 850mg expired on {today.AddDays(-14):yyyy-MM-dd} with 18 units remaining in stock.",
                        IsRead = false,
                        IsResolved = false,
                        CreatedAt = now.AddDays(-2),
                        CreatedBy = "System"
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1006"].Id,
                        BatchId = batchMap["SLB-2026-F1"].Id,
                        AlertType = AlertType.NearExpiry,
                        Message = $"Batch SLB-2026-F1 of Salbutamol Inhaler 100mcg is expiring in 11 days on {today.AddDays(11):yyyy-MM-dd} with 16 units remaining in stock.",
                        IsRead = false,
                        IsResolved = false,
                        CreatedAt = now.AddDays(-1),
                        CreatedBy = "System"
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1002"].Id,
                        BatchId = batchMap["PCM-2026-B1"].Id,
                        AlertType = AlertType.NearExpiry,
                        Message = $"Batch PCM-2026-B1 of Paracetamol 500mg is expiring in 18 days on {today.AddDays(18):yyyy-MM-dd} with 65 units remaining in stock.",
                        IsRead = true,
                        IsResolved = false,
                        CreatedAt = now.AddDays(-1),
                        CreatedBy = "System"
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1003"].Id,
                        BatchId = batchMap["IBU-2026-C1"].Id,
                        AlertType = AlertType.LowStock,
                        Message = "Ibuprofen 400mg stock (38 units) has fallen below reorder level (60 units).",
                        IsRead = false,
                        IsResolved = false,
                        CreatedAt = now.AddHours(-12),
                        CreatedBy = "System"
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1007"].Id,
                        BatchId = batchMap["AZM-2026-G1"].Id,
                        AlertType = AlertType.StockOut,
                        Message = "Azithromycin 250mg (Batch AZM-2026-G1) is completely out of stock (0 units remaining).",
                        IsRead = false,
                        IsResolved = false,
                        CreatedAt = now.AddHours(-4),
                        CreatedBy = "System"
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1001"].Id,
                        BatchId = batchMap["AMX-2026-A1"].Id,
                        AlertType = AlertType.LowStock,
                        Message = "Amoxicillin 500mg low stock alert resolved after PO-2026-1001 intake.",
                        IsRead = true,
                        IsResolved = true,
                        ResolvedAt = now.AddDays(-4),
                        CreatedAt = now.AddDays(-10),
                        CreatedBy = "System"
                    }
                };

                await context.Alerts.AddRangeAsync(alerts);
                await context.SaveChangesAsync();
            }

            // 8. PredictionResults
            if (!await context.PredictionResults.AnyAsync() && batchMap.Count > 0)
            {
                var predictions = new List<PredictionResult>
                {
                    new()
                    {
                        MedicineId = medicineMap["MED-1007"].Id,
                        BatchId = batchMap["AZM-2026-G1"].Id,
                        AverageDailyConsumption = 15.00m,
                        EstimatedDaysRemaining = 0.00m,
                        PredictionScore = 1.00m,
                        PredictionType = "Stock-Out",
                        Explanation = "The medicine currently has no remaining stock.",
                        PredictedAt = now.AddHours(-3)
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1003"].Id,
                        BatchId = batchMap["IBU-2026-C1"].Id,
                        AverageDailyConsumption = 27.33m,
                        EstimatedDaysRemaining = 1.39m,
                        PredictionScore = 0.90m,
                        PredictionType = "High Stock-Out Risk",
                        Explanation = "Based on recent consumption, the medicine may run out within approximately 1.4 days.",
                        PredictedAt = now.AddHours(-5)
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1006"].Id,
                        BatchId = batchMap["SLB-2026-F1"].Id,
                        AverageDailyConsumption = 8.00m,
                        EstimatedDaysRemaining = 2.00m,
                        PredictionScore = 0.90m,
                        PredictionType = "High Stock-Out Risk",
                        Explanation = "Based on recent consumption, the medicine may run out within approximately 2.0 days.",
                        PredictedAt = now.AddHours(-6)
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1002"].Id,
                        BatchId = batchMap["PCM-2026-B1"].Id,
                        AverageDailyConsumption = 17.00m,
                        EstimatedDaysRemaining = 3.82m,
                        PredictionScore = 0.70m,
                        PredictionType = "Medium Stock-Out Risk",
                        Explanation = "Based on recent consumption, the medicine may run out within approximately 3.8 days.",
                        PredictedAt = now.AddHours(-8)
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1001"].Id,
                        BatchId = batchMap["AMX-2026-A1"].Id,
                        AverageDailyConsumption = 11.00m,
                        EstimatedDaysRemaining = 13.18m,
                        PredictionScore = 0.30m,
                        PredictionType = "Low Stock-Out Risk",
                        Explanation = "Based on recent consumption, approximately 13.2 days of stock remain.",
                        PredictedAt = now.AddHours(-10)
                    },
                    new()
                    {
                        MedicineId = medicineMap["MED-1004"].Id,
                        BatchId = batchMap["ATV-2026-D1"].Id,
                        AverageDailyConsumption = 7.60m,
                        EstimatedDaysRemaining = 14.74m,
                        PredictionScore = 0.30m,
                        PredictionType = "Low Stock-Out Risk",
                        Explanation = "Based on recent consumption, approximately 14.7 days of stock remain.",
                        PredictedAt = now.AddHours(-12)
                    }
                };

                await context.PredictionResults.AddRangeAsync(predictions);
                await context.SaveChangesAsync();
            }

            // 9. AuditLogs
            if (!await context.AuditLogs.AnyAsync() && medicineMap.Count > 0)
            {
                var firstCategoryId = categoryMap.Values.FirstOrDefault();
                var firstSupplierId = supplierMap.Values.FirstOrDefault();
                var firstPurchaseId = await context.Purchases
                    .Where(p => !p.IsDeleted)
                    .Select(p => (int?)p.Id)
                    .FirstOrDefaultAsync();

                var auditLogs = new List<AuditLog>
                {
                    new()
                    {
                        UserId = adminUserId,
                        CategoryId = firstCategoryId == 0 ? null : firstCategoryId,
                        Action = "SEED",
                        EntityName = "Category",
                        EntityId = firstCategoryId == 0 ? null : firstCategoryId.ToString(),
                        NewValues = "Seeded initial pharmacy medicine categories.",
                        CreatedAt = now.AddDays(-12)
                    },
                    new()
                    {
                        UserId = adminUserId,
                        SupplierId = firstSupplierId == 0 ? null : firstSupplierId,
                        Action = "SEED",
                        EntityName = "Supplier",
                        EntityId = firstSupplierId == 0 ? null : firstSupplierId.ToString(),
                        NewValues = "Seeded initial pharmaceutical suppliers.",
                        CreatedAt = now.AddDays(-12)
                    },
                    new()
                    {
                        UserId = adminUserId,
                        MedicineId = medicineMap["MED-1001"].Id,
                        BatchId = batchMap["AMX-2026-A1"].Id,
                        Action = "CREATE",
                        EntityName = "Batch",
                        EntityId = batchMap["AMX-2026-A1"].Id.ToString(),
                        NewValues = "Created batch AMX-2026-A1 for Amoxicillin 500mg.",
                        CreatedAt = now.AddDays(-12)
                    },
                    new()
                    {
                        UserId = adminUserId,
                        PurchaseId = firstPurchaseId,
                        Action = "CREATE",
                        EntityName = "Purchase",
                        EntityId = firstPurchaseId?.ToString(),
                        NewValues = "Recorded initial purchase order PO-2026-1001.",
                        CreatedAt = now.AddDays(-12)
                    }
                };

                await context.AuditLogs.AddRangeAsync(auditLogs);
                await context.SaveChangesAsync();
            }
        }
    }
}
