
import {
  useState,
  useCallback,
} from "react";

import {
  ShoppingBag,
  Clock,
  Package,
  CheckCircle2,
  Eye,
} from "lucide-react";

import useAdminManagement from "../../admin/hooks/useAdminManagement";
import useApiQuery from "../../../shared/hooks/useApiQuery";

import {
  getOrders,
  getOrderStats,
  getOrderById,
  updateOrderStatus,
  recordCashPayment,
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

const transitions = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

function OrderDetails({
  id,
  management,
  onClose,
}) {
  const queryFn = useCallback(
    (signal) => getOrderById(id, signal),
    [id]
  );

  const query = useApiQuery(queryFn);

  const order = query.data?.order;

  const [status, setStatus] = useState("");
  const [note, setNote] = useState("");
  const [trackingNumber, setTrackingNumber] =
    useState("");

  async function submit(event) {
    event.preventDefault();

    const success = await management.execute(() =>
      updateOrderStatus(id, {
        status,
        reason: note.trim(),
        ...(status === "shipped" && trackingNumber.trim()
          ? { trackingNumber: trackingNumber.trim() }
          : {}),
      })
    );

    if (success) {
      setStatus("");
      setNote("");
      setTrackingNumber("");
      query.refetch();
    }
  }

  async function confirmCashPayment() {
    if (
      !window.confirm(
        "Confirm that the cash payment has actually been collected?"
      )
    ) {
      return;
    }

    const success = await management.execute(() =>
      recordCashPayment(id)
    );

    if (success) query.refetch();
  }

  return (
    <Modal
      title="Order Details"
      busy={management.busy}
      onClose={onClose}
    >
      {query.loading && <p>Loading order...</p>}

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

      {!query.loading && !query.error && order && (
        <div className="space-y-6">
          <div className="rounded-lg bg-[#E8EEE5] p-4">
            <h3 className="break-all font-semibold">
              {order.orderNumber}
            </h3>

            <div className="mt-3 flex gap-2">
              <StatusBadge status={order.orderStatus} />

              <StatusBadge status={order.paymentStatus} />
            </div>
          </div>

          <section>
            <h3 className="mb-3 font-semibold">
              Customer Information
            </h3>

            <p>{order.customer?.fullName}</p>

            <p className="text-sm text-gray-500">
              {order.customer?.email}
            </p>
          </section>

          <section>
            <h3 className="mb-3 font-semibold">
              Shipping Address
            </h3>

            <div className="space-y-1 text-sm text-gray-600">
              <p>{order.deliveryAddress?.fullName}</p>
              <p>{order.deliveryAddress?.phone}</p>
              <p>{order.deliveryAddress?.addressLine1}</p>

              <p>
                {order.deliveryAddress?.city},{" "}
                {order.deliveryAddress?.postalCode}
              </p>

              <p>{order.deliveryAddress?.country}</p>
            </div>
          </section>

          <section>
            <h3 className="mb-3 font-semibold">
              Ordered Products
            </h3>

            <div className="divide-y rounded-lg border">
              {order.items.map((item, index) => (
                <div
                  key={`${item.product}-${index}`}
                  className="flex justify-between gap-3 p-3 text-sm"
                >
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-gray-500">
                      Qty: {item.quantity}
                    </p>
                  </div>

                  <p>
                    {money(item.subtotal)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{money(order.totals.originalSubtotal)}</span>
              </div>

              <div className="flex justify-between">
                <span>Delivery</span>
                <span>{money(order.totals.shippingCharge)}</span>
              </div>

              <div className="flex justify-between">
                <span>Discount</span>
                <span>-{money(order.totals.totalDiscount)}</span>
              </div>

              <div className="flex justify-between border-t pt-3 text-lg font-semibold">
                <span>Total</span>
                <span>{money(order.totals.grandTotal)}</span>
              </div>
            </div>
          </section>

          <section className="rounded-lg border p-4">
            <h3 className="mb-3 font-semibold">
              Payment Information
            </h3>

            <p className="text-sm capitalize">
              {order.paymentMethod.replaceAll("-", " ")}
            </p>

            <div className="mt-2">
              <StatusBadge status={order.paymentStatus} />
            </div>

            {order.paymentMethod === "cash-on-delivery" &&
              order.orderStatus === "delivered" &&
              order.paymentStatus === "pending" && (
                <button
                  disabled={management.busy}
                  onClick={confirmCashPayment}
                  className={`${buttonClass} mt-3`}
                >
                  Confirm Cash Collected
                </button>
              )}
          </section>

          <section>
            <h3 className="mb-3 font-semibold">
              Tracking Information
            </h3>

            <p className="text-sm">
              {order.shipping?.trackingNumber || "Not assigned"}
            </p>
          </section>

          {!!transitions[order.orderStatus]?.length && (
            <form
              onSubmit={submit}
              className="space-y-4 rounded-lg border p-4"
            >
              <h3 className="font-semibold">
                Update Order Status
              </h3>

              <fieldset
                disabled={management.busy}
                className="space-y-4"
              >
                <Field label="New Status">
                  <select
                    required
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="">Select status</option>

                    {transitions[order.orderStatus].map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </select>
                </Field>

                {status === "shipped" && (
                  <Field label="Tracking Number">
                    <input
                      required={!order.shipping?.trackingNumber}
                      maxLength={100}
                      value={trackingNumber}
                      onChange={(e) =>
                        setTrackingNumber(e.target.value)
                      }
                      className={inputClass}
                    />
                  </Field>
                )}

                <Field label={
                  status === "cancelled"
                    ? "Cancellation Reason"
                    : "Notes"
                }>
                  <textarea
                    required={status === "cancelled"}
                    maxLength={500}
                    rows={3}
                    value={note}
                    onChange={(e) =>
                      setNote(e.target.value)
                    }
                    className={inputClass}
                  />
                </Field>

                <button
                  disabled={!status}
                  type="submit"
                  className={buttonClass}
                >
                  {management.busy
                    ? "Updating..."
                    : "Update Status"}
                </button>
              </fieldset>
            </form>
          )}

          <section>
            <h3 className="mb-4 font-semibold">
              Order History
            </h3>

            <div className="space-y-4 border-l-2 border-[#DCDDD7] pl-4">
              {order.statusHistory.map((item, index) => (
                <div key={index}>
                  <StatusBadge status={item.status} />

                  <p className="mt-2 text-sm">
                    {item.note || "Status updated"}
                  </p>

                  <p className="text-xs text-gray-500">
                    {formatDate(item.changedAt)}
                    {" · "}
                    {item.changedBy?.fullName || "System"}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </Modal>
  );
}

export default function AdminOrders() {
  const management = useAdminManagement(
    getOrders,
    getOrderStats,
    "orders"
  );

  const [selected, setSelected] = useState(null);

  const stats = management.stats;

  return (
    <div>
      <PageHeader
        title="Order Management"
        description="Manage orders, payments and delivery progress."
      />

      <SummaryCards cards={[
        {
          label: "Total Orders",
          value: stats.totalOrders,
          icon: ShoppingBag,
        },
        {
          label: "Pending Orders",
          value: stats.pending,
          icon: Clock,
        },
        {
          label: "Processing",
          value: stats.processing,
          icon: Package,
        },
        {
          label: "Delivered",
          value: stats.delivered,
          icon: CheckCircle2,
        },
      ]} />

      <Filters
        management={management}
        placeholder="Search order or customer..."
        options={Object.keys(transitions)}
      />

      <ManagementTable
        management={management}
        columns={[
          "Order",
          "Customer",
          "Date",
          "Total",
          "Payment",
          "Status",
          "Actions",
        ]}
      >
        {management.items.map((order) => (
          <tr key={order._id}>
            <td className={cellClass}>
              <p
                title={order.orderNumber}
                className="max-w-40 truncate font-medium"
              >
                {order.orderNumber}
              </p>

              <p className="text-xs text-gray-500">
                {order.items.length} products
              </p>
            </td>

            <td className={cellClass}>
              {order.customer?.fullName || "Unknown"}
            </td>

            <td className={cellClass}>
              {formatDate(order.createdAt)}
            </td>

            <td className={cellClass}>
              {money(order.totals.grandTotal)}
            </td>

            <td className={cellClass}>
              <StatusBadge status={order.paymentStatus} />
            </td>

            <td className={cellClass}>
              <StatusBadge status={order.orderStatus} />
            </td>

            <td className={cellClass}>
              <button
                onClick={() => setSelected(order._id)}
                className={secondaryButton}
              >
                <Eye size={16} />
                View
              </button>
            </td>
          </tr>
        ))}
      </ManagementTable>

      {selected && (
        <OrderDetails
          key={selected}
          id={selected}
          management={management}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
