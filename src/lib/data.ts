import "server-only";
import { cache } from "react";
import { supabaseAdmin } from "./supabase/admin";

export type ClassInfo = {
  id: string;
  name: string;
  teacher?: string | null;
  room?: string | null;
};

export type StudentStatus = "Active" | "On Leave" | "Graduated";

export type Student = {
  id: string;
  name: string;
  classId: string;
  status: StudentStatus;
  dob?: string | null;
  guardian?: string | null;
  phone?: string | null;
};

export type AttendanceMark = "Present" | "Absent" | "Late";

export type AttendanceEntry = {
  studentId: string;
  classId: string;
  status: AttendanceMark;
  note?: string | null;
};

export type FeeStatus = "Paid" | "Due" | "Overdue";

export type FeePayment = {
  id: string;
  date: string;
  amount: number;
  method: string;
};

export type FeeRecord = {
  id: string;
  studentId: string;
  total: number;
  paid: number;
  dueDate?: string | null;
  status: FeeStatus;
  payments: FeePayment[];
};

export type ActivityItem = {
  id: string;
  text: string;
  time: string;
};

export type ReportItem = {
  id: string;
  name: string;
  period: string;
  owner: string;
  status: string;
};

type QueryResult<T> = { data: T | null; error: { message: string } | null };

const runQuery = async <T>(
  label: string,
  query: PromiseLike<QueryResult<T>>,
  fallback: T
): Promise<T> => {
  try {
    const { data, error } = await query;
    if (error) {
      console.error(`[data] ${label}: ${error.message}`);
      return fallback;
    }
    return (data ?? fallback) as T;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[data] ${label}: ${message}`);
    return fallback;
  }
};

const normalizeStudentStatus = (value?: string | null): StudentStatus => {
  const normalized = (value ?? "").toLowerCase();
  if (normalized === "active") return "Active";
  if (normalized === "on leave" || normalized === "on_leave" || normalized === "leave") {
    return "On Leave";
  }
  if (normalized === "graduated") return "Graduated";
  return "Active";
};

const normalizeAttendanceStatus = (value?: string | null): AttendanceMark => {
  const normalized = (value ?? "").toLowerCase();
  if (normalized === "present" || normalized === "p") return "Present";
  if (normalized === "absent" || normalized === "a") return "Absent";
  if (normalized === "late" || normalized === "l") return "Late";
  return "Present";
};

const normalizeFeeStatus = (value?: string | null): FeeStatus => {
  const normalized = (value ?? "").toLowerCase();
  if (normalized === "paid") return "Paid";
  if (normalized === "overdue") return "Overdue";
  if (normalized === "due") return "Due";
  return "Due";
};

const formatTime = (value?: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
};

export const formatMoney = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

type ClassRow = {
  id: string;
  name: string;
  teacher?: string | null;
  room?: string | null;
};

type StudentRow = {
  id: string;
  name: string;
  class_id: string | null;
  status?: string | null;
  dob?: string | null;
  guardian?: string | null;
  phone?: string | null;
};

type AttendanceRow = {
  student_id: string;
  class_id: string;
  status?: string | null;
  note?: string | null;
};

type FeeRecordRow = {
  id: string | number;
  student_id: string;
  total: number | string;
  paid: number | string;
  due_date?: string | null;
  status?: string | null;
};

type FeePaymentRow = {
  id: string | number;
  fee_record_id: string | number;
  date: string;
  amount: number | string;
  method: string;
};

type ReportRow = {
  id: string | number;
  name: string;
  period: string;
  owner: string;
  status?: string | null;
};

type ActivityRow = {
  id: string | number;
  text: string;
  created_at?: string | null;
};

export const getClasses = cache(async (): Promise<ClassInfo[]> => {
  const rows = await runQuery<ClassRow[]>(
    "classes",
    supabaseAdmin
      .from("classes")
      .select("id, name, teacher, room")
      .order("name"),
    []
  );

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    teacher: row.teacher ?? null,
    room: row.room ?? null,
  }));
});

export const getClassById = cache(
  async (classId: string): Promise<ClassInfo | null> => {
    const row = await runQuery<ClassRow | null>(
      "classById",
      supabaseAdmin
        .from("classes")
        .select("id, name, teacher, room")
        .eq("id", classId)
        .maybeSingle(),
      null
    );

    if (!row) return null;
    return {
      id: row.id,
      name: row.name,
      teacher: row.teacher ?? null,
      room: row.room ?? null,
    };
  }
);

export const getStudents = cache(async (): Promise<Student[]> => {
  const rows = await runQuery<StudentRow[]>(
    "students",
    supabaseAdmin
      .from("students")
      .select("id, name, class_id, status, dob, guardian, phone")
      .order("name"),
    []
  );

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    classId: row.class_id ?? "",
    status: normalizeStudentStatus(row.status),
    dob: row.dob ?? null,
    guardian: row.guardian ?? null,
    phone: row.phone ?? null,
  }));
});

export const getStudentsByClass = cache(
  async (classId: string): Promise<Student[]> => {
    const rows = await runQuery<StudentRow[]>(
      "studentsByClass",
      supabaseAdmin
        .from("students")
        .select("id, name, class_id, status, dob, guardian, phone")
        .eq("class_id", classId)
        .order("name"),
      []
    );

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      classId: row.class_id ?? "",
      status: normalizeStudentStatus(row.status),
      dob: row.dob ?? null,
      guardian: row.guardian ?? null,
      phone: row.phone ?? null,
    }));
  }
);

export const getStudentById = cache(
  async (studentId: string): Promise<Student | null> => {
    const row = await runQuery<StudentRow | null>(
      "studentById",
      supabaseAdmin
        .from("students")
        .select("id, name, class_id, status, dob, guardian, phone")
        .eq("id", studentId)
        .maybeSingle(),
      null
    );

    if (!row) return null;
    return {
      id: row.id,
      name: row.name,
      classId: row.class_id ?? "",
      status: normalizeStudentStatus(row.status),
      dob: row.dob ?? null,
      guardian: row.guardian ?? null,
      phone: row.phone ?? null,
    };
  }
);

export const getAttendanceEntries = cache(
  async (): Promise<AttendanceEntry[]> => {
    const rows = await runQuery<AttendanceRow[]>(
      "attendance",
      supabaseAdmin
        .from("attendance")
        .select("student_id, class_id, status, note"),
      []
    );

    return rows.map((row) => ({
      studentId: row.student_id,
      classId: row.class_id,
      status: normalizeAttendanceStatus(row.status),
      note: row.note ?? null,
    }));
  }
);

export const getAttendanceForClass = cache(
  async (classId: string): Promise<AttendanceEntry[]> => {
    const rows = await runQuery<AttendanceRow[]>(
      "attendanceForClass",
      supabaseAdmin
        .from("attendance")
        .select("student_id, class_id, status, note")
        .eq("class_id", classId),
      []
    );

    return rows.map((row) => ({
      studentId: row.student_id,
      classId: row.class_id,
      status: normalizeAttendanceStatus(row.status),
      note: row.note ?? null,
    }));
  }
);

export const groupAttendanceByClass = (entries: AttendanceEntry[]) => {
  return entries.reduce<Record<string, AttendanceEntry[]>>((acc, entry) => {
    if (!acc[entry.classId]) acc[entry.classId] = [];
    acc[entry.classId].push(entry);
    return acc;
  }, {});
};

const mapFeePayments = (rows: FeePaymentRow[]) => {
  const paymentsByRecord = new Map<string, FeePayment[]>();
  for (const payment of rows) {
    const list = paymentsByRecord.get(String(payment.fee_record_id)) ?? [];
    list.push({
      id: String(payment.id),
      date: payment.date,
      amount: Number(payment.amount ?? 0),
      method: payment.method,
    });
    paymentsByRecord.set(String(payment.fee_record_id), list);
  }
  return paymentsByRecord;
};

export const getFeeRecords = cache(async (): Promise<FeeRecord[]> => {
  const records = await runQuery<FeeRecordRow[]>(
    "feeRecords",
    supabaseAdmin
      .from("fee_records")
      .select("id, student_id, total, paid, due_date, status")
      .order("due_date", { ascending: true }),
    []
  );

  if (records.length === 0) return [];

  const recordIds = records.map((record) => record.id);
  const payments = await runQuery<FeePaymentRow[]>(
    "feePayments",
    supabaseAdmin
      .from("fee_payments")
      .select("id, fee_record_id, date, amount, method")
      .in("fee_record_id", recordIds)
      .order("date", { ascending: false }),
    []
  );

  const paymentsByRecord = mapFeePayments(payments);

  return records.map((record) => ({
    id: String(record.id),
    studentId: record.student_id,
    total: Number(record.total ?? 0),
    paid: Number(record.paid ?? 0),
    dueDate: record.due_date ?? null,
    status: normalizeFeeStatus(record.status),
    payments: paymentsByRecord.get(String(record.id)) ?? [],
  }));
});

export const getFeeRecordForStudent = cache(
  async (studentId: string): Promise<FeeRecord | null> => {
    const record = await runQuery<FeeRecordRow | null>(
      "feeRecordForStudent",
      supabaseAdmin
        .from("fee_records")
        .select("id, student_id, total, paid, due_date, status")
        .eq("student_id", studentId)
        .maybeSingle(),
      null
    );

    if (!record) return null;

    const payments = await runQuery<FeePaymentRow[]>(
      "feePaymentsForStudent",
      supabaseAdmin
        .from("fee_payments")
        .select("id, fee_record_id, date, amount, method")
        .eq("fee_record_id", record.id)
        .order("date", { ascending: false }),
      []
    );

    const paymentsByRecord = mapFeePayments(payments);

    return {
      id: String(record.id),
      studentId: record.student_id,
      total: Number(record.total ?? 0),
      paid: Number(record.paid ?? 0),
      dueDate: record.due_date ?? null,
      status: normalizeFeeStatus(record.status),
      payments: paymentsByRecord.get(String(record.id)) ?? [],
    };
  }
);

export const getReports = cache(async (): Promise<ReportItem[]> => {
  const rows = await runQuery<ReportRow[]>(
    "reports",
    supabaseAdmin.from("reports").select("id, name, period, owner, status"),
    []
  );

  return rows.map((row) => ({
    id: String(row.id),
    name: row.name,
    period: row.period,
    owner: row.owner,
    status: row.status ?? "Ready",
  }));
});

export const getActivityFeed = cache(async (): Promise<ActivityItem[]> => {
  const rows = await runQuery<ActivityRow[]>(
    "activityFeed",
    supabaseAdmin
      .from("activity_feed")
      .select("id, text, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    []
  );

  return rows.map((row) => ({
    id: String(row.id),
    text: row.text,
    time: formatTime(row.created_at),
  }));
});
