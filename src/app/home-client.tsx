"use client";

import { useMemo, useState } from "react";
import DashboardHeader from "./dashboard-header";

type AttendanceStatus = "P" | "A" | "L";

type Student = {
  id: string;
  name: string;
  classId: string;
};

type FeeRecord = {
  id: string;
  total: number;
  paid: number;
  overdue: boolean;
};

type ActivityItem = {
  id: string;
  text: string;
  time: string;
};

type ClassSummary = {
  id: string;
  name: string;
};

type HomeClientProps = {
  classes: ClassSummary[];
  students: Student[];
  initialAttendance: Record<string, AttendanceStatus>;
  initialFees: FeeRecord[];
  initialActivity: ActivityItem[];
};

const formatMoney = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

const nowStamp = () =>
  new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

function Ring({ value, label }: { value: number; label: string }) {
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="ring-card">
      <div className="ring-wrap">
        <svg className="ring-svg" viewBox="0 0 120 120">
          <circle
            className="ring-bg"
            cx="60"
            cy="60"
            r={radius}
            strokeWidth="10"
            fill="none"
          />
          <circle
            className="ring-progress"
            cx="60"
            cy="60"
            r={radius}
            strokeWidth="10"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </svg>
        <div className="ring-center">
          <div className="ring-value">{value}%</div>
        </div>
      </div>
      <div className="ring-label">{label}</div>
    </div>
  );
}

export default function HomeClient({
  classes,
  students,
  initialAttendance,
  initialFees,
  initialActivity,
}: HomeClientProps) {
  const [attendance, setAttendance] =
    useState<Record<string, AttendanceStatus>>(initialAttendance);
  const [fees, setFees] = useState<FeeRecord[]>(initialFees);
  const [reportView, setReportView] = useState<"attendance" | "fees">(
    "attendance"
  );
  const [activity, setActivity] = useState<ActivityItem[]>(initialActivity);
  const [toasts, setToasts] = useState<{ id: string; text: string }[]>([]);
  const [paymentTarget, setPaymentTarget] = useState<string | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);

  const feeMap = useMemo(() => {
    return new Map(fees.map((item) => [item.id, item]));
  }, [fees]);

  const studentMap = useMemo(() => {
    return new Map(students.map((student) => [student.id, student]));
  }, [students]);

  const studentsByClass = useMemo(() => {
    const map = new Map<string, Student[]>();
    for (const student of students) {
      const list = map.get(student.classId) ?? [];
      list.push(student);
      map.set(student.classId, list);
    }
    return map;
  }, [students]);

  const attendanceByClass = useMemo(() => {
    return classes.map((group) => {
      const classStudents = studentsByClass.get(group.id) ?? [];
      const present = classStudents.filter(
        (student) => attendance[student.id] === "P"
      ).length;
      const percent =
        classStudents.length === 0
          ? 0
          : Math.round((present / classStudents.length) * 100);
      return { ...group, total: classStudents.length, present, percent };
    });
  }, [attendance, classes, studentsByClass]);

  const overallAttendance = useMemo(() => {
    if (students.length === 0) return 0;
    const present = students.filter((s) => attendance[s.id] === "P").length;
    return Math.round((present / students.length) * 100);
  }, [attendance, students]);

  const feeSummary = useMemo(() => {
    const total = fees.reduce((sum, record) => sum + record.total, 0);
    const paid = fees.reduce((sum, record) => sum + record.paid, 0);
    const balance = total - paid;
    const overdue = fees.filter(
      (record) => record.total > record.paid && record.overdue
    ).length;
    return { total, paid, balance, overdue };
  }, [fees]);

  const addToast = (text: string) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3000);
  };

  const addActivity = (text: string) => {
    setActivity((prev) => [
      { id: `ac-${Date.now()}`, text, time: nowStamp() },
      ...prev.slice(0, 4),
    ]);
  };

  const handleAttendanceChange = (
    studentId: string,
    status: AttendanceStatus
  ) => {
    setAttendance((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleSaveAttendance = () => {
    addToast("Attendance saved. Rings updated.");
    addActivity("Attendance saved across all classes.");
  };

  const openPayment = (studentId: string) => {
    const record = feeMap.get(studentId);
    if (!record) return;
    const remaining = Math.max(record.total - record.paid, 0);
    setPaymentTarget(studentId);
    setPaymentAmount(remaining);
  };

  const submitPayment = () => {
    if (!paymentTarget) return;
    const record = feeMap.get(paymentTarget);
    if (!record) return;
    const remaining = Math.max(record.total - record.paid, 0);
    const amount = Math.max(Math.min(paymentAmount, remaining), 0);
    if (amount <= 0) {
      addToast("Enter a valid amount to record payment.");
      return;
    }
    setFees((prev) =>
      prev.map((item) =>
        item.id === paymentTarget
          ? { ...item, paid: item.paid + amount, overdue: false }
          : item
      )
    );
    const student = studentMap.get(paymentTarget);
    addToast(`Payment recorded: ${formatMoney(amount)}.`);
    addActivity(`Payment recorded for ${student?.name ?? "student"}.`);
    setPaymentTarget(null);
  };

  const selectedStudent = paymentTarget
    ? studentMap.get(paymentTarget) ?? null
    : null;
  const selectedRecord = paymentTarget ? feeMap.get(paymentTarget) : null;
  const selectedRemaining = selectedRecord
    ? Math.max(selectedRecord.total - selectedRecord.paid, 0)
    : 0;

  return (
    <div className="page">
      <div className="shell">
        <DashboardHeader />

        <section className="hero">
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Dashboard</div>
                <div className="card-subtitle">
                  Live stats, class rings, activity feed
                </div>
              </div>
              <button className="ghost-btn">View Timeline</button>
            </div>
            <div className="stat-grid">
              <div className="stat">
                <div className="stat-label">Students</div>
                <div className="stat-value">
                  <span>{students.length}</span>
                </div>
              </div>
              <div className="stat">
                <div className="stat-label">Attendance Today</div>
                <div className="stat-value">
                  <span>{overallAttendance}%</span>
                </div>
              </div>
              <div className="stat">
                <div className="stat-label">Fees Balance</div>
                <div className="stat-value">
                  <span>{formatMoney(feeSummary.balance)}</span>
                </div>
              </div>
              <div className="stat">
                <div className="stat-label">Overdue</div>
                <div className="stat-value">
                  <span>{feeSummary.overdue}</span>
                </div>
              </div>
            </div>
            <div style={{ height: 18 }} />
            <div className="rings">
              {attendanceByClass.map((group) => (
                <Ring
                  key={group.id}
                  value={group.percent}
                  label={`${group.name} attendance`}
                />
              ))}
            </div>
          </div>
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Activity Feed</div>
                <div className="card-subtitle">Latest system updates</div>
              </div>
            </div>
            <div className="activity">
              {activity.length === 0 ? (
                <div className="card-subtitle">No activity yet.</div>
              ) : (
                activity.map((item) => (
                  <div className="activity-item" key={item.id}>
                    <div>{item.text}</div>
                    <div style={{ marginTop: 6, color: "var(--subtle)" }}>
                      {item.time}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        <section className="grid section">
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Attendance</div>
                <div className="card-subtitle">
                  Toggle P/A/L inline and save all
                </div>
              </div>
              <button className="primary-btn" onClick={handleSaveAttendance}>
                Save All
              </button>
            </div>
            <div className="rings">
              {attendanceByClass.map((group) => (
                <Ring
                  key={`${group.id}-ring`}
                  value={group.percent}
                  label={`${group.name} - ${group.present}/${group.total}`}
                />
              ))}
            </div>
            <div style={{ height: 18 }} />
            <div className="table">
              <div className="table-row header">
                <div>Student</div>
                <div>Class</div>
                <div>Status</div>
                <div>Marked</div>
              </div>
              {students.map((student) => (
                <div className="table-row" key={student.id}>
                  <div>{student.name}</div>
                  <div className="mono">{student.classId}</div>
                  <div className="attendance-toggle">
                    {(["P", "A", "L"] as const).map((status) => (
                      <button
                        key={status}
                        className={`toggle-btn ${
                          attendance[student.id] === status ? "active" : ""
                        }`}
                        onClick={() =>
                          handleAttendanceChange(student.id, status)
                        }
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                  <div className="mono">{attendance[student.id]}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid section">
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Fees</div>
                <div className="card-subtitle">
                  Live balances with instant recalculation
                </div>
              </div>
              <button
                className="ghost-btn"
                onClick={() => addToast("Fee register exported.")}
              >
                Export
              </button>
            </div>
            <div className="table">
              <div className="table-row header fees-row">
                <div>Student</div>
                <div>Total</div>
                <div>Paid</div>
                <div>Balance</div>
                <div>Status</div>
                <div>Action</div>
              </div>
              {students.map((student) => {
                const record = feeMap.get(student.id);
                if (!record) return null;
                const balance = Math.max(record.total - record.paid, 0);
                const status =
                  balance === 0
                    ? "Paid"
                    : record.overdue
                    ? "Overdue"
                    : "Due";
                return (
                  <div className="table-row fees-row" key={student.id}>
                    <div>{student.name}</div>
                    <div className="mono">{formatMoney(record.total)}</div>
                    <div className="mono">{formatMoney(record.paid)}</div>
                    <div className="mono">{formatMoney(balance)}</div>
                    <div
                      className={`status-pill ${
                        status === "Paid"
                          ? "status-paid"
                          : status === "Overdue"
                          ? "status-overdue"
                          : "status-due"
                      }`}
                    >
                      {status}
                    </div>
                    <div>
                      <button
                        className="primary-btn"
                        onClick={() => openPayment(student.id)}
                      >
                        Pay
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="grid section">
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Reports</div>
                <div className="card-subtitle">
                  Toggle attendance and fee reports, exportable
                </div>
              </div>
              <button
                className="ghost-btn"
                onClick={() =>
                  addToast(
                    `Exported ${
                      reportView === "attendance" ? "attendance" : "fee"
                    } report.`
                  )
                }
              >
                Export Report
              </button>
            </div>
            <div className="report-toggle">
              <button
                className={reportView === "attendance" ? "active" : ""}
                onClick={() => setReportView("attendance")}
              >
                Attendance
              </button>
              <button
                className={reportView === "fees" ? "active" : ""}
                onClick={() => setReportView("fees")}
              >
                Fees
              </button>
            </div>
            <div style={{ height: 18 }} />
            {reportView === "attendance" ? (
              <div className="table">
                <div className="table-row header">
                  <div>Class</div>
                  <div>Present</div>
                  <div>Percent</div>
                  <div>Status</div>
                </div>
                {attendanceByClass.map((group) => (
                  <div className="table-row" key={group.id}>
                    <div>{group.name}</div>
                    <div className="mono">
                      {group.present}/{group.total}
                    </div>
                    <div className="mono">{group.percent}%</div>
                    <div className="status-pill status-paid">On Track</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="table">
                <div className="table-row header">
                  <div>Metric</div>
                  <div>Total</div>
                  <div>Collected</div>
                  <div>Balance</div>
                </div>
                <div className="table-row">
                  <div>Semester Fees</div>
                  <div className="mono">{formatMoney(feeSummary.total)}</div>
                  <div className="mono">{formatMoney(feeSummary.paid)}</div>
                  <div className="mono">{formatMoney(feeSummary.balance)}</div>
                </div>
                <div className="table-row">
                  <div>Overdue Accounts</div>
                  <div className="mono">{feeSummary.overdue}</div>
                  <div className="mono">{formatMoney(0)}</div>
                  <div className="mono">
                    {formatMoney(
                      fees
                        .filter((record) => record.overdue)
                        .reduce(
                          (sum, record) => sum + (record.total - record.paid),
                          0
                        )
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {paymentTarget && selectedStudent && selectedRecord ? (
        <div className="modal-backdrop" onClick={() => setPaymentTarget(null)}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <h3>Record Payment</h3>
            <div className="card-subtitle">
              {selectedStudent.name} - Balance{" "}
              {formatMoney(selectedRemaining)}
            </div>
            <div className="field">
              <label className="card-subtitle">Amount</label>
              <input
                type="number"
                min={0}
                max={selectedRemaining}
                value={paymentAmount}
                onChange={(event) =>
                  setPaymentAmount(Number(event.target.value))
                }
              />
            </div>
            <div className="quick-fill">
              {[500, 1000, 1500].map((amount) => (
                <button
                  key={amount}
                  className="ghost-btn"
                  onClick={() =>
                    setPaymentAmount(Math.min(amount, selectedRemaining))
                  }
                >
                  {formatMoney(amount)}
                </button>
              ))}
              <button
                className="ghost-btn"
                onClick={() => setPaymentAmount(selectedRemaining)}
              >
                Full Balance
              </button>
            </div>
            <div style={{ height: 16 }} />
            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
              <button
                className="ghost-btn"
                onClick={() => setPaymentTarget(null)}
              >
                Cancel
              </button>
              <button className="primary-btn" onClick={submitPayment}>
                Record Payment
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <div className="toast-stack" aria-live="polite">
        {toasts.map((toast) => (
          <div className="toast" key={toast.id}>
            {toast.text}
          </div>
        ))}
      </div>
    </div>
  );
}
