
import { useState } from "react";

import {
  Package,
  Boxes,
  AlertTriangle,
  PackageX,
  Download,
  History,
  SlidersHorizontal,
} from "lucide-react";

import toast from "react-hot-toast";

import useAdminManagement from "../../admin/hooks/useAdminManagement";
import useApiQuery from "../../../shared/hooks/useApiQuery";

import {
  getInventory,
  getInventoryStats,
  getStockMovements,
  adjustStock,
} from "../../admin/services/managementApi";

import {
  PageHeader,
  SummaryCards,
  Filters,
  ManagementTable,
  StatusBadge,
  Modal,
  Field,
  buttonClass,
  secondaryButton,
  inputClass,
  cellClass,
  money,
  formatDate,
} from "../../admin/components/ManagementUI";

import {
  useCallback,
} from "react";

function stockStatus(product) {
  if (product.stock === 0) {
    return "out-of-stock";
  }

  return product.stock <= product.lowStockThreshold
    ? "low-stock"
    : "in-stock";
}

function AdjustmentModal({
  product,
  management,
  onClose,
}) {
  const [type, setType] = useState("increase");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");

  const amount = Number(quantity);

  const newStock =
    type === "increase"
      ? product.stock + amount
      : type === "decrease"
        ? product.stock - amount
        : amount;

  async function submit(event) {
    event.preventDefault();

    if (
      quantity === "" ||
      !Number.isInteger(amount) ||
      amount < 0 ||
      newStock < 0 ||
      !reason.trim()
    ) {
      toast.error("Enter valid adjustment details.");
      return;
    }

    const success = await management.execute(() =>
      adjustStock(product._id, {
        type,
        quantity: amount,
        reason: reason.trim(),
      })
    );

    if (success) onClose();
  }

  return (
    <Modal
      title="Adjust Product Stock"
      onClose={onClose}
      busy={management.busy}
    >
      <div className="mb-5 rounded-lg bg-[#E8EEE5] p-4">
        <h3 className="font-semibold">
          {product.name}
        </h3>

        <p className="text-sm text-gray-600">
          Current stock: {product.stock}
        </p>
      </div>

      <form onSubmit={submit} className="space-y-4">
        <fieldset
          disabled={management.busy}
          className="space-y-4"
        >
          <Field label="Adjustment Type">
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className={inputClass}
            >
              <option value="increase">Add Stock</option>
              <option value="decrease">Remove Stock</option>
              <option value="set">Set Exact Quantity</option>
            </select>
          </Field>

          <Field label="Quantity">
            <input
              type="number"
              min={type === "set" ? 0 : 1}
              max={1000000000}
              step="1"
              required
              value={quantity}
              onChange={(e) =>
                setQuantity(e.target.value)
              }
              className={inputClass}
            />
          </Field>

          <Field label="Reason">
            <textarea
              required
              maxLength={500}
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Stock received, damaged items, stock correction..."
              className={inputClass}
            />
          </Field>

          <div className="rounded-lg bg-gray-50 p-4">
            <p className="text-sm text-gray-500">
              New stock quantity
            </p>

            <p className={`text-2xl font-semibold ${
              newStock < 0
                ? "text-red-600"
                : "text-[#1F483A]"
            }`}>
              {newStock}
            </p>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className={secondaryButton}
            >
              Cancel
            </button>

            <button
              type="submit"
              className={buttonClass}
            >
              {management.busy
                ? "Saving..."
                : "Save Adjustment"}
            </button>
          </div>
        </fieldset>
      </form>
    </Modal>
  );
}

function MovementHistory({ onClose }) {
  const [page, setPage] = useState(1);

  const queryFn = useCallback(
    (signal) =>
      getStockMovements(
        { page, limit: 10 },
        signal
      ),
    [page]
  );

  const query = useApiQuery(queryFn);

  return (
    <Modal title="Stock Movement History" onClose={onClose}>
      {query.loading && <p>Loading movements...</p>}

      {query.error && (
        <div>
          <p className="text-red-600">{query.error}</p>

          <button
            onClick={query.refetch}
            className={secondaryButton}
          >
            Retry
          </button>
        </div>
      )}

      {!query.loading && !query.error && (
        <div className="space-y-3">
          {!query.data?.movements?.length && (
            <p>No stock movements recorded.</p>
          )}

          {query.data?.movements?.map((item) => (
            <div
              key={item._id}
              className="rounded-lg border p-4"
            >
              <div className="flex justify-between gap-3">
                <p className="font-semibold">
                  {item.product?.name || "Deleted product"}
                </p>

                <span className="text-sm capitalize">
                  {item.type}
                </span>
              </div>

              <p className="mt-2 text-sm">
                Stock: {item.previousStock} → {item.newStock}
              </p>

              <p className="mt-1 text-sm text-gray-600">
                {item.reason}
              </p>

              <p className="mt-2 text-xs text-gray-500">
                {item.performedBy?.fullName || "Unknown"}
                {" · "}
                {formatDate(item.createdAt)}
              </p>
            </div>
          ))}

          <div className="flex justify-between">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className={secondaryButton}
            >
              Previous
            </button>

            <button
              disabled={
                page >=
                (query.data?.pagination?.totalPages || 1)
              }
              onClick={() => setPage(page + 1)}
              className={secondaryButton}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}

function csvCell(value) {
  let text = String(value ?? "");

  if (/^[\s]*[=+\-@]/.test(text)) {
    text = "'" + text;
  }

  return `"${text.replaceAll('"', '""')}"`;
}

export default function AdminInventory() {
  const management = useAdminManagement(
    getInventory,
    getInventoryStats,
    "products"
  );

  const [selected, setSelected] = useState(null);
  const [history, setHistory] = useState(false);
  const [exporting, setExporting] = useState(false);

  const stats = management.stats;

  async function exportInventory() {
    if (exporting) return;

    setExporting(true);

    try {
      const products = [];
      let page = 1;
      let totalPages = 1;

      do {
        const data = await getInventory({
          page,
          limit: 100,
          search: management.search,
          status: management.status,
        });

        products.push(...data.products);

        totalPages = data.pagination.totalPages;
        page += 1;
      } while (page <= totalPages);

      const rows = [
        [
          "Product",
          "SKU",
          "Category",
          "Stock",
          "Low Stock Threshold",
          "Status",
        ],

        ...products.map((product) => [
          product.name,
          product.sku,
          product.category?.name,
          product.stock,
          product.lowStockThreshold,
          stockStatus(product),
        ]),
      ];

      const csv = rows
        .map((row) => row.map(csvCell).join(","))
        .join("\r\n");

      const blob = new Blob(
        ["\uFEFF", csv],
        { type: "text/csv;charset=utf-8;" }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "velora-inventory.csv";

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

      toast.success("Inventory exported successfully.");
    } catch {
      toast.error("Unable to export inventory.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Inventory Management"
        description="Monitor stock levels and product inventory."
      >
        <button
          onClick={() => setHistory(true)}
          className={secondaryButton}
        >
          <History size={17} />
          Stock History
        </button>

        <button
          onClick={exportInventory}
          disabled={exporting}
          className={buttonClass}
        >
          <Download size={17} />
          {exporting ? "Exporting..." : "Export CSV"}
        </button>
      </PageHeader>

      <SummaryCards cards={[
        {
          label: "Total Products",
          value: stats.totalProducts,
          icon: Package,
        },
        {
          label: "Total Stock Units",
          value: stats.totalStock,
          icon: Boxes,
        },
        {
          label: "Low Stock",
          value: stats.lowStock,
          icon: AlertTriangle,
        },
        {
          label: "Out of Stock",
          value: stats.outOfStock,
          icon: PackageX,
        },
      ]} />

      <div className="mb-5 rounded-xl border bg-white p-5">
        <p className="text-sm text-gray-500">
          Inventory Cost Value
        </p>

        <p className="mt-2 text-2xl font-semibold text-[#1F483A]">
          {money(stats.inventoryValue)}
        </p>

        <p className="mt-1 text-xs text-gray-500">
          Products without cost prices contribute zero.
        </p>
      </div>

      <Filters
        management={management}
        placeholder="Search product or SKU..."
        options={[
          "in-stock",
          "low-stock",
          "out-of-stock",
        ]}
      />

      <ManagementTable
        management={management}
        columns={[
          "Product",
          "Category",
          "Stock",
          "Threshold",
          "Status",
          "Actions",
        ]}
      >
        {management.items.map((product) => (
          <tr key={product._id}>
            <td className={cellClass}>
              <div className="flex items-center gap-3">
                {product.primaryImage ? (
                  <img
                    src={product.primaryImage}
                    alt=""
                    className="h-12 w-12 rounded-lg object-cover"
                  />
                ) : (
                  <div className="rounded-lg bg-gray-100 p-3">
                    <Package size={20} />
                  </div>
                )}

                <div>
                  <p className="font-medium">
                    {product.name}
                  </p>

                  <p className="text-xs text-gray-500">
                    {product.sku}
                  </p>
                </div>
              </div>
            </td>

            <td className={cellClass}>
              {product.category?.name || "—"}
            </td>

            <td className={cellClass}>
              {product.stock}
            </td>

            <td className={cellClass}>
              {product.lowStockThreshold}
            </td>

            <td className={cellClass}>
              <StatusBadge status={stockStatus(product)} />
            </td>

            <td className={cellClass}>
              <button
                onClick={() => setSelected(product)}
                className={secondaryButton}
              >
                <SlidersHorizontal size={15} />
                Adjust
              </button>
            </td>
          </tr>
        ))}
      </ManagementTable>

      {selected && (
        <AdjustmentModal
          product={selected}
          management={management}
          onClose={() => setSelected(null)}
        />
      )}

      {history && (
        <MovementHistory
          onClose={() => setHistory(false)}
        />
      )}
    </div>
  );
}
