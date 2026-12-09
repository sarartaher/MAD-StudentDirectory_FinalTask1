// services/api.ts
import axios from "axios";

// Web browser on the same machine: localhost works.
// Physical phone with Expo Go: replace "localhost" with your computer's
// local IP address, e.g. "http://192.168.1.5:3000".
// Android emulator: use "http://10.0.2.2:3000".
const BASE_URL = "http://10.227.110.158:3000";

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 8000, // fail after 8 seconds
  headers: {
    "Content-Type": "application/json",
  },
});
