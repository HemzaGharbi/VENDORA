import api from "./api";

export const userApi = {
  updateProfile: async (data: { email?: string; phone?: number }) => {
    const res = await api.patch("/users/me", data);
    return res.data;
  },

  changePassword: async (data: {
    oldPassword: string;
    newPassword: string;
  }) => {
    const res = await api.post("/users/me/change-password", data);
    return res.data;
  },
};
