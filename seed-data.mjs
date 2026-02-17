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

const classes = [
  { id: "6A", name: "Grade 6A", teacher: "Mrs. Alvarez", room: "B-104" },
  { id: "7B", name: "Grade 7B", teacher: "Mr. Morgan", room: "C-210" },
  { id: "8C", name: "Grade 8C", teacher: "Ms. Carter", room: "A-315" },
];

const students = [
  {
    id: "st-1",
    name: "Ava Patel",
    class_id: "6A",
    status: "Active",
    dob: "2013-04-16",
    guardian: "Neha Patel",
    phone: "(415) 555-0191",
  },
  {
    id: "st-2",
    name: "Kai Morales",
    class_id: "6A",
    status: "Active",
    dob: "2013-01-08",
    guardian: "Miguel Morales",
    phone: "(415) 555-0134",
  },
  {
    id: "st-3",
    name: "Zoe Kim",
    class_id: "6A",
    status: "On Leave",
    dob: "2013-09-22",
    guardian: "Hana Kim",
    phone: "(415) 555-0177",
  },
  {
    id: "st-4",
    name: "Luca Rossi",
    class_id: "7B",
    status: "Active",
    dob: "2012-11-03",
    guardian: "Marco Rossi",
    phone: "(415) 555-0156",
  },
  {
    id: "st-5",
    name: "Noah Reed",
    class_id: "7B",
    status: "Active",
    dob: "2012-07-29",
    guardian: "Sophie Reed",
    phone: "(415) 555-0112",
  },
  {
    id: "st-6",
    name: "Emma Cruz",
    class_id: "7B",
    status: "Active",
    dob: "2012-05-14",
    guardian: "Luis Cruz",
    phone: "(415) 555-0129",
  },
  {
    id: "st-7",
    name: "Aria Das",
    class_id: "8C",
    status: "Active",
    dob: "2011-02-09",
    guardian: "Sanjay Das",
    phone: "(415) 555-0188",
  },
  {
    id: "st-8",
    name: "Maya Singh",
    class_id: "8C",
    status: "Active",
    dob: "2011-08-30",
    guardian: "Ravi Singh",
    phone: "(415) 555-0164",
  },
  {
    id: "st-9",
    name: "Leo Park",
    class_id: "8C",
    status: "Active",
    dob: "2011-12-12",
    guardian: "Sora Park",
    phone: "(415) 555-0103",
  },
];

const attendance = [
  { id: 1, student_id: "st-1", class_id: "6A", status: "Present", note: null },
  { id: 2, student_id: "st-2", class_id: "6A", status: "Present", note: null },
  {
    id: 3,
    student_id: "st-3",
    class_id: "6A",
    status: "Late",
    note: "Check-in at 9:18 AM",
  },
  { id: 4, student_id: "st-4", class_id: "7B", status: "Present", note: null },
  {
    id: 5,
    student_id: "st-5",
    class_id: "7B",
    status: "Absent",
    note: "Parent notified",
  },
  { id: 6, student_id: "st-6", class_id: "7B", status: "Present", note: null },
  { id: 7, student_id: "st-7", class_id: "8C", status: "Present", note: null },
  { id: 8, student_id: "st-8", class_id: "8C", status: "Present", note: null },
  {
    id: 9,
    student_id: "st-9",
    class_id: "8C",
    status: "Absent",
    note: "Sick leave",
  },
];

const feeRecords = [
  {
    id: 1,
    student_id: "st-1",
    total: 3200,
    paid: 2100,
    due_date: "2026-03-15",
    status: "Overdue",
  },
  {
    id: 2,
    student_id: "st-2",
    total: 3200,
    paid: 3200,
    due_date: "2026-03-15",
    status: "Paid",
  },
  {
    id: 3,
    student_id: "st-3",
    total: 3200,
    paid: 1500,
    due_date: "2026-03-15",
    status: "Overdue",
  },
  {
    id: 4,
    student_id: "st-4",
    total: 3400,
    paid: 3000,
    due_date: "2026-03-20",
    status: "Due",
  },
  {
    id: 5,
    student_id: "st-5",
    total: 3400,
    paid: 3400,
    due_date: "2026-03-20",
    status: "Paid",
  },
  {
    id: 6,
    student_id: "st-6",
    total: 3400,
    paid: 2100,
    due_date: "2026-03-20",
    status: "Due",
  },
  {
    id: 7,
    student_id: "st-7",
    total: 3600,
    paid: 1800,
    due_date: "2026-03-28",
    status: "Overdue",
  },
  {
    id: 8,
    student_id: "st-8",
    total: 3600,
    paid: 3600,
    due_date: "2026-03-28",
    status: "Paid",
  },
  {
    id: 9,
    student_id: "st-9",
    total: 3600,
    paid: 1200,
    due_date: "2026-03-28",
    status: "Overdue",
  },
];

const feePayments = [
  { id: 1, fee_record_id: 1, date: "2025-12-12", amount: 900, method: "Bank transfer" },
  { id: 2, fee_record_id: 1, date: "2026-01-15", amount: 1200, method: "Card" },
  { id: 3, fee_record_id: 2, date: "2025-11-20", amount: 1600, method: "Card" },
  { id: 4, fee_record_id: 2, date: "2026-01-20", amount: 1600, method: "Card" },
  { id: 5, fee_record_id: 3, date: "2025-12-05", amount: 1500, method: "Cash" },
  { id: 6, fee_record_id: 4, date: "2025-12-22", amount: 1800, method: "Bank transfer" },
  { id: 7, fee_record_id: 4, date: "2026-01-28", amount: 1200, method: "Card" },
  { id: 8, fee_record_id: 5, date: "2025-11-12", amount: 1700, method: "Card" },
  { id: 9, fee_record_id: 5, date: "2026-01-12", amount: 1700, method: "Card" },
  { id: 10, fee_record_id: 6, date: "2025-12-18", amount: 2100, method: "Bank transfer" },
  { id: 11, fee_record_id: 7, date: "2025-12-08", amount: 1800, method: "Cash" },
  { id: 12, fee_record_id: 8, date: "2025-11-30", amount: 1800, method: "Card" },
  { id: 13, fee_record_id: 8, date: "2026-01-30", amount: 1800, method: "Card" },
  { id: 14, fee_record_id: 9, date: "2025-12-15", amount: 1200, method: "Bank transfer" },
];

const reports = [
  {
    id: 1,
    name: "Attendance Summary",
    period: "Week of Feb 10",
    owner: "Admin",
    status: "Ready",
  },
  {
    id: 2,
    name: "Fee Collection Snapshot",
    period: "January",
    owner: "Finance",
    status: "Ready",
  },
  {
    id: 3,
    name: "Student Performance Export",
    period: "Q1",
    owner: "Academics",
    status: "Ready",
  },
];

const activityFeed = [
  { id: 1, text: "Attendance synced for Grade 6A.", created_at: "2026-02-17T09:12:00Z" },
  { id: 2, text: "Payment posted for Kai Morales.", created_at: "2026-02-17T09:18:00Z" },
  { id: 3, text: "Reports exported for January cycle.", created_at: "2026-02-17T09:30:00Z" },
];

const upsert = async (table, rows, conflict) => {
  const { error } = await supabaseAdmin.from(table).upsert(rows, {
    onConflict: conflict,
  });
  if (error) {
    throw new Error(`Failed to seed ${table}: ${error.message}`);
  }
  console.log(`Seeded ${table}: ${rows.length}`);
};

const run = async () => {
  await upsert("classes", classes, "id");
  await upsert("students", students, "id");
  await upsert("attendance", attendance, "id");
  await upsert("fee_records", feeRecords, "id");
  await upsert("fee_payments", feePayments, "id");
  await upsert("reports", reports, "id");
  await upsert("activity_feed", activityFeed, "id");
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
