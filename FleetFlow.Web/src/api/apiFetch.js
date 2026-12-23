
const API_URL = "http://localhost:5151";

export async function apiFetch(url, options = {}) {
  const token = sessionStorage.getItem("fleetflow_token");

  if (!token) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  const headers = {
    ...options.headers,
    Authorization: `Bearer ${token}`,
  };

  return fetch(url, {
    ...options,
    headers,
  });
}
