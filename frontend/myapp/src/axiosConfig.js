import axios from "axios";

axios.defaults.baseURL =
    "https://e-governance-backend.onrender.com";

axios.defaults.withCredentials = true;

export default axios;