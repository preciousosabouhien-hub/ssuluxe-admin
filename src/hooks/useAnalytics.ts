import { useMemo } from "react";
import { useOrders } from "./useOrders";

export function useAnalytics() {
  const { orders, loading, error, fetchOrders } = useOrders();

  const analytics = useMemo(() => {
    // Exclude cancelled orders from sales calculations
    const validOrders = orders.filter(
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

    orders.forEach((order) => {
      const status = order.order_status.toLowerCase();

      if (status in orderStatus) {
        orderStatus[status as keyof typeof orderStatus]++;
      }
    });

    return {
      totalOrderValue,
      totalOrders: orders.length,
      validOrders: validOrders.length,
      averageOrderValue,
      productsSold,
      bestSellingProducts,
      orderStatus,
    };
  }, [orders]);

  return {
    analytics,
    loading,
    error,
    fetchOrders,
    currency: orders[0]?.currency || "USD",
    orders,
  };
}