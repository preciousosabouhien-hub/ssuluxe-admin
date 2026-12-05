import { useMemo, useState } from "react";

import {
  LineChart,
  Line,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { Order } from "../../types/order";

interface AnalyticsTrendChartProps {
  orders: Order[];
  currency: string;
}

type DateRange = "Last 7 days" | "Last 30 days" | "This year";

function getDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function AnalyticsTrendChart({
  orders,
  currency,
}: AnalyticsTrendChartProps) {
  const [dateRange, setDateRange] = useState<DateRange>("Last 30 days");

  const chartData = useMemo(() => {
    const today = new Date();
    const data: {
      date: string;
      label: string;
      orderValue: number;
      orders: number;
    }[] = [];

    if (dateRange === "This year") {
      const year = today.getFullYear();

      for (let month = 0; month < 12; month++) {
        const monthOrders = orders.filter((order) => {
          const orderDate = new Date(order.created_at);

          return (
            orderDate.getFullYear() === year &&
            orderDate.getMonth() === month &&
            order.order_status.toLowerCase() !== "cancelled"
          );
        });

        data.push({
          date: `${year}-${String(month + 1).padStart(2, "0")}`,
          label: new Date(year, month, 1).toLocaleDateString("en-US", {
            month: "short",
          }),
          orderValue: monthOrders.reduce(
            (sum, order) => sum + Number(order.total || 0),
            0
          ),
          orders: monthOrders.length,
        });
      }
    } else {
      const days = dateRange === "Last 7 days" ? 7 : 30;

      for (let i = days - 1; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);

        const dateKey = getDateKey(date);

        const dayOrders = orders.filter((order) => {
          return (
            getDateKey(new Date(order.created_at)) === dateKey &&
            order.order_status.toLowerCase() !== "cancelled"
          );
        });

        data.push({
          date: dateKey,
          label: date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
          orderValue: dayOrders.reduce(
            (sum, order) => sum + Number(order.total || 0),
            0
          ),
          orders: dayOrders.length,
        });
      }
    }

    return data;
  }, [orders, dateRange]);

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(value);

  return (
    <section className="card analytics-trend-card">
      <div className="analytics-trend-header">
        <div>
          <h2>Order Value & Orders Trend </h2>
          <p>Track your order value and order activity over time.</p>
        </div>

        <select
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value as DateRange)}
          aria-label="Select analytics date range"
        >
          <option>Last 7 days</option>
          <option>Last 30 days</option>
          <option>This year</option>
        </select>
      </div>

      <div className="analytics-trend-chart">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 15, right: 15, left: 5, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 4"
              vertical={false}
              stroke="#979696"
            />

            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: "#030303" }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              yAxisId="value"
              tick={{ fontSize: 11, fill: "#630986" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) => formatCurrency(value)}
            />

            <YAxis
              yAxisId="orders"
              orientation="right"
              allowDecimals={false}
              tick={{ fontSize: 11, fill: "#630986" }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              formatter={(value, name) => {
                if (name === "Order Value") {
                  return [formatCurrency(Number(value)), name];
                }

                return [value, name];
              }}
              contentStyle={{
                borderRadius: "10px",
                border: "1px solid #eee9e3",
              }}
            />

            <Line
              yAxisId="value"
              type="monotone"
              dataKey="orderValue"
              name="Order Value"
              stroke="#f87800"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5 }}
            />

            <Line
              yAxisId="orders"
              type="monotone"
              dataKey="orders"
              name="Orders"
              stroke="#1a8f0d"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="analytics-trend-legend">
        <span>
          <i className="analytics-legend-value" />
          Order Value
        </span>

        <span>
          <i className="analytics-legend-orders" />
          Orders
        </span>
      </div>
    </section>
  );
}