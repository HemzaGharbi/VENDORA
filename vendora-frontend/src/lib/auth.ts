import api from "./api";

export interface RegisterData {
  email: string;
  phone: number;
  password: string;
  role?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export const authApi = {
  register: async (data: RegisterData) => {
    const res = await api.post("auth/register", data);
    if (res.data && res.data.access_token) {
      api.defaults.headers.common["Authorization"] =
        `Bearer ${res.data.access_token}`;
    }
    return res.data;
  },

  login: async (data: LoginData) => {
    const res = await api.post("auth/login", data);
    if (res.data && res.data.access_token) {
      api.defaults.headers.common["Authorization"] =
        `Bearer ${res.data.access_token}`;
    }
    return res.data;
  },

  me: async () => {
    const res = await api.get("auth/me");
    if (
      !api.defaults.headers.common["Authorization"] &&
      typeof window !== "undefined"
    ) {
      const token = localStorage.getItem("auth-token");
      if (token) {
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      }
    }
    return res.data;
  },

  logout: async () => {
    const res = await api.post("/auth/logout");
    delete api.defaults.headers.common["Authorization"];
    return res.data;
  },
};
