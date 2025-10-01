import axios from "axios";

const api = axios.create({
  // baseURL: "https://petro-production.up.railway.app/api",
  baseURL:"https://api.thepetroshop.com/api",
  timeout: 5000,
});

export default api;
