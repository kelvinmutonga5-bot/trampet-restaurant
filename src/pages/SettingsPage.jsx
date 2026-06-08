import { useState } from "react";

export default function SettingsPage() {
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    name: "Mama's Kitchen",
    area: "Westlands",
    city: "Nairobi",
    phone: "0712345678",
    email: "mamaskitchen@gmail.com",
    deliveryFee: 80,
    minOrder: 200,
    deliveryRadius: 5,
    openTime: "07:00",
    closeTime: "22:00",
    estimatedDelivery: "25–35",
    deliveryCities: ["Nairobi"],
    notifyWhatsApp: true,
    notifySound: true,
  });

  function set(key, val) { setForm(p => ({ ...p, [key]: val })); }

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div style={{ maxWidth: 680 }}>
      <Section title="Restaurant profile">
        <TwoCol>
          <Field label="Restaurant name">
            <input value={form.name} onChange={e => set("name", e.target.value)} style={inp} />
          </Field>
          <Field label="Phone number">
            <input value={form.phone} onChange={e => set("phone", e.target.value)} style={inp} />
          </Field>
        </TwoCol>
        <Field label="Email address">
          <input value={form.email} onChange={e => set("email", e.target.value)} style={inp} type="email" />
        </Field>
        <TwoCol>
          <Field label="Area / Estate">
            <input value={form.area} onChange={e => set("area", e.target.value)} style={inp} />
          </Field>
          <Field label="City">
            <select value={form.city} onChange={e => set("city", e.target.value)} style={inp}>
              {["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret"].map(c => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
        </TwoCol>
      </Section>

      <Section title="Operating hours">
        <TwoCol>
          <Field label="Opening time">
            <input value={form.openTime} onChange={e => set("openTime", e.target.value)} style={inp} type="time" />
          </Field>
          <Field label="Closing time">
            <input value={form.closeTime} onChange={e => set("closeTime", e.target.value)} style={inp} type="time" />
          </Field>
        </TwoCol>
      </Section>

      <Section title="Delivery settings">
        <TwoCol>
          <Field label="Delivery fee (Ksh)">
            <input value={form.deliveryFee} onChange={e => set("deliveryFee", e.target.value)} style={inp} type="number" />
          </Field>
          <Field label="Minimum order (Ksh)">
            <input value={form.minOrder} onChange={e => set("minOrder", e.target.value)} style={inp} type="number" />
          </Field>
        </TwoCol>
        <Field label="Estimated delivery time (e.g. 25–35)">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <input value={form.estimatedDelivery} onChange={e => set("estimatedDelivery", e.target.value)} style={{ ...inp, flex: 1 }} />
            <span style={{ color: "#555", fontSize: 13, whiteSpace: "nowrap" }}>minutes</span>
          </div>
        </Field>
        <Field label="Delivery radius (km)">
          <div>
            <input
              type="range" min={1} max={20} value={form.deliveryRadius}
              onChange={e => set("deliveryRadius", Number(e.target.value))}
              style={{ width: "100%", accentColor: "#ff6b2b" }}
            />
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "#555", fontSize: 12 }}>1 km</span>
              <span style={{ color: "#ff6b2b", fontSize: 13, fontWeight: 600 }}>{form.deliveryRadius} km</span>
              <span style={{ color: "#555", fontSize: 12 }}>20 km</span>
            </div>
          </div>
        </Field>
      </Section>

      <Section title="Notifications">
        <ToggleRow
          label="WhatsApp alerts"
          sub="Get a WhatsApp message for every new order"
          value={form.notifyWhatsApp}
          onChange={v => set("notifyWhatsApp", v)}
        />
        <ToggleRow
          label="Sound alerts"
          sub="Play a sound when a new order arrives"
          value={form.notifySound}
          onChange={v => set("notifySound", v)}
        />
      </Section>

      {/* Save button */}
      <button onClick={handleSave} style={{
        background: saved ? "#16a34a" : "#ff6b2b",
        border: "none", borderRadius: 12,
        color: "#fff", padding: "14px 32px",
        fontSize: 15, fontWeight: 700, cursor: "pointer",
        transition: "background 0.2s", width: "100%"
      }}>
        {saved ? "✓ Settings saved!" : "Save changes"}
      </button>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={{
      background: "#111", border: "1px solid #1a1a1a",
      borderRadius: 14, padding: "20px 22px", marginBottom: 16
    }}>
      <h3 style={{ color: "#fff", fontFamily: "'Syne',sans-serif", fontSize: 15, fontWeight: 700, margin: "0 0 18px" }}>
        {title}
      </h3>
      {children}
    </div>
  );
}

function TwoCol({ children }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
      {children}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: "block", color: "#555", fontSize: 12, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 }}>
        {label}
      </label>
      {children}
    </div>
  );
}

function ToggleRow({ label, sub, value, onChange }) {
  return (
    <div style={{
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: "12px 0", borderBottom: "1px solid #1a1a1a"
    }}>
      <div>
        <p style={{ color: "#ccc", fontSize: 14, fontWeight: 500, margin: "0 0 2px" }}>{label}</p>
        <p style={{ color: "#444", fontSize: 12, margin: 0 }}>{sub}</p>
      </div>
      <button onClick={() => onChange(!value)} style={{
        width: 44, height: 24, borderRadius: 12, flexShrink: 0,
        background: value ? "#ff6b2b" : "#2a2a2a",
        border: "none", cursor: "pointer", position: "relative", transition: "background 0.2s"
      }}>
        <div style={{
          width: 18, height: 18, borderRadius: "50%", background: "#fff",
          position: "absolute", top: 3, left: value ? 23 : 3, transition: "left 0.2s"
        }} />
      </button>
    </div>
  );
}

const inp = {
  width: "100%", background: "#0d0d0d", border: "1px solid #2a2a2a",
  borderRadius: 10, padding: "11px 14px", color: "#fff", fontSize: 14,
  outline: "none", boxSizing: "border-box", fontFamily: "inherit"
};
