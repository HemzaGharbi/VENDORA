import api from "./api";

export const orderApi = {
  create: async (addressId: string) => {
    const res = await api.post("/orders", { addressId });
    return res.data;
  },

  getMyOrders: async () => {
    const res = await api.get("/orders");
    return res.data;
  },

  getOne: async (id: string) => {
    const res = await api.get(`/orders/${id}`);
    return res.data;
  },

  cancel: async (id: string) => {
    const res = await api.patch(`/orders/${id}/cancel`);
    return res.data;
  },
  getVendorOrders: async () => {
    const res = await api.get("/orders/vendor/all");
    return res.data;
  },

  updateStatusByVendor: async (orderId: string, status: string) => {
    const res = await api.patch(`/orders/vendor/${orderId}/status`, { status });
    return res.data;
  },
};
