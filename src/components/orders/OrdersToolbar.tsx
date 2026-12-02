import { Search } from "lucide-react";

interface OrdersToolbarProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  statusFilter: string;
  setStatusFilter: (value: string) => void;
}

export default function OrdersToolbar({
  searchTerm,
  setSearchTerm,
  statusFilter,
  setStatusFilter,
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
    </div>
  );
}