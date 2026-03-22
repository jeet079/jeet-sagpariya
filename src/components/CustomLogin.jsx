import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/login.css";
import { API_ENDPOINTS } from "../config/api";
import { apiFetch } from "./helpers";
import {
  getHomeRoute,
  isAuthenticated,
  normalizeRole,
} from "../utils/auth";

const CustomLogin = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
    remember: false,
  });

  const [loading, setLoading] = useState(false);

  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  // 🔹 Toast helper
  const showToast = (msg, type = "success") => {
    setToast({ show: true, message: msg, type });
    setTimeout(() => {
      setToast((t) => ({ ...t, show: false }));
    }, 2500);
  };

  useEffect(() => {
    if (isAuthenticated()) {
      navigate(getHomeRoute(), { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    const savedEmail = localStorage.getItem("rememberEmail");
    if (savedEmail) {
      setForm((prev) => ({ ...prev, email: savedEmail, remember: true }));
    }
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!form.email.trim() || !form.password.trim()) {
      showToast("Enter email & password", "error");
      return;
    }

    setLoading(true);

    try {
      const result = await apiFetch(API_ENDPOINTS.adminLogin, {
        method: "POST",
        body: form,
      });

      if (result?.status) {
        const userData = result.data?.Data || result.data || {};
        const role =
          normalizeRole(userData.Role || userData.role) || "Doctor";

        localStorage.setItem(
          "user",
          JSON.stringify({
            name: userData.Name || "User",
            email: form.email,
            role,
          })
        );

        localStorage.setItem("islogin", "true");
        localStorage.setItem("logintype", role);

        if (form.remember) {
          localStorage.setItem("rememberEmail", form.email);
        } else {
          localStorage.removeItem("rememberEmail");
        }

        showToast("Login Successful ✅", "success");

        setTimeout(() => {
          navigate(getHomeRoute(role));
        }, 1000);
      } else {
        showToast(result?.message || "Login Failed ❌", "error");
      }
    } catch {
      showToast("Server Error ⚠️", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-box">
        <h2>OM Dental Clinic</h2>
        <p className="subtitle">Smile Brighter Every Day</p>

        <form onSubmit={handleLogin}>
          <div className="input-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter email"
            />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter password"
            />
          </div>

          <div className="options">
            <label>
              <input
                type="checkbox"
                name="remember"
                checked={form.remember}
                onChange={handleChange}
              />
              Remember me
            </label>
          </div>

          <button className="login-btn" disabled={loading}>
            {loading ? "Please wait..." : "Login"}
          </button>
        </form>
      </div>

      {/* 🔥 TOAST */}
      {toast.show && (
        <div className={`toast ${toast.type}`}>
          {toast.message}
        </div>
      )}
    </div>
  );
};

export default CustomLogin;