import { useState } from "react";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import PageHeader from "./components/PageHeader";
import MetricCard from "./components/MetricCard";
import RevenueChart from "./components/RevenueChart";
import {SalesActivityChart,CustomerSatisfaction,TrafficSources,} from "./components/AnalyticsCards";
import Orders from "./components/Orders";
import Wishlist from "./components/Wishlist";
import Footer from "./components/Footer";
import Toast from "./components/Toast";
import Products from "./components/Products";
import { metrics } from "./data/dashboardData";
import { useDashboard } from "./context/DashboardContext";
import { useAnalytics } from "./hooks/useAnalytics";
import AnalyticsOverview from "./components/analytics/AnalyticsOverview";

function OverviewPage() {
return (
<><AnalyticsPage />
 
    <CustomerSatisfaction />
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
  const { analytics, loading, error, fetchOrders, currency } =
    useAnalytics();

  if (loading) {
    return <p>Loading analytics...</p>;
  }

  if (error) {
    return (
      <div className="card" style={{ padding: "24px" }}>
        <p>Unable to load analytics: {error}</p>
        <button onClick={fetchOrders}>Try Again</button>
      </div>
    );
  }

  return (
    <div className="analytics-page">
      <div className="analytics-page-header">
        <h2>Sales Analytics</h2>
        <p>Monitor your store's sales performance and activity.</p>
      </div>

      <AnalyticsOverview
        totalOrderValue={analytics.totalOrderValue}
        totalOrders={analytics.validOrders}
        averageOrderValue={analytics.averageOrderValue}
        productsSold={analytics.productsSold}
        currency={currency}
      />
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