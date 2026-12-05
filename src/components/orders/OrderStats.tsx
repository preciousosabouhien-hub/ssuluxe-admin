import {
  ShoppingBag,
  Clock,
  PackageCheck,
  Truck,
  Wallet,
  TrendingUp,
  LoaderCircle,
} from "lucide-react";

import type { Order } from "../../types/order";

interface OrderStatsProps {
  orders: Order[];
}

export default function OrderStats({ orders }: OrderStatsProps) {
  const pending = orders.filter(
    (order) => order.order_status.toLowerCase() === "pending"
  ).length;

  const processing = orders.filter(
    (order) => order.order_status.toLowerCase() === "processing"
  ).length;

  const shipped = orders.filter(
    (order) => order.shipping_status === "Shipped"
  ).length;

  const delivered = orders.filter(
    (order) => order.shipping_status  === "Delivered"
  ).length;

  // Exclude cancelled orders from order value calculations.
  const activeOrders = orders.filter(
    (order) => order.order_status.toLowerCase() !== "cancelled"
  );

  const totalOrderValue = activeOrders.reduce(
    (total, order) => total + Number(order.total || 0),
    0
  );

  const averageOrderValue =
    activeOrders.length > 0
      ? totalOrderValue / activeOrders.length
      : 0;

  const currency = orders[0]?.currency || "USD";

  const formatPrice = (amount: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);

  const stats = [
    {
      title: "Total Orders",
      value: orders.length,
      icon: ShoppingBag,
      className: "",
    },
    {
      title: "Pending Orders",
      value: pending,
      icon: Clock,
      className: "pending-icon",
    },
    {
      title: "Processing",
      value: processing,
      icon: LoaderCircle,
      className: "processing-icon",
    },
    {
      title: "Delivered Orders",
      value: delivered,
      icon: PackageCheck,
      className: "completed-icon",
    },
     {
      title: "Shipped Orders",
      value: shipped,
      icon: Truck,
      className: "processing-icon",
    },
    {
      title: "Total Order Value",
      value: formatPrice(totalOrderValue),
      icon: Wallet,
      className: "revenue-icon",
    },

  ];

  return (
    <div className="orders-stats">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div className="orders-stat-card" key={stat.title}>
            <div className={`orders-stat-icon ${stat.className}`}>
              <Icon size={21} />
            </div>

            <div>
              <p>{stat.title}</p>
              <h2>{stat.value}</h2>
            </div>
          </div>
        );
      })}
    </div>
  );
}