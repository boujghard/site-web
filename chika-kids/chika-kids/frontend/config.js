const API_BASE_URL =
  window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
    ? "http://localhost:5000"
    : "https://backend-bigstore.vercel.app";

const API_URL = `${API_BASE_URL}/api`;

window.APP_CONFIG = {
  API_BASE_URL,
  API_URL
};

window.CHIKA_API_BASE = API_URL;
window.CHIKA_API_BASE_URL = API_BASE_URL;