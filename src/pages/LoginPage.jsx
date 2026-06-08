import { useState } from "react";

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleLogin() {
    if (!email || !password) { setError("Please enter your email and password"); return; }
    setLoading(true);
    setError("");
    setTimeout(() => {
      // Demo: accept any credentials
      setLoading(false);
      onLogin();
    }, 1200);
  }

  return (
    <div style={{
      minHeight: "100vh", background: "#080808",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: 24
    }}>
      <div style={{ width: "100%", maxWidth: 400, textAlign: "center" }}>
        {/* Logo */}
        <div style={{
          width: 56, height: 56, borderRadius: 16, margin: "0 auto 12px",
          background: "linear-gradient(135deg, #ff6b2b, #ff3d00)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 24, fontWeight: 800, color: "#fff", fontFamily: "'Syne',sans-serif"
        }}>T</div>
        <h1 style={{
          fontFamily: "'Syne',sans-serif", fontSize: 28, fontWeight: 800,
          color: "#fff", margin: "0 0 4px", letterSpacing: -0.5
        }}>trampet</h1>
        <p style={{ color: "#444", fontSize: 13, margin: "0 0 36px" }}>Restaurant partner portal</p>

        <div style={{
          background: "#111", border: "1px solid #1e1e1e",
          borderRadius: 18, padding: "28px 24px"
        }}>
          <h2 style={{
            color: "#fff", fontFamily: "'Syne',sans-serif",
            fontSize: 20, fontWeight: 700, margin: "0 0 24px", textAlign: "left"
          }}>Sign in</h2>

          {error && (
            <div style={{
              background: "#2a0a0a", border: "1px solid #4a1a1a",
              borderRadius: 8, padding: "10px 14px",
              color: "#ff6b6b", fontSize: 13, marginBottom: 16, textAlign: "left"
            }}>{error}</div>
          )}

          <div style={{ marginBottom: 14 }}>
            <label style={{ display: "block", color: "#555", fontSize: 12, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5, textAlign: "left" }}>
              Email address
            </label>
            <input
              value={email} onChange={e => setEmail(e.target.value)}
              placeholder="restaurant@email.com"
              type="email"
              style={{
                width: "100%", background: "#0d0d0d", border: "1px solid #2a2a2a",
                borderRadius: 10, padding: "12px 14px", color: "#fff", fontSize: 14,
                outline: "none", boxSizing: "border-box", fontFamily: "inherit"
              }}
            />
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", color: "#555", fontSize: 12, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5, textAlign: "left" }}>
              Password
            </label>
            <input
              value={password} onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              type="password"
              onKeyDown={e => e.key === "Enter" && handleLogin()}
              style={{
                width: "100%", background: "#0d0d0d", border: "1px solid #2a2a2a",
                borderRadius: 10, padding: "12px 14px", color: "#fff", fontSize: 14,
                outline: "none", boxSizing: "border-box", fontFamily: "inherit"
              }}
            />
          </div>

          <button onClick={handleLogin} disabled={loading} style={{
            width: "100%", background: loading ? "#2a2a2a" : "#ff6b2b",
            border: "none", borderRadius: 12, padding: "14px",
            color: "#fff", fontSize: 15, fontWeight: 700,
            cursor: loading ? "not-allowed" : "pointer", transition: "background 0.2s"
          }}>
            {loading ? "Signing in..." : "Sign in"}
          </button>

          <p style={{ color: "#333", fontSize: 12, marginTop: 16 }}>
            Demo: enter any email + password to continue
          </p>
        </div>

        <p style={{ color: "#333", fontSize: 12, marginTop: 20 }}>
          Not a Trampet partner yet?{" "}
          <span style={{ color: "#ff6b2b", cursor: "pointer" }}>Apply to join →</span>
        </p>
      </div>
    </div>
  );
}
