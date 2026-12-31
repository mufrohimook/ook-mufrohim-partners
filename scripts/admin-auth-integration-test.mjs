import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";

async function freePort() {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  await new Promise((resolve) => server.close(resolve));
  return port;
}

async function waitReady(url, child) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (child.exitCode !== null) throw new Error("Next.js server exited before becoming ready.");
    try {
      const response = await fetch(url);
      if (response.status) return;
    } catch {
      // The local server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  throw new Error("Next.js server did not become ready.");
}

function startNext(port, extraEnv = {}) {
  return spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)], {
    env: { ...process.env, ...extraEnv, NODE_ENV: "production" },
    cwd: process.cwd(),
    stdio: "ignore",
    windowsHide: true,
  });
}

async function stop(child) {
  if (child.exitCode !== null) return;
  child.kill("SIGTERM");
  await new Promise((resolve) => {
    child.once("exit", resolve);
    setTimeout(resolve, 3000);
  });
}

function getSetCookies(headers) {
  if (typeof headers.getSetCookie === "function") return headers.getSetCookie();
  const combined = headers.get("set-cookie");
  return combined ? [combined] : [];
}

const passed = [];

async function testNoSupabaseConfiguration() {
  const port = await freePort();
  const app = startNext(port, { NEXT_PUBLIC_SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_ANON_KEY: "" });
  try {
    const base = `http://127.0.0.1:${port}`;
    await waitReady(`${base}/admin/login`, app);
    const admin = await fetch(`${base}/admin`, { redirect: "manual" });
    assert.equal(admin.status, 307);
    assert.match(admin.headers.get("location") || "", /\/admin\/login\?error=unavailable/);
    const login = await fetch(`${base}/admin/login`);
    assert.equal(login.status, 200);
    assert.match(await login.text(), /Belum diaktifkan/);
    const setup = await fetch(`${base}/admin/setup`, { redirect: "manual" });
    assert.equal(setup.status, 307);
    const adminApi = await fetch(`${base}/api/admin/insights`);
    assert.equal(adminApi.status, 503);
    assert.equal((await fetch(`${base}/api/admin/dashboard`)).status, 503);
    assert.equal((await fetch(`${base}/api/admin/workspace/team`)).status, 503);
    assert.equal((await fetch(`${base}/api/admin/media`)).status, 503);
    assert.equal((await fetch(`${base}/api/admin/admins`)).status, 503);
    const passwordApi = await fetch(`${base}/api/auth/setup`, {
      method: "POST",
      headers: { Origin: base, "Content-Type": "application/json" },
      body: JSON.stringify({ password: "test-password-long-enough" }),
    });
    assert.equal(passwordApi.status, 503);
    const confirm = await fetch(`${base}/auth/confirm`);
    assert.equal(confirm.status, 503);
    passed.push("missing Supabase config fails closed; public login remains visible but disabled");
  } finally {
    await stop(app);
  }
}

await testNoSupabaseConfiguration();

const fakePort = await freePort();
const profiles = new Map();
const sessions = new Map();
const inviteTokens = new Map([
  ["valid-admin-invite", { id: "admin-user", role: "admin", used: false }],
  ["valid-editor-invite", { id: "editor-user", role: "editor", used: false }],
  ["expired-invite", { expired: true, used: false }],
]);
let verifyCalls = 0;

const fakeSupabase = createServer(async (request, response) => {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const body = Buffer.concat(chunks).toString("utf8");
  const requestUrl = new URL(request.url || "/", "http://supabase-mock");
  const sendJson = (status, data) => {
    response.writeHead(status, { "Content-Type": "application/json" });
    response.end(data === undefined ? "" : JSON.stringify(data));
  };

  if (requestUrl.pathname === "/auth/v1/verify" && request.method === "POST") {
    verifyCalls += 1;
    const input = JSON.parse(body || "{}");
    const invite = inviteTokens.get(input.token_hash);
    if (input.type !== "invite" || !invite || invite.expired || invite.used) return sendJson(400, { msg: "Invite token invalid or expired" });
    invite.used = true;
    const user = { id: invite.id, email: `${invite.id}@example.invalid`, invited_at: "2026-01-01T00:00:00Z", app_metadata: { provider: "email" }, user_metadata: {} };
    profiles.set(user.id, invite.role);
    const accessToken = `test-access-${user.id}`;
    sessions.set(accessToken, { user, password: "" });
    return sendJson(200, { access_token: accessToken, refresh_token: `test-refresh-${user.id}`, token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user });
  }

  if (requestUrl.pathname === "/auth/v1/token" && request.method === "POST") {
    const input = JSON.parse(body || "{}");
    const session = [...sessions.values()].find((item) => item.user.email === input.email && item.password === input.password);
    if (!session) return sendJson(400, { msg: "Invalid login credentials" });
    const accessToken = `test-login-${session.user.id}`;
    sessions.set(accessToken, session);
    return sendJson(200, { access_token: accessToken, refresh_token: `test-refresh-${session.user.id}`, token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user: session.user });
  }

  if (requestUrl.pathname === "/auth/v1/user" && request.method === "GET") {
    const session = sessions.get((request.headers.authorization || "").replace(/^Bearer /, ""));
    return session ? sendJson(200, session.user) : sendJson(401, { msg: "No session" });
  }

  if (requestUrl.pathname === "/auth/v1/user" && request.method === "PUT") {
    const session = sessions.get((request.headers.authorization || "").replace(/^Bearer /, ""));
    if (!session) return sendJson(401, { msg: "No session" });
    session.password = JSON.parse(body || "{}").password || "";
    return sendJson(200, session.user);
  }

  if (requestUrl.pathname === "/auth/v1/logout") {
    response.writeHead(204);
    return response.end();
  }

  if (requestUrl.pathname === "/rest/v1/profiles" && request.method === "GET") {
    const id = requestUrl.searchParams.get("id")?.replace(/^eq\./, "");
    const role = id ? profiles.get(id) : undefined;
    return sendJson(200, role ? [{ role }] : []);
  }

  return sendJson(404, { message: "Mock endpoint not found" });
});

await new Promise((resolve) => fakeSupabase.listen(fakePort, "127.0.0.1", resolve));
const appPort = await freePort();
const app = startNext(appPort, {
  NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${fakePort}`,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-only-anon-key",
});

try {
  const base = `http://127.0.0.1:${appPort}`;
  await waitReady(`${base}/admin/login`, app);

  const noSessionSetup = await fetch(`${base}/admin/setup`, { redirect: "manual" });
  assert.equal(noSessionSetup.status, 307);
  assert.match(noSessionSetup.headers.get("location") || "", /\/admin\/login\?error=invite/);
  passed.push("/admin/setup rejects a visitor without a session");

  const verifyCallsBeforeGet = verifyCalls;
  const confirmationPage = await fetch(`${base}/auth/confirm?token_hash=valid-admin-invite`);
  assert.equal(confirmationPage.status, 200);
  assert.match(await confirmationPage.text(), /method="post" action="\/auth\/confirm"/);
  assert.equal(verifyCalls, verifyCallsBeforeGet);
  passed.push("GET /auth/confirm renders a POST button and does not verify its token");

  async function postInvite(tokenHash) {
    return fetch(`${base}/auth/confirm`, {
      method: "POST",
      body: new URLSearchParams({ token_hash: tokenHash }),
      redirect: "manual",
    });
  }

  const expired = await postInvite("expired-invite");
  assert.equal(expired.status, 303);
  assert.match(expired.headers.get("location") || "", /error=invite/);
  passed.push("expired invitation token is rejected");

  const editorInvite = await postInvite("valid-editor-invite");
  assert.equal(editorInvite.status, 303);
  assert.match(editorInvite.headers.get("location") || "", /error=forbidden/);
  passed.push("invited user without admin role is rejected");

  const validInvite = await postInvite("valid-admin-invite");
  assert.equal(validInvite.status, 303);
  assert.match(validInvite.headers.get("location") || "", /\/admin\/setup$/);
  const cookie = getSetCookies(validInvite.headers).map((value) => value.split(";")[0]).join("; ");
  assert.ok(cookie, "valid invite should establish a server session cookie");

  const setupPage = await fetch(`${base}/admin/setup`, { headers: { Cookie: cookie }, redirect: "manual" });
  assert.equal(setupPage.status, 200);
  assert.match(await setupPage.text(), /Aktivasi akun admin/);

  const noSessionPassword = await fetch(`${base}/api/auth/setup`, {
    method: "POST",
    headers: { Origin: base, "Content-Type": "application/json" },
    body: JSON.stringify({ password: "test-password-long-enough" }),
  });
  assert.equal(noSessionPassword.status, 401, await noSessionPassword.text());
  passed.push("password setup endpoint rejects a request without a session");

  const crossOriginPassword = await fetch(`${base}/api/auth/setup`, {
    method: "POST",
    headers: { Cookie: cookie, Origin: "https://attacker.invalid", "Content-Type": "application/json" },
    body: JSON.stringify({ password: "test-password-long-enough" }),
  });
  assert.equal(crossOriginPassword.status, 403);
  passed.push("password setup endpoint rejects a cross-origin request");

  profiles.set("admin-user", "editor");
  const nonAdminPassword = await fetch(`${base}/api/auth/setup`, {
    method: "POST",
    headers: { Cookie: cookie, Origin: base, "Content-Type": "application/json" },
    body: JSON.stringify({ password: "test-password-long-enough" }),
  });
  assert.equal(nonAdminPassword.status, 403);
  profiles.set("admin-user", "admin");
  passed.push("password setup endpoint rejects a signed-in non-admin");

  const password = "example-password-created-by-test";
  const setupResponse = await fetch(`${base}/api/auth/setup`, {
    method: "POST",
    headers: { Cookie: cookie, Origin: base, "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  assert.equal(setupResponse.status, 200);
  const loginResponse = await fetch(`${base}/api/auth/login`, {
    method: "POST",
    headers: { Origin: base, "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin-user@example.invalid", password }),
  });
  assert.equal(loginResponse.status, 200);
  passed.push("login succeeds with the password set through the protected server endpoint");

  const reusedInvite = await postInvite("valid-admin-invite");
  assert.equal(reusedInvite.status, 303);
  assert.match(reusedInvite.headers.get("location") || "", /error=invite/);
  passed.push("reused invitation token is rejected");
} finally {
  await stop(app);
  await new Promise((resolve) => fakeSupabase.close(resolve));
}

for (const test of passed) console.log(`PASS ${test}`);
