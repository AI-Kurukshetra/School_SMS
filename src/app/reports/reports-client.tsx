"use client";

import { useState } from "react";

type AttendanceSummary = {
  id: string;
  name: string;
  present: number;
  total: number;
  percent: number;
};

type FeeSummary = {
  total: number;
  paid: number;
  balance: number;
  overdue: number;
  overdueBalance: number;
};

type ReportsClientProps = {
  attendanceSummary: AttendanceSummary[];
  feeSummary: FeeSummary;
};

const formatMoney = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

export default function ReportsClient({
  attendanceSummary,
  feeSummary,
}: ReportsClientProps) {
  const [reportView, setReportView] = useState<"attendance" | "fees">(
    "attendance"
  );

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <div className="card-title">Reports</div>
          <div className="card-subtitle">
            Toggle attendance and fee reports, exportable
          </div>
        </div>
        <button className="ghost-btn" type="button">
          Export Report
        </button>
      </div>
      <div className="report-toggle">
        <button
          className={reportView === "attendance" ? "active" : ""}
          onClick={() => setReportView("attendance")}
          type="button"
        >
          Attendance
        </button>
        <button
          className={reportView === "fees" ? "active" : ""}
          onClick={() => setReportView("fees")}
          type="button"
        >
          Fees
        </button>
      </div>
      <div style={{ height: 18 }} />
      {reportView === "attendance" ? (
        <div className="table">
          <div className="table-row header">
            <div>Class</div>
            <div>Present</div>
            <div>Percent</div>
            <div>Status</div>
          </div>
          {attendanceSummary.length === 0 ? (
            <div className="table-row">
              <div>No attendance data.</div>
              <div className="mono">-</div>
              <div className="mono">-</div>
              <div className="status-pill status-due">Pending</div>
            </div>
          ) : (
            attendanceSummary.map((group) => (
              <div className="table-row" key={group.id}>
                <div>{group.name}</div>
                <div className="mono">
                  {group.present}/{group.total}
                </div>
                <div className="mono">{group.percent}%</div>
                <div className="status-pill status-paid">On Track</div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="table">
          <div className="table-row header">
            <div>Metric</div>
            <div>Total</div>
            <div>Collected</div>
            <div>Balance</div>
          </div>
          <div className="table-row">
            <div>Semester Fees</div>
            <div className="mono">{formatMoney(feeSummary.total)}</div>
            <div className="mono">{formatMoney(feeSummary.paid)}</div>
            <div className="mono">{formatMoney(feeSummary.balance)}</div>
          </div>
          <div className="table-row">
            <div>Overdue Accounts</div>
            <div className="mono">{feeSummary.overdue}</div>
            <div className="mono">{formatMoney(0)}</div>
            <div className="mono">{formatMoney(feeSummary.overdueBalance)}</div>
          </div>
        </div>
      )}
    </div>
  );
}
