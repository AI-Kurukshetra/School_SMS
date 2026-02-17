import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const projectRoot = process.cwd();

const envFiles = [".env.local", ".env"];

const loadEnvFile = (filename) => {
  const filepath = path.join(projectRoot, filename);
  if (!fs.existsSync(filepath)) {
    return;
  }

  const lines = fs.readFileSync(filepath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const equalsIndex = trimmed.indexOf("=");
    if (equalsIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, equalsIndex).trim();
    const rawValue = trimmed.slice(equalsIndex + 1).trim();

    if (!key || Object.prototype.hasOwnProperty.call(process.env, key)) {
      continue;
    }

    const unquoted = rawValue.replace(/^"(.*)"$/, "$1").replace(/^'(.*)'$/, "$1");
    process.env[key] = unquoted;
  }
};

envFiles.forEach(loadEnvFile);

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "Missing Supabase environment variables. Ensure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set."
  );
  process.exit(1);
}

const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false },
});

const seedUsers = [
  {
    email: process.env.SEED_ADMIN_EMAIL || "admin@godsplan.local",
    password: process.env.SEED_ADMIN_PASSWORD || "ChangeMe123!",
    fullName: process.env.SEED_ADMIN_FULL_NAME || "Godsplan Admin",
    schoolName: process.env.SEED_ADMIN_SCHOOL || "Godsplan Academy",
    role: "Admin",
  },
  {
    email: process.env.SEED_STAFF_EMAIL || "staff@godsplan.local",
    password: process.env.SEED_STAFF_PASSWORD || "ChangeMe123!",
    fullName: process.env.SEED_STAFF_FULL_NAME || "Godsplan Staff",
    schoolName: process.env.SEED_STAFF_SCHOOL || "Godsplan Academy",
    role: "Staff",
  },
];

const ensureUser = async (user) => {
  const { data: created, error: createError } =
    await supabaseAdmin.auth.admin.createUser({
      email: user.email,
      password: user.password,
      email_confirm: true,
    });

  if (createError) {
    const message = (createError.message || "").toLowerCase();
    if (!message.includes("already") && !message.includes("exists")) {
      throw new Error(`Failed to create ${user.email}: ${createError.message}`);
    }

    const { data: existing, error: fetchError } =
      await supabaseAdmin.auth.admin.getUserByEmail(user.email);

    if (fetchError || !existing.user) {
      throw new Error(
        `Failed to fetch existing user for ${user.email}: ${
          fetchError?.message || "User not found."
        }`
      );
    }

    return existing.user.id;
  }

  if (!created.user) {
    throw new Error(`User creation returned no user for ${user.email}.`);
  }

  return created.user.id;
};

const upsertProfile = async (userId, user) => {
  const { error } = await supabaseAdmin.from("profiles").upsert(
    {
      id: userId,
      email: user.email,
      full_name: user.fullName,
      school_name: user.schoolName,
      role: user.role,
      created_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (error) {
    throw new Error(`Failed to upsert profile for ${user.email}: ${error.message}`);
  }
};

const run = async () => {
  for (const user of seedUsers) {
    const userId = await ensureUser(user);
    await upsertProfile(userId, user);
    console.log(`Seeded ${user.role}: ${user.email}`);
  }
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
