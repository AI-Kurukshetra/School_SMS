export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import Link from "next/link";
import DashboardHeader from "../../dashboard-header";
import {
  formatMoney,
  getClassById,
  getFeeRecordForStudent,
  getStudentById,
} from "@/lib/data";

type PageProps = {
  params: { studentId: string };
};

const statusClass = (status?: string) => {
  if (status === "Paid") return "status-paid";
  if (status === "Overdue") return "status-overdue";
  return "status-due";
};

export default async function FeeDetailPage({ params }: PageProps) {
  const studentId = params.studentId;
  const [record, student] = await Promise.all([
    getFeeRecordForStudent(studentId),
    getStudentById(studentId),
  ]);

  if (!record || !student) {
    return (
      <div className="page">
        <div className="shell">
          <DashboardHeader />
          <section className="grid section">
            <div className="card">
              <div className="card-title">Fee record not found</div>
              <div className="card-subtitle">
                The requested student record does not exist.
              </div>
              <div style={{ height: 16 }} />
              <Link className="ghost-btn" href="/fee">
                Back to fee list
              </Link>
            </div>
          </section>
        </div>
      </div>
    );
  }

  const classInfo = student.classId
    ? await getClassById(student.classId)
    : null;

  const balance = Math.max(record.total - record.paid, 0);

  return (
    <div className="page">
      <div className="shell">
        <DashboardHeader />

        <section className="grid section">
          <div className="card">
            <div className="detail-header">
              <div>
                <div className="card-title">Fee Details - {student.name}</div>
                <div className="card-subtitle">
                  Class {student.classId || "TBD"} -{" "}
                  {classInfo?.teacher ?? "Advisor"}
                </div>
              </div>
              <div className="detail-actions">
                <div className={`status-pill ${statusClass(record.status)}`}>
                  {record.status}
                </div>
                <Link className="ghost-btn" href="/fee">
                  Back to list
                </Link>
              </div>
            </div>

            <div className="stat-grid">
              <div className="stat">
                <div className="stat-label">Total</div>
                <div className="stat-value">
                  <span>{formatMoney(record.total)}</span>
                </div>
              </div>
              <div className="stat">
                <div className="stat-label">Paid</div>
                <div className="stat-value">
                  <span>{formatMoney(record.paid)}</span>
                </div>
              </div>
              <div className="stat">
                <div className="stat-label">Balance</div>
                <div className="stat-value">
                  <span>{formatMoney(balance)}</span>
                </div>
              </div>
              <div className="stat">
                <div className="stat-label">Due date</div>
                <div className="stat-value">
                  <span>{record.dueDate ?? "N/A"}</span>
                </div>
              </div>
            </div>

            <div style={{ height: 18 }} />
            <div className="detail-grid">
              <div className="detail-card">
                <div className="card-title">Payment history</div>
                <div className="card-subtitle">
                  Latest payments received for this term
                </div>
                <div style={{ height: 14 }} />
                <div className="table">
                  <div className="table-row header">
                    <div>Date</div>
                    <div>Method</div>
                    <div>Amount</div>
                    <div>Receipt</div>
                  </div>
                  {record.payments.map((payment) => (
                    <div className="table-row" key={payment.id}>
                      <div className="mono">{payment.date}</div>
                      <div>{payment.method}</div>
                      <div className="mono">{formatMoney(payment.amount)}</div>
                      <div>
                        <button className="ghost-btn" type="button">
                          View
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="detail-card">
                <div className="card-title">Next steps</div>
                <div className="card-subtitle">
                  Recommended actions for this account
                </div>
                <div style={{ height: 14 }} />
                <div className="detail-list">
                  <div>
                    <div className="detail-label">Guardian</div>
                    <div className="detail-value">
                      {student.guardian ?? "N/A"}
                    </div>
                  </div>
                  <div>
                    <div className="detail-label">Contact</div>
                    <div className="detail-value">
                      {student.phone ?? "N/A"}
                    </div>
                  </div>
                  <div>
                    <div className="detail-label">Outstanding</div>
                    <div className="detail-value">{formatMoney(balance)}</div>
                  </div>
                  <button className="primary-btn" type="button">
                    Record payment
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
