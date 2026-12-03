import { Search, CalendarDays } from "lucide-react";

interface OrdersToolbarProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  statusFilter: string;
  setStatusFilter: (value: string) => void;

  datePreset: string;
  setDatePreset: (value: string) => void;
  startDate: string;
  setStartDate: (value: string) => void;
  endDate: string;
  setEndDate: (value: string) => void;
}

export default function OrdersToolbar({
  searchTerm,
  setSearchTerm,
  statusFilter,
  setStatusFilter,
  datePreset,
  setDatePreset,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
}: OrdersToolbarProps) {
  return (
    <div className="orders-toolbar">

      <div className="orders-search">
        <Search size={18} />

        <input
          type="text"
          placeholder="Search order, customer or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <select
        className="orders-filter"
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
      >
        <option value="all">All Statuses</option>
        <option value="pending">Pending</option>
        <option value="processing">Processing</option>
        <option value="shipped">Shipped</option>
        <option value="delivered">Delivered</option>
        <option value="cancelled">Cancelled</option>
      </select>

      <div className="orders-date-filter">
        <CalendarDays size={18} />

        <select
          className="orders-filter"
          value={datePreset}
          onChange={(e) => setDatePreset(e.target.value)}
        >
          <option value="all">All Dates</option>
          <option value="today">Today</option>
          <option value="last7">Last 7 Days</option>
          <option value="last30">Last 30 Days</option>
          <option value="custom">Custom Range</option>
        </select>
      </div>

      {datePreset === "custom" && (
        <div className="orders-custom-date">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            aria-label="Start date"
          />

          <span>to</span>

          <input
            type="date"
            value={endDate}
            min={startDate || undefined}
            onChange={(e) => setEndDate(e.target.value)}
            aria-label="End date"
          />
        </div>
      )}

    </div>
  );
}