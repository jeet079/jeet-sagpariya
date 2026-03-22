import { useEffect, useState } from "react";
import { apiFetch } from "../components/helpers";
import { API_ENDPOINTS } from "../config/api";

const CLINIC_KEY = "clinic_settings";
const HOURS_KEY = "clinic_hours";
const NOTIFS_KEY = "clinic_notifications";

function SectionCard({ title, subtitle, children }) {
  return (
    <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: 16 }}>
      <div className="card-header border-0 px-4 py-3" style={{ background: "#FAFBFC", borderRadius: "16px 16px 0 0" }}>
        <h6 className="fw-bold mb-1" style={{ color: "#0A1628", fontSize: 14 }}>{title}</h6>
        {subtitle && <p className="text-muted mb-0" style={{ fontSize: 12 }}>{subtitle}</p>}
      </div>
      <div className="card-body px-4 py-4">{children}</div>
    </div>
  );
}

function FeedbackMsg({ text, ok }) {
  if (!text) return null;
  return <div className={`alert py-2 px-3 mb-3 ${ok ? "alert-success" : "alert-danger"}`} style={{ fontSize: 12 }}>{text}</div>;
}

function ToggleRow({ label, desc, checked, onChange }) {
  return (
    <div className="d-flex justify-content-between align-items-center py-3 border-bottom">
      <div>
        <div style={{ fontSize: 13, fontWeight: 500, color: "#0A1628" }}>{label}</div>
        {desc && <div className="text-muted" style={{ fontSize: 11 }}>{desc}</div>}
      </div>
      <div className="form-check form-switch mb-0 ms-3">
        <input className="form-check-input" type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} style={{ cursor: "pointer", width: 42, height: 22 }} />
      </div>
    </div>
  );
}

function getStoredJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function Settings() {
  const [clinic, setClinic] = useState(() =>
    getStoredJson(CLINIC_KEY, {
      name: "OM Dental Clinic",
      email: "info@omdentalclinic.com",
      phone: "+91 98765 43210",
      address: "Bhuj, Gujarat",
      website: "www.omdentalclinic.com",
      gst_number: "",
      registration_number: "",
    }),
  );
  const [hours, setHours] = useState(() =>
    getStoredJson(HOURS_KEY, {
      mon_fri_open: "09:00",
      mon_fri_close: "20:00",
      sat_open: "09:00",
      sat_close: "16:00",
      sunday_closed: true,
    }),
  );
  const [notifs, setNotifs] = useState(() =>
    getStoredJson(NOTIFS_KEY, {
      appointment_reminders: true,
      new_patient_alert: true,
      billing_reminders: true,
      daily_summary: false,
      sms_alerts: false,
      email_reports: true,
    }),
  );

  const [clinicMsg, setClinicMsg] = useState({ text: "", ok: true });
  const [hoursMsg, setHoursMsg] = useState({ text: "", ok: true });
  const [notifMsg, setNotifMsg] = useState({ text: "", ok: true });
  const [pwMsg, setPwMsg] = useState({ text: "", ok: true });
  const [clinicSaving, setClinicSaving] = useState(false);
  const [hoursSaving, setHoursSaving] = useState(false);
  const [notifSaving, setNotifSaving] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [pw, setPw] = useState({ current_password: "", new_password: "", confirm_password: "" });

  useEffect(() => {
    localStorage.setItem(CLINIC_KEY, JSON.stringify(clinic));
  }, [clinic]);

  useEffect(() => {
    localStorage.setItem(HOURS_KEY, JSON.stringify(hours));
  }, [hours]);

  useEffect(() => {
    localStorage.setItem(NOTIFS_KEY, JSON.stringify(notifs));
  }, [notifs]);

  const saveClinic = async () => {
    setClinicSaving(true);
    setClinicMsg({ text: "Clinic information saved locally.", ok: true });
    setTimeout(() => setClinicMsg({ text: "", ok: true }), 3000);
    setClinicSaving(false);
  };

  const saveHours = async () => {
    setHoursSaving(true);
    setHoursMsg({ text: "Working hours saved locally.", ok: true });
    setTimeout(() => setHoursMsg({ text: "", ok: true }), 3000);
    setHoursSaving(false);
  };

  const saveNotifs = async () => {
    setNotifSaving(true);
    setNotifMsg({ text: "Notification preferences saved locally.", ok: true });
    setTimeout(() => setNotifMsg({ text: "", ok: true }), 3000);
    setNotifSaving(false);
  };

  const savePassword = async () => {
    if (!pw.current_password) return setPwMsg({ text: "Current password is required", ok: false });
    if (pw.new_password.length < 8) return setPwMsg({ text: "Password must be at least 8 characters", ok: false });
    if (pw.new_password !== pw.confirm_password) return setPwMsg({ text: "Passwords do not match", ok: false });

    setPwSaving(true);
    setPwMsg({ text: "", ok: true });

    try {
      const adminId = localStorage.getItem("admin_id");
      const json = await apiFetch(API_ENDPOINTS.adminPasswordUpdate, {
        method: "PUT",
        body: {
          admin_id: Number(adminId),
          current_password: pw.current_password,
          password: pw.new_password,
        },
      });

      if (json?.status) {
        setPw({ current_password: "", new_password: "", confirm_password: "" });
        setPwMsg({ text: "Password updated successfully.", ok: true });
      } else {
        setPwMsg({ text: json?.message || "Failed to update password", ok: false });
      }
    } catch (error) {
      setPwMsg({ text: error instanceof Error ? error.message : "Network error", ok: false });
    } finally {
      setPwSaving(false);
      setTimeout(() => setPwMsg({ text: "", ok: true }), 4000);
    }
  };

  const SaveBtn = ({ onClick, saving, label = "Save Changes" }) => (
    <button className="btn fw-bold text-white" style={{ background: "#1D9E75" }} onClick={onClick} disabled={saving}>
      {saving ? <><span className="spinner-border spinner-border-sm me-1" />{label}...</> : label}
    </button>
  );

  return (
    <div className="p-3 p-lg-4" style={{ minHeight: "100vh", fontFamily: "'Nunito','Segoe UI',sans-serif" }}>
      <div className="mb-4">
        <h4 className="fw-bold mb-1" style={{ color: "#0A1628" }}>Settings</h4>
        <p className="text-muted mb-0" style={{ fontSize: 13 }}>Manage clinic configuration and preferences</p>
      </div>

      <SectionCard title="Clinic Information" subtitle="Stored locally in this browser for now">
        <div className="row g-3">
          <div className="col-12 col-md-6">
            <label className="form-label fw-bold text-muted" style={{ fontSize: 11 }}>CLINIC NAME</label>
            <input className="form-control" value={clinic.name} onChange={(event) => setClinic({ ...clinic, name: event.target.value })} />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label fw-bold text-muted" style={{ fontSize: 11 }}>EMAIL</label>
            <input className="form-control" type="email" value={clinic.email} onChange={(event) => setClinic({ ...clinic, email: event.target.value })} />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label fw-bold text-muted" style={{ fontSize: 11 }}>PHONE</label>
            <input className="form-control" value={clinic.phone} onChange={(event) => setClinic({ ...clinic, phone: event.target.value })} />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label fw-bold text-muted" style={{ fontSize: 11 }}>WEBSITE</label>
            <input className="form-control" value={clinic.website} onChange={(event) => setClinic({ ...clinic, website: event.target.value })} />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label fw-bold text-muted" style={{ fontSize: 11 }}>GST NUMBER</label>
            <input className="form-control" value={clinic.gst_number} onChange={(event) => setClinic({ ...clinic, gst_number: event.target.value })} />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label fw-bold text-muted" style={{ fontSize: 11 }}>REGISTRATION NO.</label>
            <input className="form-control" value={clinic.registration_number} onChange={(event) => setClinic({ ...clinic, registration_number: event.target.value })} />
          </div>
          <div className="col-12">
            <label className="form-label fw-bold text-muted" style={{ fontSize: 11 }}>FULL ADDRESS</label>
            <textarea className="form-control" rows={2} value={clinic.address} onChange={(event) => setClinic({ ...clinic, address: event.target.value })} />
          </div>
        </div>
        <div className="mt-3">
          <FeedbackMsg text={clinicMsg.text} ok={clinicMsg.ok} />
          <SaveBtn onClick={saveClinic} saving={clinicSaving} />
        </div>
      </SectionCard>

      <SectionCard title="Working Hours" subtitle="Stored locally in this browser for now">
        <div className="row g-3">
          <div className="col-12 col-md-6">
            <label className="form-label fw-bold text-muted" style={{ fontSize: 11 }}>MON - FRI OPEN</label>
            <input className="form-control" type="time" value={hours.mon_fri_open} onChange={(event) => setHours({ ...hours, mon_fri_open: event.target.value })} />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label fw-bold text-muted" style={{ fontSize: 11 }}>MON - FRI CLOSE</label>
            <input className="form-control" type="time" value={hours.mon_fri_close} onChange={(event) => setHours({ ...hours, mon_fri_close: event.target.value })} />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label fw-bold text-muted" style={{ fontSize: 11 }}>SATURDAY OPEN</label>
            <input className="form-control" type="time" value={hours.sat_open} onChange={(event) => setHours({ ...hours, sat_open: event.target.value })} />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label fw-bold text-muted" style={{ fontSize: 11 }}>SATURDAY CLOSE</label>
            <input className="form-control" type="time" value={hours.sat_close} onChange={(event) => setHours({ ...hours, sat_close: event.target.value })} />
          </div>
          <div className="col-12">
            <div className="form-check">
              <input className="form-check-input" type="checkbox" id="sunClosed" checked={hours.sunday_closed} onChange={(event) => setHours({ ...hours, sunday_closed: event.target.checked })} />
              <label className="form-check-label" htmlFor="sunClosed" style={{ fontSize: 13 }}>Clinic is closed on Sundays</label>
            </div>
          </div>
        </div>
        <div className="mt-3">
          <FeedbackMsg text={hoursMsg.text} ok={hoursMsg.ok} />
          <SaveBtn onClick={saveHours} saving={hoursSaving} />
        </div>
      </SectionCard>

      <SectionCard title="Change Password" subtitle="Updates the real admin login password in the database">
        <div className="row g-3">
          <div className="col-12">
            <label className="form-label fw-bold text-muted" style={{ fontSize: 11 }}>CURRENT PASSWORD</label>
            <input className="form-control" type="password" value={pw.current_password} onChange={(event) => setPw({ ...pw, current_password: event.target.value })} />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label fw-bold text-muted" style={{ fontSize: 11 }}>NEW PASSWORD</label>
            <input className="form-control" type="password" value={pw.new_password} onChange={(event) => setPw({ ...pw, new_password: event.target.value })} />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label fw-bold text-muted" style={{ fontSize: 11 }}>CONFIRM NEW PASSWORD</label>
            <input className="form-control" type="password" value={pw.confirm_password} onChange={(event) => setPw({ ...pw, confirm_password: event.target.value })} />
          </div>
        </div>
        <div className="mt-3">
          <FeedbackMsg text={pwMsg.text} ok={pwMsg.ok} />
          <SaveBtn onClick={savePassword} saving={pwSaving} label="Update Password" />
        </div>
      </SectionCard>

      <SectionCard title="Notification Preferences" subtitle="Stored locally in this browser for now">
        <ToggleRow label="Appointment reminders" desc="Remind admin of upcoming appointments" checked={notifs.appointment_reminders} onChange={(value) => setNotifs({ ...notifs, appointment_reminders: value })} />
        <ToggleRow label="New patient registration" desc="Alert when a new patient is added" checked={notifs.new_patient_alert} onChange={(value) => setNotifs({ ...notifs, new_patient_alert: value })} />
        <ToggleRow label="Billing reminders" desc="Unpaid bill notifications" checked={notifs.billing_reminders} onChange={(value) => setNotifs({ ...notifs, billing_reminders: value })} />
        <ToggleRow label="Daily appointment summary" desc="End-of-day summary email" checked={notifs.daily_summary} onChange={(value) => setNotifs({ ...notifs, daily_summary: value })} />
        <ToggleRow label="SMS alerts" desc="Send critical alerts via SMS" checked={notifs.sms_alerts} onChange={(value) => setNotifs({ ...notifs, sms_alerts: value })} />
        <ToggleRow label="Weekly email reports" desc="Performance report every Monday" checked={notifs.email_reports} onChange={(value) => setNotifs({ ...notifs, email_reports: value })} />
        <div className="mt-3">
          <FeedbackMsg text={notifMsg.text} ok={notifMsg.ok} />
          <SaveBtn onClick={saveNotifs} saving={notifSaving} label="Save Preferences" />
        </div>
      </SectionCard>
    </div>
  );
}
