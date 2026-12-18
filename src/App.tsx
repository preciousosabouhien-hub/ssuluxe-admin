import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import PageHeader from "./components/PageHeader";
import Orders from "./components/Orders";
import Footer from "./components/Footer";
import Toast from "./components/Toast";
import Products from "./components/Products";
import { useDashboard } from "./context/DashboardContext";
import { useAnalytics } from "./hooks/useAnalytics";
import AnalyticsOverview from "./components/analytics/AnalyticsOverview";
import AnalyticsTrendChart from "./components/analytics/AnalyticsTrendChart";
import BestSellingProducts from "./components/analytics/BestSellingProducts";
import OrderStatusBreakdown from "./components/analytics/OrderStatusBreakdown";
import type { AnalyticsDateRange } from "./types/analytics";


function OverviewPage() {
return (
<><AnalyticsPage />
 
</> ); }

function PlaceholderPage({ title, description}: {
title: string; description: string; }) {
return (
<section className="card" style={{ padding: "32px" }}>
{title}
<p style={{ marginTop: "10px", color: "#777" }}>
{description} </p>
</section>
);
}
function AnalyticsPage() {
  const [dateRange, setDateRange] =
    useState<AnalyticsDateRange>("Last 30 days");

  const {
    analytics,
    loading,
    error,
    fetchOrders,
    currency,
    filteredOrders,
  } = useAnalytics(dateRange);

  if (loading) {
    return <p>Loading analytics...</p>;
  }

  if (error) {
    return (
      <section className="card" style={{ padding: "24px" }}>
        <p>Unable to load analytics: {error}</p>
        <button onClick={fetchOrders}>Try Again</button>
      </section>
    );
  }

  return (
    <div className="analytics-page">
      <div className="analytics-page-header">
        <div>
          <h2>Sales Analytics</h2>
          <p>Monitor your store's order value and activity.</p>
        </div>
      <div className="analytics-range">
        <select
          value={dateRange}
          onChange={(e) =>
            setDateRange(e.target.value as AnalyticsDateRange)
          }
          className="analytics-date-filter"
        >
          <option value="Last 7 days">Last 7 days</option>
          <option value="Last 30 days">Last 30 days</option>
          <option value="This year">This year</option>
        </select></div>
      </div>

      <AnalyticsOverview
        totalOrderValue={analytics.totalOrderValue}
        totalOrders={analytics.totalOrders}
        averageOrderValue={analytics.averageOrderValue}
        productsSold={analytics.productsSold}
        currency={currency}
      />

      <AnalyticsTrendChart
        orders={filteredOrders}
        currency={currency}
        dateRange={dateRange}
      />

      <div className="analytics-bottom-grid">
        <BestSellingProducts
          products={analytics.bestSellingProducts}
          currency={currency}
        />

        <OrderStatusBreakdown
          statuses={analytics.orderStatus}
        />
      </div>
    </div>
  );
}
export default function App() {
const [sidebarOpen, setSidebarOpen] = useState(false);
const { activePage } = useDashboard();

const renderPage = () => {
switch (activePage) {
case "Overview":
return <OverviewPage/> ;

  case "Products":
    return (
      <Products />
    );
  case "Analytics":
    return( <AnalyticsPage   />
    );
  case "Customers":
    return (
      <PlaceholderPage
        title="Customers"
        description="View and manage your store customers here."
      />
    );
  case "Orders Report":
    return (
        <Orders />
    );
  case "Sales Report":
    return (
      <PlaceholderPage
        title="Sales Reports"
        description="Your sales reports will appear here."
      />
    );
  case "Payment Report":
    return (
      <PlaceholderPage
        title="Payment Reports"
        description="Your payment records will appear here."
      />
    );
  default:
    return (
      <PlaceholderPage title={activePage} description="This section is being prepared." />
    );
}

};

return (
    <div className="app-shell" > 
    <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
    <main className="main-area">
    <Topbar onMenuClick={() => setSidebarOpen(true)} />
    <div className="page-content">
      
      <PageHeader />
      {renderPage()}
      <Footer />
    </div>
    </main>
     <Toast />

  </div>
 
);
}