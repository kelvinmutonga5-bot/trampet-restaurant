import { useState, useEffect, useCallback } from "react";
import * as api from "./api.js";

const STATUS = {
  pending:   { label:"New order",  color:"#d97706", bg:"#fffbeb", border:"#fde68a", next:"accepted",  btn:"Accept order", icon:"🔔" },
  accepted:  { label:"Accepted",   color:"#2563eb", bg:"#eff6ff", border:"#bfdbfe", next:"preparing", btn:"Start preparing", icon:"✅" },
  preparing: { label:"Preparing",  color:"#7c3aed", bg:"#f5f3ff", border:"#ddd6fe", next:"ready",     btn:"Mark ready", icon:"👨‍🍳" },
  ready:     { label:"Ready",      color:"#0891b2", bg:"#ecfeff", border:"#a5f3fc", next:"delivered", btn:"Mark delivered", icon:"📦" },
  delivered: { label:"Delivered",  color:"#16a34a", bg:"#f0fdf4", border:"#bbf7d0", next:null, icon:"✓" },
  cancelled: { label:"Cancelled",  color:"#dc2626", bg:"#fef2f2", border:"#fecaca", next:null, icon:"✕" },
};

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!api.getToken());
  const [page, setPage] = useState("orders");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [storeOpen, setStoreOpen] = useState(true);
  const [newAlert, setNewAlert] = useState(null);

  const loadOrders = useCallback(async () => {
    if (!loggedIn) return;
    try {
      setLoading(true);
      const data = await api.fetchRestaurantOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [loggedIn]);

  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 15000); // Poll every 15s
    return () => clearInterval(interval);
  }, [loadOrders]);

  async function updateStatus(orderId, status) {
    try {
      await api.updateOrderStatus(orderId, status);
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
    } catch (e) {
      alert("Failed to update: " + e.message);
    }
  }

  if (!loggedIn) return <Login onLogin={() => setLoggedIn(true)} />;

  const pending = orders.filter(o => o.status === "pending").length;
  const active = orders.filter(o => ["pending","accepted","preparing","ready"].includes(o.status));
  const history = orders.filter(o => ["delivered","cancelled"].includes(o.status));

  return (
    <div style={{ display:"flex", minHeight:"100vh", background:"#f8fafc", fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" }}>
      {/* Sidebar */}
      <aside style={{ width:220, background:"white", borderRight:"1px solid #e2e8f0", position:"fixed", top:0, left:0, bottom:0, display:"flex", flexDirection:"column", zIndex:100 }}>
        <div style={{ padding:"20px 18px", borderBottom:"1px solid #f1f5f9" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:38, height:38, borderRadius:10, background:"linear-gradient(135deg,#2563eb,#1d4ed8)", display:"flex", alignItems:"center", justifyContent:"center", color:"white", fontWeight:800, fontSize:16, boxShadow:"0 2px 8px rgba(37,99,235,0.3)" }}>T</div>
            <div>
              <p style={{ fontWeight:800, fontSize:15, color:"#0f172a", margin:0 }}>trampet</p>
              <p style={{ color:"#64748b", fontSize:11, margin:0 }}>Restaurant portal</p>
            </div>
          </div>
        </div>

        <nav style={{ padding:"12px 10px", flex:1 }}>
          {[["orders","📋","Orders",pending],["menu","🍽️","Menu",0],["earnings","📊","Earnings",0],["settings","⚙️","Settings",0]].map(([id,icon,label,badge]) => (
            <button key={id} onClick={() => setPage(id)} style={{ width:"100%", display:"flex", alignItems:"center", gap:10, padding:"10px 12px", borderRadius:10, background: page===id?"#eff6ff":"transparent", border:"none", cursor:"pointer", marginBottom:2, color: page===id?"#2563eb":"#64748b", transition:"all 0.15s" }}>
              <span style={{ fontSize:17 }}>{icon}</span>
              <span style={{ fontSize:14, fontWeight: page===id?600:400, flex:1, textAlign:"left" }}>{label}</span>
              {badge > 0 && <span style={{ background:"#ef4444", color:"white", borderRadius:100, minWidth:20, height:20, display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700, padding:"0 4px" }}>{badge}</span>}
            </button>
          ))}
        </nav>

        <div style={{ padding:"14px 16px", borderTop:"1px solid #f1f5f9" }}>
          <div style={{ background:"#f8fafc", border:"1px solid #e2e8f0", borderRadius:12, padding:"12px 14px" }}>
            <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:8 }}>
              <div style={{ width:32, height:32, borderRadius:8, background:"#2563eb", display:"flex", alignItems:"center", justifyContent:"center", color:"white", fontWeight:700, fontSize:12 }}>MK</div>
              <div>
                <p style={{ fontWeight:600, fontSize:13, color:"#0f172a", margin:0 }}>Mama's Kitchen</p>
                <p style={{ color:"#64748b", fontSize:11, margin:0 }}>Westlands, Nairobi</p>
              </div>
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <button onClick={() => setStoreOpen(p=>!p)} style={{ width:38, height:20, borderRadius:10, background: storeOpen?"#16a34a":"#e2e8f0", border:"none", cursor:"pointer", position:"relative", transition:"background 0.2s", flexShrink:0 }}>
                <div style={{ width:14, height:14, borderRadius:"50%", background:"white", position:"absolute", top:3, left: storeOpen?21:3, transition:"left 0.2s", boxShadow:"0 1px 3px rgba(0,0,0,0.2)" }}/>
              </button>
              <span style={{ fontSize:12, fontWeight:600, color: storeOpen?"#16a34a":"#94a3b8" }}>{storeOpen?"Open":"Closed"}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main style={{ marginLeft:220, flex:1, display:"flex", flexDirection:"column" }}>
        <header style={{ background:"white", borderBottom:"1px solid #e2e8f0", padding:"0 28px", height:60, display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:50, boxShadow:"0 1px 3px rgba(0,0,0,0.04)" }}>
          <div>
            <h1 style={{ fontSize:17, fontWeight:700, color:"#0f172a", margin:0 }}>
              {page==="orders"&&"Live Orders"}
              {page==="menu"&&"Menu Manager"}
              {page==="earnings"&&"Earnings"}
              {page==="settings"&&"Settings"}
            </h1>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            {page==="orders" && (
              <button onClick={loadOrders} style={{ background:"#f1f5f9", border:"1px solid #e2e8f0", borderRadius:8, color:"#64748b", padding:"6px 14px", fontSize:12, cursor:"pointer", display:"flex", alignItems:"center", gap:6 }}>
                🔄 Refresh
              </button>
            )}
            <button onClick={() => { api.logout(); setLoggedIn(false); }} style={{ background:"none", border:"1px solid #e2e8f0", borderRadius:8, color:"#64748b", padding:"6px 14px", fontSize:12, cursor:"pointer" }}>Sign out</button>
          </div>
        </header>

        <div style={{ padding:28, flex:1 }}>
          {page==="orders" && <OrdersPage orders={orders} active={active} history={history} loading={loading} onUpdate={updateStatus} />}
          {page==="menu" && <MenuPage />}
          {page==="earnings" && <EarningsPage orders={orders} />}
          {page==="settings" && <SettingsPage />}
        </div>
      </main>

      {/* New order toast */}
      {newAlert && (
        <div style={{ position:"fixed", bottom:28, right:28, zIndex:999, background:"white", border:"2px solid #2563eb", borderRadius:16, padding:"16px 20px", maxWidth:300, boxShadow:"0 8px 32px rgba(37,99,235,0.2)", animation:"slideUp 0.3s ease" }}>
          <div style={{ display:"flex", gap:12, alignItems:"flex-start" }}>
            <div style={{ width:40, height:40, borderRadius:10, background:"#eff6ff", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, flexShrink:0 }}>🔔</div>
            <div>
              <p style={{ color:"#2563eb", fontSize:13, fontWeight:700, margin:"0 0 3px" }}>New order!</p>
              <p style={{ color:"#0f172a", fontSize:14, fontWeight:600, margin:"0 0 2px" }}>{newAlert.id}</p>
              <p style={{ color:"#64748b", fontSize:12, margin:0 }}>Ksh {newAlert.total?.toLocaleString()}</p>
            </div>
          </div>
          <style>{`@keyframes slideUp{from{transform:translateY(20px);opacity:0}to{transform:translateY(0);opacity:1}}`}</style>
        </div>
      )}
    </div>
  );
}

function OrdersPage({ orders, active, history, loading, onUpdate }) {
  const [tab, setTab] = useState("active");
  const [expanded, setExpanded] = useState(null);
  const shown = tab === "active" ? active : history;

  return (
    <div>
      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:28 }}>
        {[["New",orders.filter(o=>o.status==="pending").length,"#d97706","#fffbeb","🔔"],
          ["Preparing",orders.filter(o=>["accepted","preparing"].includes(o.status)).length,"#7c3aed","#f5f3ff","👨‍🍳"],
          ["Ready",orders.filter(o=>o.status==="ready").length,"#0891b2","#ecfeff","📦"],
          ["Delivered today",orders.filter(o=>o.status==="delivered").length,"#16a34a","#f0fdf4","✓"]].map(([label,count,color,bg,icon]) => (
          <div key={label} style={{ background:"white", border:"1px solid #e2e8f0", borderRadius:14, padding:"18px 20px", boxShadow:"0 1px 4px rgba(0,0,0,0.04)" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
              <p style={{ color:"#64748b", fontSize:12, fontWeight:500, margin:0, textTransform:"uppercase", letterSpacing:0.5 }}>{label}</p>
              <div style={{ width:34, height:34, borderRadius:8, background:bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16 }}>{icon}</div>
            </div>
            <p style={{ color, fontSize:32, fontWeight:800, margin:0, lineHeight:1 }}>{count}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display:"flex", gap:4, marginBottom:20, background:"#f1f5f9", padding:4, borderRadius:10, width:"fit-content" }}>
        {[["active",`Active (${active.length})`],["history",`History (${history.length})`]].map(([val,label]) => (
          <button key={val} onClick={() => setTab(val)} style={{ padding:"8px 20px", borderRadius:8, border:"none", background: tab===val?"white":"transparent", color: tab===val?"#0f172a":"#64748b", fontSize:13, fontWeight: tab===val?600:400, cursor:"pointer", boxShadow: tab===val?"0 1px 3px rgba(0,0,0,0.08)":none, transition:"all 0.15s" }}>{label}</button>
        ))}
      </div>

      {loading && <div style={{ textAlign:"center", padding:"40px", color:"#64748b" }}>Loading orders...</div>}

      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {shown.length === 0 && !loading ? (
          <div style={{ background:"white", border:"1px solid #e2e8f0", borderRadius:14, padding:"56px", textAlign:"center" }}>
            <div style={{ fontSize:48, marginBottom:12 }}>🍽️</div>
            <p style={{ color:"#64748b", fontSize:16, fontWeight:500 }}>No {tab==="active"?"active":""} orders right now</p>
            <p style={{ color:"#94a3b8", fontSize:13, marginTop:4 }}>{tab==="active"?"New orders will appear here automatically":"Completed orders will show here"}</p>
          </div>
        ) : shown.map(order => {
          const s = STATUS[order.status] || STATUS.pending;
          const isExp = expanded === order.id;
          const items = order.items || [];
          return (
            <div key={order.id} style={{ background:"white", border:"1px solid #e2e8f0", borderRadius:14, overflow:"hidden", boxShadow:"0 1px 4px rgba(0,0,0,0.04)", borderLeft:`4px solid ${s.color}` }}>
              <div onClick={() => setExpanded(isExp?null:order.id)} style={{ padding:"16px 20px", cursor:"pointer", display:"flex", alignItems:"center", gap:14, flexWrap:"wrap" }}>
                <div style={{ background:s.bg, border:`1px solid ${s.border}`, borderRadius:100, padding:"4px 12px", display:"flex", alignItems:"center", gap:6, flexShrink:0 }}>
                  <span style={{ fontSize:12 }}>{s.icon}</span>
                  <span style={{ color:s.color, fontSize:12, fontWeight:700 }}>{s.label}</span>
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10, flexWrap:"wrap" }}>
                    <span style={{ fontWeight:700, fontSize:15, color:"#0f172a" }}>{order.id}</span>
                    <span style={{ color:"#64748b", fontSize:14 }}>{order.customer_name || "Customer"}</span>
                    <span style={{ color:"#94a3b8", fontSize:12, marginLeft:"auto" }}>{order.placedAt || new Date(order.created_at).toLocaleTimeString("en-KE",{hour:"2-digit",minute:"2-digit"})}</span>
                  </div>
                  <p style={{ color:"#94a3b8", fontSize:12, margin:"3px 0 0" }}>
                    {items.length || "?"} items · Ksh {order.total?.toLocaleString() || order.subtotal?.toLocaleString()} · {order.payment_method || order.payment}
                  </p>
                </div>
                <div style={{ display:"flex", gap:8, alignItems:"center", flexShrink:0 }}>
                  {s.next && (
                    <button onClick={e => { e.stopPropagation(); onUpdate(order.id, s.next); }} style={{ background:"linear-gradient(135deg,#2563eb,#1d4ed8)", border:"none", borderRadius:8, color:"white", padding:"9px 18px", fontSize:13, fontWeight:600, cursor:"pointer", boxShadow:"0 2px 8px rgba(37,99,235,0.2)" }}>{s.btn}</button>
                  )}
                  {order.status === "pending" && (
                    <button onClick={e => { e.stopPropagation(); onUpdate(order.id, "cancelled"); }} style={{ background:"#fef2f2", border:"1px solid #fecaca", borderRadius:8, color:"#dc2626", padding:"9px 14px", fontSize:13, cursor:"pointer" }}>Reject</button>
                  )}
                  <span style={{ color:"#94a3b8", fontSize:12 }}>{isExp?"▲":"▼"}</span>
                </div>
              </div>

              {isExp && (
                <div style={{ borderTop:"1px solid #f1f5f9", padding:"18px 20px", background:"#fafafa" }}>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:24 }}>
                    <div>
                      <p style={{ fontSize:12, fontWeight:600, color:"#64748b", textTransform:"uppercase", letterSpacing:0.5, margin:"0 0 12px" }}>Order items</p>
                      <div style={{ background:"white", border:"1px solid #e2e8f0", borderRadius:10, overflow:"hidden" }}>
                        {items.map((item, i) => (
                          <div key={i} style={{ display:"flex", justifyContent:"space-between", padding:"10px 14px", borderBottom: i<items.length-1?"1px solid #f1f5f9":"none" }}>
                            <span style={{ fontSize:13, color:"#374151" }}>{item.name || item.item_name} <span style={{ color:"#94a3b8" }}>×{item.qty || item.quantity}</span></span>
                            <span style={{ fontSize:13, fontWeight:600, color:"#0f172a" }}>Ksh {((item.price||0) * (item.qty||item.quantity||1)).toLocaleString()}</span>
                          </div>
                        ))}
                        <div style={{ display:"flex", justifyContent:"space-between", padding:"10px 14px", background:"#f8fafc" }}>
                          <span style={{ fontWeight:700, fontSize:14 }}>Total</span>
                          <span style={{ fontWeight:700, fontSize:14, color:"#2563eb" }}>Ksh {(order.total||order.subtotal||0).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <p style={{ fontSize:12, fontWeight:600, color:"#64748b", textTransform:"uppercase", letterSpacing:0.5, margin:"0 0 12px" }}>Delivery info</p>
                      <div style={{ background:"white", border:"1px solid #e2e8f0", borderRadius:10, overflow:"hidden" }}>
                        {[["Customer", order.customer_name],["Phone", order.customer_phone],["Address", order.delivery_address],["City", order.delivery_city],["Payment", order.payment_method]].filter(([,v])=>v).map(([k,v],i,arr) => (
                          <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"10px 14px", borderBottom: i<arr.length-1?"1px solid #f1f5f9":"none" }}>
                            <span style={{ fontSize:12, color:"#94a3b8" }}>{k}</span>
                            <span style={{ fontSize:13, color:"#374151", maxWidth:180, textAlign:"right" }}>{v}</span>
                          </div>
                        ))}
                      </div>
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
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [catFilter, setCatFilter] = useState("all");
  const [restaurantId, setRestaurantId] = useState(null);

  useEffect(() => {
    api.fetchMyRestaurant().then(data => {
      setRestaurantId(data.restaurant?.id);
      return api.fetchMenu(data.restaurant?.id);
    }).then(menu => {
      setItems(Array.isArray(menu) ? menu : []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  async function toggle(id, current) {
    try {
      await api.toggleMenuItem(id, !current);
      setItems(prev => prev.map(i => i.id === id ? { ...i, is_available: !current } : i));
    } catch(e) { alert(e.message); }
  }

  async function saveItem(form) {
    try {
      if (form.id) {
        const updated = await api.updateMenuItem(form.id, form);
        setItems(prev => prev.map(i => i.id === form.id ? updated : i));
      } else {
        const created = await api.addMenuItem({ ...form, restaurant_id: restaurantId });
        setItems(prev => [...prev, created]);
      }
      setShowForm(false); setEditItem(null);
    } catch(e) { alert(e.message); }
  }

  async function deleteItem(id) {
    if (!confirm("Delete this item?")) return;
    try { await api.deleteMenuItem(id); setItems(prev => prev.filter(i => i.id !== id)); }
    catch(e) { alert(e.message); }
  }

  const cats = ["all", ...new Set(items.map(i => i.category).filter(Boolean))];
  const shown = catFilter === "all" ? items : items.filter(i => i.category === catFilter);

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
        <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
          {cats.map(c => (
            <button key={c} onClick={() => setCatFilter(c)} style={{ padding:"7px 16px", borderRadius:100, border:"1.5px solid", borderColor: catFilter===c?"#2563eb":"#e2e8f0", background: catFilter===c?"#eff6ff":"white", color: catFilter===c?"#2563eb":"#64748b", fontSize:13, cursor:"pointer" }}>
              {c === "all" ? `All (${items.length})` : c}
            </button>
          ))}
        </div>
        <button onClick={() => { setEditItem(null); setShowForm(true); }} style={{ background:"linear-gradient(135deg,#2563eb,#1d4ed8)", border:"none", borderRadius:10, color:"white", padding:"10px 20px", fontSize:14, fontWeight:600, cursor:"pointer", boxShadow:"0 2px 8px rgba(37,99,235,0.3)" }}>+ Add item</button>
      </div>

      {loading ? <div style={{ textAlign:"center", padding:40, color:"#64748b" }}>Loading menu...</div> : (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(290px,1fr))", gap:14 }}>
          {shown.map(item => (
            <div key={item.id} style={{ background:"white", border:"1px solid #e2e8f0", borderRadius:14, padding:"16px 18px", opacity: item.is_available!==false?1:0.6, boxShadow:"0 1px 4px rgba(0,0,0,0.04)" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
                <div style={{ flex:1 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <p style={{ fontWeight:700, fontSize:15, color:"#0f172a", margin:0 }}>{item.name}</p>
                    {item.is_popular && <span style={{ background:"#fef3c7", color:"#d97706", fontSize:10, fontWeight:700, padding:"2px 6px", borderRadius:100 }}>⭐ Popular</span>}
                  </div>
                  <p style={{ color:"#64748b", fontSize:12, margin:"4px 0 6px", lineHeight:1.4 }}>{item.description}</p>
                  <span style={{ background:"#f1f5f9", color:"#64748b", borderRadius:6, padding:"2px 8px", fontSize:11 }}>{item.category}</span>
                </div>
              </div>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", paddingTop:12, borderTop:"1px solid #f1f5f9" }}>
                <span style={{ fontWeight:800, fontSize:17, color:"#0f172a" }}>Ksh {item.price?.toLocaleString()}</span>
                <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                  <button onClick={() => deleteItem(item.id)} style={{ background:"none", border:"none", color:"#dc2626", cursor:"pointer", fontSize:16, padding:"4px" }}>🗑</button>
                  <button onClick={() => { setEditItem(item); setShowForm(true); }} style={{ background:"#f1f5f9", border:"none", borderRadius:8, color:"#374151", padding:"6px 12px", fontSize:12, cursor:"pointer", fontWeight:500 }}>Edit</button>
                  <button onClick={() => toggle(item.id, item.is_available!==false)} style={{ width:40, height:22, borderRadius:11, background: item.is_available!==false?"#16a34a":"#e2e8f0", border:"none", cursor:"pointer", position:"relative", transition:"background 0.2s" }}>
                    <div style={{ width:16, height:16, borderRadius:"50%", background:"white", position:"absolute", top:3, left: item.is_available!==false?21:3, transition:"left 0.2s", boxShadow:"0 1px 3px rgba(0,0,0,0.2)" }}/>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && <ItemModal item={editItem} restaurantId={restaurantId} onSave={saveItem} onClose={() => { setShowForm(false); setEditItem(null); }} />}
    </div>
  );
}

function ItemModal({ item, restaurantId, onSave, onClose }) {
  const [form, setForm] = useState(item || { name:"", description:"", price:"", category:"Mains", is_available:true, is_popular:false, restaurant_id: restaurantId });
  const [saving, setSaving] = useState(false);
  const set = (k,v) => setForm(p => ({...p,[k]:v}));

  async function handleSave() {
    if (!form.name || !form.price) return;
    setSaving(true);
    await onSave({ ...form, price: Number(form.price) });
    setSaving(false);
  }

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.4)", zIndex:200, display:"flex", alignItems:"center", justifyContent:"center", padding:24, backdropFilter:"blur(4px)" }}>
      <div style={{ background:"white", borderRadius:20, padding:"28px", width:"100%", maxWidth:460, boxShadow:"0 20px 60px rgba(0,0,0,0.2)" }}>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:24 }}>
          <h2 style={{ fontSize:20, fontWeight:800, color:"#0f172a" }}>{item?"Edit item":"Add new item"}</h2>
          <button onClick={onClose} style={{ background:"#f1f5f9", border:"none", borderRadius:10, width:34, height:34, cursor:"pointer", fontSize:18 }}>✕</button>
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          {[["Item name","name","text","e.g. Nyama Choma (500g)"],["Description","description","text","Brief description of the item"]].map(([label,key,type,ph]) => (
            <div key={key}>
              <label style={{ display:"block", fontSize:13, fontWeight:500, color:"#374151", marginBottom:6 }}>{label}</label>
              <input value={form[key]||""} onChange={e => set(key,e.target.value)} type={type} placeholder={ph} style={{ width:"100%", padding:"11px 14px", border:"1px solid #e2e8f0", borderRadius:10, fontSize:14, outline:"none" }} onFocus={e => e.target.style.borderColor="#2563eb"} onBlur={e => e.target.style.borderColor="#e2e8f0"}/>
            </div>
          ))}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            <div>
              <label style={{ display:"block", fontSize:13, fontWeight:500, color:"#374151", marginBottom:6 }}>Price (Ksh)</label>
              <input type="number" value={form.price||""} onChange={e => set("price",e.target.value)} placeholder="0" style={{ width:"100%", padding:"11px 14px", border:"1px solid #e2e8f0", borderRadius:10, fontSize:14, outline:"none" }}/>
            </div>
            <div>
              <label style={{ display:"block", fontSize:13, fontWeight:500, color:"#374151", marginBottom:6 }}>Category</label>
              <select value={form.category||"Mains"} onChange={e => set("category",e.target.value)} style={{ width:"100%", padding:"11px 14px", border:"1px solid #e2e8f0", borderRadius:10, fontSize:14, outline:"none", background:"white" }}>
                {["Mains","Snacks","Drinks","Desserts","Sides","Breads","Salads","Bowls"].map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display:"flex", gap:20 }}>
            {[["is_available","Available to order"],["is_popular","Mark as popular"]].map(([key,label]) => (
              <label key={key} style={{ display:"flex", alignItems:"center", gap:8, cursor:"pointer" }}>
                <input type="checkbox" checked={!!form[key]} onChange={e => set(key,e.target.checked)} style={{ width:16, height:16, accentColor:"#2563eb" }}/>
                <span style={{ fontSize:13, color:"#374151" }}>{label}</span>
              </label>
            ))}
          </div>
        </div>
        <div style={{ display:"flex", gap:10, marginTop:24 }}>
          <button onClick={onClose} style={{ flex:1, background:"#f1f5f9", border:"none", borderRadius:10, color:"#64748b", padding:"12px", fontSize:14, cursor:"pointer", fontWeight:500 }}>Cancel</button>
          <button onClick={handleSave} disabled={saving||!form.name||!form.price} style={{ flex:2, background: saving||!form.name||!form.price?"#93c5fd":"linear-gradient(135deg,#2563eb,#1d4ed8)", border:"none", borderRadius:10, color:"white", padding:"12px", fontSize:14, fontWeight:700, cursor: saving?"not-allowed":"pointer", boxShadow:"0 2px 8px rgba(37,99,235,0.25)" }}>
            {saving?"Saving...":(item?"Save changes":"Add to menu")}
          </button>
        </div>
      </div>
    </div>
  );
}

function EarningsPage({ orders }) {
  const delivered = orders.filter(o => o.status === "delivered");
  const revenue = delivered.reduce((s,o) => s + (o.subtotal||0), 0);
  const commission = delivered.reduce((s,o) => s + (o.commission||0), 0);
  const net = revenue - commission;

  return (
    <div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16, marginBottom:28 }}>
        {[["Gross Revenue","💰",`Ksh ${revenue.toLocaleString()}`,"#2563eb"],["Commission (15%)","🏦",`Ksh ${commission.toLocaleString()}`,"#dc2626"],["Your Earnings","💚",`Ksh ${net.toLocaleString()}`,"#16a34a"]].map(([label,icon,val,color]) => (
          <div key={label} style={{ background:"white", border:"1px solid #e2e8f0", borderRadius:14, padding:"22px", boxShadow:"0 1px 4px rgba(0,0,0,0.04)" }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:12 }}>
              <p style={{ color:"#64748b", fontSize:13, margin:0 }}>{label}</p>
              <span style={{ fontSize:22 }}>{icon}</span>
            </div>
            <p style={{ color, fontSize:28, fontWeight:800, margin:0 }}>{val}</p>
            <p style={{ color:"#94a3b8", fontSize:12, margin:"6px 0 0" }}>All time · {delivered.length} orders</p>
          </div>
        ))}
      </div>
      <div style={{ background:"white", border:"1px solid #e2e8f0", borderRadius:14, overflow:"hidden" }}>
        <div style={{ padding:"16px 20px", borderBottom:"1px solid #f1f5f9" }}>
          <h3 style={{ fontSize:15, fontWeight:700, color:"#0f172a", margin:0 }}>Recent delivered orders</h3>
        </div>
        {delivered.length === 0 ? (
          <p style={{ padding:"32px", textAlign:"center", color:"#94a3b8" }}>No delivered orders yet</p>
        ) : (
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead><tr style={{ background:"#f8fafc" }}>
              {["Order ID","Customer","Amount","Payment","Time"].map(h => <th key={h} style={{ padding:"10px 16px", textAlign:"left", fontSize:12, fontWeight:600, color:"#64748b", textTransform:"uppercase", letterSpacing:0.5, borderBottom:"1px solid #e2e8f0" }}>{h}</th>)}
            </tr></thead>
            <tbody>
              {delivered.slice(0,20).map((o,i,arr) => (
                <tr key={o.id} style={{ borderBottom: i<arr.length-1?"1px solid #f8fafc":"none" }}>
                  <td style={{ padding:"12px 16px", fontSize:13, color:"#2563eb", fontFamily:"monospace", fontWeight:600 }}>{o.id}</td>
                  <td style={{ padding:"12px 16px", fontSize:13, color:"#374151" }}>{o.customer_name||"—"}</td>
                  <td style={{ padding:"12px 16px", fontSize:13, fontWeight:600, color:"#0f172a" }}>Ksh {(o.subtotal||0).toLocaleString()}</td>
                  <td style={{ padding:"12px 16px", fontSize:13, color: o.payment_method==="mpesa"?"#2563eb":"#64748b" }}>{o.payment_method}</td>
                  <td style={{ padding:"12px 16px", fontSize:12, color:"#94a3b8" }}>{o.created_at?new Date(o.created_at).toLocaleDateString("en-KE"):o.placedAt||"—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div style={{ marginTop:14, background:"#fffbeb", border:"1px solid #fde68a", borderRadius:12, padding:"14px 18px", display:"flex", gap:10 }}>
        <span>ℹ️</span>
        <p style={{ color:"#92400e", fontSize:13, margin:0 }}>Trampet deducts 15% commission on each order. Payouts are processed every Friday via M-Pesa.</p>
      </div>
    </div>
  );
}

function SettingsPage() {
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({ name:"", phone:"", email:"", area:"", city:"Nairobi", delivery_fee:80, min_order:200, open_time:"07:00", close_time:"22:00" });
  const [loading, setLoading] = useState(true);
  const set = (k,v) => setForm(p => ({...p,[k]:v}));

  useEffect(() => {
    api.fetchMyRestaurant().then(data => {
      if (data.restaurant) setForm(prev => ({...prev, ...data.restaurant}));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  async function save() {
    try {
      await api.updateRestaurant(form.id, form);
      setSaved(true); setTimeout(() => setSaved(false), 2500);
    } catch(e) { alert(e.message); }
  }

  if (loading) return <div style={{ textAlign:"center", padding:40, color:"#64748b" }}>Loading settings...</div>;

  return (
    <div style={{ maxWidth:620 }}>
      {[
        { title:"🏪 Restaurant profile", fields:[["Restaurant name","name","text"],["Phone","phone","tel"],["Email","email","email"],["Area / Estate","area","text"]] },
        { title:"🕐 Hours & delivery", fields:[["Open time","open_time","time"],["Close time","close_time","time"],["Delivery fee (Ksh)","delivery_fee","number"],["Minimum order (Ksh)","min_order","number"]] },
      ].map(section => (
        <div key={section.title} style={{ background:"white", border:"1px solid #e2e8f0", borderRadius:16, padding:"22px", marginBottom:16, boxShadow:"0 1px 4px rgba(0,0,0,0.04)" }}>
          <h3 style={{ fontSize:15, fontWeight:700, color:"#0f172a", margin:"0 0 18px" }}>{section.title}</h3>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
            {section.fields.map(([label,key,type]) => (
              <div key={key}>
                <label style={{ display:"block", fontSize:13, fontWeight:500, color:"#374151", marginBottom:6 }}>{label}</label>
                <input type={type} value={form[key]||""} onChange={e => set(key,e.target.value)} style={{ width:"100%", padding:"11px 14px", border:"1px solid #e2e8f0", borderRadius:10, fontSize:14, outline:"none" }} onFocus={e => e.target.style.borderColor="#2563eb"} onBlur={e => e.target.style.borderColor="#e2e8f0"}/>
              </div>
            ))}
          </div>
        </div>
      ))}
      <button onClick={save} style={{ width:"100%", background: saved?"#16a34a":"linear-gradient(135deg,#2563eb,#1d4ed8)", border:"none", borderRadius:12, padding:"15px", color:"white", fontSize:15, fontWeight:700, cursor:"pointer", boxShadow:"0 4px 16px rgba(37,99,235,0.25)", transition:"background 0.2s" }}>
        {saved?"✓ Settings saved!":"Save changes"}
      </button>
    </div>
  );
}

function Login({ onLogin }) {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handle() {
    setLoading(true); setError("");
    try { await api.login(phone, password); onLogin(); }
    catch(e) { setError(e.message); }
    finally { setLoading(false); }
  }

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#f8fafc,#eff6ff)", display:"flex", alignItems:"center", justifyContent:"center", padding:24 }}>
      <div style={{ width:"100%", maxWidth:400 }}>
        <div style={{ textAlign:"center", marginBottom:32 }}>
          <div style={{ width:60, height:60, borderRadius:18, background:"linear-gradient(135deg,#2563eb,#1d4ed8)", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 14px", color:"white", fontWeight:800, fontSize:24, boxShadow:"0 4px 20px rgba(37,99,235,0.3)" }}>T</div>
          <h1 style={{ fontSize:28, fontWeight:800, color:"#0f172a", margin:"0 0 4px" }}>trampet</h1>
          <p style={{ color:"#64748b", fontSize:14 }}>Restaurant partner portal</p>
        </div>
        <div style={{ background:"white", border:"1px solid #e2e8f0", borderRadius:20, padding:"32px 28px", boxShadow:"0 8px 32px rgba(0,0,0,0.08)" }}>
          <h2 style={{ fontSize:20, fontWeight:800, color:"#0f172a", margin:"0 0 24px" }}>Sign in to your dashboard</h2>
          {error && <div style={{ background:"#fef2f2", border:"1px solid #fecaca", borderRadius:10, padding:"10px 14px", color:"#dc2626", fontSize:13, marginBottom:16 }}>{error}</div>}
          {[["Phone number",phone,setPhone,"tel","0712 345 678"],["Password",password,setPassword,"password","••••••••"]].map(([label,val,setter,type,ph]) => (
            <div key={label} style={{ marginBottom:16 }}>
              <label style={{ display:"block", fontSize:13, fontWeight:500, color:"#374151", marginBottom:6 }}>{label}</label>
              <input value={val} onChange={e => setter(e.target.value)} type={type} placeholder={ph} onKeyDown={e => e.key==="Enter"&&handle()} style={{ width:"100%", padding:"12px 14px", border:"1px solid #e2e8f0", borderRadius:10, fontSize:14, outline:"none" }} onFocus={e => e.target.style.borderColor="#2563eb"} onBlur={e => e.target.style.borderColor="#e2e8f0"}/>
            </div>
          ))}
          <button onClick={handle} disabled={loading} style={{ width:"100%", background: loading?"#93c5fd":"linear-gradient(135deg,#2563eb,#1d4ed8)", border:"none", borderRadius:12, padding:"14px", color:"white", fontSize:15, fontWeight:700, cursor: loading?"not-allowed":"pointer", marginTop:4, boxShadow:"0 4px 16px rgba(37,99,235,0.3)" }}>
            {loading?"Signing in...":"Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
}
