import {
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Package,
} from "lucide-react";

interface AnalyticsOverviewProps {
  totalOrderValue: number;
  totalOrders: number;
  averageOrderValue: number;
  productsSold: number;
  currency: string;
}

export default function AnalyticsOverview({
  totalOrderValue,
  totalOrders,
  averageOrderValue,
  productsSold,
  currency,
}: AnalyticsOverviewProps) {
  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);

  const cards = [
    {
      title: "Total Order Value",
      value: formatCurrency(totalOrderValue),
      icon: DollarSign,
      className: "analytics-revenue",
    },
    {
      title: "Total Orders",
      value: totalOrders.toLocaleString(),
      icon: ShoppingBag,
      className: "analytics-orders",
    },
    {
      title: "Average Order Value",
      value: formatCurrency(averageOrderValue),
      icon: TrendingUp,
      className: "analytics-average",
    },
    {
      title: "Products Sold",
      value: productsSold.toLocaleString(),
      icon: Package,
      className: "analytics-products",
    },
  ];

  return (
    
    <div className="analytics-overview-grid">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div className="analytics-overview-card" key={card.title}>
            <div className={`analytics-overview-icon ${card.className}`}>
              <Icon size={21} />
            </div>

            <div className="analytics-overview-info">
              <p>{card.title}</p>
              <h3>{card.value}</h3>
            </div>
          </div>
        );
      })}
    </div>
  );
}