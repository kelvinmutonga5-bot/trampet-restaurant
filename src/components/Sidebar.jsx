export default function Sidebar({ page, onNavigate, isOpen, onToggle, orders }) {
  const pending = orders.filter(o => o.status === "pending").length;

  const links = [
    { id: "orders", icon: "🟠", label: "Live Orders", badge: pending },
    { id: "menu", icon: "🍽️", label: "Menu" },
    { id: "earnings", icon: "📊", label: "Earnings" },
    { id: "settings", icon: "⚙️", label: "Settings" },
  ];

  return (
    <div style={{
      position: "fixed", top: 0, left: 0, bottom: 0,
      width: isOpen ? 240 : 72,
      background: "#0d0d0d", borderRight: "1px solid #1a1a1a",
      transition: "width 0.3s ease", overflow: "hidden",
      zIndex: 100, display: "flex", flexDirection: "column"
    }}>
      {/* Logo */}
      <div style={{
        height: 60, display: "flex", alignItems: "center",
        padding: "0 16px", borderBottom: "1px solid #1a1a1a",
        gap: 12, flexShrink: 0
      }}>
        <div style={{
          width: 38, height: 38, borderRadius: 10, flexShrink: 0,
          background: "linear-gradient(135deg, #ff6b2b, #ff3d00)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontWeight: 800, fontSize: 16, color: "#fff"
        }}>T</div>
        {isOpen && (
          <div>
            <p style={{ color: "#fff", fontWeight: 800, fontSize: 15, fontFamily: "'Syne',sans-serif", margin: 0 }}>trampet</p>
            <p style={{ color: "#444", fontSize: 11, margin: 0 }}>Restaurant portal</p>
          </div>
        )}
        <button onClick={onToggle} style={{
          marginLeft: "auto", background: "none", border: "none",
          color: "#444", cursor: "pointer", fontSize: 18, flexShrink: 0,
          display: "flex", alignItems: "center"
        }}>
          {isOpen ? "◀" : "▶"}
        </button>
      </div>

      {/* Nav links */}
      <nav style={{ padding: "12px 8px", flex: 1 }}>
        {links.map(link => (
          <button key={link.id} onClick={() => onNavigate(link.id)} style={{
            width: "100%", display: "flex", alignItems: "center",
            gap: 12, padding: "11px 12px", borderRadius: 10,
            background: page === link.id ? "#1a1a1a" : "none",
            border: `1px solid ${page === link.id ? "#2a2a2a" : "transparent"}`,
            cursor: "pointer", marginBottom: 4,
            transition: "all 0.15s", position: "relative"
          }}>
            <span style={{ fontSize: 18, flexShrink: 0 }}>{link.icon}</span>
            {isOpen && (
              <span style={{
                color: page === link.id ? "#fff" : "#666",
                fontSize: 14, fontWeight: page === link.id ? 600 : 400,
                whiteSpace: "nowrap"
              }}>{link.label}</span>
            )}
            {link.badge > 0 && (
              <div style={{
                position: isOpen ? "static" : "absolute",
                top: isOpen ? "auto" : 6, right: isOpen ? "auto" : 6,
                marginLeft: isOpen ? "auto" : 0,
                background: "#ff6b2b", borderRadius: 100,
                minWidth: 20, height: 20,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 11, fontWeight: 700, color: "#fff", padding: "0 5px"
              }}>{link.badge}</div>
            )}
          </button>
        ))}
      </nav>

      {/* Restaurant info at bottom */}
      {isOpen && (
        <div style={{
          padding: "16px", borderTop: "1px solid #1a1a1a", flexShrink: 0
        }}>
          <div style={{
            background: "#141414", border: "1px solid #1e1e1e",
            borderRadius: 10, padding: "12px"
          }}>
            <p style={{ color: "#fff", fontSize: 13, fontWeight: 600, margin: "0 0 2px" }}>Mama's Kitchen</p>
            <p style={{ color: "#555", fontSize: 11, margin: "0 0 8px" }}>Westlands, Nairobi</p>
            <div style={{ display: "flex", gap: 6 }}>
              <span style={{
                background: "#16a34a22", border: "1px solid #16a34a44",
                borderRadius: 6, padding: "2px 8px",
                color: "#16a34a", fontSize: 11, fontWeight: 600
              }}>⭐ 4.8</span>
              <span style={{
                background: "#1a1a1a", border: "1px solid #2a2a2a",
                borderRadius: 6, padding: "2px 8px",
                color: "#555", fontSize: 11
              }}>Kenyan</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
