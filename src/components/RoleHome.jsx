import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { clearSession, getStoredUser } from "../utils/auth";

const ROLE_COPY = {
  Doctor: {
    accent: "#378ADD",
    title: "Doctor Dashboard",
    subtitle: "Review appointments, patient notes, and treatment updates from one place.",
  },
  Assistant: {
    accent: "#D85A30",
    title: "Assistant Dashboard",
    subtitle: "Stay on top of schedules, patient support, and front-desk coordination.",
  },
};

export default function RoleHome({ role }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { name } = getStoredUser();
  const config = ROLE_COPY[role] || ROLE_COPY.Doctor;

  const handleLogout = async () => {
    const confirmed = window.confirm("Are you sure you want to logout?");
    if (!confirmed) return;

    setLoading(true);
    clearSession();
    navigate("/", { replace: true });
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #f5f9ff 0%, #eef5f3 100%)",
        padding: "32px 20px",
      }}
    >
      <div className="container">
        <div
          style={{
            maxWidth: 960,
            margin: "0 auto",
            background: "#ffffff",
            borderRadius: 24,
            boxShadow: "0 24px 80px rgba(20, 39, 74, 0.12)",
            border: "1px solid rgba(19, 35, 68, 0.08)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              background: `linear-gradient(135deg, ${config.accent} 0%, #0f172a 100%)`,
              color: "#ffffff",
              padding: "32px",
            }}
          >
            <div className="d-flex flex-wrap align-items-start justify-content-between gap-3">
              <div>
                <p
                  style={{
                    margin: 0,
                    fontSize: 13,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    opacity: 0.78,
                  }}
                >
                  OM Dental Clinic
                </p>
                <h1 style={{ margin: "10px 0 8px", fontSize: 34, fontWeight: 700 }}>
                  {config.title}
                </h1>
                <p style={{ margin: 0, maxWidth: 560, fontSize: 16, opacity: 0.9 }}>
                  {config.subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loading}
                className="btn btn-light fw-semibold px-4 py-2"
              >
                {loading ? "Logging out..." : "Logout"}
              </button>
            </div>
          </div>

          <div style={{ padding: "32px" }}>
            <div className="row g-4">
              <div className="col-12 col-lg-8">
                <div
                  style={{
                    background: "#f8fbff",
                    borderRadius: 20,
                    padding: 24,
                    border: "1px solid rgba(55, 138, 221, 0.12)",
                  }}
                >
                  <p
                    style={{
                      margin: 0,
                      color: "#64748b",
                      fontSize: 13,
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                    }}
                  >
                    Welcome
                  </p>
                  <h2 style={{ margin: "10px 0 12px", color: "#0f172a", fontSize: 28 }}>
                    {name || role}
                  </h2>
                  <p style={{ margin: 0, color: "#475569", fontSize: 16, lineHeight: 1.6 }}>
                    Your page is loading correctly now. From here we can keep building the
                    role-specific modules and connect them to the backend one by one.
                  </p>
                </div>
              </div>

              <div className="col-12 col-lg-4">
                <div
                  style={{
                    height: "100%",
                    background: "#ffffff",
                    borderRadius: 20,
                    padding: 24,
                    border: "1px solid rgba(15, 23, 42, 0.08)",
                    boxShadow: "0 10px 30px rgba(15, 23, 42, 0.05)",
                  }}
                >
                  <p
                    style={{
                      margin: 0,
                      color: "#64748b",
                      fontSize: 13,
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                    }}
                  >
                    Status
                  </p>
                  <h3 style={{ margin: "12px 0 10px", color: config.accent, fontSize: 22 }}>
                    Session active
                  </h3>
                  <p style={{ margin: 0, color: "#475569", lineHeight: 1.6 }}>
                    If you logout, the app will send you back to the login screen immediately.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
