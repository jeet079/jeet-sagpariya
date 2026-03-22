import { useEffect, useMemo, useState } from "react";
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

const STATUSES = ["Pending", "Confirmed", "In Progress", "Completed", "Cancelled"];
const EMPTY_FORM = {
  appointment_id: null,
  patient_id: "",
  doctor_id: "",
  appointment_date: "",
  appointment_time: "",
  notes: "",
  status: "Pending",
};

export default function ManageAppointments() {
  const [items, setItems] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [activeDoctors, setActiveDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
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

  const doctorMap = useMemo(
    () => Object.fromEntries(doctors.map((doctor) => [String(doctor.doctor_id), doctor.name])),
    [doctors],
  );

  const load = async () => {
    setLoading(true);
    try {
      const [appointmentsJson, patientsJson, doctorsJson] = await Promise.all([
        apiFetch(API_ENDPOINTS.appointmentsList),
        apiFetch(API_ENDPOINTS.patientsList),
        apiFetch(API_ENDPOINTS.doctorsList),
      ]);
      const activeDoctorsJson = await apiFetch(API_ENDPOINTS.activeDoctorsList);

      setItems(Array.isArray(appointmentsJson?.data) ? appointmentsJson.data : []);
      setPatients(Array.isArray(patientsJson?.data) ? patientsJson.data : []);
      setDoctors(Array.isArray(doctorsJson?.data) ? doctorsJson.data : []);
      setActiveDoctors(Array.isArray(activeDoctorsJson?.data) ? activeDoctorsJson.data : []);
    } catch {
      setItems([]);
      setPatients([]);
      setDoctors([]);
      setActiveDoctors([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setForm({
      ...EMPTY_FORM,
      appointment_date: new Date().toISOString().split("T")[0],
    });
    setError("");
    setModalOpen(true);
  };

  const openEdit = (appointment) => {
    setForm({
      appointment_id: appointment.appointment_id,
      patient_id: appointment.patient_id ? String(appointment.patient_id) : "",
      doctor_id: appointment.doctor_id ? String(appointment.doctor_id) : "",
      appointment_date: appointment.appointment_date || "",
      appointment_time: appointment.appointment_time || "",
      notes: appointment.notes || "",
      status: appointment.status || "Pending",
    });
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.patient_id) return setError("Patient is required");
    if (!form.doctor_id) return setError("Doctor is required");
    if (!form.appointment_date) return setError("Date is required");
    if (!form.appointment_time) return setError("Time is required");

    setSubmitting(true);
    setError("");

    try {
      const isEdit = Boolean(form.appointment_id);
      const payload = {
        appointment_id: form.appointment_id,
        patient_id: Number(form.patient_id),
        doctor_id: Number(form.doctor_id),
        appointment_date: form.appointment_date,
        appointment_time: form.appointment_time,
        notes: form.notes,
      };

      const json = await apiFetch(
        isEdit ? API_ENDPOINTS.appointmentUpdate : API_ENDPOINTS.appointmentCreate,
        {
          method: isEdit ? "PUT" : "POST",
          body: payload,
        },
      );

      if (json?.status) {
        const currentStatus = items.find((item) => item.appointment_id === form.appointment_id)?.status || "Pending";
        const targetAppointmentId = form.appointment_id || json.appointment_id;

        if (targetAppointmentId && form.status && ((isEdit && form.status !== currentStatus) || (!isEdit && form.status !== "Pending"))) {
          await apiFetch(API_ENDPOINTS.appointmentStatusUpdate, {
            method: "PUT",
            body: {
              appointment_id: targetAppointmentId,
              status: form.status,
            },
          });
        }

        setModalOpen(false);
        setSuccess(isEdit ? "Appointment updated successfully" : "Appointment added successfully");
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
      const json = await apiFetch(API_ENDPOINTS.appointmentDelete, {
        method: "DELETE",
        body: { appointment_id: deleteId },
      });

      if (json?.status) {
        setDeleteId(null);
        load();
      }
    } catch {
      // no-op
    }
  };

  const handleStatusChange = async (appointmentId, status) => {
    try {
      await apiFetch(API_ENDPOINTS.appointmentStatusUpdate, {
        method: "PUT",
        body: { appointment_id: appointmentId, status },
      });
      load();
    } catch {
      // no-op
    }
  };

  const filtered = items.filter((appointment) => {
    const matchesStatus = filter === "All" || appointment.status === filter;
    const patientName = appointment.patient_name || patientMap[String(appointment.patient_id)] || "";
    const doctorName = appointment.doctor_name || doctorMap[String(appointment.doctor_id)] || "";

    const matchesSearch =
      patientName.toLowerCase().includes(search.toLowerCase()) ||
      doctorName.toLowerCase().includes(search.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  const counts = STATUSES.reduce((accumulator, status) => {
    accumulator[status] = items.filter((item) => item.status === status).length;
    return accumulator;
  }, {});

  return (
    <div className="p-3 p-lg-4" style={{ minHeight: "100vh", fontFamily: "'Nunito','Segoe UI',sans-serif" }}>
      <PageHeader title="Appointments" subtitle={`${filtered.length} appointment${filtered.length !== 1 ? "s" : ""}`}>
        <select className="form-select" value={filter} onChange={(event) => setFilter(event.target.value)} style={{ width: 150, fontSize: 13 }}>
          <option value="All">All Status</option>
          {STATUSES.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
        <input className="form-control" placeholder="Search..." value={search} onChange={(event) => setSearch(event.target.value)} style={{ width: 200, fontSize: 13 }} />
        <button className="btn fw-bold text-white" style={{ background: "#1D9E75", borderRadius: 10 }} onClick={openAdd}>
          + Add
        </button>
      </PageHeader>

      <div className="d-flex flex-wrap gap-2 mb-3">
        {["All", ...STATUSES].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`btn btn-sm fw-semibold ${filter === status ? "text-white" : "btn-light"}`}
            style={{ background: filter === status ? "#1D9E75" : "", fontSize: 12, borderRadius: 20, padding: "3px 14px" }}
          >
            {status} {status !== "All" && <span className="ms-1 opacity-75">({counts[status] || 0})</span>}
          </button>
        ))}
      </div>

      {success && <div className="alert alert-success py-2 px-3 mb-3" style={{ fontSize: 13 }}>{success}</div>}

      <div className="card border-0 shadow-sm" style={{ borderRadius: 16 }}>
        <div className="card-body p-0">
          {loading ? (
            <Loading />
          ) : filtered.length === 0 ? (
            <EmptyState message="No appointments found." />
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead style={{ background: "#FAFBFC" }}>
                  <tr>
                    {["Patient", "Doctor", "Date", "Time", "Notes", "Status", "Actions"].map((heading) => (
                      <th key={heading} className="text-muted fw-bold border-0 px-4 py-3" style={{ fontSize: 10, letterSpacing: ".6px", textTransform: "uppercase" }}>
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((appointment) => (
                    <tr key={appointment.appointment_id}>
                      <td className="px-4">
                        <div className="d-flex align-items-center gap-2">
                          <Avatar name={appointment.patient_name || patientMap[String(appointment.patient_id)] || "Patient"} />
                          <span className="fw-semibold" style={{ fontSize: 13 }}>
                            {appointment.patient_name || patientMap[String(appointment.patient_id)] || "Unknown Patient"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 fw-semibold" style={{ fontSize: 13, color: "#1D9E75" }}>
                        {appointment.doctor_name || doctorMap[String(appointment.doctor_id)] || "Unknown Doctor"}
                      </td>
                      <td className="px-4 text-muted" style={{ fontSize: 13 }}>{appointment.appointment_date}</td>
                      <td className="px-4 text-muted" style={{ fontSize: 12, fontFamily: "monospace" }}>{appointment.appointment_time}</td>
                      <td className="px-4 text-muted" style={{ fontSize: 13, maxWidth: 220 }}>{appointment.notes || "-"}</td>
                      <td className="px-4">
                        <select
                          className="form-select form-select-sm fw-bold border-0"
                          value={appointment.status}
                          onChange={(event) => handleStatusChange(appointment.appointment_id, event.target.value)}
                          style={{ fontSize: 11, width: "auto", background: "transparent", cursor: "pointer" }}
                        >
                          {STATUSES.map((status) => (
                            <option key={status}>{status}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4">
                        <div className="d-flex gap-2">
                          <button className="btn btn-sm fw-bold" style={{ background: "#E6F1FB", color: "#042C53", fontSize: 11 }} onClick={() => openEdit(appointment)}>
                            Edit
                          </button>
                          <button className="btn btn-sm fw-bold" style={{ background: "#FCEBEB", color: "#501313", fontSize: 11 }} onClick={() => setDeleteId(appointment.appointment_id)}>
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

      <BSModal open={modalOpen} title={form.appointment_id ? "Edit Appointment" : "Add Appointment"} onClose={() => setModalOpen(false)} size="modal-lg">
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
            <Field label="Doctor">
              <select className="form-select" value={form.doctor_id} onChange={(event) => setForm({ ...form, doctor_id: event.target.value })}>
                <option value="">Select doctor</option>
                {(activeDoctors.length ? activeDoctors : doctors).map((doctor) => (
                  <option key={doctor.doctor_id} value={doctor.doctor_id}>{doctor.name}</option>
                ))}
              </select>
            </Field>
          </div>
          <div className="col-12 col-md-6">
            <Field label="Date">
              <input className="form-control" type="date" value={form.appointment_date} onChange={(event) => setForm({ ...form, appointment_date: event.target.value })} />
            </Field>
          </div>
          <div className="col-12 col-md-6">
            <Field label="Time">
              <input className="form-control" type="time" value={form.appointment_time} onChange={(event) => setForm({ ...form, appointment_time: event.target.value })} />
            </Field>
          </div>
          <div className="col-12 col-md-6">
            <Field label="Status">
              <select className="form-select" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
                {STATUSES.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </Field>
          </div>
          <div className="col-12">
            <Field label="Notes">
              <textarea className="form-control" rows={3} value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="Optional notes..." />
            </Field>
          </div>
        </div>

        {error && <div className="alert alert-danger py-2 px-3 mt-2 mb-0" style={{ fontSize: 12 }}>{error}</div>}

        <div className="d-flex gap-2 justify-content-end mt-3">
          <button className="btn btn-light fw-semibold" onClick={() => setModalOpen(false)}>Cancel</button>
          <button className="btn fw-bold text-white" style={{ background: "#1D9E75" }} onClick={handleSubmit} disabled={submitting}>
            {submitting ? <><span className="spinner-border spinner-border-sm me-1" />Saving...</> : "Save"}
          </button>
        </div>
      </BSModal>

      <DeleteModal open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} />
    </div>
  );
}
