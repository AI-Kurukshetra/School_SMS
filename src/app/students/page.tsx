import Link from "next/link";
import DashboardHeader from "../dashboard-header";
import { getStudents } from "@/lib/data";

type PageProps = {
  searchParams?: { query?: string };
};

export default async function StudentsPage({ searchParams }: PageProps) {
  const students = await getStudents();
  const query = (searchParams?.query ?? "").trim().toLowerCase();
  const filtered = query
    ? students.filter((student) => {
        const haystack = `${student.name} ${student.id} ${student.classId}`
          .toLowerCase()
          .trim();
        return haystack.includes(query);
      })
    : students;
  const statsSource = filtered;
  const stats = statsSource.reduce(
    (acc, student) => {
      acc.total += 1;
      if (student.status === "Active") acc.active += 1;
      if (student.status === "On Leave") acc.leave += 1;
      if (student.status === "Graduated") acc.graduated += 1;
      return acc;
    },
    { total: 0, active: 0, leave: 0, graduated: 0 }
  );
  const subtitle = query
    ? `Results for "${searchParams?.query ?? ""}" (${filtered.length})`
    : "Enrollment status and class placement";

  return (
    <div className="page">
      <DashboardHeader>
        <section className="grid section">
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Student List and Records</div>
                <div className="card-subtitle">{subtitle}</div>
              </div>
            </div>
            <div className="summary-grid">
              <div className="summary-card">
                <div className="summary-label">Total students</div>
                <div className="summary-value">{stats.total}</div>
                <div className="summary-meta">All enrolled profiles</div>
              </div>
              <div className="summary-card">
                <div className="summary-label">Active</div>
                <div className="summary-value">{stats.active}</div>
                <div className="summary-meta">Currently attending</div>
              </div>
              <div className="summary-card">
                <div className="summary-label">On leave</div>
                <div className="summary-value">{stats.leave}</div>
                <div className="summary-meta">Paused enrollment</div>
              </div>
              <div className="summary-card">
                <div className="summary-label">Graduated</div>
                <div className="summary-value">{stats.graduated}</div>
                <div className="summary-meta">Completed studies</div>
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
              {filtered.length === 0 ? (
                <div className="table-row">
                  <div>No students match your search.</div>
                  <div className="mono">-</div>
                  <div>-</div>
                  <div>-</div>
                </div>
              ) : (
                filtered.map((student) => (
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
                ))
              )}
            </div>
          </div>
        </section>
      </DashboardHeader>
    </div>
  );
}
