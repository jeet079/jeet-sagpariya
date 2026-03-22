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

const STATUSES = ["Active", "Inactive", "On Leave"];
const STATUS_BADGE = {
  Active: "text-bg-success",
  Inactive: "text-bg-danger",
  "On Leave": "text-bg-warning",
};
const EMPTY_FORM = {
  doctor_id: null,
  name: "",
  email: "",
  password: "",
  specialization: "",
  experience_years: "",
  qualification: "",
  consultation_fees: "",
  mobile: "",
};

export default function ManageDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [statusModal, setStatusModal] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const json = await apiFetch(API_ENDPOINTS.doctorsList);
      setDoctors(Array.isArray(json?.data) ? json.data : []);
    } catch {
      setDoctors([]);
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

  const openEdit = (doctor) => {
    setForm({ ...EMPTY_FORM, ...doctor, password: "" });
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) return setError("Name is required");
    if (!form.specialization.trim()) return setError("Specialization is required");
    if (!form.consultation_fees) return setError("Consultation fee is required");

    if (!form.doctor_id) {
      if (!form.email.trim()) return setError("Email is required");
      if (!form.password.trim()) return setError("Password is required");
      if (form.password.trim().length < 6) return setError("Password must be at least 6 characters");
    }

    setSubmitting(true);
    setError("");

    try {
      const isEdit = Boolean(form.doctor_id);
      const json = await apiFetch(
        isEdit ? API_ENDPOINTS.doctorUpdate : API_ENDPOINTS.doctorCreate,
        {
          method: isEdit ? "PUT" : "POST",
          body: form,
        },
      );

      if (json?.status) {
        setModalOpen(false);
        setSuccess(isEdit ? "Doctor updated successfully" : "Doctor added successfully");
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
      const json = await apiFetch(API_ENDPOINTS.doctorDelete, {
        method: "DELETE",
        body: { doctor_id: deleteId },
      });

      if (json?.status) {
        setDeleteId(null);
        load();
      }
    } catch {
      // no-op
    }
  };

  const handleStatusChange = async (status) => {
    try {
      const json = await apiFetch(API_ENDPOINTS.doctorStatusUpdate, {
        method: "PUT",
        body: { doctor_id: statusModal?.doctor_id, status },
      });

      if (json?.status) {
        setStatusModal(null);
        load();
      }
    } catch {
      // no-op
    }
  };

  const filtered = doctors.filter((doctor) =>
    doctor.name?.toLowerCase().includes(search.toLowerCase()) ||
    doctor.specialization?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="p-3 p-lg-4" style={{ minHeight: "100vh", fontFamily: "'Nunito','Segoe UI',sans-serif" }}>
      <PageHeader title="Manage Doctors" subtitle={`${filtered.length} doctor${filtered.length !== 1 ? "s" : ""} found`}>
        <input className="form-control" placeholder="Search doctors..." value={search} onChange={(event) => setSearch(event.target.value)} style={{ width: 220, fontSize: 13 }} />
        <button className="btn fw-bold text-white" style={{ background: "#1D9E75", borderRadius: 10 }} onClick={openAdd}>
          + Add Doctor
        </button>
      </PageHeader>

      {success && <div className="alert alert-success py-2 px-3 mb-3" style={{ fontSize: 13 }}>{success}</div>}

      <div className="card border-0 shadow-sm" style={{ borderRadius: 16 }}>
        <div className="card-body p-0">
          {loading ? (
            <Loading />
          ) : filtered.length === 0 ? (
            <EmptyState message="No doctors found." />
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead style={{ background: "#FAFBFC" }}>
                  <tr>
                    {["Doctor", "Specialization", "Experience", "Fees (INR)", "Mobile", "Status", "Actions"].map((heading) => (
                      <th key={heading} className="text-muted fw-bold border-0 px-4 py-3" style={{ fontSize: 10, letterSpacing: ".6px", textTransform: "uppercase" }}>
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((doctor) => (
                    <tr key={doctor.doctor_id}>
                      <td className="px-4">
                        <div className="d-flex align-items-center gap-2">
                          <Avatar name={doctor.name} />
                          <div>
                            <div className="fw-semibold" style={{ fontSize: 13 }}>{doctor.name}</div>
                            <div className="text-muted" style={{ fontSize: 11 }}>{doctor.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 text-muted" style={{ fontSize: 13 }}>{doctor.specialization || "-"}</td>
                      <td className="px-4 text-muted" style={{ fontSize: 13 }}>{doctor.experience_years ? `${doctor.experience_years} yrs` : "-"}</td>
                      <td className="px-4 fw-bold" style={{ fontSize: 13 }}>INR {doctor.consultation_fees || 0}</td>
                      <td className="px-4 text-muted" style={{ fontSize: 12, fontFamily: "monospace" }}>{doctor.mobile || "-"}</td>
                      <td className="px-4">
                        <span
                          className={`badge ${STATUS_BADGE[doctor.status] || "text-bg-secondary"}`}
                          style={{ fontSize: 11, cursor: "pointer" }}
                          onClick={() => setStatusModal({ doctor_id: doctor.doctor_id, current: doctor.status })}
                          title="Click to change"
                        >
                          {doctor.status || "Unknown"}
                        </span>
                      </td>
                      <td className="px-4">
                        <div className="d-flex gap-2">
                          <button className="btn btn-sm fw-bold" style={{ background: "#87bae9", color: "#042C53", fontSize: 11 }} onClick={() => openEdit(doctor)}>
                            Edit
                          </button>
                          <button className="btn btn-sm fw-bold" style={{ background: "#f1b6b6", color: "#501313", fontSize: 11 }} onClick={() => setDeleteId(doctor.doctor_id)}>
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

      <BSModal open={modalOpen} title={form.doctor_id ? "Edit Doctor" : "Add Doctor"} onClose={() => setModalOpen(false)} size="modal-lg">
        <div className="row g-3">
          <div className="col-12 col-md-6">
            <Field label="Full Name">
              <input className="form-control" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. Dr. Arjun Mehta" />
            </Field>
          </div>
          {!form.doctor_id && (
            <>
              <div className="col-12 col-md-6">
                <Field label="Email">
                  <input className="form-control" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="e.g. arjun@clinic.com" />
                </Field>
              </div>
              <div className="col-12 col-md-6">
                <Field label="Password">
                  <input className="form-control" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Minimum 6 characters" />
                </Field>
              </div>
            </>
          )}
          <div className="col-12 col-md-6">
            <Field label="Specialization">
              <input className="form-control" value={form.specialization} onChange={(event) => setForm({ ...form, specialization: event.target.value })} placeholder="e.g. Orthodontist" />
            </Field>
          </div>
          <div className="col-12 col-md-6">
            <Field label="Experience (years)">
              <input className="form-control" type="number" value={form.experience_years} onChange={(event) => setForm({ ...form, experience_years: event.target.value })} placeholder="e.g. 5" />
            </Field>
          </div>
          <div className="col-12 col-md-6">
            <Field label="Consultation Fee">
              <input className="form-control" type="number" value={form.consultation_fees} onChange={(event) => setForm({ ...form, consultation_fees: event.target.value })} placeholder="e.g. 500" />
            </Field>
          </div>
          <div className="col-12 col-md-6">
            <Field label="Mobile">
              <input className="form-control" value={form.mobile} onChange={(event) => setForm({ ...form, mobile: event.target.value })} placeholder="+91 98765 43210" />
            </Field>
          </div>
          <div className="col-12">
            <Field label="Qualification">
              <input className="form-control" value={form.qualification} onChange={(event) => setForm({ ...form, qualification: event.target.value })} placeholder="e.g. BDS, MDS" />
            </Field>
          </div>
        </div>

        {error && <div className="alert alert-danger py-2 px-3 mt-2 mb-0" style={{ fontSize: 12 }}>{error}</div>}

        <div className="d-flex gap-2 justify-content-end mt-3">
          <button className="btn btn-light fw-semibold" onClick={() => setModalOpen(false)}>Cancel</button>
          <button className="btn fw-bold text-white" style={{ background: "#1D9E75" }} onClick={handleSubmit} disabled={submitting}>
            {submitting ? <><span className="spinner-border spinner-border-sm me-1" />Saving...</> : "Save Doctor"}
          </button>
        </div>
      </BSModal>

      <BSModal open={!!statusModal} title="Change Doctor Status" onClose={() => setStatusModal(null)}>
        <div className="d-flex flex-column gap-2 mb-3">
          {STATUSES.map((status) => {
            const isCurrent = statusModal?.current === status;
            return (
              <button
                key={status}
                onClick={() => !isCurrent && handleStatusChange(status)}
                className="btn d-flex justify-content-between align-items-center fw-bold"
                style={{ background: isCurrent ? "#f0f0f0" : "", opacity: isCurrent ? 0.6 : 1, fontSize: 13 }}
                disabled={isCurrent}
              >
                <span>{status}</span>
                {isCurrent && <span className={`badge ${STATUS_BADGE[status] || "text-bg-secondary"}`}>Current</span>}
              </button>
            );
          })}
        </div>
        <button className="btn btn-light w-100" onClick={() => setStatusModal(null)}>Cancel</button>
      </BSModal>

      <DeleteModal open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} message="Deleting a doctor will also remove their linked login account." />
    </div>
  );
}
