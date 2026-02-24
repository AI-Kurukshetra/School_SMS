export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import Link from "next/link";
import DashboardHeader from "../dashboard-header";
import {
  formatMoney,
  getAttendanceEntries,
  getClasses,
  getFeeRecords,
  getStudents,
} from "@/lib/data";

type PageProps = {
  searchParams?: { query?: string };
};

export default async function SearchPage({ searchParams }: PageProps) {
  const query = (searchParams?.query ?? "").trim();
  const normalized = query.toLowerCase();

  const [students, classes, attendanceEntries, feeRecords] = await Promise.all([
    getStudents(),
    getClasses(),
    getAttendanceEntries(),
    getFeeRecords(),
  ]);

  const studentMap = new Map(students.map((student) => [student.id, student]));
  const classMap = new Map(classes.map((item) => [item.id, item]));

  const matchesText = (value: string) =>
    normalized.length > 0 && value.toLowerCase().includes(normalized);

  const studentMatches = normalized
    ? students.filter((student) =>
        matchesText(`${student.name} ${student.id} ${student.classId}`)
      )
    : [];

  const classMatches = normalized
    ? classes.filter((group) =>
        matchesText(
          `${group.name} ${group.id} ${group.teacher ?? ""} ${group.room ?? ""}`
        )
      )
    : [];

  const attendanceMatches = normalized
    ? attendanceEntries.filter((entry) => {
        const student = studentMap.get(entry.studentId);
        const group = classMap.get(entry.classId);
        return matchesText(
          `${student?.name ?? ""} ${entry.studentId} ${entry.classId} ${group?.name ?? ""} ${entry.status}`
        );
      })
    : [];

  const feeMatches = normalized
    ? feeRecords.filter((record) => {
        const student = studentMap.get(record.studentId);
        return matchesText(
          `${student?.name ?? ""} ${record.studentId} ${record.status}`
        );
      })
    : [];

  const hasQuery = normalized.length > 0;

  return (
    <div className="page">
      <DashboardHeader>
        <section className="grid section">
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Search</div>
                <div className="card-subtitle">
                  {hasQuery
                    ? `Results for "${query}"`
                    : "Type a keyword to search across students, classes, attendance, and fees."}
                </div>
              </div>
            </div>
            {!hasQuery ? (
              <div className="empty-state">
                Enter a student name, class, or fee status to begin.
              </div>
            ) : (
              <div className="search-stack">
                <div className="search-section">
                  <div className="search-title">
                    Students ({studentMatches.length})
                  </div>
                  <div className="table">
                    <div className="table-row header">
                      <div>Student</div>
                      <div>Class</div>
                      <div>Status</div>
                      <div>Profile</div>
                    </div>
                    {studentMatches.length === 0 ? (
                      <div className="table-row">
                        <div>No students found.</div>
                        <div className="mono">-</div>
                        <div>-</div>
                        <div>-</div>
                      </div>
                    ) : (
                      studentMatches.map((student) => {
                        const statusClass =
                          student.status === "Active"
                            ? "status-paid"
                            : student.status === "On Leave"
                            ? "status-due"
                            : "status-overdue";
                        return (
                          <div className="table-row" key={student.id}>
                          <div>
                            {student.name}
                            <div className="table-subtle">ID {student.id}</div>
                          </div>
                          <div className="mono">{student.classId}</div>
                          <div className={`status-pill ${statusClass}`}>
                            {student.status}
                          </div>
                          <div>
                            <Link
                              className="ghost-btn"
                              href={`/students/${student.id}`}
                            >
                              View
                            </Link>
                          </div>
                        </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="search-section">
                  <div className="search-title">Classes ({classMatches.length})</div>
                  <div className="table">
                    <div className="table-row header">
                      <div>Class</div>
                      <div>Teacher</div>
                      <div>Room</div>
                      <div>Attendance</div>
                    </div>
                    {classMatches.length === 0 ? (
                      <div className="table-row">
                        <div>No classes found.</div>
                        <div className="mono">-</div>
                        <div>-</div>
                        <div>-</div>
                      </div>
                    ) : (
                      classMatches.map((group) => (
                        <div className="table-row" key={group.id}>
                          <div>{group.name}</div>
                          <div>{group.teacher ?? "Advisor"}</div>
                          <div className="mono">{group.room ?? "TBD"}</div>
                          <div>
                            <Link
                              className="ghost-btn"
                              href={`/attendance/${group.id}`}
                            >
                              View
                            </Link>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="search-section">
                  <div className="search-title">
                    Attendance ({attendanceMatches.length})
                  </div>
                  <div className="table">
                    <div className="table-row header">
                      <div>Student</div>
                      <div>Class</div>
                      <div>Status</div>
                      <div>Note</div>
                    </div>
                    {attendanceMatches.length === 0 ? (
                      <div className="table-row">
                        <div>No attendance records found.</div>
                        <div className="mono">-</div>
                        <div>-</div>
                        <div>-</div>
                      </div>
                    ) : (
                      attendanceMatches.map((entry, index) => {
                        const student = studentMap.get(entry.studentId);
                        const group = classMap.get(entry.classId);
                        const statusClass =
                          entry.status === "Present"
                            ? "status-paid"
                            : entry.status === "Late"
                            ? "status-due"
                            : "status-overdue";
                        return (
                          <div className="table-row" key={`${entry.studentId}-${index}`}>
                            <div>{student?.name ?? entry.studentId}</div>
                            <div className="mono">{group?.name ?? entry.classId}</div>
                            <div className={`status-pill ${statusClass}`}>
                              {entry.status}
                            </div>
                            <div>{entry.note ?? "-"}</div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="search-section">
                  <div className="search-title">Fees ({feeMatches.length})</div>
                  <div className="table">
                    <div className="table-row header fees-row">
                      <div>Student</div>
                      <div>Total</div>
                      <div>Paid</div>
                      <div>Balance</div>
                      <div>Status</div>
                      <div>Action</div>
                    </div>
                    {feeMatches.length === 0 ? (
                      <div className="table-row fees-row">
                        <div>No fee records found.</div>
                        <div className="mono">-</div>
                        <div>-</div>
                        <div>-</div>
                        <div>-</div>
                        <div>-</div>
                      </div>
                    ) : (
                      feeMatches.map((record) => {
                        const student = studentMap.get(record.studentId);
                        const balance = Math.max(record.total - record.paid, 0);
                        const statusClass =
                          record.status === "Paid"
                            ? "status-paid"
                            : record.status === "Overdue"
                            ? "status-overdue"
                            : "status-due";
                        return (
                          <div className="table-row fees-row" key={record.id}>
                            <div>
                              {student?.name ?? "Student"}
                              <div className="table-subtle">ID {record.studentId}</div>
                            </div>
                            <div className="mono">{formatMoney(record.total)}</div>
                            <div className="mono">{formatMoney(record.paid)}</div>
                            <div className="mono">{formatMoney(balance)}</div>
                            <div className={`status-pill ${statusClass}`}>
                              {record.status}
                            </div>
                            <div>
                              <Link
                                className="primary-btn"
                                href={`/fee/${record.studentId}`}
                              >
                                Open
                              </Link>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </DashboardHeader>
    </div>
  );
}
