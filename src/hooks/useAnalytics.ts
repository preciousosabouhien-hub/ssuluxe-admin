import { useMemo } from "react";
import { useOrders } from "./useOrders";
import type { AnalyticsDateRange } from "../types/analytics";

export function useAnalytics(
  dateRange: AnalyticsDateRange = "Last 30 days"
) {
  const { orders, loading, error, fetchOrders } = useOrders();

  const analytics = useMemo(() => {
    // Calculate reporting period
    const now = new Date();
    const startDate = new Date(now);

    switch (dateRange) {
      case "Last 7 days":
        startDate.setDate(now.getDate() - 6);
        break;

      case "Last 30 days":
        startDate.setDate(now.getDate() - 29);
        break;

      case "This year":
        startDate.setMonth(0, 1);
        break;
    }

    startDate.setHours(0, 0, 0, 0);

    // Filter orders by selected reporting period
    const filteredOrders = orders.filter((order) => {
      const orderDate = new Date(order.created_at);

      return orderDate >= startDate && orderDate <= now;
    });

    // Exclude cancelled orders from sales calculations
    const validOrders = filteredOrders.filter(
      (order) => order.order_status.toLowerCase() !== "cancelled"
    );

    // Total order value
    const totalOrderValue = validOrders.reduce(
      (sum, order) => sum + Number(order.total || 0),
      0
    );

    // Average order value
    const averageOrderValue =
      validOrders.length > 0
        ? totalOrderValue / validOrders.length
        : 0;

    // Total products sold
    const productsSold = validOrders.reduce(
      (sum, order) =>
        sum +
        (order.order_items ?? []).reduce(
          (itemSum, item) => itemSum + Number(item.quantity || 0),
          0
        ),
      0
    );

    // Best-selling products
    const productSales: Record<
      string,
      { name: string; quantity: number; revenue: number }
    > = {};

    validOrders.forEach((order) => {
      order.order_items?.forEach((item) => {
        const name = item.product_name;

        if (!productSales[name]) {
          productSales[name] = {
            name,
            quantity: 0,
            revenue: 0,
          };
        }

        productSales[name].quantity += Number(item.quantity || 0);
        productSales[name].revenue += Number(item.line_total || 0);
      });
    });

    const bestSellingProducts = Object.values(productSales)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    // Order status breakdown
    const orderStatus = {
      pending: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };

    filteredOrders.forEach((order) => {
      const status = order.order_status.toLowerCase();

      if (status in orderStatus) {
        orderStatus[status as keyof typeof orderStatus]++;
      }
    });

    return {
      totalOrderValue,
      totalOrders: filteredOrders.length,
      validOrders: validOrders.length,
      averageOrderValue,
      productsSold,
      bestSellingProducts,
      orderStatus,
      filteredOrders,
    };
  }, [orders, dateRange]);

  return {
    analytics,
    loading,
    error,
    fetchOrders,
    currency: orders[0]?.currency || "USD",
    orders,
    filteredOrders: analytics.filteredOrders,
  };
}