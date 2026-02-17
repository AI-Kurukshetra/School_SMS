export type ClassInfo = {
  id: string;
  name: string;
  teacher: string;
  room: string;
};

export type StudentStatus = "Active" | "On Leave" | "Graduated";

export type Student = {
  id: string;
  name: string;
  classId: string;
  status: StudentStatus;
  dob: string;
  guardian: string;
  phone: string;
};

export type AttendanceMark = "Present" | "Absent" | "Late";

export type AttendanceEntry = {
  studentId: string;
  status: AttendanceMark;
  note?: string;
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
  dueDate: string;
  status: FeeStatus;
  payments: FeePayment[];
};

export const classes: ClassInfo[] = [
  { id: "6A", name: "Grade 6A", teacher: "Mrs. Alvarez", room: "B-104" },
  { id: "7B", name: "Grade 7B", teacher: "Mr. Morgan", room: "C-210" },
  { id: "8C", name: "Grade 8C", teacher: "Ms. Carter", room: "A-315" },
];

export const students: Student[] = [
  {
    id: "st-1",
    name: "Ava Patel",
    classId: "6A",
    status: "Active",
    dob: "2013-04-16",
    guardian: "Neha Patel",
    phone: "(415) 555-0191",
  },
  {
    id: "st-2",
    name: "Kai Morales",
    classId: "6A",
    status: "Active",
    dob: "2013-01-08",
    guardian: "Miguel Morales",
    phone: "(415) 555-0134",
  },
  {
    id: "st-3",
    name: "Zoe Kim",
    classId: "6A",
    status: "On Leave",
    dob: "2013-09-22",
    guardian: "Hana Kim",
    phone: "(415) 555-0177",
  },
  {
    id: "st-4",
    name: "Luca Rossi",
    classId: "7B",
    status: "Active",
    dob: "2012-11-03",
    guardian: "Marco Rossi",
    phone: "(415) 555-0156",
  },
  {
    id: "st-5",
    name: "Noah Reed",
    classId: "7B",
    status: "Active",
    dob: "2012-07-29",
    guardian: "Sophie Reed",
    phone: "(415) 555-0112",
  },
  {
    id: "st-6",
    name: "Emma Cruz",
    classId: "7B",
    status: "Active",
    dob: "2012-05-14",
    guardian: "Luis Cruz",
    phone: "(415) 555-0129",
  },
  {
    id: "st-7",
    name: "Aria Das",
    classId: "8C",
    status: "Active",
    dob: "2011-02-09",
    guardian: "Sanjay Das",
    phone: "(415) 555-0188",
  },
  {
    id: "st-8",
    name: "Maya Singh",
    classId: "8C",
    status: "Active",
    dob: "2011-08-30",
    guardian: "Ravi Singh",
    phone: "(415) 555-0164",
  },
  {
    id: "st-9",
    name: "Leo Park",
    classId: "8C",
    status: "Active",
    dob: "2011-12-12",
    guardian: "Sora Park",
    phone: "(415) 555-0103",
  },
];

export const attendanceByClass: Record<string, AttendanceEntry[]> = {
  "6A": [
    { studentId: "st-1", status: "Present" },
    { studentId: "st-2", status: "Present" },
    { studentId: "st-3", status: "Late", note: "Check-in at 9:18 AM" },
  ],
  "7B": [
    { studentId: "st-4", status: "Present" },
    { studentId: "st-5", status: "Absent", note: "Parent notified" },
    { studentId: "st-6", status: "Present" },
  ],
  "8C": [
    { studentId: "st-7", status: "Present" },
    { studentId: "st-8", status: "Present" },
    { studentId: "st-9", status: "Absent", note: "Sick leave" },
  ],
};

export const feeRecords: FeeRecord[] = [
  {
    id: "fee-1",
    studentId: "st-1",
    total: 3200,
    paid: 2100,
    dueDate: "2026-03-15",
    status: "Overdue",
    payments: [
      { id: "p-1", date: "2025-12-12", amount: 900, method: "Bank transfer" },
      { id: "p-2", date: "2026-01-15", amount: 1200, method: "Card" },
    ],
  },
  {
    id: "fee-2",
    studentId: "st-2",
    total: 3200,
    paid: 3200,
    dueDate: "2026-03-15",
    status: "Paid",
    payments: [
      { id: "p-3", date: "2025-11-20", amount: 1600, method: "Card" },
      { id: "p-4", date: "2026-01-20", amount: 1600, method: "Card" },
    ],
  },
  {
    id: "fee-3",
    studentId: "st-3",
    total: 3200,
    paid: 1500,
    dueDate: "2026-03-15",
    status: "Overdue",
    payments: [
      { id: "p-5", date: "2025-12-05", amount: 1500, method: "Cash" },
    ],
  },
  {
    id: "fee-4",
    studentId: "st-4",
    total: 3400,
    paid: 3000,
    dueDate: "2026-03-20",
    status: "Due",
    payments: [
      { id: "p-6", date: "2025-12-22", amount: 1800, method: "Bank transfer" },
      { id: "p-7", date: "2026-01-28", amount: 1200, method: "Card" },
    ],
  },
  {
    id: "fee-5",
    studentId: "st-5",
    total: 3400,
    paid: 3400,
    dueDate: "2026-03-20",
    status: "Paid",
    payments: [
      { id: "p-8", date: "2025-11-12", amount: 1700, method: "Card" },
      { id: "p-9", date: "2026-01-12", amount: 1700, method: "Card" },
    ],
  },
  {
    id: "fee-6",
    studentId: "st-6",
    total: 3400,
    paid: 2100,
    dueDate: "2026-03-20",
    status: "Due",
    payments: [
      { id: "p-10", date: "2025-12-18", amount: 2100, method: "Bank transfer" },
    ],
  },
  {
    id: "fee-7",
    studentId: "st-7",
    total: 3600,
    paid: 1800,
    dueDate: "2026-03-28",
    status: "Overdue",
    payments: [
      { id: "p-11", date: "2025-12-08", amount: 1800, method: "Cash" },
    ],
  },
  {
    id: "fee-8",
    studentId: "st-8",
    total: 3600,
    paid: 3600,
    dueDate: "2026-03-28",
    status: "Paid",
    payments: [
      { id: "p-12", date: "2025-11-30", amount: 1800, method: "Card" },
      { id: "p-13", date: "2026-01-30", amount: 1800, method: "Card" },
    ],
  },
  {
    id: "fee-9",
    studentId: "st-9",
    total: 3600,
    paid: 1200,
    dueDate: "2026-03-28",
    status: "Overdue",
    payments: [
      { id: "p-14", date: "2025-12-15", amount: 1200, method: "Bank transfer" },
    ],
  },
];

export const formatMoney = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
