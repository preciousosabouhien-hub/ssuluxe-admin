import { useState } from "react";

import {
  X,
  MapPin,
  User,
  Mail,
  Phone,
  ShoppingBag,
  Save,
} from "lucide-react";

import type { Order } from "../../types/order";

interface OrderDetailsModalProps {
  order: Order;
  onClose: () => void;
  onUpdateStatus: (orderId: string, status: string) => Promise<void>;
  onUpdateShippingStatus: ( orderId: string, status: "Shipped" | "Delivered" ) => Promise<void>;
}

export default function OrderDetailsModal({
  order,
  onClose,
  onUpdateStatus,
  onUpdateShippingStatus,
}: OrderDetailsModalProps) {
  const [status, setStatus] = useState(order.order_status);
  const [shippingStatus, setShippingStatus] = useState<"Shipped" | "Delivered" | null >(order.shipping_status);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const formatPrice = (price: number, currency: string) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
    }).format(Number(price));

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  const handleStatusUpdate = async () => {
    if (status === order.order_status) return;

    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await onUpdateStatus(order.id, status);
      setSuccessMessage("Order status updated successfully.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to update order status."
      );
    } finally {
      setSaving(false);
    }
  };
  const handleShippingStatusUpdate = async () => {
  if (shippingStatus === order.shipping_status) return;

  setSaving(true);
  setErrorMessage("");
  setSuccessMessage("");

  try { if (!shippingStatus){
    return;
  }
    await onUpdateShippingStatus(order.id, shippingStatus);
    setSuccessMessage("Shipping status updated successfully.");
  } catch (error) {
    setErrorMessage(
      error instanceof Error
        ? error.message
        : "Unable to update shipping status."
    );
  } finally {
    setSaving(false);
  }
};

  return (
    <div className="order-modal-overlay" onClick={onClose}>
      <div
        className="order-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="order-modal-header">
          <div>
            <span>ORDER DETAILS</span>
            <h2>{order.order_number}</h2>
          </div>

          <button
            className="order-modal-close"
            onClick={onClose}
            aria-label="Close order details"
          >
            <X size={21} />
          </button>
        </div>

        <div className="order-modal-body">

          {/* CUSTOMER INFORMATION */}
          <section className="order-detail-section">
            <h3>
              <User size={17} />
              Customer Information
            </h3>

            <div className="order-detail-grid">
              <div>
                <span>Full Name</span>
                <strong>
                  {order.first_name} {order.last_name}
                </strong>
              </div>

              <div>
                <span>Email Address</span>
                <strong>
                  <Mail size={14} />
                  {order.customer_email}
                </strong>
              </div>

              <div>
                <span>Phone Number</span>
                <strong>
                  <Phone size={14} />
                  {order.phone || "Not provided"}
                </strong>
              </div>

              <div>
                <span>Order Date</span>
                <strong>{formatDate(order.created_at)}</strong>
              </div>
            </div>
          </section>

          {/* SHIPPING INFORMATION */}
          <section className="order-detail-section">
            <h3>
              <MapPin size={17} />
              Shipping Information
            </h3>

            <div className="order-detail-grid">
              <div>
                <span>Address</span>
                <strong>{order.shipping_address}</strong>
              </div>

              <div>
                <span>City</span>
                <strong>{order.shipping_city}</strong>
              </div>

              <div>
                <span>State</span>
                <strong>{order.shipping_state}</strong>
              </div>

              <div>
                <span>Country</span>
                <strong>{order.shipping_country}</strong>
              </div>

              <div>
                <span>Postal Code</span>
                <strong>
                  {order.shipping_postal_code || "Not provided"}
                </strong>
              </div>

              <div>
                <span>Shipping Method</span>
                <strong>{order.shipping_method}</strong>
              </div>
            </div>
          </section>

          {/* PRODUCTS */}
          <section className="order-detail-section">
            <h3>
              <ShoppingBag size={17} />
              Products Ordered
            </h3>

            <div className="order-detail-items">
              {order.order_items?.map((item) => (
                <div className="order-detail-item" key={item.id}>
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.product_name}
                    />
                  ) : (
                    <div className="order-item-placeholder">
                      <ShoppingBag size={20} />
                    </div>
                  )}

                  <div className="order-item-info">
                    <strong>{item.product_name}</strong>

                    <span>SKU: {item.variant_sku || "N/A"}</span>

                    {item.selected_options &&
                      Object.entries(item.selected_options).map(
                        ([key, value]) => (
                          <span key={key}>
                            {key.replace(/_/g, " ")}:{" "}
                            {String(value ?? "N/A")}
                          </span>
                        )
                      )}

                    <span>Quantity: {item.quantity}</span>
                  </div>

                  <strong className="order-item-price">
                    {formatPrice(item.line_total, order.currency)}
                  </strong>
                </div>
              ))}
            </div>
          </section>

          {/* ORDER SUMMARY */}
          <section className="order-detail-section">
            <h3>Order Summary</h3>

            <div className="order-summary-row">
              <span>Subtotal</span>
              <strong>
                {formatPrice(order.subtotal, order.currency)}
              </strong>
            </div>

            <div className="order-summary-row">
              <span>Shipping Fee</span>
              <strong>
                {formatPrice(order.shipping_fee, order.currency)}
              </strong>
            </div>

            <div className="order-summary-row order-grand-total">
              <span>Total</span>
              <strong>
                {formatPrice(order.total, order.currency)}
              </strong>
            </div>

            {/* ORDER STATUS EDITOR */}
            <div className="order-status-editor">
              <label htmlFor="order-status">
                Update Order Status
              </label>

              <select
                id="order-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>

              <button
                onClick={handleStatusUpdate}
                disabled={saving || status === order.order_status}
              >
                <Save size={16} />
                {saving ? "Saving..." : "Save Changes"}
              </button>

              {successMessage && (
                <p className="order-update-success">
                  {successMessage}
                </p>
              )}

              {errorMessage && (
                <p className="order-update-error">
                  {errorMessage}
                </p>
              )}
            </div>
            {/* SHIPPING STATUS  */}
            <div className="order-status-editor">
  <label htmlFor="shipping-status">
    Update Shipping Status
  </label>

  <select
    id="shipping-status"
    value={shippingStatus ?? ""}
    onChange={(e) =>
      setShippingStatus(e.target.value as "Shipped" | "Delivered")
    }
  >
    <option value="Shipped">Shipped</option>
    <option value="Delivered">Delivered</option>
  </select>

  <button
    onClick={handleShippingStatusUpdate}
    disabled={saving || shippingStatus === order.shipping_status}
  >
    <Save size={16} />
    {saving ? "Saving..." : "Update Shipping"}
  </button>
</div>
            {/* PAYMENT STATUS - DISPLAY ONLY */}
            <div className="order-modal-status">
              <div>
                <span>Current Payment Status</span>
                <strong
                  className={`order-status-badge ${order.payment_status.toLowerCase()}`}
                >
                  {order.payment_status}
                </strong>
              </div>
            </div>
          </section>
        </div>

        <div className="order-modal-footer">
          <button onClick={onClose} className="close-modal">
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
}