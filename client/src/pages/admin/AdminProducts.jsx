
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import {
  Package,
  PackageX,
  Plus,
  Search,
  Pencil,
  Trash2,
  Star,
  CheckCircle2,
  CircleMinus,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  RefreshCw,
  Power,
  X,
  Boxes,
} from "lucide-react";

import ProductRating from "../../components/common/ProductRating";

import {
  getProducts,
  getProductStats,
  getProductCategories,
  updateProductStatus,
  updateFeaturedStatus,
  updateProductStock,
  deleteProduct,
} from "../../services/productApi";

const money = (value) =>
  `Rs. ${Number(value).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const errorMessage = (error) =>
  error.response?.data?.message ||
  error.message ||
  "Something went wrong.";

const initialStats = {
  totalProducts: 0,
  activeProducts: 0,
  inactiveProducts: 0,
  lowStock: 0,
  outOfStock: 0,
  featuredProducts: 0,
};

const statCards = [
  {
    key: "totalProducts",
    label: "Total Products",
    icon: Package,
    color: "bg-[#E8EEE5] text-[#1F483A]",
  },
  {
    key: "activeProducts",
    label: "Active Products",
    icon: CheckCircle2,
    color: "bg-green-50 text-green-700",
  },
  {
    key: "inactiveProducts",
    label: "Inactive Products",
    icon: CircleMinus,
    color: "bg-gray-100 text-gray-600",
  },
  {
    key: "lowStock",
    label: "Low Stock",
    icon: AlertTriangle,
    color: "bg-amber-50 text-amber-600",
  },
  {
    key: "outOfStock",
    label: "Out of Stock",
    icon: PackageX,
    color: "bg-red-50 text-red-600",
  },
  {
    key: "featuredProducts",
    label: "Featured Products",
    icon: Star,
    color: "bg-yellow-50 text-yellow-600",
  },
];

const inputClass =
  "w-full rounded-xl border border-[#E2E7E2] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#1F483A] focus:ring-2 focus:ring-[#1F483A]/10";

function ProductStats({ stats }) {
  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-3 2xl:grid-cols-6">
      {statCards.map(
        ({ key, label, icon: Icon, color }) => (
          <div
            key={key}
            className="rounded-2xl border border-[#E2E7E2] bg-white p-4"
          >
            <div
              className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl ${color}`}
            >
              <Icon size={20} />
            </div>

            <p className="text-xs text-gray-500">
              {label}
            </p>

            <h3 className="mt-1 text-2xl font-semibold text-[#1D392F]">
              {stats[key]}
            </h3>
          </div>
        )
      )}
    </div>
  );
}

function StockBadge({ product }) {
  const status = product.stockStatus;

  const styles = {
    "in-stock": "bg-green-50 text-green-700",
    "low-stock": "bg-amber-50 text-amber-700",
    "out-of-stock": "bg-red-50 text-red-700",
  };

  const labels = {
    "in-stock": "In stock",
    "low-stock": "Low stock",
    "out-of-stock": "Out of stock",
  };

  return (
    <div>
      <p className="font-semibold text-gray-800">
        {product.stock} units
      </p>

      <span
        className={`mt-1 inline-flex rounded-full px-2 py-1 text-xs ${styles[status]}`}
      >
        {labels[status]}
      </span>
    </div>
  );
}

function ProductImage({ product }) {
  const [failed, setFailed] = useState(false);

  return product.primaryImage && !failed ? (
    <img
      src={product.primaryImage}
      alt={product.name}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-14 w-14 shrink-0 rounded-xl border border-gray-100 object-cover"
    />
  ) : (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#E8EEE5] text-[#547E6B]">
      <Package size={24} />
    </div>
  );
}

function ActionButton({
  label,
  onClick,
  disabled,
  children,
  className = "",
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg p-2 transition hover:bg-gray-100 disabled:opacity-40 ${className}`}
    >
      {children}
    </button>
  );
}

function ProductTable({
  products,
  busy,
  onStatus,
  onFeatured,
  onStock,
  onDelete,
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1120px] text-left text-sm">
        <thead className="border-y border-[#E2E7E2] bg-[#F8F9F7] text-xs uppercase tracking-wide text-gray-500">
          <tr>
            {[
              "Product",
              "Category",
              "Price",
              "Stock",
              "Rating",
              "Status",
              "Actions",
            ].map((label) => (
              <th
                key={label}
                className="px-5 py-4 font-medium"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-[#E2E7E2]">
          {products.map((product) => (
            <tr
              key={product._id}
              className="transition hover:bg-[#F8F9F7]"
            >
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <ProductImage
                    key={product.primaryImage}
                    product={product}
                  />

                  <div>
                    <Link
                      to={`/admin/products/${product._id}/edit`}
                      className="font-semibold text-[#1D392F] hover:underline"
                    >
                      {product.name}
                    </Link>

                    <p className="mt-1 text-xs text-gray-500">
                      {product.sku}
                    </p>
                  </div>
                </div>
              </td>

              <td className="px-5 py-4 text-gray-600">
                {product.category?.name ||
                  "Unassigned"}
              </td>

              <td className="whitespace-nowrap px-5 py-4">
                <p className="font-semibold text-[#1F483A]">
                  {money(product.effectivePrice)}
                </p>

                {product.salePrice !== null &&
                  product.salePrice !== undefined && (
                    <p className="text-xs text-gray-400 line-through">
                      {money(product.price)}
                    </p>
                  )}
              </td>

              <td className="px-5 py-4">
                <StockBadge product={product} />
              </td>

              <td className="px-5 py-4">
                <ProductRating
                  averageRating={product.averageRating}
                  reviewCount={product.reviewCount}
                  size={13}
                />
              </td>

              <td className="px-5 py-4">
                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                    product.isActive
                      ? "bg-green-50 text-green-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {product.isActive
                    ? "Active"
                    : "Inactive"}
                </span>
              </td>

              <td className="px-5 py-4">
                <div className="flex items-center gap-1">
                  <ActionButton
                    label="Toggle featured status"
                    disabled={busy}
                    onClick={() =>
                      onFeatured(product)
                    }
                    className={
                      product.isFeatured
                        ? "text-amber-500"
                        : "text-gray-400"
                    }
                  >
                    <Star
                      size={17}
                      fill={
                        product.isFeatured
                          ? "currentColor"
                          : "none"
                      }
                    />
                  </ActionButton>

                  <ActionButton
                    label="Update stock"
                    disabled={busy}
                    onClick={() => onStock(product)}
                    className="text-[#547E6B]"
                  >
                    <Boxes size={17} />
                  </ActionButton>

                  <ActionButton
                    label={
                      product.isActive
                        ? "Deactivate product"
                        : "Activate product"
                    }
                    disabled={busy}
                    onClick={() =>
                      onStatus(product)
                    }
                    className="text-[#547E6B]"
                  >
                    <Power size={17} />
                  </ActionButton>

                  <Link
                    to={`/admin/products/${product._id}/edit`}
                    title="Edit product"
                    aria-label="Edit product"
                    className="rounded-lg p-2 text-[#547E6B] hover:bg-gray-100"
                  >
                    <Pencil size={17} />
                  </Link>

                  <ActionButton
                    label="Delete product"
                    disabled={busy}
                    onClick={() =>
                      onDelete(product)
                    }
                    className="text-red-500"
                  >
                    <Trash2 size={17} />
                  </ActionButton>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ProductModal({
  modal,
  busy,
  onClose,
  onConfirm,
}) {
  const [stock, setStock] = useState(
    String(modal.product.stock)
  );

  const [threshold, setThreshold] = useState(
    String(modal.product.lowStockThreshold)
  );

  const isDelete = modal.type === "delete";

  function handleSubmit(event) {
    event.preventDefault();

    if (isDelete) {
      onConfirm();
      return;
    }

    if (
      stock.trim() === "" ||
      threshold.trim() === "" ||
      !Number.isInteger(Number(stock)) ||
      !Number.isInteger(Number(threshold)) ||
      Number(stock) < 0 ||
      Number(threshold) < 0
    ) {
      toast.error("Enter valid stock quantities.");
      return;
    }

    onConfirm({
      stock: Number(stock),
      lowStockThreshold: Number(threshold),
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2
            id="product-modal-title"
            className="text-xl font-semibold text-[#1D392F]"
          >
            {isDelete
              ? "Delete Product"
              : "Update Stock"}
          </h2>

          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <p className="mb-5 text-sm text-gray-500">
          {modal.product.name}
        </p>

        {isDelete ? (
          <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            This action permanently deletes the
            product. The product must be inactive
            before deletion.
          </p>
        ) : (
          <div className="space-y-4">
            <label className="block text-sm">
              Available Stock
              <input
                type="number"
                min="0"
                step="1"
                required
                value={stock}
                onChange={(event) =>
                  setStock(event.target.value)
                }
                className={`${inputClass} mt-2`}
              />
            </label>

            <label className="block text-sm">
              Low-stock Threshold
              <input
                type="number"
                min="0"
                step="1"
                required
                value={threshold}
                onChange={(event) =>
                  setThreshold(event.target.value)
                }
                className={`${inputClass} mt-2`}
              />
            </label>
          </div>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="rounded-xl border px-4 py-2.5 text-sm"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={busy}
            className={`rounded-xl px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50 ${
              isDelete
                ? "bg-red-600"
                : "bg-[#1F483A]"
            }`}
          >
            {busy
              ? "Processing..."
              : isDelete
                ? "Delete Product"
                : "Save Stock"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState(initialStats);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] =
    useState("");

  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [stockStatus, setStockStatus] =
    useState("");
  const [minRating, setMinRating] =
    useState("");
  const [sort, setSort] = useState("newest");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [modal, setModal] = useState(null);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      setLoading(true);
      setError("");

      try {
        const [result, statistics, categoryData] =
          await Promise.all([
            getProducts({
              search: debouncedSearch || undefined,
              category: category || undefined,
              status: status || undefined,
              stockStatus:
                stockStatus || undefined,
              minRating:
                minRating || undefined,
              sort,
              page,
              limit,
            }),
            getProductStats(),
            getProductCategories(),
          ]);

        if (!active) return;

        if (
          page > 1 &&
          page >
            Math.max(
              1,
              result.pagination.totalPages
            )
        ) {
          setPage(
            Math.max(
              1,
              result.pagination.totalPages
            )
          );

          return;
        }

        setProducts(result.products);
        setPagination(result.pagination);
        setStats(statistics.stats);
        setCategories(categoryData);
      } catch (err) {
        if (active) {
          setError(errorMessage(err));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProducts();

    return () => {
      active = false;
    };
  }, [
    debouncedSearch,
    category,
    status,
    stockStatus,
    minRating,
    sort,
    page,
    limit,
    refresh,
  ]);

  function changeFilter(setter, value) {
    setter(value);
    setPage(1);
  }

  function clearFilters() {
    setSearch("");
    setDebouncedSearch("");
    setCategory("");
    setStatus("");
    setStockStatus("");
    setMinRating("");
    setSort("newest");
    setPage(1);
  }

  async function performAction(action) {
    if (busy) return;

    setBusy(true);

    try {
      const response = await action();

      toast.success(
        response.message || "Product updated."
      );

      setModal(null);
      setRefresh((value) => value + 1);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function handleModalConfirm(data) {
    if (!modal) return;

    if (modal.type === "delete") {
      performAction(() =>
        deleteProduct(modal.product._id)
      );
    } else {
      performAction(() =>
        updateProductStock(
          modal.product._id,
          data
        )
      );
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#547E6B]">
            Catalogue Management
          </p>

          <h1 className="mt-2 text-3xl font-semibold text-[#1D392F]">
            Products
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your furniture catalogue,
            pricing and inventory.
          </p>
        </div>

        <Link
          to="/admin/products/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1F483A] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#16392D]"
        >
          <Plus size={19} />
          Add Product
        </Link>
      </div>

      <ProductStats stats={stats} />

      <section className="overflow-hidden rounded-2xl border border-[#E2E7E2] bg-white">
        <div className="space-y-5 p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-[#1D392F]">
                Product Catalogue
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {pagination.total} matching products
              </p>
            </div>

            <button
              type="button"
              title="Refresh products"
              aria-label="Refresh products"
              disabled={loading || busy}
              onClick={() =>
                setRefresh((value) => value + 1)
              }
              className="rounded-xl border p-2.5 text-[#547E6B]"
            >
              <RefreshCw
                size={18}
                className={
                  loading ? "animate-spin" : ""
                }
              />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-3 text-gray-400"
              />

              <input
                aria-label="Search products"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search products..."
                className={`${inputClass} pl-10`}
              />
            </div>

            <select
              aria-label="Filter by category"
              value={category}
              onChange={(event) =>
                changeFilter(
                  setCategory,
                  event.target.value
                )
              }
              className={inputClass}
            >
              <option value="">
                All Categories
              </option>

              {categories.map((item) => (
                <option
                  key={item._id}
                  value={item._id}
                >
                  {item.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by status"
              value={status}
              onChange={(event) =>
                changeFilter(
                  setStatus,
                  event.target.value
                )
              }
              className={inputClass}
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">
                Inactive
              </option>
            </select>

            <select
              aria-label="Filter by stock"
              value={stockStatus}
              onChange={(event) =>
                changeFilter(
                  setStockStatus,
                  event.target.value
                )
              }
              className={inputClass}
            >
              <option value="">All Stock</option>
              <option value="in-stock">
                In Stock
              </option>
              <option value="low-stock">
                Low Stock
              </option>
              <option value="out-of-stock">
                Out of Stock
              </option>
            </select>

            <select
              aria-label="Filter by minimum rating"
              value={minRating}
              onChange={(event) =>
                changeFilter(
                  setMinRating,
                  event.target.value
                )
              }
              className={inputClass}
            >
              <option value="">All Ratings</option>
              <option value="1">1 star &amp; up</option>
              <option value="2">2 stars &amp; up</option>
              <option value="3">3 stars &amp; up</option>
              <option value="4">4 stars &amp; up</option>
              <option value="5">5 stars</option>
            </select>

            <select
              aria-label="Sort products"
              value={sort}
              onChange={(event) =>
                changeFilter(
                  setSort,
                  event.target.value
                )
              }
              className={inputClass}
            >
              <option value="newest">
                Newest First
              </option>
              <option value="oldest">
                Oldest First
              </option>
              <option value="name-asc">
                Name A–Z
              </option>
              <option value="name-desc">
                Name Z–A
              </option>
              <option value="price-asc">
                Price: Low to High
              </option>
              <option value="price-desc">
                Price: High to Low
              </option>
              <option value="stock-asc">
                Lowest Stock
              </option>
              <option value="rating-high">
                Highest Rated
              </option>
              <option value="most-reviewed">
                Most Reviewed
              </option>
            </select>
          </div>

          <button
            type="button"
            onClick={clearFilters}
            className="text-sm font-medium text-[#547E6B] hover:underline"
          >
            Clear filters
          </button>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-[#547E6B]">
            <LoaderCircle
              className="animate-spin"
              size={23}
            />
            Loading products...
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <AlertTriangle className="mx-auto mb-3 text-red-500" />

            <p className="text-sm text-red-600">
              {error}
            </p>

            <button
              onClick={() =>
                setRefresh((value) => value + 1)
              }
              className="mt-4 rounded-xl bg-[#1F483A] px-5 py-2 text-sm text-white"
            >
              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="border-t border-gray-100 p-12 text-center">
            <Package
              size={42}
              className="mx-auto mb-4 text-[#547E6B]"
            />

            <h3 className="font-semibold text-[#1D392F]">
              No products found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Add a new product or change your
              search filters.
            </p>

            <Link
              to="/admin/products/new"
              className="mt-5 inline-flex rounded-xl bg-[#1F483A] px-5 py-2.5 text-sm text-white"
            >
              Add Product
            </Link>
          </div>
        ) : (
          <ProductTable
            products={products}
            busy={busy}
            onStatus={(product) =>
              performAction(() =>
                updateProductStatus(
                  product._id,
                  {
                    isActive: !product.isActive,
                  }
                )
              )
            }
            onFeatured={(product) =>
              performAction(() =>
                updateFeaturedStatus(
                  product._id,
                  {
                    isFeatured:
                      !product.isFeatured,
                  }
                )
              )
            }
            onStock={(product) =>
              setModal({
                type: "stock",
                product,
              })
            }
            onDelete={(product) =>
              setModal({
                type: "delete",
                product,
              })
            }
          />
        )}

        {!loading && !error && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E7E2] p-5">
            <p className="text-sm text-gray-500">
              {pagination.total === 0
                ? "Showing 0 products"
                : `Showing ${(page - 1) * limit + 1}–${Math.min(
                    page * limit,
                    pagination.total
                  )} of ${pagination.total}`}
            </p>

            <div className="flex items-center gap-3">
              <select
                aria-label="Products per page"
                value={limit}
                onChange={(event) =>
                  changeFilter(
                    setLimit,
                    Number(event.target.value)
                  )
                }
                className="rounded-lg border border-gray-200 px-2 py-2 text-sm"
              >
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
                <option value={50}>50 / page</option>
              </select>

              <button
                aria-label="Previous page"
                disabled={page <= 1}
                onClick={() =>
                  setPage((value) => value - 1)
                }
                className="rounded-lg border p-2 disabled:opacity-30"
              >
                <ChevronLeft size={17} />
              </button>

              <span className="text-sm">
                {page} /{" "}
                {Math.max(
                  1,
                  pagination.totalPages
                )}
              </span>

              <button
                aria-label="Next page"
                disabled={
                  page >= pagination.totalPages
                }
                onClick={() =>
                  setPage((value) => value + 1)
                }
                className="rounded-lg border p-2 disabled:opacity-30"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </section>

      {modal && (
        <ProductModal
          key={`${modal.type}-${modal.product._id}`}
          modal={modal}
          busy={busy}
          onClose={() => setModal(null)}
          onConfirm={handleModalConfirm}
        />
      )}
    </div>
  );
}
