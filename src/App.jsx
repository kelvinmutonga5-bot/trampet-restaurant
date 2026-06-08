import { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import OrdersPage from "./pages/OrdersPage";
import MenuPage from "./pages/MenuPage";
import EarningsPage from "./pages/EarningsPage";
import SettingsPage from "./pages/SettingsPage";
import LoginPage from "./pages/LoginPage";
import { mockOrders } from "./data/mockData";

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [page, setPage] = useState("orders");
  const [orders, setOrders] = useState(mockOrders);
  const [isOpen, setIsOpen] = useState(true);
  const [newOrderAlert, setNewOrderAlert] = useState(null);

  // Simulate a new incoming order every 30 seconds
  useEffect(() => {
    if (!loggedIn) return;
    const interval = setInterval(() => {
      const newOrder = generateRandomOrder();
      setOrders(prev => [newOrder, ...prev]);
      setNewOrderAlert(newOrder);
      setTimeout(() => setNewOrderAlert(null), 6000);
    }, 30000);
    return () => clearInterval(interval);
  }, [loggedIn]);

  function updateOrderStatus(orderId, status) {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
  }

  if (!loggedIn) return <LoginPage onLogin={() => setLoggedIn(true)} />;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#080808" }}>
      <Sidebar page={page} onNavigate={setPage} isOpen={isOpen} onToggle={() => setIsOpen(!isOpen)} orders={orders} />

      <main style={{
        flex: 1,
        marginLeft: isOpen ? 240 : 72,
        transition: "margin-left 0.3s ease",
        minHeight: "100vh",
        overflow: "auto"
      }}>
        {/* Top bar */}
        <div style={{
          background: "#0d0d0d", borderBottom: "1px solid #1a1a1a",
          padding: "0 28px", height: 60,
          display: "flex", alignItems: "center", justifyContent: "space-between",
          position: "sticky", top: 0, zIndex: 50
        }}>
          <div>
            <span style={{ color: "#fff", fontWeight: 700, fontSize: 16, fontFamily: "'Syne',sans-serif" }}>
              {page === "orders" && "Live Orders"}
              {page === "menu" && "Menu Manager"}
              {page === "earnings" && "Earnings"}
              {page === "settings" && "Settings"}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {/* Store open/close toggle */}
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ color: "#555", fontSize: 13 }}>Store</span>
              <button onClick={() => setIsOpen(p => !p)} style={{
                width: 44, height: 24, borderRadius: 12,
                background: isOpen ? "#16a34a" : "#3a3a3a",
                border: "none", cursor: "pointer", position: "relative",
                transition: "background 0.2s"
              }}>
                <div style={{
                  width: 18, height: 18, borderRadius: "50%", background: "#fff",
                  position: "absolute", top: 3,
                  left: isOpen ? 23 : 3,
                  transition: "left 0.2s"
                }} />
              </button>
              <span style={{ color: isOpen ? "#16a34a" : "#555", fontSize: 13, fontWeight: 600 }}>
                {isOpen ? "Open" : "Closed"}
              </span>
            </div>
            <div style={{
              width: 34, height: 34, borderRadius: 10,
              background: "linear-gradient(135deg, #ff6b2b, #ff3d00)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 800, color: "#fff", fontSize: 14
            }}>MK</div>
          </div>
        </div>

        <div style={{ padding: 28 }}>
          {page === "orders" && <OrdersPage orders={orders} onUpdateStatus={updateOrderStatus} />}
          {page === "menu" && <MenuPage />}
          {page === "earnings" && <EarningsPage orders={orders} />}
          {page === "settings" && <SettingsPage />}
        </div>
      </main>

      {/* New order toast */}
      {newOrderAlert && (
        <div style={{
          position: "fixed", bottom: 28, right: 28, zIndex: 999,
          background: "#111", border: "2px solid #ff6b2b",
          borderRadius: 16, padding: "16px 20px", maxWidth: 300,
          animation: "slideUp 0.3s ease"
        }}>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
            <div style={{
              width: 40, height: 40, borderRadius: 10,
              background: "#ff6b2b22", border: "1px solid #ff6b2b44",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 20, flexShrink: 0
            }}>🔔</div>
            <div>
              <p style={{ color: "#ff6b2b", fontSize: 13, fontWeight: 700, margin: "0 0 3px" }}>New order!</p>
              <p style={{ color: "#fff", fontSize: 14, fontWeight: 600, margin: "0 0 2px" }}>{newOrderAlert.id}</p>
              <p style={{ color: "#666", fontSize: 12, margin: 0 }}>
                {newOrderAlert.items.length} item{newOrderAlert.items.length > 1 ? "s" : ""} · Ksh {newOrderAlert.total.toLocaleString()}
              </p>
            </div>
          </div>
          <style>{`@keyframes slideUp { from { transform: translateY(20px); opacity:0 } to { transform: translateY(0); opacity:1 } }`}</style>
        </div>
      )}
    </div>
  );
}

let orderCounter = 100;
function generateRandomOrder() {
  orderCounter++;
  const names = ["James Otieno", "Amina Wanjiru", "Brian Kamau", "Fatuma Hassan", "David Njoroge"];
  const itemSets = [
    [{ name: "Nyama Choma (500g)", price: 650, qty: 1 }, { name: "Chai Masala", price: 60, qty: 2 }],
    [{ name: "Ugali & Sukuma Wiki", price: 180, qty: 2 }, { name: "Fresh Passion Juice", price: 120, qty: 1 }],
    [{ name: "Pilau Rice", price: 280, qty: 1 }, { name: "Mutura (Kenyan Sausage)", price: 150, qty: 2 }],
  ];
  const items = itemSets[Math.floor(Math.random() * itemSets.length)];
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  return {
    id: `TRP${10000 + orderCounter}`,
    customer: names[Math.floor(Math.random() * names.length)],
    phone: `07${Math.floor(10000000 + Math.random() * 89999999)}`,
    address: ["Westlands, Nairobi", "Karen, Nairobi", "Kilimani, Nairobi"][Math.floor(Math.random() * 3)],
    items,
    total,
    deliveryFee: 80,
    payment: Math.random() > 0.5 ? "M-Pesa" : "Cash",
    status: "pending",
    placedAt: new Date().toLocaleTimeString("en-KE", { hour: "2-digit", minute: "2-digit" }),
    eta: "25–35 min"
  };
}
