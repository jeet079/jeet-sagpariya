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

const EMPTY_FORM = { admin_id: null, name: "", email: "", password: "" };

export default function ManageAssistants() {
  const [assistants, setAssistants] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const json = await apiFetch(API_ENDPOINTS.adminsList);
      const rows = Array.isArray(json?.data) ? json.data : [];
      setAssistants(rows.filter((item) => String(item.role || "").toLowerCase() === "assistant"));
    } catch {
      setAssistants([]);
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

  const openEdit = (assistant) => {
    setForm({ admin_id: assistant.admin_id, name: assistant.name || "", email: assistant.email || "", password: "" });
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) return setError("Name is required");
    if (!form.email.trim()) return setError("Email is required");
    if (!form.admin_id && form.password.trim().length < 6) {
      return setError("Password must be at least 6 characters");
    }

    setSubmitting(true);
    setError("");

    try {
      const isEdit = Boolean(form.admin_id);
      const payload = isEdit
        ? { admin_id: form.admin_id, name: form.name.trim(), email: form.email.trim() }
        : { name: form.name.trim(), email: form.email.trim(), password: form.password.trim(), role: "Assistant" };

      const json = await apiFetch(
        isEdit ? API_ENDPOINTS.adminUpdate : API_ENDPOINTS.adminCreate,
        {
          method: isEdit ? "PUT" : "POST",
          body: payload,
        },
      );

      if (json?.status) {
        setModalOpen(false);
        setSuccess(isEdit ? "Assistant updated successfully" : "Assistant added successfully");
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
      const json = await apiFetch(API_ENDPOINTS.adminDelete, {
        method: "DELETE",
        body: { admin_id: deleteId },
      });

      if (json?.status) {
        setDeleteId(null);
        load();
      }
    } catch {
      // no-op
    }
  };

  const filtered = assistants.filter((assistant) =>
    assistant.name?.toLowerCase().includes(search.toLowerCase()) ||
    assistant.email?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="p-3 p-lg-4" style={{ minHeight: "100vh", fontFamily: "'Nunito','Segoe UI',sans-serif" }}>
      <PageHeader title="Manage Assistants" subtitle={`${filtered.length} assistant${filtered.length !== 1 ? "s" : ""} found`}>
        <input className="form-control" placeholder="Search assistants..." value={search} onChange={(event) => setSearch(event.target.value)} style={{ width: 220, fontSize: 13 }} />
        <button className="btn fw-bold text-white" style={{ background: "#1D9E75", borderRadius: 10 }} onClick={openAdd}>
          + Add Assistant
        </button>
      </PageHeader>

      {success && <div className="alert alert-success py-2 px-3 mb-3" style={{ fontSize: 13 }}>{success}</div>}

      <div className="card border-0 shadow-sm" style={{ borderRadius: 16 }}>
        <div className="card-body p-0">
          {loading ? (
            <Loading />
          ) : filtered.length === 0 ? (
            <EmptyState message="No assistants found." />
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead style={{ background: "#FAFBFC" }}>
                  <tr>
                    {["Assistant", "Email", "Role", "Created At", "Actions"].map((heading) => (
                      <th key={heading} className="text-muted fw-bold border-0 px-4 py-3" style={{ fontSize: 10, letterSpacing: ".6px", textTransform: "uppercase" }}>
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((assistant) => (
                    <tr key={assistant.admin_id}>
                      <td className="px-4">
                        <div className="d-flex align-items-center gap-2">
                          <Avatar name={assistant.name} />
                          <span className="fw-semibold" style={{ fontSize: 13 }}>{assistant.name}</span>
                        </div>
                      </td>
                      <td className="px-4 text-muted" style={{ fontSize: 13 }}>{assistant.email}</td>
                      <td className="px-4">
                        <span className="badge text-bg-warning" style={{ fontSize: 11 }}>
                          {assistant.role || "Assistant"}
                        </span>
                      </td>
                      <td className="px-4 text-muted" style={{ fontSize: 12 }}>
                        {assistant.created_at ? new Date(assistant.created_at).toLocaleDateString("en-IN") : "-"}
                      </td>
                      <td className="px-4">
                        <div className="d-flex gap-2">
                          <button className="btn btn-sm fw-bold" style={{ background: "#87bae9", color: "#042C53", fontSize: 11 }} onClick={() => openEdit(assistant)}>
                            Edit
                          </button>
                          <button className="btn btn-sm fw-bold" style={{ background: "#f1b6b6", color: "#501313", fontSize: 11 }} onClick={() => setDeleteId(assistant.admin_id)}>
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

      <BSModal open={modalOpen} title={form.admin_id ? "Edit Assistant" : "Add Assistant"} onClose={() => setModalOpen(false)}>
        <div className="row g-3">
          <div className="col-12">
            <Field label="Full Name">
              <input className="form-control" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. Neha Sharma" />
            </Field>
          </div>
          <div className="col-12">
            <Field label="Email">
              <input className="form-control" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="e.g. neha@clinic.com" />
            </Field>
          </div>
          {!form.admin_id && (
            <div className="col-12">
              <Field label="Password">
                <input className="form-control" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Minimum 6 characters" />
              </Field>
            </div>
          )}
        </div>

        {error && <div className="alert alert-danger py-2 px-3 mt-2 mb-0" style={{ fontSize: 12 }}>{error}</div>}

        <div className="d-flex gap-2 justify-content-end mt-3">
          <button className="btn btn-light fw-semibold" onClick={() => setModalOpen(false)}>Cancel</button>
          <button className="btn fw-bold text-white" style={{ background: "#1D9E75" }} onClick={handleSubmit} disabled={submitting}>
            {submitting ? <><span className="spinner-border spinner-border-sm me-1" />Saving...</> : "Save Assistant"}
          </button>
        </div>
      </BSModal>

      <DeleteModal open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} message="Deleting an assistant removes their login account from the system." />
    </div>
  );
}
