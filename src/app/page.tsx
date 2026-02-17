import HomeClient from "./home-client";
import {
  AttendanceMark,
  getActivityFeed,
  getAttendanceEntries,
  getClasses,
  getFeeRecords,
  getStudents,
} from "@/lib/data";

type AttendanceStatus = "P" | "A" | "L";

const toShortStatus = (status: AttendanceMark): AttendanceStatus => {
  if (status === "Absent") return "A";
  if (status === "Late") return "L";
  return "P";
};

export default async function Home() {
  const [classes, students, attendanceEntries, feeRecords, activity] =
    await Promise.all([
      getClasses(),
      getStudents(),
      getAttendanceEntries(),
      getFeeRecords(),
      getActivityFeed(),
    ]);

  const classSummaries = classes.map((group) => ({
    id: group.id,
    name: group.name,
  }));

  const attendanceByStudent: Record<string, AttendanceStatus> = {};
  for (const entry of attendanceEntries) {
    attendanceByStudent[entry.studentId] = toShortStatus(entry.status);
  }

  const initialAttendance = students.reduce<Record<string, AttendanceStatus>>(
    (acc, student) => {
      acc[student.id] = attendanceByStudent[student.id] ?? "P";
      return acc;
    },
    {}
  );

  const feesByStudent = new Map<
    string,
    { id: string; total: number; paid: number; overdue: boolean }
  >();

  for (const record of feeRecords) {
    const existing = feesByStudent.get(record.studentId);
    if (existing) {
      existing.total += record.total;
      existing.paid += record.paid;
      existing.overdue = existing.overdue || record.status === "Overdue";
    } else {
      feesByStudent.set(record.studentId, {
        id: record.studentId,
        total: record.total,
        paid: record.paid,
        overdue: record.status === "Overdue",
      });
    }
  }

  const studentSummaries = students.map((student) => ({
    id: student.id,
    name: student.name,
    classId: student.classId,
  }));

  return (
    <HomeClient
      classes={classSummaries}
      students={studentSummaries}
      initialAttendance={initialAttendance}
      initialFees={[...feesByStudent.values()]}
      initialActivity={activity}
    />
  );
}
