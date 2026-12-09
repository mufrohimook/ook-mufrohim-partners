import { stdin, stdout } from "node:process";

function promptHidden(prompt) {
  if (!stdin.isTTY || typeof stdin.setRawMode !== "function") {
    throw new Error("Run this command in an interactive terminal so the password can be hidden.");
  }

  stdout.write(prompt);
  stdin.setRawMode(true);
  stdin.resume();

  return new Promise((resolve, reject) => {
    let value = "";
    const onData = (chunk) => {
      for (const char of chunk.toString("utf8")) {
        if (char === "\u0003") {
          stdin.off("data", onData);
          stdin.setRawMode(false);
          stdout.write("\n");
          reject(new Error("Cancelled."));
          return;
        }
        if (char === "\r" || char === "\n") {
          stdin.off("data", onData);
          stdin.setRawMode(false);
          stdout.write("\n");
          resolve(value);
          return;
        }
        if (char === "\u007f" || char === "\b") value = value.slice(0, -1);
        else if (char >= " ") value += char;
      }
    };
    stdin.on("data", onData);
  });
}

const email = process.argv[2]?.trim();
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error("Usage: node scripts/create-admin.mjs <admin-email>");
  process.exit(2);
}
if (!supabaseUrl || !serviceKey) {
  console.error("Missing required environment variable names: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY");
  process.exit(2);
}

let password = "";
try {
  password = await promptHidden("Admin password (minimum 14 characters; input hidden): ");
  if (password.length < 14) throw new Error("Password must contain at least 14 characters.");

  const headers = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json" };
  const created = await fetch(`${supabaseUrl}/auth/v1/admin/users`, {
    method: "POST",
    headers,
    body: JSON.stringify({ email, password, email_confirm: true }),
  });
  if (!created.ok) throw new Error(`Supabase Auth user creation failed (HTTP ${created.status}); response body suppressed.`);

  const user = await created.json();
  if (!user.id) throw new Error("Supabase created a user response without an ID; response body suppressed.");

  const profile = await fetch(`${supabaseUrl}/rest/v1/profiles?on_conflict=id`, {
    method: "POST",
    headers: { ...headers, Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ id: user.id, role: "admin" }),
  });
  if (!profile.ok) throw new Error(`Admin role assignment failed (HTTP ${profile.status}); account may exist without admin rights.`);

  console.log("Admin account created and admin profile assigned. Password was not displayed.");
} catch (error) {
  console.error(error instanceof Error ? error.message : "Admin creation failed; details suppressed.");
  process.exitCode = 1;
} finally {
  password = "";
}
