import { useState } from "react";

const STATUS_CONFIG = {
  pending:   { label: "New",        color: "#f59e0b", bg: "#f59e0b15", next: "preparing", nextLabel: "Accept & Prepare" },
  preparing: { label: "Preparing",  color: "#3b82f6", bg: "#3b82f615", next: "ready",     nextLabel: "Mark Ready for Pickup" },
  ready:     { label: "Ready",      color: "#8b5cf6", bg: "#8b5cf615", next: "delivered", nextLabel: "Mark Delivered" },
  delivered: { label: "Delivered",  color: "#16a34a", bg: "#16a34a15", next: null,        nextLabel: null },
  cancelled: { label: "Cancelled",  color: "#ef4444", bg: "#ef444415", next: null,        nextLabel: null },
};

export default function OrdersPage({ orders, onUpdateStatus }) {
  const [filter, setFilter] = useState("active");
  const [expanded, setExpanded] = useState(null);

  const active = orders.filter(o => ["pending", "preparing", "ready"].includes(o.status));
  const history = orders.filter(o => ["delivered", "cancelled"].includes(o.status));
  const shown = filter === "active" ? active : history;

  const counts = {
    pending: orders.filter(o => o.status === "pending").length,
    preparing: orders.filter(o => o.status === "preparing").length,
    ready: orders.filter(o => o.status === "ready").length,
  };

  return (
    <div>
      {/* Status overview */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 24 }}>
        <StatCard label="Awaiting Acceptance" count={counts.pending} color="#f59e0b" icon="🔔" />
        <StatCard label="In the Kitchen" count={counts.preparing} color="#3b82f6" icon="👨‍🍳" />
        <StatCard label="Ready for Rider" count={counts.ready} color="#8b5cf6" icon="📦" />
      </div>

      {/* Filter tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        <TabBtn label={`Active (${active.length})`} active={filter === "active"} onClick={() => setFilter("active")} />
        <TabBtn label={`History (${history.length})`} active={filter === "history"} onClick={() => setFilter("history")} />
      </div>

      {/* Orders list */}
      {shown.length === 0 ? (
        <Empty message={filter === "active" ? "No active orders right now" : "No order history yet"} />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {shown.map(order => (
            <OrderCard
              key={order.id}
              order={order}
              expanded={expanded === order.id}
              onToggle={() => setExpanded(p => p === order.id ? null : order.id)}
              onUpdateStatus={onUpdateStatus}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function StatCard({ label, count, color, icon }) {
  return (
    <div style={{
      background: "#111", border: "1px solid #1a1a1a",
      borderRadius: 12, padding: "16px 18px",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <p style={{ color: "#555", fontSize: 12, margin: "0 0 8px", textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</p>
          <p style={{ color, fontSize: 32, fontWeight: 800, margin: 0, fontFamily: "'Syne',sans-serif" }}>{count}</p>
        </div>
        <span style={{ fontSize: 24 }}>{icon}</span>
      </div>
    </div>
  );
}

function TabBtn({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      background: active ? "#1a1a1a" : "none",
      border: `1px solid ${active ? "#2a2a2a" : "transparent"}`,
      borderRadius: 8, padding: "8px 18px",
      color: active ? "#fff" : "#555", fontSize: 13,
      fontWeight: active ? 600 : 400, cursor: "pointer"
    }}>{label}</button>
  );
}

function OrderCard({ order, expanded, onToggle, onUpdateStatus }) {
  const cfg = STATUS_CONFIG[order.status];

  return (
    <div style={{
      background: "#111", border: `1px solid ${expanded ? "#2a2a2a" : "#1a1a1a"}`,
      borderRadius: 14, overflow: "hidden",
      borderLeft: `3px solid ${cfg.color}`
    }}>
      {/* Header row */}
      <div
        onClick={onToggle}
        style={{
          padding: "16px 18px", cursor: "pointer",
          display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap"
        }}
      >
        {/* Status badge */}
        <div style={{
          background: cfg.bg, border: `1px solid ${cfg.color}33`,
          borderRadius: 100, padding: "4px 12px",
          color: cfg.color, fontSize: 12, fontWeight: 700,
          flexShrink: 0
        }}>{cfg.label}</div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
            <span style={{ color: "#fff", fontWeight: 700, fontSize: 15 }}>{order.id}</span>
            <span style={{ color: "#666", fontSize: 13 }}>{order.customer}</span>
          </div>
          <p style={{ color: "#444", fontSize: 12, margin: "3px 0 0" }}>
            {order.items.length} item{order.items.length !== 1 ? "s" : ""} · Ksh {order.total.toLocaleString()} · {order.payment} · {order.placedAt}
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
          {cfg.next && (
            <button
              onClick={e => { e.stopPropagation(); onUpdateStatus(order.id, cfg.next); }}
              style={{
                background: "#ff6b2b", border: "none", borderRadius: 8,
                color: "#fff", padding: "8px 16px", fontSize: 13,
                fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap"
              }}
            >{cfg.nextLabel}</button>
          )}
          {order.status === "pending" && (
            <button
              onClick={e => { e.stopPropagation(); onUpdateStatus(order.id, "cancelled"); }}
              style={{
                background: "#1a1a1a", border: "1px solid #2a2a2a",
                borderRadius: 8, color: "#666",
                padding: "8px 14px", fontSize: 13, cursor: "pointer"
              }}
            >Reject</button>
          )}
          <span style={{ color: "#444", fontSize: 14 }}>{expanded ? "▲" : "▼"}</span>
        </div>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div style={{ borderTop: "1px solid #1a1a1a", padding: "16px 18px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
            <div>
              <p style={{ color: "#444", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.5, margin: "0 0 6px" }}>Order items</p>
              {order.items.map((item, i) => (
                <div key={i} style={{
                  display: "flex", justifyContent: "space-between",
                  padding: "6px 0", borderBottom: "1px solid #1a1a1a"
                }}>
                  <span style={{ color: "#ccc", fontSize: 13 }}>{item.name} × {item.qty}</span>
                  <span style={{ color: "#888", fontSize: 13 }}>Ksh {(item.price * item.qty).toLocaleString()}</span>
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0" }}>
                <span style={{ color: "#fff", fontSize: 14, fontWeight: 700 }}>Total</span>
                <span style={{ color: "#ff6b2b", fontWeight: 700 }}>Ksh {order.total.toLocaleString()}</span>
              </div>
            </div>
            <div>
              <p style={{ color: "#444", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.5, margin: "0 0 6px" }}>Delivery info</p>
              <InfoRow label="Customer" value={order.customer} />
              <InfoRow label="Phone" value={order.phone} />
              <InfoRow label="Address" value={order.address} />
              <InfoRow label="Payment" value={order.payment} />
              <InfoRow label="ETA" value={order.eta} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <span style={{ color: "#444", fontSize: 12 }}>{label}: </span>
      <span style={{ color: "#ccc", fontSize: 13 }}>{value}</span>
    </div>
  );
}

function Empty({ message }) {
  return (
    <div style={{
      textAlign: "center", padding: "60px 20px",
      color: "#333", background: "#111",
      borderRadius: 14, border: "1px solid #1a1a1a"
    }}>
      <div style={{ fontSize: 40, marginBottom: 12 }}>🍽️</div>
      <p style={{ color: "#444", fontSize: 15 }}>{message}</p>
    </div>
  );
}
