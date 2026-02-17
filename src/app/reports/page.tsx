export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import DashboardHeader from "../dashboard-header";
import { getReports } from "@/lib/data";

export default async function ReportsPage() {
  const reportRows = await getReports();
  return (
    <div className="page">
      <div className="shell">
        <DashboardHeader />

        <section className="grid section">
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Reports</div>
                <div className="card-subtitle">
                  Latest exports and scheduled summaries
                </div>
              </div>
            </div>
            <div className="table">
              <div className="table-row header">
                <div>Report</div>
                <div>Period</div>
                <div>Owner</div>
                <div>Status</div>
              </div>
              {reportRows.length === 0 ? (
                <div className="table-row">
                  <div>No reports available yet.</div>
                  <div className="mono">-</div>
                  <div>-</div>
                  <div className="status-pill status-due">Pending</div>
                </div>
              ) : (
                reportRows.map((row) => (
                  <div className="table-row" key={row.id}>
                    <div>{row.name}</div>
                    <div className="mono">{row.period}</div>
                    <div>{row.owner}</div>
                    <div className="status-pill status-paid">
                      {row.status}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
