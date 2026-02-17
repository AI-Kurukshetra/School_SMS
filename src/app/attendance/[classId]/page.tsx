export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import Link from "next/link";
import DashboardHeader from "../../dashboard-header";
import {
  AttendanceEntry,
  getAttendanceForClass,
  getClassById,
  getStudentsByClass,
} from "@/lib/data";

type PageProps = {
  params: { classId: string };
};

const statusClass = (status: AttendanceEntry["status"]) => {
  if (status === "Present") return "status-paid";
  if (status === "Late") return "status-due";
  return "status-overdue";
};

export default async function AttendanceDetailPage({ params }: PageProps) {
  const classId = params.classId;
  const [classInfo, roster, marks] = await Promise.all([
    getClassById(classId),
    getStudentsByClass(classId),
    getAttendanceForClass(classId),
  ]);

  const marksByStudent = new Map(
    marks.map((entry) => [entry.studentId, entry])
  );

  const rows = roster.map((student) => {
    const mark = marksByStudent.get(student.id);
    return {
      student,
      status: mark?.status ?? "Present",
      note: mark?.note ?? "On time",
    };
  });

  const present = rows.filter((row) => row.status === "Present").length;
  const absent = rows.filter((row) => row.status === "Absent").length;
  const late = rows.filter((row) => row.status === "Late").length;

  return (
    <div className="page">
      <div className="shell">
        <DashboardHeader />

        <section className="grid section">
          <div className="card">
            <div className="detail-header">
              <div>
                <div className="card-title">
                  Attendance - {classInfo?.name ?? classId}
                </div>
                <div className="card-subtitle">
                  {classInfo?.teacher ?? "Class lead"} - Room{" "}
                  {classInfo?.room ?? "TBD"}
                </div>
              </div>
              <Link className="ghost-btn" href="/attendance">
                Back to list
              </Link>
            </div>
            <div className="stat-grid">
              <div className="stat">
                <div className="stat-label">Total students</div>
                <div className="stat-value">
                  <span>{rows.length}</span>
                </div>
              </div>
              <div className="stat">
                <div className="stat-label">Present</div>
                <div className="stat-value">
                  <span>{present}</span>
                </div>
              </div>
              <div className="stat">
                <div className="stat-label">Absent</div>
                <div className="stat-value">
                  <span>{absent}</span>
                </div>
              </div>
              <div className="stat">
                <div className="stat-label">Late</div>
                <div className="stat-value">
                  <span>{late}</span>
                </div>
              </div>
            </div>
            <div style={{ height: 18 }} />
            <div className="table">
              <div className="table-row header">
                <div>Student</div>
                <div>Status</div>
                <div>Note</div>
                <div>Profile</div>
              </div>
              {rows.map((row) => (
                <div className="table-row" key={row.student.id}>
                  <div>
                    {row.student.name}
                    <div className="table-subtle">ID {row.student.id}</div>
                  </div>
                  <div className={`status-pill ${statusClass(row.status)}`}>
                    {row.status}
                  </div>
                  <div>{row.note}</div>
                  <div>
                    <Link
                      className="ghost-btn"
                      href={`/students/${row.student.id}`}
                    >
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
