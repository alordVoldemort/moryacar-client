import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";
import MoryaLogo from "../assets/MoryaLogo.png";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { getApiUrl } from "../utils/api";

// removed mock user; now calls backend

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

useEffect(() => {
  // Lock scroll for all devices
  document.body.classList.add("no-scroll");
  document.documentElement.classList.add("no-scroll");

  return () => {
    document.body.classList.remove("no-scroll");
    document.documentElement.classList.remove("no-scroll");
  };
}, []);


  useEffect(() => {
    // Hide bottom navbar if it exists
    const bottomNav = document.getElementById("bottom-navbar");
    if (bottomNav) {
      bottomNav.style.display = "none";
    }
    return () => {
      if (bottomNav) {
        bottomNav.style.display = "";
      }
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const url = getApiUrl('/auth/login');
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data && data.message ? data.message : 'Login failed');
        setLoading(false);
        return;
      }

      // Save token and basic user info
      localStorage.setItem('auth', JSON.stringify({ token: data.token, user: data.user }));
      setLoading(false);
      navigate('/');
    } catch (err) {
      console.error('Login error', err);
      setError('Unable to reach server');
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-form">
        <div className="logo" style={{ textAlign: "center", marginBottom: 12 }}>
          <img src={MoryaLogo} alt="Morya Cars" className="logo-img" style={{ width: 64, height: 64, marginBottom: 8 }} />
        </div>
        <h1 style={{ textAlign: "center", fontSize: "1.5rem", marginBottom: 4 }}>Welcome Back</h1>
        <p style={{ textAlign: "center", color: "#666", marginBottom: 18 }}>Sign in to your account to continue</p>

        <form onSubmit={handleSubmit}>
          {error && <div className="login-error">{error}</div>}

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group" style={{ position: "relative" }}>
            <label htmlFor="password">Password</label>
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              name="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <span
              onClick={() => setShowPassword((prev) => !prev)}
              style={{
                position: "absolute",
                right: "12px",
                top: "64%",
                transform: "translateY(-50%)",
                cursor: "pointer",
                color: "#888",
                fontSize: "1.2em",
                zIndex: 2
              }}
              tabIndex={0}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <FaEye /> : <FaEyeSlash />}
            </span>
          </div>

          <div className="login-options" style={{ marginBottom: 8 }}>
            <label className="remember-me" style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <input type="checkbox" />
              <span>Remember me</span>
            </label>
          </div>

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
