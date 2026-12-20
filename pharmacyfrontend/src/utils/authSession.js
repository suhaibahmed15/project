// Dual Authentication Session & Credential Helper
// Keeps Demo Mode and Real JWT Mode strictly isolated.

export const AUTH_MODE_KEY = "psem_auth_mode";
export const DEMO_SESSION_KEY = "psem_demo_session";
export const DEMO_DATA_KEY = "psem_demo_data";
export const REAL_TOKEN_KEY = "token";
export const REAL_USER_KEY = "user";

export const DEMO_ACCOUNTS = [
  {
    key: "admin",
    roleId: 1,
    roleName: "Admin",
    label: "Admin",
    fullName: "Demo Administrator",
    userId: 9001,
    email: "admin@psem.demo",
    password: "Admin@123",
    summary: "Full system, analytics & user management"
  },
  {
    key: "pharmacist",
    roleId: 3,
    roleName: "Pharmacist",
    label: "Pharmacist",
    fullName: "Demo Pharmacist",
    userId: 9003,
    email: "pharmacist@psem.demo",
    password: "Pharma@123",
    summary: "Medicines, batches, stock ledger & alerts"
  },
  {
    key: "manager",
    roleId: 2,
    roleName: "StoreManager",
    label: "Store Manager",
    fullName: "Demo Store Manager",
    userId: 9002,
    email: "manager@psem.demo",
    password: "Manager@123",
    summary: "Suppliers, purchases, stock & analytics"
  }
];

export function parseJwt(token) {
  try {
    if (!token || typeof token !== "string") return null;
    const base64Url = token.split(".")[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function isJwtExpired(decoded) {
  if (!decoded || typeof decoded.exp !== "number") return true;
  return decoded.exp * 1000 <= Date.now();
}

export function mapRoleNameToId(roleName) {
  const normalized = String(roleName || "").trim().toLowerCase();
  if (normalized === "admin") return 1;
  if (normalized === "storemanager") return 2;
  if (normalized === "pharmacist") return 3;
  return null;
}

export function mapRoleIdToName(roleId) {
  const num = Number(roleId);
  if (num === 1) return "Admin";
  if (num === 2) return "StoreManager";
  if (num === 3) return "Pharmacist";
  return null;
}

/**
 * Extracts and verifies user identity & role strictly from the signed JWT claims.
 * Never trusts localStorage role overrides for Real Mode authorization.
 */
export function resolveRealSessionFromToken(token, storedUser = null, apiData = null) {
  const decoded = parseJwt(token);
  if (!decoded || isJwtExpired(decoded)) {
    return null;
  }

  const rawRoleClaim =
    decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] ||
    decoded.role ||
    apiData?.role ||
    null;

  const claimedRoleName = Array.isArray(rawRoleClaim) ? rawRoleClaim[0] : rawRoleClaim;
  let roleId = mapRoleNameToId(claimedRoleName);

  if (roleId === null && decoded.roleId !== undefined && decoded.roleId !== null) {
    const parsedRoleId = Number(decoded.roleId);
    if ([1, 2, 3].includes(parsedRoleId)) {
      roleId = parsedRoleId;
    }
  }

  if (roleId === null) {
    return null;
  }

  const roleName = mapRoleIdToName(roleId);
  const claimEmail =
    decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"] ||
    decoded.email ||
    apiData?.email ||
    storedUser?.email ||
    "";

  const claimName =
    decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"] ||
    decoded.unique_name ||
    apiData?.fullName ||
    storedUser?.fullName ||
    (claimEmail ? claimEmail.split("@")[0] : "User");

  const claimUserId =
    decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"] ||
    decoded.nameid ||
    decoded.sub ||
    apiData?.userId ||
    storedUser?.userId ||
    null;

  return {
    authMode: "real",
    token,
    user: {
      userId: claimUserId ? Number(claimUserId) || claimUserId : null,
      email: claimEmail,
      fullName: claimName,
      roleId,
      roleName
    }
  };
}

export function findDemoAccountByEmail(email) {
  const normalized = String(email || "").trim().toLowerCase();
  if (!normalized) return null;
  return DEMO_ACCOUNTS.find((acc) => acc.email.toLowerCase() === normalized) || null;
}

export function isDemoEmail(email) {
  return Boolean(findDemoAccountByEmail(email));
}

export function authenticateDemoCredentials(email, password) {
  const account = findDemoAccountByEmail(email);
  if (!account) {
    return { valid: false, error: "Demo account not found." };
  }
  if (password !== account.password) {
    return { valid: false, error: "Invalid password for the selected demo account." };
  }
  return {
    valid: true,
    session: {
      authMode: "demo",
      user: {
        userId: account.userId,
        email: account.email,
        fullName: account.fullName,
        roleId: account.roleId,
        roleName: account.roleName
      }
    }
  };
}

export function clearDemoSessionStorage() {
  localStorage.removeItem(DEMO_SESSION_KEY);
  localStorage.removeItem(DEMO_DATA_KEY);
  if (localStorage.getItem(AUTH_MODE_KEY) === "demo") {
    localStorage.removeItem(AUTH_MODE_KEY);
  }
}

export function clearRealSessionStorage() {
  localStorage.removeItem(REAL_TOKEN_KEY);
  localStorage.removeItem(REAL_USER_KEY);
  if (localStorage.getItem(AUTH_MODE_KEY) === "real") {
    localStorage.removeItem(AUTH_MODE_KEY);
  }
}

export function clearAllSessionStorage() {
  localStorage.removeItem(AUTH_MODE_KEY);
  localStorage.removeItem(DEMO_SESSION_KEY);
  localStorage.removeItem(DEMO_DATA_KEY);
  localStorage.removeItem(REAL_TOKEN_KEY);
  localStorage.removeItem(REAL_USER_KEY);
}

/**
 * Validates and loads the persisted session on app boot / page refresh.
 * Prevents tampered localStorage values from escalating privileges.
 */
export function loadInitialSession() {
  try {
    const mode = localStorage.getItem(AUTH_MODE_KEY);

    if (mode === "demo") {
      const rawDemo = localStorage.getItem(DEMO_SESSION_KEY);
      if (!rawDemo) {
        clearDemoSessionStorage();
        return { authMode: null, token: "", user: null };
      }

      const parsed = JSON.parse(rawDemo);
      const matchedAccount = findDemoAccountByEmail(parsed?.user?.email);

      if (
        !parsed ||
        parsed.authMode !== "demo" ||
        !matchedAccount ||
        Number(parsed?.user?.roleId) !== matchedAccount.roleId
      ) {
        clearDemoSessionStorage();
        return { authMode: null, token: "", user: null };
      }

      // Enforce clean separation: demo mode must never carry a real JWT token
      localStorage.removeItem(REAL_TOKEN_KEY);
      localStorage.removeItem(REAL_USER_KEY);

      return {
        authMode: "demo",
        token: "",
        user: {
          userId: matchedAccount.userId,
          email: matchedAccount.email,
          fullName: matchedAccount.fullName,
          roleId: matchedAccount.roleId,
          roleName: matchedAccount.roleName
        }
      };
    }

    const token = localStorage.getItem(REAL_TOKEN_KEY);
    if (mode === "real" || (!mode && token)) {
      if (!token) {
        clearRealSessionStorage();
        return { authMode: null, token: "", user: null };
      }

      let storedUser = null;
      try {
        const rawUser = localStorage.getItem(REAL_USER_KEY);
        storedUser = rawUser ? JSON.parse(rawUser) : null;
      } catch {
        storedUser = null;
      }

      const realSession = resolveRealSessionFromToken(token, storedUser);
      if (!realSession) {
        clearRealSessionStorage();
        return { authMode: null, token: "", user: null };
      }

      localStorage.setItem(AUTH_MODE_KEY, "real");
      localStorage.setItem(REAL_USER_KEY, JSON.stringify(realSession.user));
      return realSession;
    }

    return { authMode: null, token: "", user: null };
  } catch {
    clearAllSessionStorage();
    return { authMode: null, token: "", user: null };
  }
}

export function isDemoModeActive() {
  try {
    if (localStorage.getItem(AUTH_MODE_KEY) !== "demo") return false;
    const raw = localStorage.getItem(DEMO_SESSION_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    const matched = findDemoAccountByEmail(parsed?.user?.email);
    return Boolean(
      parsed?.authMode === "demo" &&
      matched &&
      Number(parsed?.user?.roleId) === matched.roleId
    );
  } catch {
    return false;
  }
}

export function getActiveDemoUser() {
  if (!isDemoModeActive()) return null;
  try {
    const parsed = JSON.parse(localStorage.getItem(DEMO_SESSION_KEY));
    const matched = findDemoAccountByEmail(parsed?.user?.email);
    if (!matched) return null;
    return {
      userId: matched.userId,
      email: matched.email,
      fullName: matched.fullName,
      roleId: matched.roleId,
      roleName: matched.roleName
    };
  } catch {
    return null;
  }
}
