/*
 * Chika Kids API configuration.
 * Local computer: http://localhost:5500 -> http://localhost:5000/api
 * Phone on the same Wi-Fi: http://192.168.x.x:5500 -> http://192.168.x.x:5000/api
 * For deployment, set API_BASE below to the public backend URL, e.g.
 * const API_BASE = "https://api.example.com/api";
 */
(function () {
  "use strict";
  const API_BASE = ""; // ضع رابط Backend المنشور هنا عند الاستضافة فقط.
  const host = window.location.hostname || "localhost";
  const localApi = `${window.location.protocol === "https:" ? "https:" : "http:"}//${host}:5000/api`;
  window.CHIKA_API_BASE = String(API_BASE || localApi).replace(/\/+$/, "");
})();
