import { useState } from "react";
import { mockEarnings } from "../data/mockData";

export default function EarningsPage({ orders }) {
  const [period, setPeriod] = useState("week");
  const data = mockEarnings;
  const periodData = data[period];
  const maxRevenue = Math.max(...data.dailyBreakdown.map(d => d.revenue));

  const delivered = orders.filter(o => o.status === "delivered");
  const todayRevenue = delivered.reduce((s, o) => s + o.total, 0);

  return (
    <div>
      {/* Period selector */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        {["today", "week", "month"].map(p => (
          <button key={p} onClick={() => setPeriod(p)} style={{
            background: period === p ? "#1a1a1a" : "none",
            border: `1px solid ${period === p ? "#ff6b2b" : "#1e1e1e"}`,
            borderRadius: 8, padding: "8px 20px",
            color: period === p ? "#ff6b2b" : "#555",
            fontSize: 13, fontWeight: period === p ? 600 : 400,
            cursor: "pointer", textTransform: "capitalize"
          }}>{p === "today" ? "Today" : p === "week" ? "This week" : "This month"}</button>
        ))}
      </div>

      {/* Stats row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 28 }}>
        <BigStat label="Revenue" value={`Ksh ${periodData.revenue.toLocaleString()}`} color="#ff6b2b" icon="💰" />
        <BigStat label="Orders" value={periodData.orders} color="#3b82f6" icon="📋" />
        <BigStat label="Deliveries" value={periodData.deliveries} color="#16a34a" icon="🛵" />
      </div>

      {/* Bar chart */}
      <div style={{
        background: "#111", border: "1px solid #1a1a1a",
        borderRadius: 14, padding: "20px 24px", marginBottom: 20
      }}>
        <h3 style={{ color: "#fff", fontFamily: "'Syne',sans-serif", fontSize: 16, fontWeight: 700, margin: "0 0 20px" }}>
          Revenue this week
        </h3>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 140 }}>
          {data.dailyBreakdown.map((d, i) => {
            const heightPct = (d.revenue / maxRevenue) * 100;
            const isToday = i === new Date().getDay() - 1;
            return (
              <div key={d.day} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, height: "100%" }}>
                <div style={{ flex: 1, display: "flex", alignItems: "flex-end", width: "100%" }}>
                  <div
                    title={`Ksh ${d.revenue.toLocaleString()}`}
                    style={{
                      width: "100%",
                      height: `${heightPct}%`,
                      background: isToday
                        ? "linear-gradient(to top, #ff6b2b, #ff9a6b)"
                        : "#1e2a1e",
                      border: `1px solid ${isToday ? "#ff6b2b" : "#2a3a2a"}`,
                      borderRadius: "6px 6px 0 0",
                      transition: "height 0.3s",
                      cursor: "default",
                      minHeight: 4
                    }}
                  />
                </div>
                <span style={{ color: isToday ? "#ff6b2b" : "#555", fontSize: 12, fontWeight: isToday ? 700 : 400 }}>{d.day}</span>
              </div>
            );
          })}
        </div>
        <p style={{ color: "#444", fontSize: 11, textAlign: "right", margin: "12px 0 0" }}>
          Hover bars for exact amounts · Orange = today
        </p>
      </div>

      {/* Top items */}
      <div style={{
        background: "#111", border: "1px solid #1a1a1a",
        borderRadius: 14, padding: "20px 24px"
      }}>
        <h3 style={{ color: "#fff", fontFamily: "'Syne',sans-serif", fontSize: 16, fontWeight: 700, margin: "0 0 16px" }}>
          Top selling items
        </h3>
        {data.topItems.map((item, i) => {
          const maxSold = Math.max(...data.topItems.map(t => t.sold));
          return (
            <div key={item.name} style={{ marginBottom: i < data.topItems.length - 1 ? 14 : 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ color: "#ccc", fontSize: 14 }}>{item.name}</span>
                <div style={{ display: "flex", gap: 16 }}>
                  <span style={{ color: "#555", fontSize: 13 }}>{item.sold} sold</span>
                  <span style={{ color: "#fff", fontSize: 13, fontWeight: 600, minWidth: 80, textAlign: "right" }}>
                    Ksh {item.revenue.toLocaleString()}
                  </span>
                </div>
              </div>
              <div style={{ background: "#1a1a1a", borderRadius: 4, height: 4 }}>
                <div style={{
                  width: `${(item.sold / maxSold) * 100}%`,
                  height: "100%", background: "#ff6b2b",
                  borderRadius: 4, transition: "width 0.5s"
                }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Commission note */}
      <div style={{
        marginTop: 16, background: "#0d1a0d", border: "1px solid #1a2a1a",
        borderRadius: 12, padding: "14px 18px",
        display: "flex", gap: 12, alignItems: "flex-start"
      }}>
        <span style={{ fontSize: 18 }}>ℹ️</span>
        <div>
          <p style={{ color: "#16a34a", fontSize: 13, fontWeight: 600, margin: "0 0 3px" }}>Commission deduction</p>
          <p style={{ color: "#555", fontSize: 12, margin: 0, lineHeight: 1.5 }}>
            Trampet takes a 15% commission on each order. Your net payout this week is approximately{" "}
            <strong style={{ color: "#ccc" }}>Ksh {Math.round(data.week.revenue * 0.85).toLocaleString()}</strong>.
            Payouts are processed every Friday via M-Pesa.
          </p>
        </div>
      </div>
    </div>
  );
}

function BigStat({ label, value, color, icon }) {
  return (
    <div style={{
      background: "#111", border: "1px solid #1a1a1a",
      borderRadius: 12, padding: "18px 20px"
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
        <span style={{ fontSize: 22 }}>{icon}</span>
      </div>
      <p style={{ color, fontSize: 26, fontWeight: 800, margin: "0 0 4px", fontFamily: "'Syne',sans-serif" }}>{value}</p>
      <p style={{ color: "#555", fontSize: 12, margin: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</p>
    </div>
  );
}
