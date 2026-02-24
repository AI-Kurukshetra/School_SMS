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
  const [activity, setActivity] = useState<ActivityItem[]>(initialActivity);

  const fees = useMemo(() => initialFees, [initialFees]);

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

  const attendanceTotals = useMemo(() => {
    return students.reduce(
      (acc, student) => {
        const status = attendance[student.id] ?? "P";
        if (status === "P") acc.present += 1;
        if (status === "A") acc.absent += 1;
        if (status === "L") acc.late += 1;
        return acc;
      },
      { present: 0, absent: 0, late: 0 }
    );
  }, [attendance, students]);

  const performanceData = useMemo(() => {
    const rows = attendanceByClass.map((group) => ({
      label: group.name.length > 6 ? group.id : group.name,
      value: group.percent,
    }));
    if (rows.length === 0) {
      return [{ label: "No data", value: 0 }];
    }
    return rows.slice(0, 7);
  }, [attendanceByClass]);

  const performanceSummary = useMemo(() => {
    if (performanceData.length === 0) {
      return { average: 0, bestLabel: "-" };
    }
    const total = performanceData.reduce((sum, item) => sum + item.value, 0);
    const average = Math.round(total / performanceData.length);
    const best = performanceData.reduce((top, item) =>
      item.value > top.value ? item : top
    );
    return { average, bestLabel: best.label };
  }, [performanceData]);

  const feeSummary = useMemo(() => {
    const total = fees.reduce((sum, record) => sum + record.total, 0);
    const paid = fees.reduce((sum, record) => sum + record.paid, 0);
    const balance = total - paid;
    const overdue = fees.filter(
      (record) => record.total > record.paid && record.overdue
    ).length;
    return { total, paid, balance, overdue };
  }, [fees]);

  return (
    <div className="page">
      <DashboardHeader>
        <section className="summary-grid">
          <div className="summary-card">
            <div className="summary-label">Total Students</div>
            <div className="summary-value">{students.length}</div>
            <div className="summary-meta">Active enrollment</div>
          </div>
          <div className="summary-card">
            <div className="summary-label">Attendance</div>
            <div className="summary-value">{overallAttendance}%</div>
            <div className="summary-meta">Today&apos;s presence</div>
          </div>
          <div className="summary-card">
            <div className="summary-label">Fees Balance</div>
            <div className="summary-value">{formatMoney(feeSummary.balance)}</div>
            <div className="summary-meta">Outstanding totals</div>
          </div>
          <div className="summary-card">
            <div className="summary-label">Overdue</div>
            <div className="summary-value">{feeSummary.overdue}</div>
            <div className="summary-meta">Accounts to follow</div>
          </div>
        </section>

        <section className="chart-grid">
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Performance</div>
                <div className="card-subtitle">Weekly class averages</div>
              </div>
              <button className="ghost-btn" type="button">
                View Report
              </button>
            </div>
            <div className="bar-chart">
              {performanceData.map((item) => (
                <div className="bar-wrap" key={item.label}>
                  <div
                    className="bar"
                    style={{ height: `${item.value}%` }}
                  />
                  <div className="bar-label">{item.label}</div>
                </div>
              ))}
            </div>
            <div className="chart-foot">
              <div className="chart-stat">
                Average <span>{performanceSummary.average}%</span>
              </div>
              <div className="chart-stat">
                Best day <span>{performanceSummary.bestLabel}</span>
              </div>
            </div>
          </div>
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Students Activity</div>
                <div className="card-subtitle">Attendance mix today</div>
              </div>
            </div>
            <div className="donut-grid">
              <Ring value={overallAttendance} label="Overall attendance" />
              <div className="legend">
                <div className="legend-item">
                  <span className="legend-dot present" />Present
                  <span className="legend-value">{attendanceTotals.present}</span>
                </div>
                <div className="legend-item">
                  <span className="legend-dot late" />Late
                  <span className="legend-value">{attendanceTotals.late}</span>
                </div>
                <div className="legend-item">
                  <span className="legend-dot absent" />Absent
                  <span className="legend-value">{attendanceTotals.absent}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid section">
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

      </DashboardHeader>
    </div>
  );
}
