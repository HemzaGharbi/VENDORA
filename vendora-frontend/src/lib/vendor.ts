import api from "./api";

export interface RecentSale {
  orderId: string;
  productTitle: string;
  quantity: number;
  price: number;
  status: string;
  createdAt: string;
}

export interface VendorDashboard {
  metrics: {
    totalRevenue: number;
    totalProductsSold: number;
    pendingOrders: number;
  };
  recentSales: RecentSale[];
}

export const vendorApi = {
  getDashboard: async (): Promise<VendorDashboard> => {
    const res = await api.get("/products/vendor/dashboard");
    return res.data;
  },
};
