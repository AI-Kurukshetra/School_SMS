import Link from "next/link";
import DashboardHeader from "../dashboard-header";
import { getStudents } from "@/lib/data";

export default async function StudentsPage() {
  const students = await getStudents();
  const stats = students.reduce(
    (acc, student) => {
      acc.total += 1;
      if (student.status === "Active") acc.active += 1;
      if (student.status === "On Leave") acc.leave += 1;
      if (student.status === "Graduated") acc.graduated += 1;
      return acc;
    },
    { total: 0, active: 0, leave: 0, graduated: 0 }
  );

  return (
    <div className="page">
      <div className="shell">
        <DashboardHeader />

        <section className="grid section">
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Student List and Records</div>
                <div className="card-subtitle">
                  Enrollment status and class placement
                </div>
              </div>
            </div>
            <div className="stat-grid">
              <div className="stat">
                <div className="stat-label">Total students</div>
                <div className="stat-value">
                  <span>{stats.total}</span>
                </div>
              </div>
              <div className="stat">
                <div className="stat-label">Active</div>
                <div className="stat-value">
                  <span>{stats.active}</span>
                </div>
              </div>
              <div className="stat">
                <div className="stat-label">On leave</div>
                <div className="stat-value">
                  <span>{stats.leave}</span>
                </div>
              </div>
              <div className="stat">
                <div className="stat-label">Graduated</div>
                <div className="stat-value">
                  <span>{stats.graduated}</span>
                </div>
              </div>
            </div>
            <div style={{ height: 18 }} />
            <div className="table">
              <div className="table-row header">
                <div>Student</div>
                <div>Class</div>
                <div>Status</div>
                <div>Records</div>
              </div>
              {students.map((student) => (
                <div className="table-row" key={student.id}>
                  <div>
                    {student.name}
                    <div className="table-subtle">ID {student.id}</div>
                  </div>
                  <div className="mono">{student.classId}</div>
                  <div
                    className={`status-pill ${
                      student.status === "Active"
                        ? "status-paid"
                        : student.status === "On Leave"
                        ? "status-due"
                        : "status-overdue"
                    }`}
                  >
                    {student.status}
                  </div>
                  <div>
                    <Link className="ghost-btn" href={`/students/${student.id}`}>
                      View
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
