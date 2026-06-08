import { useState } from "react";
import { mockMenuItems } from "../data/mockData";

const CATEGORIES = ["Mains", "Snacks", "Drinks", "Desserts", "Sides"];

export default function MenuPage() {
  const [items, setItems] = useState(mockMenuItems);
  const [editItem, setEditItem] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [activeCategory, setActiveCategory] = useState("all");

  const categories = ["all", ...CATEGORIES.filter(c => items.some(i => i.category === c))];
  const shown = activeCategory === "all" ? items : items.filter(i => i.category === activeCategory);

  function toggleAvailable(id) {
    setItems(prev => prev.map(i => i.id === id ? { ...i, available: !i.available } : i));
  }

  function saveItem(item) {
    if (item.id) {
      setItems(prev => prev.map(i => i.id === item.id ? item : i));
    } else {
      setItems(prev => [...prev, { ...item, id: Date.now() }]);
    }
    setShowForm(false);
    setEditItem(null);
  }

  function deleteItem(id) {
    setItems(prev => prev.filter(i => i.id !== id));
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <p style={{ color: "#555", fontSize: 13, margin: 0 }}>{items.length} items · {items.filter(i => i.available).length} available</p>
        </div>
        <button
          onClick={() => { setEditItem(null); setShowForm(true); }}
          style={{
            background: "#ff6b2b", border: "none", borderRadius: 10,
            color: "#fff", padding: "10px 20px", fontSize: 14,
            fontWeight: 600, cursor: "pointer"
          }}
        >+ Add item</button>
      </div>

      {/* Category filter */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
        {categories.map(c => (
          <button key={c} onClick={() => setActiveCategory(c)} style={{
            background: activeCategory === c ? "#1a1a1a" : "none",
            border: `1px solid ${activeCategory === c ? "#ff6b2b" : "#1e1e1e"}`,
            borderRadius: 100, padding: "6px 16px",
            color: activeCategory === c ? "#ff6b2b" : "#555",
            fontSize: 13, cursor: "pointer", textTransform: "capitalize"
          }}>{c === "all" ? "All items" : c}</button>
        ))}
      </div>

      {/* Items grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
        {shown.map(item => (
          <MenuItemCard
            key={item.id}
            item={item}
            onToggle={() => toggleAvailable(item.id)}
            onEdit={() => { setEditItem(item); setShowForm(true); }}
            onDelete={() => deleteItem(item.id)}
          />
        ))}
      </div>

      {/* Add/Edit modal */}
      {showForm && (
        <ItemModal
          item={editItem}
          onSave={saveItem}
          onClose={() => { setShowForm(false); setEditItem(null); }}
        />
      )}
    </div>
  );
}

function MenuItemCard({ item, onToggle, onEdit, onDelete }) {
  return (
    <div style={{
      background: "#111", border: "1px solid #1a1a1a",
      borderRadius: 12, padding: "16px",
      opacity: item.available ? 1 : 0.6,
      transition: "opacity 0.2s"
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
            <p style={{ color: "#fff", fontSize: 15, fontWeight: 600, margin: 0 }}>{item.name}</p>
            {item.popular && (
              <span style={{
                background: "#ff6b2b22", border: "1px solid #ff6b2b44",
                borderRadius: 100, padding: "1px 8px",
                color: "#ff6b2b", fontSize: 10, fontWeight: 700
              }}>Popular</span>
            )}
          </div>
          <p style={{ color: "#555", fontSize: 12, margin: "0 0 6px", lineHeight: 1.4 }}>{item.desc}</p>
          <span style={{
            background: "#1a1a1a", border: "1px solid #2a2a2a",
            borderRadius: 6, padding: "2px 8px",
            color: "#888", fontSize: 11
          }}>{item.category}</span>
        </div>
      </div>

      <div style={{
        display: "flex", justifyContent: "space-between",
        alignItems: "center", marginTop: 12,
        paddingTop: 12, borderTop: "1px solid #1a1a1a"
      }}>
        <span style={{ color: "#fff", fontWeight: 700, fontSize: 16 }}>Ksh {item.price.toLocaleString()}</span>

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button onClick={onEdit} style={{
            background: "#1a1a1a", border: "1px solid #2a2a2a",
            borderRadius: 7, color: "#888", padding: "5px 12px",
            fontSize: 12, cursor: "pointer"
          }}>Edit</button>

          {/* Available toggle */}
          <button onClick={onToggle} style={{
            width: 40, height: 22, borderRadius: 11,
            background: item.available ? "#16a34a" : "#2a2a2a",
            border: "none", cursor: "pointer", position: "relative",
            transition: "background 0.2s", flexShrink: 0
          }}>
            <div style={{
              width: 16, height: 16, borderRadius: "50%", background: "#fff",
              position: "absolute", top: 3,
              left: item.available ? 21 : 3,
              transition: "left 0.2s"
            }} />
          </button>
        </div>
      </div>
    </div>
  );
}

function ItemModal({ item, onSave, onClose }) {
  const [form, setForm] = useState(item || {
    name: "", category: "Mains", price: "", desc: "", available: true, popular: false
  });

  function set(key, val) { setForm(p => ({ ...p, [key]: val })); }

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)",
      backdropFilter: "blur(4px)", zIndex: 200,
      display: "flex", alignItems: "center", justifyContent: "center", padding: 24
    }}>
      <div style={{
        background: "#111", border: "1px solid #2a2a2a",
        borderRadius: 18, padding: 28, width: "100%", maxWidth: 460
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ color: "#fff", fontFamily: "'Syne',sans-serif", fontSize: 20, fontWeight: 700, margin: 0 }}>
            {item ? "Edit item" : "Add new item"}
          </h2>
          <button onClick={onClose} style={{
            background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: 8,
            color: "#666", width: 32, height: 32, cursor: "pointer", fontSize: 16
          }}>✕</button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Field label="Item name">
            <input value={form.name} onChange={e => set("name", e.target.value)}
              placeholder="e.g. Nyama Choma (500g)" style={inp} />
          </Field>
          <Field label="Description">
            <textarea value={form.desc} onChange={e => set("desc", e.target.value)}
              placeholder="Brief description..." rows={2}
              style={{ ...inp, resize: "vertical" }} />
          </Field>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Price (Ksh)">
              <input value={form.price} onChange={e => set("price", e.target.value)}
                placeholder="e.g. 650" type="number" style={inp} />
            </Field>
            <Field label="Category">
              <select value={form.category} onChange={e => set("category", e.target.value)} style={inp}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>
          </div>
          <div style={{ display: "flex", gap: 16 }}>
            <Toggle label="Available" value={form.available} onChange={v => set("available", v)} />
            <Toggle label="Mark as popular" value={form.popular} onChange={v => set("popular", v)} />
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
          <button onClick={onClose} style={{
            flex: 1, background: "#1a1a1a", border: "1px solid #2a2a2a",
            borderRadius: 10, color: "#666", padding: "12px", fontSize: 14, cursor: "pointer"
          }}>Cancel</button>
          <button
            onClick={() => onSave({ ...form, price: Number(form.price) })}
            disabled={!form.name || !form.price}
            style={{
              flex: 2, background: form.name && form.price ? "#ff6b2b" : "#2a2a2a",
              border: "none", borderRadius: 10, color: "#fff",
              padding: "12px", fontSize: 14, fontWeight: 600,
              cursor: form.name && form.price ? "pointer" : "not-allowed"
            }}
          >{item ? "Save changes" : "Add to menu"}</button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label style={{ display: "block", color: "#555", fontSize: 12, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 }}>
        {label}
      </label>
      {children}
    </div>
  );
}

function Toggle({ label, value, onChange }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <button onClick={() => onChange(!value)} style={{
        width: 40, height: 22, borderRadius: 11,
        background: value ? "#ff6b2b" : "#2a2a2a",
        border: "none", cursor: "pointer", position: "relative", flexShrink: 0
      }}>
        <div style={{
          width: 16, height: 16, borderRadius: "50%", background: "#fff",
          position: "absolute", top: 3, left: value ? 21 : 3, transition: "left 0.2s"
        }} />
      </button>
      <span style={{ color: "#888", fontSize: 13 }}>{label}</span>
    </div>
  );
}

const inp = {
  width: "100%", background: "#0d0d0d", border: "1px solid #2a2a2a",
  borderRadius: 10, padding: "11px 14px", color: "#fff", fontSize: 14,
  outline: "none", boxSizing: "border-box", fontFamily: "inherit"
};
