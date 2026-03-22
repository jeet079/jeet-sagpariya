export const HOME_BY_ROLE = {
  Admin: "/admin",
  Assistant: "/assistant",
  Doctor: "/doctor",
};

export function normalizeRole(role) {
  const value = String(role || "").trim().toLowerCase();

  if (value === "admin") return "Admin";
  if (value === "assistant") return "Assistant";
  if (value === "doctor") return "Doctor";

  return "";
}

export function getStoredRole() {
  return normalizeRole(localStorage.getItem("logintype"));
}

export function getHomeRoute(role = getStoredRole()) {
  return HOME_BY_ROLE[normalizeRole(role)] || "/";
}

export function parseStoredUser(rawUser) {
  if (!rawUser) return null;

  try {
    return JSON.parse(rawUser);
  } catch {
    return rawUser;
  }
}

export function getStoredUser() {
  const parsedUser = parseStoredUser(localStorage.getItem("user"));

  if (typeof parsedUser === "string") {
    return {
      name: parsedUser || "User",
      email: "",
      role: "",
    };
  }

  if (parsedUser && typeof parsedUser === "object") {
    return {
      name: parsedUser.name || parsedUser.Name || "User",
      email: parsedUser.email || parsedUser.Email || "",
      role: normalizeRole(parsedUser.role || parsedUser.Role),
    };
  }

  return {
    name: "User",
    email: "",
    role: "",
  };
}

export function isAuthenticated() {
  return localStorage.getItem("islogin") === "true" && Boolean(getStoredRole());
}

export function clearSession({ preserveRememberEmail = false } = {}) {
  localStorage.removeItem("islogin");
  localStorage.removeItem("user");
  localStorage.removeItem("logintype");

  if (!preserveRememberEmail) {
    localStorage.removeItem("rememberEmail");
  }

  sessionStorage.clear();
}
