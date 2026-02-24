export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import DashboardHeader from "../dashboard-header";
import ReportsClient from "./reports-client";
import {
  getAttendanceEntries,
  getClasses,
  getFeeRecords,
  getReports,
  getStudents,
  groupAttendanceByClass,
} from "@/lib/data";

export default async function ReportsPage() {
  const [reportRows, classes, students, attendanceEntries, feeRecords] =
    await Promise.all([
      getReports(),
      getClasses(),
      getStudents(),
      getAttendanceEntries(),
      getFeeRecords(),
    ]);

  const attendanceByClass = groupAttendanceByClass(attendanceEntries);
  const studentCounts = students.reduce<Record<string, number>>((acc, student) => {
    acc[student.classId] = (acc[student.classId] ?? 0) + 1;
    return acc;
  }, {});

  const attendanceSummary = classes.map((group) => {
    const entries = attendanceByClass[group.id] ?? [];
    const present = entries.filter((entry) => entry.status === "Present").length;
    const total = studentCounts[group.id] ?? 0;
    const percent = total === 0 ? 0 : Math.round((present / total) * 100);
    return {
      id: group.id,
      name: group.name,
      present,
      total,
      percent,
    };
  });

  const feeSummary = feeRecords.reduce(
    (acc, record) => {
      acc.total += record.total;
      acc.paid += record.paid;
      acc.overdue += record.status === "Overdue" ? 1 : 0;
      acc.overdueBalance +=
        record.status === "Overdue" ? record.total - record.paid : 0;
      return acc;
    },
    { total: 0, paid: 0, overdue: 0, overdueBalance: 0 }
  );
  const feeSummaryWithBalance = {
    ...feeSummary,
    balance: feeSummary.total - feeSummary.paid,
  };
  return (
    <div className="page">
      <DashboardHeader>
        <section className="grid section">
          <ReportsClient
            attendanceSummary={attendanceSummary}
            feeSummary={feeSummaryWithBalance}
          />
        </section>

        <section className="grid section">
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Reports</div>
                <div className="card-subtitle">
                  Latest exports and scheduled summaries
                </div>
              </div>
            </div>
            <div className="table">
              <div className="table-row header">
                <div>Report</div>
                <div>Period</div>
                <div>Owner</div>
                <div>Status</div>
              </div>
              {reportRows.length === 0 ? (
                <div className="table-row">
                  <div>No reports available yet.</div>
                  <div className="mono">-</div>
                  <div>-</div>
                  <div className="status-pill status-due">Pending</div>
                </div>
              ) : (
                reportRows.map((row) => (
                  <div className="table-row" key={row.id}>
                    <div>{row.name}</div>
                    <div className="mono">{row.period}</div>
                    <div>{row.owner}</div>
                    <div className="status-pill status-paid">
                      {row.status}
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
