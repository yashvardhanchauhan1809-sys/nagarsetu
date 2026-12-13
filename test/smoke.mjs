// Backend smoke test with in-memory Redis; Gemini is forced to fail to exercise the fallback.
import assert from "node:assert";
Object.assign(process.env, { KV_REST_API_URL: "mock:db", KV_REST_API_TOKEN: "t", AUTH_SECRET: "s", OFFICER_PASSWORD: "officer-pass", ADMIN_PASSWORD: "admin-pass" });
const m = {};
globalThis.fetch = async (url, o) => {
  if (url !== "mock:db") return { ok: false, status: 503 };
  const [c, k, ...a] = JSON.parse(o.body);
  let r = 1;
  if (c === "GET") r = m[k] ?? null;
  if (c === "SET") m[k] = a[0];
  if (c === "DEL") delete m[k];
  if (c === "INCR") r = m[k] = (m[k] || 0) + 1;
  if (c === "HGET") r = m[k]?.[a[0]] ?? null;
  if (c === "HGETALL") r = Object.entries(m[k] || {}).flat();
  if (c === "HSET") for (let i = 0; i < a.length; i += 2) (m[k] ||= {})[a[i]] = a[i + 1];
  if (c === "HSETNX") { if (m[k]?.[a[0]]) r = 0; else (m[k] ||= {})[a[0]] = a[1]; }
  return { json: async () => ({ result: r }) };
};
const { default: handler } = await import("../api/index.js");
const call = async (body, token) => {
  let code, data;
  await handler({ method: "POST", body, headers: { authorization: "Bearer " + (token || "") } }, { status(c) { code = c; return this; }, json(d) { data = d; } });
  return { code, ...data };
};
console.error = () => {};
assert.equal((await call({ action: "public" })).records.length, 120);
const cit = await call({ action: "register", email: "a@b.com", password: "password1" });
assert.equal((await call({ action: "login", email: "a@b.com", password: "wrongpass" })).code, 401);
const c = await call({ action: "report", locality: "MP Nagar", category: "Garbage", text: "Garbage not lifted for days" }, cit.token);
assert.equal(c.ai, false);
assert.equal((await call({ action: "list" }, cit.token)).code, 403);
const off = await call({ action: "login", email: "officer@demo.in", password: "officer-pass" });
assert.equal((await call({ action: "list" }, off.token)).complaints.length, 121);
assert.equal((await call({ action: "update", id: c.id, status: "Resolved", note: "Cleared" }, off.token)).code, 200);
assert.equal((await call({ action: "feedback", id: c.id, fixed: false }, cit.token)).status, "Reopened");
assert.equal((await call({ action: "reset" }, off.token)).code, 403);
const adm = await call({ action: "login", email: "admin@demo.in", password: "admin-pass" });
await call({ action: "reset" }, adm.token);
assert.equal((await call({ action: "mine" }, cit.token)).complaints.length, 1);
process.stdout.write("All backend smoke tests passed\n");
