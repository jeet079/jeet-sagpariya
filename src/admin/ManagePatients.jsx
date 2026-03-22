import { useEffect, useState } from "react";
import {
  Avatar,
  BSModal,
  DeleteModal,
  EmptyState,
  Field,
  Loading,
  PageHeader,
  apiFetch,
} from "../components/helpers";
import { API_ENDPOINTS } from "../config/api";

const GENDERS = ["Male", "Female", "Other"];
const EMPTY_FORM = {
  patient_id: null,
  name: "",
  mobile: "",
  email: "",
  password: "",
  age: "",
  gender: "Male",
  address: "",
};

function ProfileOffcanvas({ patient, onClose }) {
  if (!patient) return null;

  const rows = [
    ["Email", patient.email],
    ["Mobile", patient.mobile],
    ["Age", patient.age],
    ["Gender", patient.gender],
    ["Address", patient.address],
  ].filter(([, value]) => value);

  return (
    <>
      <div className="offcanvas offcanvas-end show" style={{ width: 360, visibility: "visible" }}>
        <div className="offcanvas-header border-bottom px-4">
          <h6 className="offcanvas-title fw-bold" style={{ color: "#0A1628" }}>Patient Profile</h6>
          <button type="button" className="btn-close" onClick={onClose} />
        </div>
        <div className="offcanvas-body px-4">
          <div className="d-flex align-items-center gap-3 p-3 rounded-3 mb-4" style={{ background: "#E1F5EE", border: "1px solid #9FE1CB" }}>
            <Avatar name={patient.name} size={48} />
            <div>
              <div className="fw-bold" style={{ fontSize: 16, color: "#0A1628" }}>{patient.name}</div>
              <div style={{ fontSize: 12, color: "#1D9E75", fontWeight: 600 }}>Patient #{patient.patient_id}</div>
            </div>
          </div>
          <table className="table table-sm">
            <tbody>
              {rows.map(([label, value]) => (
                <tr key={label}>
                  <td className="text-muted fw-semibold" style={{ fontSize: 12, width: "42%" }}>{label}</td>
                  <td style={{ fontSize: 13 }}>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="offcanvas-backdrop fade show" onClick={onClose} />
    </>
  );
}

export default function ManagePatients() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [viewPatient, setViewPatient] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const json = await apiFetch(API_ENDPOINTS.patientsList);
      setItems(Array.isArray(json?.data) ? json.data : []);
    } catch {
      setItems([]);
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

  const openEdit = (patient) => {
    setForm({
      patient_id: patient.patient_id,
      name: patient.name || "",
      mobile: patient.mobile || "",
      email: patient.email || "",
      password: "",
      age: patient.age || "",
      gender: patient.gender || "Male",
      address: patient.address || "",
    });
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) return setError("Name is required");
    if (!form.mobile.trim()) return setError("Mobile is required");
    if (!form.patient_id && form.password.trim().length < 6) {
      return setError("Password must be at least 6 characters for a new patient");
    }

    setSubmitting(true);
    setError("");

    try {
      const isEdit = Boolean(form.patient_id);
      const payload = isEdit
        ? {
            patient_id: form.patient_id,
            name: form.name.trim(),
            mobile: form.mobile.trim(),
            email: form.email.trim(),
            age: form.age,
            gender: form.gender,
            address: form.address.trim(),
          }
        : {
            name: form.name.trim(),
            mobile: form.mobile.trim(),
            email: form.email.trim(),
            password: form.password.trim(),
            age: form.age,
            gender: form.gender,
            address: form.address.trim(),
          };

      const json = await apiFetch(
        isEdit ? API_ENDPOINTS.patientUpdate : API_ENDPOINTS.patientCreate,
        {
          method: isEdit ? "PUT" : "POST",
          body: payload,
        },
      );

      if (json?.status) {
        setModalOpen(false);
        setSuccess(isEdit ? "Patient updated successfully" : "Patient added successfully");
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
      const json = await apiFetch(API_ENDPOINTS.patientDelete, {
        method: "DELETE",
        body: { patient_id: deleteId },
      });

      if (json?.status) {
        setDeleteId(null);
        load();
      }
    } catch {
      // no-op
    }
  };

  const filtered = items.filter((patient) =>
    patient.name?.toLowerCase().includes(search.toLowerCase()) ||
    patient.mobile?.includes(search) ||
    patient.email?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="p-3 p-lg-4" style={{ minHeight: "100vh", fontFamily: "'Nunito','Segoe UI',sans-serif" }}>
      <PageHeader title="Patients" subtitle={`${filtered.length} patient${filtered.length !== 1 ? "s" : ""}`}>
        <input className="form-control" placeholder="Search by name / mobile..." value={search} onChange={(event) => setSearch(event.target.value)} style={{ width: 240, fontSize: 13 }} />
        <button className="btn fw-bold text-white" style={{ background: "#1D9E75", borderRadius: 10 }} onClick={openAdd}>
          + Add Patient
        </button>
      </PageHeader>

      {success && <div className="alert alert-success py-2 px-3 mb-3" style={{ fontSize: 13 }}>{success}</div>}

      <div className="card border-0 shadow-sm" style={{ borderRadius: 16 }}>
        <div className="card-body p-0">
          {loading ? (
            <Loading />
          ) : filtered.length === 0 ? (
            <EmptyState message="No patients found." />
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead style={{ background: "#FAFBFC" }}>
                  <tr>
                    {["Patient", "Mobile", "Gender", "Age", "Address", "Registered", "Actions"].map((heading) => (
                      <th key={heading} className="text-muted fw-bold border-0 px-4 py-3" style={{ fontSize: 10, letterSpacing: ".6px", textTransform: "uppercase" }}>
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((patient) => (
                    <tr key={patient.patient_id}>
                      <td className="px-4">
                        <div className="d-flex align-items-center gap-2">
                          <Avatar name={patient.name} />
                          <div>
                            <div className="fw-semibold" style={{ fontSize: 13 }}>{patient.name}</div>
                            <div className="text-muted" style={{ fontSize: 11 }}>{patient.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 text-muted" style={{ fontSize: 12, fontFamily: "monospace" }}>{patient.mobile || "-"}</td>
                      <td className="px-4 text-muted" style={{ fontSize: 13 }}>{patient.gender || "-"}</td>
                      <td className="px-4 text-muted" style={{ fontSize: 13 }}>{patient.age || "-"}</td>
                      <td className="px-4 text-muted" style={{ fontSize: 12 }}>{patient.address || "-"}</td>
                      <td className="px-4 text-muted" style={{ fontSize: 12 }}>
                        {patient.created_at ? new Date(patient.created_at).toLocaleDateString("en-IN") : "-"}
                      </td>
                      <td className="px-4">
                        <div className="d-flex gap-2">
                          <button className="btn btn-sm fw-bold" style={{ background: "#E1F5EE", color: "#085041", fontSize: 11 }} onClick={() => setViewPatient(patient)}>
                            View
                          </button>
                          <button className="btn btn-sm fw-bold" style={{ background: "#E6F1FB", color: "#042C53", fontSize: 11 }} onClick={() => openEdit(patient)}>
                            Edit
                          </button>
                          <button className="btn btn-sm fw-bold" style={{ background: "#FCEBEB", color: "#501313", fontSize: 11 }} onClick={() => setDeleteId(patient.patient_id)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <BSModal open={modalOpen} title={form.patient_id ? "Edit Patient" : "Add Patient"} onClose={() => setModalOpen(false)} size="modal-lg">
        <div className="row g-3">
          <div className="col-12 col-md-6">
            <Field label="Full Name">
              <input className="form-control" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. Priya Sharma" />
            </Field>
          </div>
          <div className="col-12 col-md-6">
            <Field label="Mobile">
              <input className="form-control" value={form.mobile} onChange={(event) => setForm({ ...form, mobile: event.target.value })} placeholder="+91 98765 43210" />
            </Field>
          </div>
          <div className="col-12 col-md-6">
            <Field label="Email">
              <input className="form-control" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="e.g. priya@email.com" />
            </Field>
          </div>
          {!form.patient_id && (
            <div className="col-12 col-md-6">
              <Field label="Password">
                <input className="form-control" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Minimum 6 characters" />
              </Field>
            </div>
          )}
          <div className="col-12 col-md-6">
            <Field label="Age">
              <input className="form-control" type="number" value={form.age} onChange={(event) => setForm({ ...form, age: event.target.value })} placeholder="e.g. 28" />
            </Field>
          </div>
          <div className="col-12 col-md-6">
            <Field label="Gender">
              <select className="form-select" value={form.gender} onChange={(event) => setForm({ ...form, gender: event.target.value })}>
                {GENDERS.map((gender) => (
                  <option key={gender}>{gender}</option>
                ))}
              </select>
            </Field>
          </div>
          <div className="col-12">
            <Field label="Address">
              <textarea className="form-control" rows={2} value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} placeholder="City, State" />
            </Field>
          </div>
        </div>

        {error && <div className="alert alert-danger py-2 px-3 mt-2 mb-0" style={{ fontSize: 12 }}>{error}</div>}

        <div className="d-flex gap-2 justify-content-end mt-3">
          <button className="btn btn-light fw-semibold" onClick={() => setModalOpen(false)}>Cancel</button>
          <button className="btn fw-bold text-white" style={{ background: "#1D9E75" }} onClick={handleSubmit} disabled={submitting}>
            {submitting ? <><span className="spinner-border spinner-border-sm me-1" />Saving...</> : "Save Patient"}
          </button>
        </div>
      </BSModal>

      <ProfileOffcanvas patient={viewPatient} onClose={() => setViewPatient(null)} />
      <DeleteModal open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} message="Deleting a patient will also remove related records from this view." />
    </div>
  );
}
