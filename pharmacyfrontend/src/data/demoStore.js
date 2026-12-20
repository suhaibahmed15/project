import { DEMO_DATA_KEY, getActiveDemoUser } from "../utils/authSession.js";
import { createInitialDemoDataset } from "./demoData.js";

function createApiError(status, message) {
  const err = new Error(message);
  err.response = {
    status,
    data: { message }
  };
  return err;
}

function getDemoState() {
  try {
    const raw = localStorage.getItem(DEMO_DATA_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // Fall back to fresh dataset
  }
  const initial = createInitialDemoDataset();
  saveDemoState(initial);
  return initial;
}

function saveDemoState(state) {
  localStorage.setItem(DEMO_DATA_KEY, JSON.stringify(state));
}

export function resetDemoStore() {
  const initial = createInitialDemoDataset();
  saveDemoState(initial);
  return initial;
}

function requireDemoUser() {
  const user = getActiveDemoUser();
  if (!user) {
    throw createApiError(401, "Demo session is not active.");
  }
  return user;
}

function requireAdmin() {
  const user = requireDemoUser();
  if (Number(user.roleId) !== 1) {
    throw createApiError(403, "Forbidden: Admin privileges are required for this action.");
  }
  return user;
}

function requireManagerOrAdmin() {
  const user = requireDemoUser();
  if (![1, 2].includes(Number(user.roleId))) {
    throw createApiError(403, "Forbidden: Admin or Store Manager privileges are required.");
  }
  return user;
}

function nextId(items) {
  return items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
}

function resolveMedicineStock(state, medicineId) {
  return state.batches
    .filter((b) => !b.isDeleted && b.medicineId === medicineId)
    .reduce((sum, b) => sum + (Number(b.remainingQuantity) || 0), 0);
}

function enrichMedicine(state, med) {
  const category = state.categories.find((c) => !c.isDeleted && c.id === med.categoryId);
  return {
    ...med,
    categoryName: category?.name || "—",
    currentStock: resolveMedicineStock(state, med.id)
  };
}

function enrichBatch(state, batch) {
  const med = state.medicines.find((m) => !m.isDeleted && m.id === batch.medicineId);
  return {
    ...batch,
    medicineName: med?.name || `Medicine #${batch.medicineId}`
  };
}

function enrichPurchase(state, purchase) {
  const supplier = state.suppliers.find((s) => s.id === purchase.supplierId);
  return {
    ...purchase,
    supplierName: supplier?.name || `Supplier #${purchase.supplierId}`,
    purchaseItems: (purchase.purchaseItems || []).map((item) => {
      const med = state.medicines.find((m) => m.id === item.medicineId);
      return {
        ...item,
        medicineName: med?.name || `Medicine #${item.medicineId}`,
        medicineCode: med?.medicineCode || ""
      };
    })
  };
}

function enrichAlert(state, alert) {
  const med = state.medicines.find((m) => m.id === alert.medicineId);
  const batch = state.batches.find((b) => b.id === alert.batchId);
  return {
    ...alert,
    medicineName: med?.name || `Medicine #${alert.medicineId}`,
    batchNumber: batch?.batchNumber || null
  };
}

function paginateAndSort(list, params = {}, sortResolver) {
  const page = Math.max(1, Number(params?.page) || 1);
  let pageSize = Number(params?.pageSize) || 10;
  if (pageSize < 1) pageSize = 10;
  if (pageSize > 100) pageSize = 100;

  const sortBy = String(params?.sortBy || "name").trim().toLowerCase();
  const desc = String(params?.sortDirection || "asc").toLowerCase() === "desc";

  const sorted = [...list].sort((a, b) => {
    const valA = sortResolver(a, sortBy);
    const valB = sortResolver(b, sortBy);
    if (valA < valB) return desc ? 1 : -1;
    if (valA > valB) return desc ? -1 : 1;
    return 0;
  });

  const totalCount = sorted.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const start = (page - 1) * pageSize;
  const items = sorted.slice(start, start + pageSize);

  return {
    items,
    totalCount,
    page,
    pageSize,
    totalPages
  };
}

function runExpiryScanInternal(state) {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const threshold = new Date(today);
  threshold.setUTCDate(threshold.getUTCDate() + 30);

  let added = 0;

  state.batches
    .filter((b) => !b.isDeleted && b.remainingQuantity > 0)
    .forEach((batch) => {
      const exp = new Date(batch.expiryDate);
      exp.setUTCHours(0, 0, 0, 0);
      if (exp > threshold) return;

      const med = state.medicines.find((m) => m.id === batch.medicineId);
      const medName = med?.name || `Medicine #${batch.medicineId}`;
      const isExpired = exp < today;

      if (isExpired) {
        state.alerts
          .filter((a) => a.batchId === batch.id && a.alertType === "Near Expiry" && !a.isResolved)
          .forEach((a) => {
            a.isResolved = true;
            a.resolvedAt = new Date().toISOString();
          });

        const hasExpired = state.alerts.some(
          (a) => a.batchId === batch.id && a.alertType === "Expired"
        );
        if (!hasExpired) {
          state.alerts.unshift({
            id: nextId(state.alerts),
            medicineId: batch.medicineId,
            batchId: batch.id,
            alertType: "Expired",
            message: `Batch ${batch.batchNumber} of ${medName} expired on ${batch.expiryDate.slice(0, 10)} with ${batch.remainingQuantity} units remaining in stock.`,
            isRead: false,
            isResolved: false,
            resolvedAt: null,
            createdAt: new Date().toISOString(),
            createdBy: "System"
          });
          added += 1;
        }
      } else {
        const hasNear = state.alerts.some(
          (a) => a.batchId === batch.id && a.alertType === "Near Expiry"
        );
        if (!hasNear) {
          const daysLeft = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
          state.alerts.unshift({
            id: nextId(state.alerts),
            medicineId: batch.medicineId,
            batchId: batch.id,
            alertType: "Near Expiry",
            message: `Batch ${batch.batchNumber} of ${medName} is expiring in ${daysLeft} day(s) with ${batch.remainingQuantity} units remaining in stock.`,
            isRead: false,
            isResolved: false,
            resolvedAt: null,
            createdAt: new Date().toISOString(),
            createdBy: "System"
          });
          added += 1;
        }
      }
    });

  return added;
}

export const demoStore = {
  dashboard: {
    getSummary: async () => {
      requireDemoUser();
      const state = getDemoState();
      const activeMeds = state.medicines.filter((m) => !m.isDeleted);
      const activeCats = state.categories.filter((c) => !c.isDeleted);
      const activeSups = state.suppliers.filter((s) => !s.isDeleted);
      const activeBatches = state.batches.filter((b) => !b.isDeleted);
      const activePurchases = state.purchases.filter((p) => !p.isDeleted);

      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);
      const nearThreshold = new Date(today);
      nearThreshold.setUTCDate(nearThreshold.getUTCDate() + 30);

      const lowStockCount = activeMeds.filter(
        (m) => resolveMedicineStock(state, m.id) <= (m.reorderLevel || 0)
      ).length;

      const nearExpiryCount = activeBatches.filter((b) => {
        if (b.remainingQuantity <= 0) return false;
        const exp = new Date(b.expiryDate);
        exp.setUTCHours(0, 0, 0, 0);
        return exp >= today && exp <= nearThreshold;
      }).length;

      const expiredCount = activeBatches.filter((b) => {
        if (b.remainingQuantity <= 0) return false;
        const exp = new Date(b.expiryDate);
        exp.setUTCHours(0, 0, 0, 0);
        return exp < today;
      }).length;

      const unreadAlertsCount = state.alerts.filter(
        (a) => !a.isRead && !a.isResolved
      ).length;

      const totalPurchaseAmount = activePurchases.reduce(
        (sum, p) => sum + (Number(p.totalAmount) || 0),
        0
      );

      const totalStockValue = activeBatches
        .filter((b) => b.remainingQuantity > 0)
        .reduce((sum, b) => sum + Number(b.remainingQuantity) * Number(b.unitCost || 0), 0);

      const totalStockUnits = activeBatches.reduce(
        (sum, b) => sum + (Number(b.remainingQuantity) || 0),
        0
      );

      return {
        data: {
          totalMedicines: activeMeds.length,
          totalCategories: activeCats.length,
          totalSuppliers: activeSups.length,
          totalBatches: activeBatches.length,
          lowStockCount,
          nearExpiryCount,
          expiredCount,
          unreadAlertsCount,
          totalPurchaseAmount: Number(totalPurchaseAmount.toFixed(2)),
          totalStockValue: Number(totalStockValue.toFixed(2)),
          totalStockUnits,
          stockLedgerData: state.stockLedgerChart || []
        }
      };
    }
  },

  medicines: {
    getAll: async (params = {}) => {
      requireDemoUser();
      const state = getDemoState();
      let list = state.medicines
        .filter((m) => !m.isDeleted)
        .map((m) => enrichMedicine(state, m));

      if (params?.search?.trim()) {
        const q = params.search.trim().toLowerCase();
        list = list.filter(
          (m) =>
            m.name.toLowerCase().includes(q) ||
            m.medicineCode.toLowerCase().includes(q) ||
            (m.genericName || "").toLowerCase().includes(q)
        );
      }
      if (params?.categoryId) {
        list = list.filter((m) => m.categoryId === Number(params.categoryId));
      }
      if (params?.isActive !== undefined && params?.isActive !== null && params?.isActive !== "") {
        const flag = params.isActive === true || params.isActive === "true";
        list = list.filter((m) => Boolean(m.isActive) === flag);
      }

      return {
        data: paginateAndSort(list, params, (item, sortBy) => {
          if (sortBy === "medicinecode") return item.medicineCode.toLowerCase();
          if (sortBy === "genericname") return (item.genericName || "").toLowerCase();
          if (sortBy === "reorderlevel") return Number(item.reorderLevel) || 0;
          if (sortBy === "currentstock") return Number(item.currentStock) || 0;
          return item.name.toLowerCase();
        })
      };
    },
    getById: async (id) => {
      requireDemoUser();
      const state = getDemoState();
      const med = state.medicines.find((m) => !m.isDeleted && m.id === Number(id));
      if (!med) throw createApiError(404, "Medicine not found.");
      return { data: enrichMedicine(state, med) };
    },
    create: async (dto) => {
      const user = requireDemoUser();
      const state = getDemoState();
      const code = String(dto.medicineCode || "").trim();
      if (state.medicines.some((m) => !m.isDeleted && m.medicineCode.toLowerCase() === code.toLowerCase())) {
        throw createApiError(409, "Medicine code already exists.");
      }
      const created = {
        id: nextId(state.medicines),
        medicineCode: code,
        name: String(dto.name || "").trim(),
        genericName: dto.genericName?.trim() || null,
        description: dto.description?.trim() || null,
        categoryId: Number(dto.categoryId),
        reorderLevel: Number(dto.reorderLevel) || 0,
        isActive: true,
        isDeleted: false,
        createdAt: new Date().toISOString(),
        createdBy: String(user.userId)
      };
      state.medicines.push(created);
      saveDemoState(state);
      return { data: enrichMedicine(state, created) };
    },
    update: async (id, dto) => {
      const user = requireDemoUser();
      const state = getDemoState();
      const med = state.medicines.find((m) => !m.isDeleted && m.id === Number(id));
      if (!med) throw createApiError(404, "Medicine not found.");

      const code = String(dto.medicineCode || "").trim();
      if (
        state.medicines.some(
          (m) => !m.isDeleted && m.id !== Number(id) && m.medicineCode.toLowerCase() === code.toLowerCase()
        )
      ) {
        throw createApiError(409, "Medicine code already exists.");
      }

      med.medicineCode = code;
      med.name = String(dto.name || "").trim();
      med.genericName = dto.genericName?.trim() || null;
      med.description = dto.description?.trim() || null;
      med.categoryId = Number(dto.categoryId);
      med.reorderLevel = Number(dto.reorderLevel) || 0;
      med.isActive = Boolean(dto.isActive);
      med.updatedAt = new Date().toISOString();
      med.updatedBy = String(user.userId);
      saveDemoState(state);
      return { data: enrichMedicine(state, med) };
    },
    delete: async (id) => {
      requireAdmin();
      const state = getDemoState();
      const med = state.medicines.find((m) => !m.isDeleted && m.id === Number(id));
      if (!med) throw createApiError(404, "Medicine not found.");
      med.isDeleted = true;
      med.isActive = false;
      med.updatedAt = new Date().toISOString();
      saveDemoState(state);
      return { data: { message: "Medicine deleted successfully." } };
    }
  },

  categories: {
    getAll: async (params = {}) => {
      requireDemoUser();
      const state = getDemoState();
      let list = state.categories.filter((c) => !c.isDeleted);

      if (params?.search?.trim()) {
        const q = params.search.trim().toLowerCase();
        list = list.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            (c.description || "").toLowerCase().includes(q)
        );
      }
      if (params?.isActive !== undefined && params?.isActive !== null && params?.isActive !== "") {
        const flag = params.isActive === true || params.isActive === "true";
        list = list.filter((c) => Boolean(c.isActive) === flag);
      }

      return {
        data: paginateAndSort(list, params, (item, sortBy) => {
          if (sortBy === "id") return item.id;
          if (sortBy === "createdat") return new Date(item.createdAt).getTime();
          if (sortBy === "description") return (item.description || "").toLowerCase();
          if (sortBy === "isactive") return item.isActive ? 1 : 0;
          return item.name.toLowerCase();
        })
      };
    },
    getById: async (id) => {
      requireDemoUser();
      const state = getDemoState();
      const cat = state.categories.find((c) => !c.isDeleted && c.id === Number(id));
      if (!cat) throw createApiError(404, "Category not found.");
      return { data: cat };
    },
    create: async (dto) => {
      const user = requireDemoUser();
      const state = getDemoState();
      const name = String(dto.name || "").trim();
      if (state.categories.some((c) => !c.isDeleted && c.name.toLowerCase() === name.toLowerCase())) {
        throw createApiError(409, "Category already exists.");
      }
      const created = {
        id: nextId(state.categories),
        name,
        description: dto.description?.trim() || null,
        isActive: true,
        isDeleted: false,
        createdAt: new Date().toISOString(),
        createdBy: String(user.userId)
      };
      state.categories.push(created);
      saveDemoState(state);
      return { data: created };
    },
    update: async (id, dto) => {
      const user = requireDemoUser();
      const state = getDemoState();
      const cat = state.categories.find((c) => !c.isDeleted && c.id === Number(id));
      if (!cat) throw createApiError(404, "Category not found.");
      const name = String(dto.name || "").trim();
      if (
        state.categories.some(
          (c) => !c.isDeleted && c.id !== Number(id) && c.name.toLowerCase() === name.toLowerCase()
        )
      ) {
        throw createApiError(409, "Category already exists.");
      }
      cat.name = name;
      cat.description = dto.description?.trim() || null;
      cat.isActive = Boolean(dto.isActive);
      cat.updatedAt = new Date().toISOString();
      cat.updatedBy = String(user.userId);
      saveDemoState(state);
      return { data: cat };
    },
    delete: async (id) => {
      requireAdmin();
      const state = getDemoState();
      const cat = state.categories.find((c) => !c.isDeleted && c.id === Number(id));
      if (!cat) throw createApiError(404, "Category not found.");
      cat.isDeleted = true;
      cat.isActive = false;
      cat.updatedAt = new Date().toISOString();
      saveDemoState(state);
      return { data: { message: "Category deleted successfully." } };
    }
  },

  suppliers: {
    getAll: async (params = {}) => {
      requireDemoUser();
      const state = getDemoState();
      let list = state.suppliers.filter((s) => !s.isDeleted);

      if (params?.search?.trim()) {
        const q = params.search.trim().toLowerCase();
        list = list.filter(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            (s.contactPerson || "").toLowerCase().includes(q) ||
            (s.phone || "").toLowerCase().includes(q) ||
            (s.email || "").toLowerCase().includes(q) ||
            (s.address || "").toLowerCase().includes(q)
        );
      }
      if (params?.isActive !== undefined && params?.isActive !== null && params?.isActive !== "") {
        const flag = params.isActive === true || params.isActive === "true";
        list = list.filter((s) => Boolean(s.isActive) === flag);
      }

      return {
        data: paginateAndSort(list, params, (item, sortBy) => {
          if (sortBy === "id") return item.id;
          if (sortBy === "contactperson") return (item.contactPerson || "").toLowerCase();
          if (sortBy === "phone") return (item.phone || "").toLowerCase();
          if (sortBy === "email") return (item.email || "").toLowerCase();
          if (sortBy === "address") return (item.address || "").toLowerCase();
          if (sortBy === "isactive") return item.isActive ? 1 : 0;
          if (sortBy === "createdat") return new Date(item.createdAt).getTime();
          return item.name.toLowerCase();
        })
      };
    },
    getById: async (id) => {
      requireDemoUser();
      const state = getDemoState();
      const sup = state.suppliers.find((s) => !s.isDeleted && s.id === Number(id));
      if (!sup) throw createApiError(404, "Supplier not found.");
      return { data: sup };
    },
    create: async (dto) => {
      const user = requireManagerOrAdmin();
      const state = getDemoState();
      const name = String(dto.name || "").trim();
      if (state.suppliers.some((s) => !s.isDeleted && s.name.toLowerCase() === name.toLowerCase())) {
        throw createApiError(409, "Supplier already exists.");
      }
      const created = {
        id: nextId(state.suppliers),
        name,
        contactPerson: dto.contactPerson?.trim() || null,
        phone: dto.phone?.trim() || null,
        email: dto.email?.trim() || null,
        address: dto.address?.trim() || null,
        isActive: true,
        isDeleted: false,
        createdAt: new Date().toISOString(),
        createdBy: String(user.userId)
      };
      state.suppliers.push(created);
      saveDemoState(state);
      return { data: created };
    },
    update: async (id, dto) => {
      const user = requireManagerOrAdmin();
      const state = getDemoState();
      const sup = state.suppliers.find((s) => !s.isDeleted && s.id === Number(id));
      if (!sup) throw createApiError(404, "Supplier not found.");
      sup.name = String(dto.name || "").trim();
      sup.contactPerson = dto.contactPerson?.trim() || null;
      sup.phone = dto.phone?.trim() || null;
      sup.email = dto.email?.trim() || null;
      sup.address = dto.address?.trim() || null;
      sup.isActive = Boolean(dto.isActive);
      sup.updatedAt = new Date().toISOString();
      sup.updatedBy = String(user.userId);
      saveDemoState(state);
      return { data: true };
    },
    delete: async (id) => {
      requireAdmin();
      const state = getDemoState();
      const sup = state.suppliers.find((s) => !s.isDeleted && s.id === Number(id));
      if (!sup) throw createApiError(404, "Supplier not found.");
      sup.isDeleted = true;
      sup.isActive = false;
      sup.updatedAt = new Date().toISOString();
      saveDemoState(state);
      return { data: { message: "Supplier deleted successfully." } };
    }
  },

  batches: {
    getAll: async () => {
      requireDemoUser();
      const state = getDemoState();
      const list = state.batches
        .filter((b) => !b.isDeleted)
        .sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate))
        .map((b) => enrichBatch(state, b));
      return { data: list };
    },
    getById: async (id) => {
      requireDemoUser();
      const state = getDemoState();
      const batch = state.batches.find((b) => !b.isDeleted && b.id === Number(id));
      if (!batch) throw createApiError(404, "Batch not found.");
      return { data: enrichBatch(state, batch) };
    },
    getByMedicine: async (medicineId) => {
      requireDemoUser();
      const state = getDemoState();
      const list = state.batches
        .filter((b) => !b.isDeleted && b.medicineId === Number(medicineId))
        .sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate))
        .map((b) => enrichBatch(state, b));
      return { data: list };
    },
    create: async (dto) => {
      const user = requireDemoUser();
      const state = getDemoState();
      if (new Date(dto.expiryDate) <= new Date(dto.manufacturingDate)) {
        throw createApiError(400, "Expiry date must be after manufacturing date.");
      }
      if (Number(dto.initialQuantity) <= 0) {
        throw createApiError(400, "Initial quantity must be greater than zero.");
      }
      const exists = state.batches.some(
        (b) =>
          !b.isDeleted &&
          b.medicineId === Number(dto.medicineId) &&
          b.batchNumber.toLowerCase() === String(dto.batchNumber || "").trim().toLowerCase()
      );
      if (exists) {
        throw createApiError(409, "Batch number already exists for this medicine.");
      }

      const created = {
        id: nextId(state.batches),
        medicineId: Number(dto.medicineId),
        batchNumber: String(dto.batchNumber || "").trim(),
        manufacturingDate: dto.manufacturingDate,
        expiryDate: dto.expiryDate,
        initialQuantity: Number(dto.initialQuantity),
        remainingQuantity: Number(dto.initialQuantity),
        unitCost: Number(dto.unitCost) || 0,
        isDeleted: false,
        createdAt: new Date().toISOString(),
        createdBy: String(user.userId)
      };
      state.batches.push(created);
      runExpiryScanInternal(state);
      saveDemoState(state);
      return { data: enrichBatch(state, created) };
    },
    update: async (id, dto) => {
      const user = requireDemoUser();
      const state = getDemoState();
      const batch = state.batches.find((b) => !b.isDeleted && b.id === Number(id));
      if (!batch) throw createApiError(404, "Batch not found.");
      if (new Date(dto.expiryDate) <= new Date(dto.manufacturingDate)) {
        throw createApiError(400, "Expiry date must be after manufacturing date.");
      }
      batch.batchNumber = String(dto.batchNumber || "").trim();
      batch.manufacturingDate = dto.manufacturingDate;
      batch.expiryDate = dto.expiryDate;
      batch.unitCost = Number(dto.unitCost) || 0;
      batch.updatedAt = new Date().toISOString();
      batch.updatedBy = String(user.userId);
      runExpiryScanInternal(state);
      saveDemoState(state);
      return { data: enrichBatch(state, batch) };
    },
    delete: async (id) => {
      requireAdmin();
      const state = getDemoState();
      const batch = state.batches.find((b) => !b.isDeleted && b.id === Number(id));
      if (!batch) throw createApiError(404, "Batch not found.");
      batch.isDeleted = true;
      batch.updatedAt = new Date().toISOString();
      saveDemoState(state);
      return { data: { message: "Batch deleted successfully." } };
    }
  },

  purchases: {
    getAll: async () => {
      requireDemoUser();
      const state = getDemoState();
      const list = state.purchases
        .filter((p) => !p.isDeleted)
        .sort((a, b) => new Date(b.purchaseDate) - new Date(a.purchaseDate))
        .map((p) => enrichPurchase(state, p));
      return { data: list };
    },
    getById: async (id) => {
      requireDemoUser();
      const state = getDemoState();
      const purchase = state.purchases.find((p) => !p.isDeleted && p.id === Number(id));
      if (!purchase) throw createApiError(404, "Purchase not found.");
      return { data: enrichPurchase(state, purchase) };
    },
    create: async (dto) => {
      const user = requireManagerOrAdmin();
      const state = getDemoState();
      if (!dto.purchaseItems || dto.purchaseItems.length === 0) {
        throw createApiError(400, "Purchase must contain at least one item.");
      }
      const poNum = String(dto.purchaseNumber || "").trim();
      if (state.purchases.some((p) => !p.isDeleted && p.purchaseNumber.toLowerCase() === poNum.toLowerCase())) {
        throw createApiError(409, "Purchase number already exists.");
      }
      const items = dto.purchaseItems.map((it) => {
        const qty = Number(it.quantity);
        const price = Number(it.unitPrice);
        if (qty <= 0) throw createApiError(400, "Quantity must be greater than zero.");
        if (price < 0) throw createApiError(400, "Unit price cannot be negative.");
        return {
          medicineId: Number(it.medicineId),
          quantity: qty,
          unitPrice: price,
          totalPrice: qty * price
        };
      });
      const created = {
        id: nextId(state.purchases),
        purchaseNumber: poNum,
        supplierId: Number(dto.supplierId),
        purchaseDate: dto.purchaseDate || new Date().toISOString(),
        totalAmount: items.reduce((s, it) => s + it.totalPrice, 0),
        notes: dto.notes?.trim() || null,
        isDeleted: false,
        createdAt: new Date().toISOString(),
        createdBy: String(user.userId),
        purchaseItems: items
      };
      state.purchases.push(created);
      saveDemoState(state);
      return { data: enrichPurchase(state, created) };
    },
    delete: async (id) => {
      requireAdmin();
      const state = getDemoState();
      const purchase = state.purchases.find((p) => !p.isDeleted && p.id === Number(id));
      if (!purchase) throw createApiError(404, "Purchase not found.");
      purchase.isDeleted = true;
      purchase.updatedAt = new Date().toISOString();
      saveDemoState(state);
      return { data: { message: "Purchase deleted successfully." } };
    }
  },

  stockTransactions: {
    getAll: async () => {
      requireDemoUser();
      const state = getDemoState();
      const list = [...state.stockTransactions].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
      return { data: list };
    },
    getById: async (id) => {
      requireDemoUser();
      const state = getDemoState();
      const tx = state.stockTransactions.find((t) => t.id === Number(id));
      if (!tx) throw createApiError(404, "Stock transaction not found.");
      return { data: tx };
    },
    create: async (dto) => {
      const user = requireDemoUser();
      const state = getDemoState();
      const qty = Number(dto.quantity);
      if (!qty || qty <= 0) {
        throw createApiError(400, "Quantity must be greater than zero.");
      }

      const batch = state.batches.find((b) => !b.isDeleted && b.id === Number(dto.batchId));
      if (!batch) {
        throw createApiError(404, "Batch not found.");
      }

      const normType = String(dto.transactionType || "").toLowerCase().replace(/[\s_-]+/g, "");
      const isStockIn = normType === "stockin" || normType === "1";
      const isStockOut = normType === "stockout" || normType === "2";
      const isAdjustment = normType === "adjustment" || normType === "3";

      if (isAdjustment && (!dto.isAdminOverride || Number(user.roleId) !== 1)) {
        throw createApiError(403, "Adjustment requires admin override.");
      }

      const previousQuantity = Number(batch.remainingQuantity) || 0;
      let newQuantity = previousQuantity;
      let label;

      if (isStockIn) {
        newQuantity = previousQuantity + qty;
        label = "Stock In";
      } else if (isStockOut) {
        newQuantity = previousQuantity - qty;
        if (newQuantity < 0) {
          throw createApiError(400, "Insufficient stock.");
        }
        label = "Stock Out";
      } else if (isAdjustment) {
        newQuantity = qty;
        label = "Adjustment";
      } else {
        label = "Transfer";
      }

      batch.remainingQuantity = newQuantity;

      const created = {
        id: nextId(state.stockTransactions),
        medicineId: batch.medicineId,
        batchId: batch.id,
        transactionType: label,
        quantity: qty,
        previousQuantity,
        newQuantity,
        reason: dto.reason?.trim() || null,
        isAdminOverride: Boolean(dto.isAdminOverride),
        createdAt: new Date().toISOString(),
        createdBy: String(user.userId),
        createdByName: user.fullName,
        userFullName: user.fullName
      };

      state.stockTransactions.unshift(created);

      // Update chart activity locally
      if (Array.isArray(state.stockLedgerChart) && state.stockLedgerChart.length > 0) {
        const latestBar = state.stockLedgerChart[state.stockLedgerChart.length - 1];
        if (isStockIn) latestBar.stockIn += qty;
        else if (isStockOut) latestBar.stockOut += qty;
        else latestBar.adjustments += qty;
        latestBar.totalTransactions += 1;
      }

      saveDemoState(state);
      return { data: created };
    }
  },

  alerts: {
    getAll: async () => {
      requireDemoUser();
      const state = getDemoState();
      const list = [...state.alerts]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .map((a) => enrichAlert(state, a));
      return { data: list };
    },
    getById: async (id) => {
      requireDemoUser();
      const state = getDemoState();
      const alert = state.alerts.find((a) => a.id === Number(id));
      if (!alert) throw createApiError(404, "Alert not found.");
      return { data: enrichAlert(state, alert) };
    },
    markAsRead: async (id) => {
      requireDemoUser();
      const state = getDemoState();
      const alert = state.alerts.find((a) => a.id === Number(id));
      if (!alert) throw createApiError(404, "Alert not found.");
      alert.isRead = true;
      saveDemoState(state);
      return { data: { message: "Alert marked as read." } };
    },
    resolve: async (id) => {
      requireDemoUser();
      const state = getDemoState();
      const alert = state.alerts.find((a) => a.id === Number(id));
      if (!alert) throw createApiError(404, "Alert not found.");
      alert.isResolved = true;
      alert.isRead = true;
      alert.resolvedAt = new Date().toISOString();
      saveDemoState(state);
      return { data: { message: "Alert resolved successfully." } };
    },
    create: async (dto) => {
      const user = requireDemoUser();
      const state = getDemoState();
      const typeMap = { 1: "Low Stock", 2: "Near Expiry", 3: "Expired", 4: "Stock Out" };
      const alertType = typeMap[Number(dto.alertType)] || dto.alertType || "Low Stock";
      const created = {
        id: nextId(state.alerts),
        medicineId: Number(dto.medicineId),
        batchId: dto.batchId ? Number(dto.batchId) : null,
        alertType,
        message: String(dto.message || "").trim(),
        isRead: false,
        isResolved: false,
        resolvedAt: null,
        createdAt: new Date().toISOString(),
        createdBy: String(user.userId)
      };
      state.alerts.unshift(created);
      saveDemoState(state);
      return { data: enrichAlert(state, created) };
    },
    checkExpiry: async () => {
      requireDemoUser();
      const state = getDemoState();
      const count = runExpiryScanInternal(state);
      saveDemoState(state);
      return {
        data: {
          message:
            count > 0
              ? `Expiry scan completed. ${count} new alert(s) generated.`
              : "Expiry scan completed. All alerts are up to date.",
          newAlertsCount: count
        }
      };
    }
  },

  intelligence: {
    getAll: async () => {
      requireDemoUser();
      const state = getDemoState();
      const list = [...state.predictions].sort(
        (a, b) => new Date(b.predictedAt) - new Date(a.predictedAt)
      );
      return { data: list };
    },
    getById: async (id) => {
      requireDemoUser();
      const state = getDemoState();
      const pred = state.predictions.find((p) => p.id === Number(id));
      if (!pred) throw createApiError(404, "Prediction not found.");
      return { data: pred };
    },
    create: async (dto) => {
      requireDemoUser();
      const state = getDemoState();
      const created = {
        ...dto,
        id: nextId(state.predictions),
        predictedAt: new Date().toISOString()
      };
      state.predictions.unshift(created);
      saveDemoState(state);
      return { data: created };
    },
    evaluate: async (dto) => {
      requireDemoUser();
      const state = getDemoState();
      const med = state.medicines.find((m) => !m.isDeleted && m.id === Number(dto.medicineId));
      if (!med) throw createApiError(404, "Medicine not found.");

      let batch = null;
      if (dto.batchId) {
        batch = state.batches.find((b) => !b.isDeleted && b.id === Number(dto.batchId));
        if (!batch) throw createApiError(404, "Batch not found.");
        if (batch.medicineId !== med.id) {
          throw createApiError(400, "Batch does not belong to this medicine.");
        }
      }

      const stockOutTxs = state.stockTransactions.filter(
        (t) =>
          t.medicineId === med.id &&
          String(t.transactionType || "").toLowerCase().replace(/[\s_-]+/g, "") === "stockout"
      );

      let averageDailyConsumption = 0;
      if (stockOutTxs.length > 0) {
        const timestamps = stockOutTxs.map((t) => new Date(t.createdAt).getTime());
        const firstDate = Math.min(...timestamps);
        const lastDate = Math.max(...timestamps);
        let days = (lastDate - firstDate) / (1000 * 60 * 60 * 24);
        if (days < 1) days = 1;
        const totalConsumed = stockOutTxs.reduce((s, t) => s + (Number(t.quantity) || 0), 0);
        averageDailyConsumption = totalConsumed / days;
      }

      const currentStock = batch ? batch.remainingQuantity : resolveMedicineStock(state, med.id);
      const estimatedDaysRemaining =
        averageDailyConsumption > 0 ? currentStock / averageDailyConsumption : 0;

      let predictionScore;
      let predictionType;
      let explanation;

      if (currentStock <= 0) {
        predictionScore = 1.0;
        predictionType = "Stock-Out";
        explanation = "The medicine currently has no remaining stock.";
      } else if (averageDailyConsumption <= 0) {
        predictionScore = 0.1;
        predictionType = "Insufficient Data";
        explanation =
          "There is not enough stock-out transaction history to calculate a reliable consumption prediction.";
      } else if (estimatedDaysRemaining <= 3) {
        predictionScore = 0.9;
        predictionType = "High Stock-Out Risk";
        explanation = `Based on recent consumption, the medicine may run out within approximately ${estimatedDaysRemaining.toFixed(1)} days.`;
      } else if (estimatedDaysRemaining <= 7) {
        predictionScore = 0.7;
        predictionType = "Medium Stock-Out Risk";
        explanation = `Based on recent consumption, the medicine may run out within approximately ${estimatedDaysRemaining.toFixed(1)} days.`;
      } else {
        predictionScore = 0.3;
        predictionType = "Low Stock-Out Risk";
        explanation = `Based on recent consumption, approximately ${estimatedDaysRemaining.toFixed(1)} days of stock remain.`;
      }

      const created = {
        id: nextId(state.predictions),
        medicineId: med.id,
        batchId: dto.batchId ? Number(dto.batchId) : null,
        averageDailyConsumption: Number(averageDailyConsumption.toFixed(2)),
        estimatedDaysRemaining: Number(estimatedDaysRemaining.toFixed(2)),
        predictionScore,
        predictionType,
        explanation,
        predictedAt: new Date().toISOString()
      };

      state.predictions.unshift(created);
      saveDemoState(state);
      return { data: created };
    }
  },

  users: {
    getAll: async () => {
      requireAdmin();
      const state = getDemoState();
      return { data: [...state.users].sort((a, b) => a.fullName.localeCompare(b.fullName)) };
    },
    getById: async (id) => {
      requireAdmin();
      const state = getDemoState();
      const u = state.users.find((x) => x.id === Number(id));
      if (!u) throw createApiError(404, "User not found.");
      return { data: u };
    },
    create: async (dto) => {
      requireAdmin();
      const state = getDemoState();
      const email = String(dto.email || "").trim().toLowerCase();
      if (state.users.some((u) => u.email.toLowerCase() === email)) {
        throw createApiError(409, "A user with this email already exists.");
      }
      const created = {
        id: nextId(state.users),
        fullName: String(dto.fullName || "").trim(),
        email: String(dto.email || "").trim(),
        phoneNumber: dto.phoneNumber?.trim() || null,
        isActive: true,
        roleId: Number(dto.roleId),
        createdAt: new Date().toISOString()
      };
      state.users.push(created);
      saveDemoState(state);
      return { data: created };
    },
    assignRole: async (id, roleData) => {
      requireAdmin();
      const state = getDemoState();
      const u = state.users.find((x) => x.id === Number(id));
      if (!u) throw createApiError(404, "User not found.");
      const roleId = Number(roleData?.roleId);
      if (!state.roles.some((r) => r.id === roleId)) {
        throw createApiError(400, "The specified role does not exist.");
      }
      u.roleId = roleId;
      saveDemoState(state);
      return { data: { message: "Role assigned successfully." } };
    },
    delete: async (id) => {
      const currentAdmin = requireAdmin();
      const state = getDemoState();
      if (Number(id) === Number(currentAdmin.userId)) {
        throw createApiError(400, "Cannot delete the currently active demo administrator.");
      }
      const idx = state.users.findIndex((x) => x.id === Number(id));
      if (idx === -1) throw createApiError(404, "User not found.");
      state.users.splice(idx, 1);
      saveDemoState(state);
      return { data: { message: "User deleted successfully." } };
    }
  },

  roles: {
    getAll: async () => {
      requireAdmin();
      const state = getDemoState();
      return { data: [...state.roles].sort((a, b) => a.name.localeCompare(b.name)) };
    },
    create: async (dto) => {
      requireAdmin();
      const state = getDemoState();
      const name = String(dto.name || "").trim();
      if (state.roles.some((r) => r.name.toLowerCase() === name.toLowerCase())) {
        throw createApiError(409, "Role already exists.");
      }
      const created = { id: nextId(state.roles), name };
      state.roles.push(created);
      saveDemoState(state);
      return { data: created };
    },
    delete: async (roleId) => {
      requireAdmin();
      const state = getDemoState();
      const idx = state.roles.findIndex((r) => r.id === Number(roleId));
      if (idx === -1) throw createApiError(404, "Role not found.");
      state.roles.splice(idx, 1);
      saveDemoState(state);
      return { data: { message: "Role deleted successfully." } };
    }
  }
};
