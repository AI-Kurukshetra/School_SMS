import Link from "next/link";
import DashboardHeader from "../../dashboard-header";
import {
  AttendanceEntry,
  formatMoney,
  getAttendanceForClass,
  getClassById,
  getFeeRecordForStudent,
  getStudentById,
} from "@/lib/data";

type PageProps = {
  params: { studentId: string };
};

const statusClass = (status?: string) => {
  if (status === "Active") return "status-paid";
  if (status === "On Leave") return "status-due";
  return "status-overdue";
};

export default async function StudentDetailPage({ params }: PageProps) {
  const studentId = params.studentId;
  const student = await getStudentById(studentId);

  if (!student) {
    return (
      <div className="page">
        <div className="shell">
          <DashboardHeader />
          <section className="grid section">
            <div className="card">
              <div className="card-title">Student not found</div>
              <div className="card-subtitle">
                The requested student record does not exist.
              </div>
              <div style={{ height: 16 }} />
              <Link className="ghost-btn" href="/students">
                Back to student list
              </Link>
            </div>
          </section>
        </div>
      </div>
    );
  }

  const [classInfo, feeRecord, attendanceEntries] = await Promise.all([
    student.classId ? getClassById(student.classId) : Promise.resolve(null),
    getFeeRecordForStudent(studentId),
    student.classId
      ? getAttendanceForClass(student.classId)
      : Promise.resolve<AttendanceEntry[]>([]),
  ]);

  const attendance = attendanceEntries.find(
    (entry) => entry.studentId === studentId
  );

  const balance = feeRecord ? Math.max(feeRecord.total - feeRecord.paid, 0) : 0;

  return (
    <div className="page">
      <div className="shell">
        <DashboardHeader />

        <section className="grid section">
          <div className="card">
            <div className="detail-header">
              <div>
                <div className="card-title">
                  Student Profile - {student.name}
                </div>
                <div className="card-subtitle">
                  Class {student.classId || "TBD"} -{" "}
                  {classInfo?.teacher ?? "Advisor"}
                </div>
              </div>
              <div className="detail-actions">
                <div className={`status-pill ${statusClass(student.status)}`}>
                  {student.status}
                </div>
                <Link className="ghost-btn" href="/students">
                  Back to list
                </Link>
              </div>
            </div>

            <div className="detail-grid">
              <div className="detail-card">
                <div className="card-title">Student details</div>
                <div className="card-subtitle">Primary record information</div>
                <div style={{ height: 14 }} />
                <div className="detail-list">
                  <div>
                    <div className="detail-label">Student ID</div>
                    <div className="detail-value">{student.id}</div>
                  </div>
                  <div>
                    <div className="detail-label">Date of birth</div>
                    <div className="detail-value">{student.dob ?? "N/A"}</div>
                  </div>
                  <div>
                    <div className="detail-label">Guardian</div>
                    <div className="detail-value">{student.guardian ?? "N/A"}</div>
                  </div>
                  <div>
                    <div className="detail-label">Contact</div>
                    <div className="detail-value">{student.phone ?? "N/A"}</div>
                  </div>
                </div>
              </div>
              <div className="detail-card">
                <div className="card-title">Attendance today</div>
                <div className="card-subtitle">Latest attendance marker</div>
                <div style={{ height: 14 }} />
                <div className="detail-list">
                  <div>
                    <div className="detail-label">Status</div>
                    <div className="detail-value">
                      {attendance?.status ?? "Present"}
                    </div>
                  </div>
                  <div>
                    <div className="detail-label">Note</div>
                    <div className="detail-value">
                      {attendance?.note ?? "On time"}
                    </div>
                  </div>
                  {student.classId ? (
                    <Link
                      className="ghost-btn"
                      href={`/attendance/${student.classId}`}
                    >
                      View class attendance
                    </Link>
                  ) : null}
                </div>
              </div>
              <div className="detail-card">
                <div className="card-title">Fee summary</div>
                <div className="card-subtitle">Current term balance</div>
                <div style={{ height: 14 }} />
                <div className="detail-list">
                  <div>
                    <div className="detail-label">Total</div>
                    <div className="detail-value">
                      {feeRecord ? formatMoney(feeRecord.total) : "N/A"}
                    </div>
                  </div>
                  <div>
                    <div className="detail-label">Paid</div>
                    <div className="detail-value">
                      {feeRecord ? formatMoney(feeRecord.paid) : "N/A"}
                    </div>
                  </div>
                  <div>
                    <div className="detail-label">Balance</div>
                    <div className="detail-value">
                      {feeRecord ? formatMoney(balance) : "N/A"}
                    </div>
                  </div>
                  {feeRecord ? (
                    <Link className="ghost-btn" href={`/fee/${student.id}`}>
                      View fee details
                    </Link>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
