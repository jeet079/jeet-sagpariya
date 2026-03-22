const rawBaseUrl = process.env.REACT_APP_API_URL || "http://localhost/omdentalclinic/api";

export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "");

export const API_ENDPOINTS = {
  adminLogin: "admin_login.php",
  adminsList: "get_all_admins.php",
  adminCreate: "add_admin.php",
  adminUpdate: "update_admin_profile.php",
  adminDelete: "delete_admin.php",
  adminPasswordUpdate: "update_admin_password.php",

  doctorsList: "get_all_doctors.php",
  activeDoctorsList: "get_active_doctors.php",
  doctorCreate: "add_doctor.php",
  doctorUpdate: "update_doctor.php",
  doctorDelete: "delete_doctor.php",
  doctorStatusUpdate: "update_doctor_status.php",

  patientsList: "get_patient_list.php",
  patientCreate: "register_patient.php",
  patientUpdate: "update_patient.php",
  patientDelete: "delete_patient.php",
  patientProfile: "get_patient_profile.php",

  appointmentsList: "get_all_appointments.php",
  appointmentCreate: "book_appointment.php",
  appointmentUpdate: "update_appointment.php",
  appointmentDelete: "delete_appointment.php",
  appointmentStatusUpdate: "update_appointment_status.php",

  treatmentsList: "Select_From_Treatment_Table.php",
  treatmentCreate: "Insert_Into_Treatment_Table.php",
  treatmentStatusUpdate: "Update_Into_Treatment_Table.php",

  paymentsList: "Select_From_Payment_Table.php",
  paymentCreate: "Insert_Into_Payment_Table.php",
  paymentDelete: "Delete_From_Payment_Table.php",
};

export function buildApiUrl(endpoint) {
  if (!endpoint) return API_BASE_URL;

  if (/^https?:\/\//i.test(endpoint)) {
    return endpoint;
  }

  return `${API_BASE_URL}/${String(endpoint).replace(/^\/+/, "")}`;
}
