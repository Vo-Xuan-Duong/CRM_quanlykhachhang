// src/api/customerManagement.js
import api from "./customize-axios";

/**
 * API để quản lý khách hàng nâng cao
 */

// ============================ helpers =============================
const DB_NOT_READY_REGEX = /(relation\s+"?customer"?\s+does not exist|jdbc exception)/i;

const unwrap = (p) => p.then((r) => (r?.data?.data ?? r?.data));
const is400 = (e) => e?.status === 400;
const log400 = (phase, e, extra = {}) => {
  if (is400(e)) console.warn(`[400] ${phase}`, { msg: e?.message, ...extra });
};

export const isDbNotReadyError = (e) =>
  e?.code === "DB_NOT_READY" || DB_NOT_READY_REGEX.test(String(e?.message || ""));

// =============================== utils ====================================
export function normalizePhone(v) {
  let s = String(v || "").trim();
  s = s.replace(/[\s-]+/g, "");
  if (s.startsWith("+84")) s = "0" + s.slice(3);
  return s;
}

// ============================== CUSTOMERS ==================================

// GET /api/customers
export async function listCustomers({ page = 0, size = 10, sort = "fullName,asc" } = {}) {
  const s = String(sort);
  const [sortBy, sortDir = "asc"] = s.split(",");

  try {
    return await unwrap(api.get("/api/customers", { params: { page, size, sort: s } }));
  } catch (e1) {
    log400("list page/size/sort", e1);
    if (is400(e1)) try {
      return await unwrap(api.get("/api/customers", { params: { page, size } }));
    } catch (e2) {
      log400("list page/size", e2);
      if (is400(e2)) try {
        return await unwrap(api.get("/api/customers", { params: { page, size, sortBy, sortDir } }));
      } catch (e3) {
        log400("list sortBy/sortDir", e3);
        if (is400(e3)) try {
          return await unwrap(api.get("/api/customers", {
            params: { "pageable.page": page, "pageable.size": size, "pageable.sort": s },
          }));
        } catch (e4) {
          log400("list pageable.*", e4);
          if (is400(e4)) {
            return await unwrap(api.get("/api/customers", {
              params: { pageable: JSON.stringify({ page, size, sort: [s] }) },
            }));
          }
          throw e4;
        }
        throw e3;
      }
      throw e2;
    }
    throw e1;
  }
}

// GET /api/customers/{id}
export function getCustomer(id) {
  return unwrap(api.get(`/api/customers/${encodeURIComponent(id)}`));
}

// GET /api/customers/statistics
export async function getCustomerStats() {
  try { return await unwrap(api.get("/api/customers/statistics")); }
  catch (e1) {
    log400("stats /statistics", e1);
    if (is400(e1)) try { return await unwrap(api.get("/api/customers/stats")); }
      catch (e2) {
        log400("stats /stats", e2);
        if (is400(e2)) { return await unwrap(api.get("/api/customers/summary")); }
        throw e2;
      }
    throw e1;
  }
}

// GET /api/customers/quick-search
export async function quickSearchCustomers({ keyword = "", page = 0, size = 10, sort = "fullName,asc" } = {}) {
  return await unwrap(api.get("/api/customers/quick-search", {
    params: { keyword, page, size, sort }
  }));
}

// GET /api/customers/phone/{phone}
export function getCustomerByPhone(phone) {
  return unwrap(api.get(`/api/customers/phone/${encodeURIComponent(normalizePhone(phone))}`));
}
export function getCustomerByPhoneOrNull(phone) {
  return getCustomerByPhone(phone).catch((e) => {
    const msg = (e?.message || "").toLowerCase();
    if (e?.status === 404 || (e?.status === 400 && msg.includes("không tìm"))) return null;
    throw e;
  });
}

// PATCH /api/customers/{id}/tier
export function upgradeCustomerTier(id, tier = "VIP") {
  return unwrap(api.patch(`/api/customers/${encodeURIComponent(id)}/tier`, { tier }));
}

// PATCH /api/customers/{id}/deactivate
export function deactivateCustomer(id) {
  return unwrap(api.patch(`/api/customers/${encodeURIComponent(id)}/deactivate`));
}

// PATCH /api/customers/{id}/activate
export function activateCustomer(id) {
  return unwrap(api.patch(`/api/customers/${encodeURIComponent(id)}/activate`));
}

// POST /api/customers
export function createCustomer(payload) {
  return unwrap(api.post("/api/customers", payload));
}

// PUT /api/customers/{id}
export function updateCustomer(id, payload) {
  return unwrap(api.put(`/api/customers/${encodeURIComponent(id)}`, payload));
}

// DELETE /api/customers/{id}
export function deleteCustomer(id) {
  return unwrap(api.delete(`/api/customers/${encodeURIComponent(id)}`));
}

// helpers: ensure by phone
export async function ensureCustomerByPhone(payload) {
  const phone = normalizePhone(payload?.phone);
  if (!phone) throw { status: 400, message: "Thiếu số điện thoại" };

  const existed = await getCustomerByPhoneOrNull(phone);
  if (existed) return { customer: existed, created: false };

  try {
    const created = await createCustomer({ ...payload, phone });
    return { customer: created, created: true };
  } catch (e2) {
    const msg = (e2?.message || "").toLowerCase();
    if (e2?.status === 409 || e2?.status === 422 || msg.includes("tồn tại") || msg.includes("duplicate") || msg.includes("unique")) {
      const again = await getCustomerByPhone(phone);
      return { customer: again, created: false };
    }
    throw e2;
  }
}

export async function ensureCustomerIdByPhone(payload) {
  const { customer, created } = await ensureCustomerByPhone(payload);
  return { customerId: customer?.id, customer, created };
}

// (tùy chọn) export api để tái dùng chung
export { api };
