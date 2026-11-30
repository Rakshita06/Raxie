import { useState } from "react";
import logo from "../assets/logo.png";
import { FlowerIcon } from "./icons";

export default function AuthScreen({ signUp, signIn, authError, setAuthError, authBusy }) {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  async function submit() {
    if (!username.trim() || !password) return setAuthError("Please fill in both fields.");
    if (password.length < 6) return setAuthError("Password must be at least 6 characters.");
    if (mode === "signup") {
      const res = await signUp(username.trim(), password);
      if (res.needsConfirmToggle) setMode("login");
    } else {
      await signIn(username.trim(), password);
    }
  }

  function switchMode(next) {
    setMode(next);
    setAuthError(null);
  }

  return (
    <div className="auth-wrap">
      {["p1", "p2", "p3", "p4", "p5"].map((p) => (
        <span key={p} className={`petal ${p}`} aria-hidden="true"><FlowerIcon size="1em" strokeWidth={1.6} /></span>
      ))}
      <div className="auth-card">
        <div className="auth-logo"><img src={logo} alt="Raxie" /></div>
        <h1>Raxie</h1>
        <p className="auth-sub">{mode === "login" ? "Welcome back, lovely." : "Let's start your journal."}</p>
        <div className="auth-tabs">
          <button className={`tab ${mode === "login" ? "active" : ""}`} onClick={() => switchMode("login")}>Log In</button>
          <button className={`tab ${mode === "signup" ? "active" : ""}`} onClick={() => switchMode("signup")}>Sign Up</button>
        </div>
        <input
          className="input"
          placeholder="Username"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          className="input"
          type="password"
          placeholder="Password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
        />
        {authError && <div className="auth-error">{authError}</div>}
        <button className="btn btn-primary" style={{ width: "100%" }} onClick={submit} disabled={authBusy}>
          {authBusy ? "Please wait…" : mode === "login" ? "Log In" : "Create Account"}
        </button>
        <p className="auth-note">
          Your account lives in a real database now — and this version remembers your session, so you won't need to log
          in again every time you open the app.
        </p>
      </div>
    </div>
  );
}
