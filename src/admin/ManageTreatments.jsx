import { useEffect, useMemo, useState } from "react";
import {
  BSModal,
  EmptyState,
  Field,
  Loading,
  MiniStat,
  PageHeader,
  apiFetch,
} from "../components/helpers";
import { API_ENDPOINTS } from "../config/api";

const EMPTY_FORM = {
  patient_id: "",
  appointment_id: "",
  treatment_name: "",
  description: "",
  cost: "",
};

export default function ManageTreatments() {
  const [items, setItems] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const patientMap = useMemo(
    () => Object.fromEntries(patients.map((patient) => [String(patient.patient_id), patient.name])),
    [patients],
  );

  const load = async () => {
    setLoading(true);
    try {
      const [treatmentsJson, patientsJson, appointmentsJson] = await Promise.all([
        apiFetch(API_ENDPOINTS.treatmentsList),
        apiFetch(API_ENDPOINTS.patientsList),
        apiFetch(API_ENDPOINTS.appointmentsList),
      ]);

      setItems(Array.isArray(treatmentsJson?.data) ? treatmentsJson.data : []);
      setPatients(Array.isArray(patientsJson?.data) ? patientsJson.data : []);
      setAppointments(Array.isArray(appointmentsJson?.data) ? appointmentsJson.data : []);
    } catch {
      setItems([]);
      setPatients([]);
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.patient_id) return setError("Patient is required");
    if (!form.appointment_id) return setError("Appointment is required");
    if (!form.treatment_name.trim()) return setError("Treatment name is required");
    if (!form.cost) return setError("Cost is required");

    setSubmitting(true);
    setError("");

    try {
      const json = await apiFetch(API_ENDPOINTS.treatmentCreate, {
        method: "POST",
        body: {
          patient_id: Number(form.patient_id),
          appointment_id: Number(form.appointment_id),
          treatment_name: form.treatment_name.trim(),
          description: form.description.trim(),
          cost: form.cost,
        },
      });

      if (json?.status) {
        setModalOpen(false);
        setSuccess("Treatment added successfully");
        load();
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError(json?.message || "Something went wrong");
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Network error");
    } finally {
      setSubmitting(false);
    }
  };

  const togglePaymentStatus = async (item) => {
    const nextStatus = item.payment_status === "Paid" ? "Unpaid" : "Paid";

    try {
      await apiFetch(API_ENDPOINTS.treatmentStatusUpdate, {
        method: "PUT",
        body: {
          treatment_id: item.treatment_id,
          payment_status: nextStatus,
        },
      });
      load();
    } catch {
      // no-op
    }
  };

  const filtered = items.filter((item) => {
    const patientName = patientMap[String(item.patient_id)] || "";
    return (
      patientName.toLowerCase().includes(search.toLowerCase()) ||
      String(item.treatment_name || "").toLowerCase().includes(search.toLowerCase())
    );
  });

  const paidCount = items.filter((item) => item.payment_status === "Paid").length;
  const totalValue = items.reduce((sum, item) => sum + Number(item.cost || 0), 0);

  return (
    <div className="p-3 p-lg-4" style={{ minHeight: "100vh", fontFamily: "'Nunito','Segoe UI',sans-serif" }}>
      <PageHeader title="Treatments" subtitle={`${filtered.length} treatment${filtered.length !== 1 ? "s" : ""}`}>
        <input className="form-control" placeholder="Search treatments..." value={search} onChange={(event) => setSearch(event.target.value)} style={{ width: 220, fontSize: 13 }} />
        <button className="btn fw-bold text-white" style={{ background: "#1D9E75", borderRadius: 10 }} onClick={openAdd}>
          + Add Treatment
        </button>
      </PageHeader>

      <div className="row g-3 mb-4">
        <div className="col-6 col-md-4"><MiniStat label="Total Treatments" value={items.length} accent="#1D9E75" /></div>
        <div className="col-6 col-md-4"><MiniStat label="Paid" value={paidCount} accent="#378ADD" /></div>
        <div className="col-12 col-md-4"><MiniStat label="Total Value" value={`INR ${Math.round(totalValue).toLocaleString("en-IN")}`} accent="#7F77DD" /></div>
      </div>

      {success && <div className="alert alert-success py-2 px-3 mb-3" style={{ fontSize: 13 }}>{success}</div>}

      <div className="card border-0 shadow-sm" style={{ borderRadius: 16 }}>
        <div className="card-body p-0">
          {loading ? (
            <Loading />
          ) : filtered.length === 0 ? (
            <EmptyState message="No treatments found." />
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead style={{ background: "#FAFBFC" }}>
                  <tr>
                    {["Patient", "Appointment", "Treatment", "Cost", "Date", "Payment", "Actions"].map((heading) => (
                      <th key={heading} className="text-muted fw-bold border-0 px-4 py-3" style={{ fontSize: 10, letterSpacing: ".6px", textTransform: "uppercase" }}>
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item) => (
                    <tr key={item.treatment_id}>
                      <td className="px-4 text-muted" style={{ fontSize: 13 }}>
                        {patientMap[String(item.patient_id)] || `Patient #${item.patient_id}`}
                      </td>
                      <td className="px-4 text-muted" style={{ fontSize: 12 }}>
                        #{item.appointment_id}
                      </td>
                      <td className="px-4">
                        <div className="fw-semibold" style={{ fontSize: 13 }}>{item.treatment_name}</div>
                        {item.description && <div className="text-muted" style={{ fontSize: 11 }}>{item.description}</div>}
                      </td>
                      <td className="px-4 fw-bold" style={{ fontSize: 13 }}>INR {Number(item.cost || 0).toLocaleString("en-IN")}</td>
                      <td className="px-4 text-muted" style={{ fontSize: 12 }}>{item.treatment_date || "-"}</td>
                      <td className="px-4">
                        <span className={`badge ${item.payment_status === "Paid" ? "text-bg-success" : "text-bg-warning"}`} style={{ fontSize: 11 }}>
                          {item.payment_status || "Unpaid"}
                        </span>
                      </td>
                      <td className="px-4">
                        <button className="btn btn-sm fw-bold" style={{ background: "#E6F1FB", color: "#042C53", fontSize: 11 }} onClick={() => togglePaymentStatus(item)}>
                          Mark {item.payment_status === "Paid" ? "Unpaid" : "Paid"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <BSModal open={modalOpen} title="Add Treatment" onClose={() => setModalOpen(false)} size="modal-lg">
        <div className="row g-3">
          <div className="col-12 col-md-6">
            <Field label="Patient">
              <select className="form-select" value={form.patient_id} onChange={(event) => setForm({ ...form, patient_id: event.target.value })}>
                <option value="">Select patient</option>
                {patients.map((patient) => (
                  <option key={patient.patient_id} value={patient.patient_id}>{patient.name}</option>
                ))}
              </select>
            </Field>
          </div>
          <div className="col-12 col-md-6">
            <Field label="Appointment">
              <select className="form-select" value={form.appointment_id} onChange={(event) => setForm({ ...form, appointment_id: event.target.value })}>
                <option value="">Select appointment</option>
                {appointments.map((appointment) => (
                  <option key={appointment.appointment_id} value={appointment.appointment_id}>
                    #{appointment.appointment_id} - {appointment.patient_name || patientMap[String(appointment.patient_id)] || "Patient"}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="col-12">
            <Field label="Treatment Name">
              <input className="form-control" value={form.treatment_name} onChange={(event) => setForm({ ...form, treatment_name: event.target.value })} placeholder="e.g. Root Canal" />
            </Field>
          </div>
          <div className="col-12 col-md-6">
            <Field label="Cost">
              <input className="form-control" type="number" value={form.cost} onChange={(event) => setForm({ ...form, cost: event.target.value })} placeholder="e.g. 2500" />
            </Field>
          </div>
          <div className="col-12">
            <Field label="Description">
              <textarea className="form-control" rows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Brief treatment notes..." />
            </Field>
          </div>
        </div>

        {error && <div className="alert alert-danger py-2 px-3 mt-2 mb-0" style={{ fontSize: 12 }}>{error}</div>}

        <div className="d-flex gap-2 justify-content-end mt-3">
          <button className="btn btn-light fw-semibold" onClick={() => setModalOpen(false)}>Cancel</button>
          <button className="btn fw-bold text-white" style={{ background: "#1D9E75" }} onClick={handleSubmit} disabled={submitting}>
            {submitting ? <><span className="spinner-border spinner-border-sm me-1" />Saving...</> : "Save Treatment"}
          </button>
        </div>
      </BSModal>
    </div>
  );
}
