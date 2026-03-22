import { useEffect, useMemo, useState } from "react";
import {
  BSModal,
  DeleteModal,
  EmptyState,
  Field,
  Loading,
  MiniStat,
  PageHeader,
  apiFetch,
} from "../components/helpers";
import { API_ENDPOINTS } from "../config/api";

const PAY_METHODS = ["Cash", "UPI", "Card", "Net Banking", "Insurance"];
const EMPTY_FORM = {
  patient_id: "",
  treatment_id: "",
  amount: "",
  payment_method: "Cash",
};

export default function Billing() {
  const [items, setItems] = useState([]);
  const [patients, setPatients] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const patientMap = useMemo(
    () => Object.fromEntries(patients.map((patient) => [String(patient.patient_id), patient.name])),
    [patients],
  );

  const treatmentMap = useMemo(
    () => Object.fromEntries(treatments.map((treatment) => [String(treatment.treatment_id), treatment.treatment_name])),
    [treatments],
  );

  const load = async () => {
    setLoading(true);
    try {
      const [paymentsJson, patientsJson, treatmentsJson] = await Promise.all([
        apiFetch(API_ENDPOINTS.paymentsList),
        apiFetch(API_ENDPOINTS.patientsList),
        apiFetch(API_ENDPOINTS.treatmentsList),
      ]);

      setItems(Array.isArray(paymentsJson?.data) ? paymentsJson.data : []);
      setPatients(Array.isArray(patientsJson?.data) ? patientsJson.data : []);
      setTreatments(Array.isArray(treatmentsJson?.data) ? treatmentsJson.data : []);
    } catch {
      setItems([]);
      setPatients([]);
      setTreatments([]);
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
    if (!form.treatment_id) return setError("Treatment is required");
    if (!form.amount) return setError("Amount is required");

    setSubmitting(true);
    setError("");

    try {
      const json = await apiFetch(API_ENDPOINTS.paymentCreate, {
        method: "POST",
        body: {
          patient_id: Number(form.patient_id),
          treatment_id: Number(form.treatment_id),
          amount: form.amount,
          payment_method: form.payment_method,
        },
      });

      if (json?.status) {
        setModalOpen(false);
        setSuccess("Payment added successfully");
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

  const handleDelete = async () => {
    try {
      const json = await apiFetch(API_ENDPOINTS.paymentDelete, {
        method: "DELETE",
        body: { payment_id: deleteId },
      });

      if (json?.status) {
        setDeleteId(null);
        load();
      }
    } catch {
      // no-op
    }
  };

  const filtered = items.filter((item) => {
    const patientName = patientMap[String(item.patient_id)] || "";
    const treatmentName = treatmentMap[String(item.treatment_id)] || "";
    return (
      patientName.toLowerCase().includes(search.toLowerCase()) ||
      treatmentName.toLowerCase().includes(search.toLowerCase())
    );
  });

  const totalCollected = items.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const totalPayments = items.length;
  const uniquePatients = new Set(items.map((item) => item.patient_id)).size;

  return (
    <div className="p-3 p-lg-4" style={{ minHeight: "100vh", fontFamily: "'Nunito','Segoe UI',sans-serif" }}>
      <PageHeader title="Billing" subtitle={`${filtered.length} payment${filtered.length !== 1 ? "s" : ""}`}>
        <input className="form-control" placeholder="Search payments..." value={search} onChange={(event) => setSearch(event.target.value)} style={{ width: 220, fontSize: 13 }} />
        <button className="btn fw-bold text-white" style={{ background: "#1D9E75", borderRadius: 10 }} onClick={openAdd}>
          + Add Payment
        </button>
      </PageHeader>

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4"><MiniStat label="Total Collected" value={`INR ${Math.round(totalCollected).toLocaleString("en-IN")}`} accent="#1D9E75" /></div>
        <div className="col-12 col-md-4"><MiniStat label="Payments" value={totalPayments} accent="#378ADD" /></div>
        <div className="col-12 col-md-4"><MiniStat label="Patients Served" value={uniquePatients} accent="#D85A30" /></div>
      </div>

      {success && <div className="alert alert-success py-2 px-3 mb-3" style={{ fontSize: 13 }}>{success}</div>}

      <div className="card border-0 shadow-sm" style={{ borderRadius: 16 }}>
        <div className="card-body p-0">
          {loading ? (
            <Loading />
          ) : filtered.length === 0 ? (
            <EmptyState message="No payments found." />
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead style={{ background: "#FAFBFC" }}>
                  <tr>
                    {["Patient", "Treatment", "Amount", "Method", "Date", "Actions"].map((heading) => (
                      <th key={heading} className="text-muted fw-bold border-0 px-4 py-3" style={{ fontSize: 10, letterSpacing: ".6px", textTransform: "uppercase" }}>
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item) => (
                    <tr key={item.payment_id}>
                      <td className="px-4 text-muted" style={{ fontSize: 13 }}>
                        {patientMap[String(item.patient_id)] || `Patient #${item.patient_id}`}
                      </td>
                      <td className="px-4 text-muted" style={{ fontSize: 13 }}>
                        {treatmentMap[String(item.treatment_id)] || `Treatment #${item.treatment_id}`}
                      </td>
                      <td className="px-4 fw-bold" style={{ fontSize: 13 }}>INR {Number(item.amount || 0).toLocaleString("en-IN")}</td>
                      <td className="px-4 text-muted" style={{ fontSize: 12 }}>{item.payment_method || "-"}</td>
                      <td className="px-4 text-muted" style={{ fontSize: 12 }}>{item.payment_date || "-"}</td>
                      <td className="px-4">
                        <button className="btn btn-sm fw-bold" style={{ background: "#FCEBEB", color: "#501313", fontSize: 11 }} onClick={() => setDeleteId(item.payment_id)}>
                          Delete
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

      <BSModal open={modalOpen} title="Add Payment" onClose={() => setModalOpen(false)} size="modal-lg">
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
            <Field label="Treatment">
              <select className="form-select" value={form.treatment_id} onChange={(event) => setForm({ ...form, treatment_id: event.target.value })}>
                <option value="">Select treatment</option>
                {treatments.map((treatment) => (
                  <option key={treatment.treatment_id} value={treatment.treatment_id}>{treatment.treatment_name}</option>
                ))}
              </select>
            </Field>
          </div>
          <div className="col-12 col-md-6">
            <Field label="Amount">
              <input className="form-control" type="number" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} placeholder="e.g. 2500" />
            </Field>
          </div>
          <div className="col-12 col-md-6">
            <Field label="Payment Method">
              <select className="form-select" value={form.payment_method} onChange={(event) => setForm({ ...form, payment_method: event.target.value })}>
                {PAY_METHODS.map((method) => (
                  <option key={method}>{method}</option>
                ))}
              </select>
            </Field>
          </div>
        </div>

        {error && <div className="alert alert-danger py-2 px-3 mt-2 mb-0" style={{ fontSize: 12 }}>{error}</div>}

        <div className="d-flex gap-2 justify-content-end mt-3">
          <button className="btn btn-light fw-semibold" onClick={() => setModalOpen(false)}>Cancel</button>
          <button className="btn fw-bold text-white" style={{ background: "#1D9E75" }} onClick={handleSubmit} disabled={submitting}>
            {submitting ? <><span className="spinner-border spinner-border-sm me-1" />Saving...</> : "Save Payment"}
          </button>
        </div>
      </BSModal>

      <DeleteModal open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} />
    </div>
  );
}
