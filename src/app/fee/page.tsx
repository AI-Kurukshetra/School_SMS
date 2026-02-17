export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import Link from "next/link";
import DashboardHeader from "../dashboard-header";
import { formatMoney, getFeeRecords, getStudents } from "@/lib/data";

export default async function FeePage() {
  const [feeRecords, students] = await Promise.all([
    getFeeRecords(),
    getStudents(),
  ]);
  const studentMap = new Map(students.map((student) => [student.id, student]));
  const totals = feeRecords.reduce(
    (acc, record) => {
      acc.total += record.total;
      acc.paid += record.paid;
      acc.overdue += record.status === "Overdue" ? 1 : 0;
      return acc;
    },
    { total: 0, paid: 0, overdue: 0 }
  );
  const balance = totals.total - totals.paid;

  return (
    <div className="page">
      <div className="shell">
        <DashboardHeader />

        <section className="grid section">
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Fee Overview</div>
                <div className="card-subtitle">
                  Current balances and payment status
                </div>
              </div>
            </div>
            <div className="stat-grid">
              <div className="stat">
                <div className="stat-label">Total billed</div>
                <div className="stat-value">
                  <span>{formatMoney(totals.total)}</span>
                </div>
              </div>
              <div className="stat">
                <div className="stat-label">Collected</div>
                <div className="stat-value">
                  <span>{formatMoney(totals.paid)}</span>
                </div>
              </div>
              <div className="stat">
                <div className="stat-label">Outstanding</div>
                <div className="stat-value">
                  <span>{formatMoney(balance)}</span>
                </div>
              </div>
              <div className="stat">
                <div className="stat-label">Overdue</div>
                <div className="stat-value">
                  <span>{totals.overdue}</span>
                </div>
              </div>
            </div>
            <div style={{ height: 18 }} />
            <div className="table">
              <div className="table-row header fees-row">
                <div>Student</div>
                <div>Total</div>
                <div>Paid</div>
                <div>Balance</div>
                <div>Status</div>
                <div>Action</div>
              </div>
              {feeRecords.map((row) => {
                const student = studentMap.get(row.studentId);
                const balance = Math.max(row.total - row.paid, 0);
                const statusClass =
                  row.status === "Paid"
                    ? "status-paid"
                    : row.status === "Overdue"
                    ? "status-overdue"
                    : "status-due";
                return (
                  <div className="table-row fees-row" key={row.id}>
                    <div>
                      {student?.name ?? "Student"}
                      <div className="table-subtle">
                        Due {row.dueDate ?? "TBD"}
                      </div>
                    </div>
                    <div className="mono">{formatMoney(row.total)}</div>
                    <div className="mono">{formatMoney(row.paid)}</div>
                    <div className="mono">{formatMoney(balance)}</div>
                    <div className={`status-pill ${statusClass}`}>
                      {row.status}
                    </div>
                    <div>
                      <Link className="primary-btn" href={`/fee/${row.studentId}`}>
                        Record
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
