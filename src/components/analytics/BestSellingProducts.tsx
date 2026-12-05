interface BestSellingProduct {
  name: string;
  quantity: number;
  revenue: number;
}

interface BestSellingProductsProps {
  products: BestSellingProduct[];
  currency: string;
}

export default function BestSellingProducts({
  products,
  currency,
}: BestSellingProductsProps) {
  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);

  return (
    <section className="card best-selling-card">
      <div className="best-selling-header">
        <div>
          <h2>Best-Selling Products</h2>
          <p>Your top five products by quantity sold.</p>
        </div>
      </div>

      {products.length === 0 ? (
        <p className="best-selling-empty">
          No product sales available yet.
        </p>
      ) : (
        <div className="best-selling-list">
          {products.map((product, index) => (
            <div className="best-selling-item" key={product.name}>
              <div className="best-selling-rank">
                {index + 1}
              </div>

              <div className="best-selling-info">
                <h3>{product.name}</h3>
                <p>{product.quantity} units sold</p>
              </div>

              <div className="best-selling-revenue">
                {formatCurrency(product.revenue)}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}