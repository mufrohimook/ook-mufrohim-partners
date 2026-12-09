import "server-only";

import { z } from "zod";

const optionalText = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().trim().optional(),
);
const optionalUrl = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.url().optional(),
);

const envSchema = z.object({
  NEXT_PUBLIC_SITE_URL: optionalUrl,
  NEXT_PUBLIC_SUPABASE_URL: optionalUrl,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: optionalText,
  SUPABASE_SERVICE_ROLE_KEY: optionalText,
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: optionalText,
  TURNSTILE_SECRET_KEY: optionalText,
  CONTACT_FORM_ENABLED: z.enum(["true", "false"]).default("false"),
  NEXT_PUBLIC_WHATSAPP_NUMBER: optionalText,
}).superRefine((values, context) => {
  if (values.CONTACT_FORM_ENABLED !== "true") return;

  const requiredForContact = [
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
    "NEXT_PUBLIC_TURNSTILE_SITE_KEY",
    "TURNSTILE_SECRET_KEY",
  ] as const;

  for (const name of requiredForContact) {
    if (!values[name]) context.addIssue({ code: "custom", path: [name], message: "Required when contact form is enabled" });
  }
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  const names = [...new Set(parsedEnv.error.issues.map((issue) => issue.path.join(".")))];
  console.error(`[env] Invalid Preview/runtime configuration for variable names: ${names.join(", ")}`);
}

export const runtimeEnv = parsedEnv.success
  ? parsedEnv.data
  : {
      NEXT_PUBLIC_SITE_URL: undefined,
      NEXT_PUBLIC_SUPABASE_URL: undefined,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: undefined,
      SUPABASE_SERVICE_ROLE_KEY: undefined,
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: undefined,
      TURNSTILE_SECRET_KEY: undefined,
      CONTACT_FORM_ENABLED: "false" as const,
      NEXT_PUBLIC_WHATSAPP_NUMBER: undefined,
    };
