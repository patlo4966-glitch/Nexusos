
import React from "react";

const stats = [
  { name: "Total Revenue", value: "P 48,250", change: "+12.8%", icon: "↗" },
  { name: "Total Expenses", value: "P 12,400", change: "+4.2%", icon: "↘" },
  { name: "Net Profit", value: "P 35,850", change: "+18.5%", icon: "◈" },
  { name: "Outstanding Tasks", value: "08", change: "3 pending", icon: "✓" }
];

const sales = [
  { name: "Mon", revenue: 35, expenses: 18 },
  { name: "Tue", revenue: 55, expenses: 25 },
  { name: "Wed", revenue: 42, expenses: 20 },
  { name: "Thu", revenue: 75, expenses: 32 },
  { name: "Fri", revenue: 60, expenses: 28 },
  { name: "Sat", revenue: 90, expenses: 38 },
  { name: "Sun", revenue: 70, expenses: 30 }
];

const activities = [
  { title: "New sale recorded", detail: "Sales management", time: "Recently", icon: "↗" },
  { title: "Inventory updated", detail: "Stock management", time: "Recently", icon: "▤" },
  { title: "Expense recorded", detail: "Finance management", time: "Recently", icon: "↘" },
  { title: "Business report created", detail: "Reports", time: "Recently", icon: "▧" }
];

export default function Dashboard() {
  const max = Math.max(...sales.map(s => s.revenue));

  return (
    <div className="nx-dashboard">
      <style>{`
        * { box-sizing: border-box; }
        .nx-dashboard {
          min-height: 100vh;
          background: #090f1d;
          color: #f4f7ff;
          font-family: Inter, Arial, sans-serif;
          padding: 25px;
        }
        .nx-layout {
          max-width: 1450px;
          margin: auto;
        }
        .nx-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          margin-bottom: 30px;
        }
        .nx-brand { font-size: 25px; font-weight: 800; }
        .nx-brand span { color: #718cff; }
        .nx-subtitle { color: #8793aa; font-size: 13px; margin-top: 6px; }
        .nx-profile {
          background: #151f32;
          padding: 12px 18px;
          border-radius: 12px;
          color: #cbd5e8;
        }
        .nx-welcome { margin-bottom: 25px; }
        .nx-welcome h1 { font-size: 27px; margin: 0 0 8px; }
        .nx-muted { color: #8793aa; font-size: 14px; }
        .nx-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0,1fr));
          gap: 16px;
          margin-bottom: 22px;
        }
        .nx-card {
          background: #121c2e;
          border: 1px solid #243149;
          border-radius: 17px;
          padding: 21px;
          min-width: 0;
        }
        .nx-stat-top {
          display:flex;
          justify-content:space-between;
          align-items:center;
          color:#a4b0c5;
          font-size:13px;
        }
        .nx-icon {
          background:#24345a;
          color:#91a7ff;
          width:36px;height:36px;
          display:grid;place-items:center;
          border-radius:11px;
          font-size:19px;
        }
        .nx-value {
          font-size:26px;
          font-weight:750;
          margin:19px 0 9px;
          overflow-wrap:anywhere;
        }
        .nx-change { color:#56d6a1; font-size:12px; }
        .nx-grid {
          display:grid;
          grid-template-columns: 1.7fr 1fr;
          gap:18px;
          margin-bottom:20px;
        }
        .nx-section-title {
          font-size:16px;
          font-weight:700;
          margin-bottom:7px;
        }
        .nx-chart {
          height:205px;
          display:flex;
          align-items:flex-end;
          justify-content:space-around;
          gap:12px;
          padding-top:22px;
        }
        .nx-day {
          flex:1;
          display:flex;
          flex-direction:column;
          align-items:center;
          gap:9px;
          height:100%;
          justify-content:flex-end;
          color:#8996ae;
          font-size:11px;
        }
        .nx-bars {
          height:165px;
          display:flex;
          align-items:flex-end;
          gap:5px;
        }
        .nx-bar {
          width:13px;
          border-radius:5px 5px 2px 2px;
        }
        .nx-revenue { background:#728cff; }
        .nx-expense { background:#36c9ae; }
        .nx-legend {
          display:flex;gap:17px;
          color:#a8b4c8;font-size:12px;
          margin-top:20px;
        }
        .nx-dot {
          display:inline-block;
          width:8px;height:8px;
          border-radius:50%;margin-right:6px;
        }
        .nx-progress {
          background:#263249;
          height:8px;
          border-radius:10px;
          overflow:hidden;
          margin:13px 0 20px;
        }
        .nx-progress div {
          height:100%;
          background:#728cff;
          border-radius:10px;
        }
        .nx-row {
          display:flex;
          justify-content:space-between;
          gap:12px;
          padding:14px 0;
          border-bottom:1px solid #263249;
          font-size:13px;
        }
        .nx-row:last-child { border:0; }
        .nx-activity-icon {
          width:34px;height:34px;
          display:grid;place-items:center;
          background:#24345a;
          color:#91a7ff;
          border-radius:10px;
          flex-shrink:0;
        }
        .nx-activity {
          display:flex;align-items:center;
          gap:12px;
        }
        .nx-footer {
          text-align:center;
          padding:22px;
          color:#718099;
          font-size:12px;
        }
        @media(max-width:900px) {
          .nx-stats { grid-template-columns:repeat(2,1fr); }
          .nx-grid { grid-template-columns:1fr; }
        }
        @media(max-width:520px) {
          .nx-dashboard { padding:15px; }
          .nx-stats { gap:10px; }
          .nx-card { padding:15px; }
          .nx-value { font-size:21px; }
          .nx-welcome h1 { font-size:23px; }
        }
      `}</style>

      <div className="nx-layout">
        <header className="nx-header">
          <div>
            <div className="nx-brand">NEXUS<span>OS</span></div>
            <div className="nx-subtitle">Business Management Platform</div>
          </div>
          <div className="nx-profile">Business Overview</div>
        </header>

        <section className="nx-welcome">
          <h1>Dashboard Overview</h1>
          <div className="nx-muted">
            Welcome back. Here's your business performance.
          </div>
        </section>

        <section className="nx-stats">
          {stats.map((item) => (
            <div className="nx-card" key={item.name}>
              <div className="nx-stat-top">
                {item.name}
                <div className="nx-icon">{item.icon}</div>
              </div>
              <div className="nx-value">{item.value}</div>
              <div className="nx-change">{item.change}</div>
            </div>
          ))}
        </section>

        <section className="nx-grid">
          <div className="nx-card">
            <div className="nx-section-title">Revenue Analytics</div>
            <p className="nx-muted">Illustrative weekly performance</p>

            <div className="nx-chart">
              {sales.map((item) => (
                <div className="nx-day" key={item.name}>
                  <div className="nx-bars">
                    <div
                      className="nx-bar nx-revenue"
                      style={{height: `${item.revenue / max * 145}px`}}
                    />
                    <div
                      className="nx-bar nx-expense"
                      style={{height: `${item.expenses / max * 145}px`}}
                    />
                  </div>
                  {item.name}
                </div>
              ))}
            </div>

            <div className="nx-legend">
              <span><i className="nx-dot" style={{background:"#728cff"}}/>Revenue</span>
              <span><i className="nx-dot" style={{background:"#36c9ae"}}/>Expenses</span>
            </div>
          </div>

          <div className="nx-card">
            <div className="nx-section-title">Business Health</div>
            <p className="nx-muted">Illustrative overview</p>

            <div className="nx-row">
              <span>Revenue target</span>
              <strong>75%</strong>
            </div>
            <div className="nx-progress"><div style={{width:"75%"}}/></div>

            <div className="nx-row">
              <span>Tasks completed</span>
              <strong>82%</strong>
            </div>
            <div className="nx-progress"><div style={{width:"82%"}}/></div>

            <div className="nx-row">
              <span>Stock availability</span>
              <strong>90%</strong>
            </div>
            <div className="nx-progress"><div style={{width:"90%"}}/></div>
          </div>
        </section>

        <section className="nx-grid">
          <div className="nx-card">
            <div className="nx-section-title">Recent Activity</div>
            <p className="nx-muted">Latest business updates</p>

            {activities.map((item) => (
              <div className="nx-row" key={item.title}>
                <div className="nx-activity">
                  <div className="nx-activity-icon">{item.icon}</div>
                  <div>
                    <strong>{item.title}</strong>
                    <div className="nx-muted">{item.detail}</div>
                  </div>
                </div>
                <span className="nx-muted">{item.time}</span>
              </div>
            ))}
          </div>

          <div className="nx-card">
            <div className="nx-section-title">Quick Actions</div>
            <p className="nx-muted">Business management shortcuts</p>

            {["Record a Sale","Add Product","Record Expense","View Reports"].map((item) => (
              <div className="nx-row" key={item}>
                <span>{item}</span>
                <span style={{color:"#91a7ff"}}>→</span>
              </div>
            ))}
          </div>
        </section>

        <div className="nx-footer">
          NEXUSOS · Business Intelligence & Management
        </div>
      </div>
    </div>
  );
    }
   
