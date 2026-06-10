import { useState, useEffect } from "react";
import { mockOrders, mockMenuItems, mockEarnings } from "./data/mockData";

const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

const STATUS = {
  pending:   { label: "New order",   color: "#d97706", bg: "#fffbeb", border: "#fde68a", next: "preparing", nextLabel: "Accept order" },
  preparing: { label: "Preparing",   color: "#2563eb", bg: "#eff6ff", border: "#bfdbfe", next: "ready",     nextLabel: "Mark ready"   },
  ready:     { label: "Ready",       color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe", next: "delivered", nextLabel: "Mark delivered" },
  delivered: { label: "Delivered",   color: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0", next: null },
  cancelled: { label: "Cancelled",   color: "#dc2626", bg: "#fef2f2", border: "#fecaca", next: null },
};

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [page, setPage] = useState("orders");
  const [orders, setOrders] = useState(mockOrders);
  const [storeOpen, setStoreOpen] = useState(true);

  if (!loggedIn) return <Login onLogin={() => setLoggedIn(true)} />;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc" }}>
      {/* Sidebar */}
      <div style={{ width: 220, background: "white", borderRight: "1px solid #e2e8f0", position: "fixed", top: 0, left: 0, bottom: 0, display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "20px 16px", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "#2563eb", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 800, fontSize: 15 }}>T</div>
          <div>
            <p style={{ fontWeight: 700, fontSize: 14, color: "#0f172a", margin: 0 }}>trampet</p>
            <p style={{ color: "#64748b", fontSize: 11, margin: 0 }}>Restaurant portal</p>
          </div>
        </div>
        <nav style={{ padding: "12px 10px", flex: 1 }}>
          {[["orders","📋","Orders", orders.filter(o=>o.status==="pending").length],["menu","🍽️","Menu",0],["earnings","📊","Earnings",0],["settings","⚙️","Settings",0]].map(([id, icon, label, badge]) => (
            <button key={id} onClick={() => setPage(id)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 10, background: page === id ? "#eff6ff" : "none", border: "none", cursor: "pointer", marginBottom: 2, color: page === id ? "#2563eb" : "#64748b", position: "relative" }}>
              <span style={{ fontSize: 16 }}>{icon}</span>
              <span style={{ fontSize: 14, fontWeight: page === id ? 600 : 400 }}>{label}</span>
              {badge > 0 && <span style={{ marginLeft: "auto", background: "#ef4444", color: "white", borderRadius: 100, minWidth: 20, height: 20, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700 }}>{badge}</span>}
            </button>
          ))}
        </nav>
        <div style={{ padding: "14px 16px", borderTop: "1px solid #f1f5f9" }}>
          <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, padding: "10px 12px" }}>
            <p style={{ fontWeight: 600, fontSize: 13, color: "#0f172a", margin: "0 0 2px" }}>Mama's Kitchen</p>
            <p style={{ color: "#64748b", fontSize: 11, margin: 0 }}>Westlands, Nairobi</p>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div style={{ marginLeft: 220, flex: 1 }}>
        {/* Topbar */}
        <div style={{ background: "white", borderBottom: "1px solid #e2e8f0", padding: "0 28px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 50 }}>
          <h1 style={{ fontSize: 17, fontWeight: 700, color: "#0f172a" }}>
            {page === "orders" && "Live Orders"}
            {page === "menu" && "Menu Manager"}
            {page === "earnings" && "Earnings"}
            {page === "settings" && "Settings"}
          </h1>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 13, color: "#64748b" }}>Store</span>
              <button onClick={() => setStoreOpen(p => !p)} style={{ width: 42, height: 22, borderRadius: 11, background: storeOpen ? "#16a34a" : "#e2e8f0", border: "none", cursor: "pointer", position: "relative", transition: "background 0.2s" }}>
                <div style={{ width: 16, height: 16, borderRadius: "50%", background: "white", position: "absolute", top: 3, left: storeOpen ? 23 : 3, transition: "left 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
              </button>
              <span style={{ fontSize: 13, fontWeight: 600, color: storeOpen ? "#16a34a" : "#94a3b8" }}>{storeOpen ? "Open" : "Closed"}</span>
            </div>
          </div>
        </div>

        <div style={{ padding: 28 }}>
          {page === "orders" && <OrdersPage orders={orders} onUpdate={(id, status) => setOrders(p => p.map(o => o.id === id ? { ...o, status } : o))} />}
          {page === "menu" && <MenuPage />}
          {page === "earnings" && <EarningsPage />}
          {page === "settings" && <SettingsPage />}
        </div>
      </div>
    </div>
  );
}

function OrdersPage({ orders, onUpdate }) {
  const [filter, setFilter] = useState("active");
  const [expanded, setExpanded] = useState(null);
  const active = orders.filter(o => ["pending","preparing","ready"].includes(o.status));
  const history = orders.filter(o => ["delivered","cancelled"].includes(o.status));
  const shown = filter === "active" ? active : history;

  return (
    <div>
      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 28 }}>
        {[["New orders", orders.filter(o=>o.status==="pending").length, "#d97706", "#fffbeb", "🔔"],
          ["In kitchen", orders.filter(o=>o.status==="preparing").length, "#2563eb", "#eff6ff", "👨‍🍳"],
          ["Ready for rider", orders.filter(o=>o.status==="ready").length, "#7c3aed", "#f5f3ff", "📦"]].map(([label, count, color, bg, icon]) => (
          <div key={label} style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 14, padding: "20px 22px", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <p style={{ color: "#64748b", fontSize: 13, margin: "0 0 8px" }}>{label}</p>
              <p style={{ fontSize: 32, fontWeight: 800, color, margin: 0 }}>{count}</p>
            </div>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{icon}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 20, background: "#f1f5f9", padding: 4, borderRadius: 10, width: "fit-content" }}>
        {[["active", `Active (${active.length})`], ["history", `History (${history.length})`]].map(([val, label]) => (
          <button key={val} onClick={() => setFilter(val)} style={{ padding: "7px 18px", borderRadius: 8, border: "none", background: filter === val ? "white" : "none", color: filter === val ? "#0f172a" : "#64748b", fontSize: 13, fontWeight: filter === val ? 600 : 400, cursor: "pointer", boxShadow: filter === val ? "0 1px 3px rgba(0,0,0,0.08)" : "none" }}>
            {label}
          </button>
        ))}
      </div>

      {/* Orders */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {shown.length === 0 ? (
          <div style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 14, padding: "48px", textAlign: "center", color: "#94a3b8" }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>🍽️</div>
            <p>No {filter === "active" ? "active" : ""} orders right now</p>
          </div>
        ) : shown.map(order => {
          const s = STATUS[order.status];
          const isExp = expanded === order.id;
          return (
            <div key={order.id} style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 14, overflow: "hidden", borderLeft: `4px solid ${s.color}` }}>
              <div onClick={() => setExpanded(isExp ? null : order.id)} style={{ padding: "16px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
                <span style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}`, borderRadius: 100, padding: "4px 12px", fontSize: 12, fontWeight: 600, flexShrink: 0 }}>{s.label}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontWeight: 700, fontSize: 15, color: "#0f172a" }}>{order.id}</span>
                    <span style={{ color: "#64748b", fontSize: 14 }}>{order.customer}</span>
                  </div>
                  <p style={{ color: "#94a3b8", fontSize: 12, margin: "2px 0 0" }}>{order.items.length} items · Ksh {order.total.toLocaleString()} · {order.payment} · {order.placedAt}</p>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  {s.next && (
                    <button onClick={e => { e.stopPropagation(); onUpdate(order.id, s.next); }} style={{ background: "#2563eb", border: "none", borderRadius: 8, color: "white", padding: "8px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>{s.nextLabel}</button>
                  )}
                  {order.status === "pending" && (
                    <button onClick={e => { e.stopPropagation(); onUpdate(order.id, "cancelled"); }} style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, color: "#dc2626", padding: "8px 14px", fontSize: 13, cursor: "pointer" }}>Reject</button>
                  )}
                  <span style={{ color: "#94a3b8", fontSize: 13 }}>{isExp ? "▲" : "▼"}</span>
                </div>
              </div>
              {isExp && (
                <div style={{ borderTop: "1px solid #f1f5f9", padding: "16px 20px", background: "#f8fafc" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                    <div>
                      <p style={{ fontSize: 12, fontWeight: 600, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.5, margin: "0 0 10px" }}>Items</p>
                      {order.items.map((item, i) => (
                        <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #e2e8f0" }}>
                          <span style={{ fontSize: 13, color: "#374151" }}>{item.name} × {item.qty}</span>
                          <span style={{ fontSize: 13, color: "#374151" }}>Ksh {(item.price * item.qty).toLocaleString()}</span>
                        </div>
                      ))}
                      <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0" }}>
                        <span style={{ fontWeight: 700 }}>Total</span>
                        <span style={{ fontWeight: 700, color: "#2563eb" }}>Ksh {order.total.toLocaleString()}</span>
                      </div>
                    </div>
                    <div>
                      <p style={{ fontSize: 12, fontWeight: 600, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.5, margin: "0 0 10px" }}>Customer</p>
                      {[["Name", order.customer], ["Phone", order.phone], ["Address", order.address], ["Payment", order.payment]].map(([k, v]) => (
                        <div key={k} style={{ marginBottom: 8 }}>
                          <span style={{ fontSize: 12, color: "#94a3b8" }}>{k}: </span>
                          <span style={{ fontSize: 13, color: "#374151" }}>{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MenuPage() {
  const [items, setItems] = useState(mockMenuItems);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [catFilter, setCatFilter] = useState("all");
  const cats = ["all", ...new Set(items.map(i => i.category))];
  const shown = catFilter === "all" ? items : items.filter(i => i.category === catFilter);

  function toggle(id) { setItems(p => p.map(i => i.id === id ? { ...i, available: !i.available } : i)); }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div style={{ display: "flex", gap: 8 }}>
          {cats.map(c => <button key={c} onClick={() => setCatFilter(c)} style={{ padding: "7px 14px", borderRadius: 100, border: "1px solid", borderColor: catFilter === c ? "#2563eb" : "#e2e8f0", background: catFilter === c ? "#eff6ff" : "white", color: catFilter === c ? "#2563eb" : "#64748b", fontSize: 13, cursor: "pointer" }}>{c === "all" ? "All" : c}</button>)}
        </div>
        <button onClick={() => { setEditItem(null); setShowForm(true); }} style={{ background: "#2563eb", border: "none", borderRadius: 10, color: "white", padding: "10px 18px", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>+ Add item</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px,1fr))", gap: 14 }}>
        {shown.map(item => (
          <div key={item.id} style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 14, padding: "16px 18px", opacity: item.available ? 1 : 0.6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <p style={{ fontWeight: 600, fontSize: 15, color: "#0f172a", margin: 0 }}>{item.name}</p>
                  {item.popular && <span style={{ background: "#eff6ff", color: "#2563eb", fontSize: 10, fontWeight: 700, padding: "2px 6px", borderRadius: 100, border: "1px solid #bfdbfe" }}>Popular</span>}
                </div>
                <p style={{ color: "#64748b", fontSize: 12, margin: "4px 0 6px", lineHeight: 1.4 }}>{item.desc}</p>
                <span style={{ background: "#f1f5f9", color: "#64748b", borderRadius: 6, padding: "2px 8px", fontSize: 11 }}>{item.category}</span>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 12, borderTop: "1px solid #f1f5f9" }}>
              <span style={{ fontWeight: 700, fontSize: 16, color: "#0f172a" }}>Ksh {item.price.toLocaleString()}</span>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <button onClick={() => { setEditItem(item); setShowForm(true); }} style={{ background: "#f1f5f9", border: "none", borderRadius: 8, color: "#64748b", padding: "5px 12px", fontSize: 12, cursor: "pointer" }}>Edit</button>
                <button onClick={() => toggle(item.id)} style={{ width: 40, height: 22, borderRadius: 11, background: item.available ? "#16a34a" : "#e2e8f0", border: "none", cursor: "pointer", position: "relative", transition: "background 0.2s" }}>
                  <div style={{ width: 16, height: 16, borderRadius: "50%", background: "white", position: "absolute", top: 3, left: item.available ? 21 : 3, transition: "left 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {showForm && <ItemModal item={editItem} onSave={item => { if (item.id) setItems(p => p.map(i => i.id === item.id ? item : i)); else setItems(p => [...p, { ...item, id: Date.now() }]); setShowForm(false); }} onClose={() => setShowForm(false)} />}
    </div>
  );
}

function ItemModal({ item, onSave, onClose }) {
  const [form, setForm] = useState(item || { name: "", desc: "", price: "", category: "Mains", available: true, popular: false });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.3)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ background: "white", borderRadius: 18, padding: 28, width: "100%", maxWidth: 440, boxShadow: "0 20px 50px rgba(0,0,0,0.15)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 24 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: "#0f172a" }}>{item ? "Edit item" : "Add new item"}</h2>
          <button onClick={onClose} style={{ background: "#f1f5f9", border: "none", borderRadius: 8, width: 32, height: 32, cursor: "pointer" }}>✕</button>
        </div>
        {[["Item name", "name", "text", "e.g. Nyama Choma"], ["Description", "desc", "text", "Brief description"]].map(([label, key, type, ph]) => (
          <div key={key} style={{ marginBottom: 14 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#374151", marginBottom: 6 }}>{label}</label>
            <input value={form[key]} onChange={e => set(key, e.target.value)} placeholder={ph} style={{ width: "100%", padding: "10px 14px", border: "1px solid #e2e8f0", borderRadius: 10, fontSize: 14, outline: "none" }} />
          </div>
        ))}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
          <div>
            <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#374151", marginBottom: 6 }}>Price (Ksh)</label>
            <input type="number" value={form.price} onChange={e => set("price", e.target.value)} style={{ width: "100%", padding: "10px 14px", border: "1px solid #e2e8f0", borderRadius: 10, fontSize: 14, outline: "none" }} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#374151", marginBottom: 6 }}>Category</label>
            <select value={form.category} onChange={e => set("category", e.target.value)} style={{ width: "100%", padding: "10px 14px", border: "1px solid #e2e8f0", borderRadius: 10, fontSize: 14, outline: "none", background: "white" }}>
              {["Mains","Snacks","Drinks","Desserts","Sides"].map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div style={{ display: "flex", gap: 20, marginBottom: 20 }}>
          {[["available","Available"],["popular","Mark as popular"]].map(([key, label]) => (
            <label key={key} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
              <input type="checkbox" checked={form[key]} onChange={e => set(key, e.target.checked)} />
              <span style={{ fontSize: 13, color: "#374151" }}>{label}</span>
            </label>
          ))}
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose} style={{ flex: 1, background: "#f1f5f9", border: "none", borderRadius: 10, color: "#64748b", padding: "12px", cursor: "pointer" }}>Cancel</button>
          <button onClick={() => onSave({ ...form, price: Number(form.price) })} style={{ flex: 2, background: "#2563eb", border: "none", borderRadius: 10, color: "white", padding: "12px", fontWeight: 600, cursor: "pointer" }}>{item ? "Save changes" : "Add item"}</button>
        </div>
      </div>
    </div>
  );
}

function EarningsPage() {
  const [period, setPeriod] = useState("week");
  const data = mockEarnings[period];
  const maxRev = Math.max(...mockEarnings.dailyBreakdown.map(d => d.revenue));

  return (
    <div>
      <div style={{ display: "flex", gap: 4, marginBottom: 24, background: "#f1f5f9", padding: 4, borderRadius: 10, width: "fit-content" }}>
        {[["today","Today"],["week","This week"],["month","This month"]].map(([val, label]) => (
          <button key={val} onClick={() => setPeriod(val)} style={{ padding: "7px 18px", borderRadius: 8, border: "none", background: period === val ? "white" : "none", color: period === val ? "#0f172a" : "#64748b", fontSize: 13, fontWeight: period === val ? 600 : 400, cursor: "pointer", boxShadow: period === val ? "0 1px 3px rgba(0,0,0,0.08)" : "none" }}>{label}</button>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 24 }}>
        {[["Revenue", `Ksh ${data.revenue.toLocaleString()}`, "#2563eb", "💰"],["Orders", data.orders, "#7c3aed", "📋"],["Deliveries", data.deliveries, "#16a34a", "🛵"]].map(([label, val, color, icon]) => (
          <div key={label} style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 14, padding: "20px 22px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <p style={{ color: "#64748b", fontSize: 13, margin: 0 }}>{label}</p>
              <span style={{ fontSize: 20 }}>{icon}</span>
            </div>
            <p style={{ color, fontSize: 26, fontWeight: 800, margin: 0 }}>{val}</p>
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 14, padding: "20px 22px" }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", margin: "0 0 20px" }}>Daily revenue</h3>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 120 }}>
            {mockEarnings.dailyBreakdown.map((d, i) => {
              const h = (d.revenue / maxRev) * 100;
              const isToday = i === new Date().getDay() - 1;
              return (
                <div key={d.day} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, height: "100%" }}>
                  <div style={{ flex: 1, display: "flex", alignItems: "flex-end", width: "100%" }}>
                    <div style={{ width: "100%", height: `${h}%`, minHeight: 4, background: isToday ? "#2563eb" : "#bfdbfe", borderRadius: "4px 4px 0 0" }} />
                  </div>
                  <span style={{ color: isToday ? "#2563eb" : "#94a3b8", fontSize: 11, fontWeight: isToday ? 700 : 400 }}>{d.day}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 14, padding: "20px 22px" }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", margin: "0 0 16px" }}>Top items</h3>
          {mockEarnings.topItems.slice(0, 4).map((item, i) => {
            const max = Math.max(...mockEarnings.topItems.map(t => t.sold));
            return (
              <div key={item.name} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontSize: 13, color: "#374151" }}>{item.name}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#0f172a" }}>{item.sold} sold</span>
                </div>
                <div style={{ background: "#f1f5f9", borderRadius: 4, height: 5 }}>
                  <div style={{ width: `${(item.sold / max) * 100}%`, height: "100%", background: "#2563eb", borderRadius: 4 }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function SettingsPage() {
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({ name: "Mama's Kitchen", phone: "0712345678", email: "mamas@kitchen.ke", area: "Westlands", city: "Nairobi", deliveryFee: 80, minOrder: 200, openTime: "07:00", closeTime: "22:00" });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div style={{ maxWidth: 600 }}>
      {[
        { title: "Restaurant profile", fields: [["Restaurant name","name","text",""],["Phone","phone","tel",""],["Email","email","email",""]] },
        { title: "Location & hours", fields: [["Area","area","text",""],["City","city","text",""],["Open time","openTime","time",""],["Close time","closeTime","time",""]] },
      ].map(section => (
        <div key={section.title} style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 14, padding: "20px 22px", marginBottom: 16 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", margin: "0 0 18px" }}>{section.title}</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            {section.fields.map(([label, key, type]) => (
              <div key={key}>
                <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#374151", marginBottom: 6 }}>{label}</label>
                <input type={type} value={form[key]} onChange={e => set(key, e.target.value)} style={{ width: "100%", padding: "10px 14px", border: "1px solid #e2e8f0", borderRadius: 10, fontSize: 14, outline: "none" }} />
              </div>
            ))}
          </div>
        </div>
      ))}
      <button onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2500); }} style={{ width: "100%", background: saved ? "#16a34a" : "#2563eb", border: "none", borderRadius: 12, padding: "14px", color: "white", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>
        {saved ? "✓ Saved!" : "Save changes"}
      </button>
    </div>
  );
}

function Login({ onLogin }) {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 380 }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: "#2563eb", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px", color: "white", fontWeight: 800, fontSize: 22 }}>T</div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: "#0f172a", margin: "0 0 4px" }}>trampet</h1>
          <p style={{ color: "#64748b", fontSize: 14 }}>Restaurant partner portal</p>
        </div>
        <div style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 18, padding: "28px 24px", boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: "#0f172a", margin: "0 0 22px" }}>Sign in</h2>
          {[["Phone number", phone, setPhone, "tel", "0712 345 678"], ["Password", password, setPassword, "password", "••••••••"]].map(([label, val, setter, type, ph]) => (
            <div key={label} style={{ marginBottom: 14 }}>
              <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#374151", marginBottom: 6 }}>{label}</label>
              <input value={val} onChange={e => setter(e.target.value)} type={type} placeholder={ph} onKeyDown={e => e.key === "Enter" && onLogin()} style={{ width: "100%", padding: "11px 14px", border: "1px solid #e2e8f0", borderRadius: 10, fontSize: 14, outline: "none" }} />
            </div>
          ))}
          <button onClick={() => { setLoading(true); setTimeout(onLogin, 1000); }} style={{ width: "100%", background: "#2563eb", border: "none", borderRadius: 12, padding: "13px", color: "white", fontSize: 15, fontWeight: 700, cursor: "pointer", marginTop: 6 }}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
          <p style={{ color: "#94a3b8", fontSize: 12, textAlign: "center", marginTop: 14 }}>Demo: any phone + password</p>
        </div>
      </div>
    </div>
  );
}
