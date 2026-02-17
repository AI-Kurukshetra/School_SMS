export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import Link from "next/link";
import DashboardHeader from "../dashboard-header";
import {
  getAttendanceEntries,
  getClasses,
  getStudents,
  groupAttendanceByClass,
} from "@/lib/data";

export default async function AttendancePage() {
  const [classes, students, attendanceEntries] = await Promise.all([
    getClasses(),
    getStudents(),
    getAttendanceEntries(),
  ]);

  const attendanceByClass = groupAttendanceByClass(attendanceEntries);
  const studentCounts = students.reduce<Record<string, number>>((acc, student) => {
    acc[student.classId] = (acc[student.classId] ?? 0) + 1;
    return acc;
  }, {});
  const summary = classes.map((group) => {
    const entries = attendanceByClass[group.id] ?? [];
    const present = entries.filter((entry) => entry.status === "Present").length;
    const absent = entries.filter((entry) => entry.status === "Absent").length;
    const late = entries.filter((entry) => entry.status === "Late").length;
    return {
      ...group,
      present,
      absent,
      late,
      total: studentCounts[group.id] ?? 0,
    };
  });

  return (
    <div className="page">
      <div className="shell">
        <DashboardHeader />

        <section className="grid section">
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Attendance</div>
                <div className="card-subtitle">
                  Snapshot of today&apos;s class totals
                </div>
              </div>
            </div>
            <div className="table">
              <div className="table-row header">
                <div>Class</div>
                <div>Present</div>
                <div>Absent</div>
                <div>Late</div>
              </div>
              {summary.map((row) => (
                <Link
                  className="table-row table-link"
                  key={row.id}
                  href={`/attendance/${row.id}`}
                >
                  <div>
                    {row.name}
                    <div className="table-subtle">
                      {row.teacher ?? "Class lead"} - Room {row.room ?? "TBD"}
                    </div>
                  </div>
                  <div className="mono">{row.present}</div>
                  <div className="mono">{row.absent}</div>
                  <div className="mono">{row.late}</div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
