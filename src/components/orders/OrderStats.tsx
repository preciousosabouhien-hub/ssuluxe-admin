import {
  ShoppingBag,
  Clock,
  PackageCheck,
  Truck,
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

  const delivered = orders.filter(
    (order) => order.order_status.toLowerCase() === "delivered"
  ).length;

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
      icon: Truck,
      className: "processing-icon",
    },
    {
      title: "Delivered",
      value: delivered,
      icon: PackageCheck,
      className: "completed-icon",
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