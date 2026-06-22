import api from "./api";

export interface Address {
  id: string;
  street: string;
  city: string;
  country: string;
  phone: string;
  isDefault: boolean;
}

export const addressApi = {
  getAll: async (): Promise<Address[]> => {
    const res = await api.get("/addresses");
    return res.data;
  },

  create: async (data: Omit<Address, "id" | "isDefault">) => {
    const res = await api.post("/addresses", data);
    return res.data;
  },

  setDefault: async (id: string) => {
    const res = await api.patch(`/addresses/${id}/default`);
    return res.data;
  },

  remove: async (id: string) => {
    const res = await api.delete(`/addresses/${id}`);
    return res.data;
  },
};
