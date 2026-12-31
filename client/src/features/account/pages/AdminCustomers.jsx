
import {
  useState,
  useCallback,
} from "react";

import {
  Users,
  UserCheck,
  UserX,
  Eye,
  Power,
} from "lucide-react";

import useAdminManagement from "../../admin/hooks/useAdminManagement";
import useApiQuery from "../../../shared/hooks/useApiQuery";

import {
  getCustomers,
  getCustomerStats,
  getCustomerById,
  updateCustomerStatus,
} from "../../admin/services/managementApi";

import {
  PageHeader,
  SummaryCards,
  Filters,
  ManagementTable,
  StatusBadge,
  Modal,
  buttonClass,
  secondaryButton,
  cellClass,
  money,
  formatDate,
} from "../../admin/components/ManagementUI";

function CustomerAvatar({ customer }) {
  const initials = customer.fullName
    ?.split(" ")
    .slice(0, 2)
    .map((name) => name[0])
    .join("")
    .toUpperCase();

  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E8EEE5] font-semibold text-[#1F483A]">
      {initials || "C"}
    </div>
  );
}

function CustomerDetails({ id, onClose }) {
  const queryFn = useCallback(
    (signal) => getCustomerById(id, signal),
    [id]
  );

  const query = useApiQuery(queryFn);

  const customer = query.data?.customer;

  return (
    <Modal
      title="Customer Details"
      onClose={onClose}
    >
      {query.loading && <p>Loading customer...</p>}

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

      {!query.loading && !query.error && customer && (
        <div className="space-y-6">
          <div className="flex items-center gap-4 rounded-lg bg-[#F5F6F4] p-5">
            <CustomerAvatar customer={customer} />

            <div className="min-w-0">
              <h3 className="font-semibold">
                {customer.fullName}
              </h3>

              <p className="break-all text-sm text-gray-500">
                {customer.email}
              </p>

              <div className="mt-2">
                <StatusBadge status={
                  customer.isActive
                    ? "active"
                    : "inactive"
                } />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">
                Registered Date
              </p>

              <p className="mt-1 font-medium">
                {formatDate(customer.createdAt)}
              </p>
            </div>

            <div>
              <p className="text-gray-500">
                Authentication
              </p>

              <p className="mt-1 font-medium capitalize">
                {customer.authProvider || "local"}
              </p>
            </div>
          </div>

          <section>
            <h3 className="mb-4 font-semibold">
              Recent Orders ({query.data.totalOrders})
            </h3>

            {!query.data.orders.length && (
              <p className="text-sm text-gray-500">
                This customer has not placed any orders.
              </p>
            )}

            <div className="space-y-3">
              {query.data.orders.map((order) => (
                <div
                  key={order._id}
                  className="rounded-lg border p-4"
                >
                  <div className="flex flex-wrap justify-between gap-2">
                    <p className="break-all text-sm font-medium">
                      {order.orderNumber}
                    </p>

                    <StatusBadge status={order.status} />
                  </div>

                  <div className="mt-3 flex justify-between text-sm">
                    <span>{formatDate(order.createdAt)}</span>

                    <span className="font-semibold">
                      {money(order.total)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </Modal>
  );
}

export default function AdminCustomers() {
  const management = useAdminManagement(
    getCustomers,
    getCustomerStats,
    "customers"
  );

  const [selected, setSelected] = useState(null);
  const [confirm, setConfirm] = useState(null);

  async function changeStatus() {
    const success = await management.execute(() =>
      updateCustomerStatus(
        confirm._id,
        !confirm.isActive
      )
    );

    if (success) setConfirm(null);
  }

  return (
    <div>
      <PageHeader
        title="Customer Management"
        description="View and manage registered customer accounts."
      />

      <SummaryCards cards={[
        {
          label: "Total Customers",
          value: management.stats.totalCustomers,
          icon: Users,
        },
        {
          label: "Active Customers",
          value: management.stats.activeCustomers,
          icon: UserCheck,
        },
        {
          label: "Inactive Customers",
          value: management.stats.inactiveCustomers,
          icon: UserX,
        },
      ]} />

      <Filters
        management={management}
        placeholder="Search name or email..."
        options={["active", "inactive"]}
      />

      <ManagementTable
        management={management}
        columns={[
          "Customer",
          "Joined",
          "Orders",
          "Total Spent",
          "Status",
          "Actions",
        ]}
      >
        {management.items.map((customer) => (
          <tr key={customer._id}>
            <td className={cellClass}>
              <div className="flex items-center gap-3">
                <CustomerAvatar customer={customer} />

                <div>
                  <p className="font-medium">
                    {customer.fullName}
                  </p>

                  <p className="text-xs text-gray-500">
                    {customer.email}
                  </p>
                </div>
              </div>
            </td>

            <td className={cellClass}>
              {formatDate(customer.createdAt)}
            </td>

            <td className={cellClass}>
              {customer.totalOrders}
            </td>

            <td className={cellClass}>
              {money(customer.totalSpent)}
            </td>

            <td className={cellClass}>
              <StatusBadge status={
                customer.isActive
                  ? "active"
                  : "inactive"
              } />
            </td>

            <td className={cellClass}>
              <div className="flex gap-2">
                <button
                  onClick={() => setSelected(customer._id)}
                  className={secondaryButton}
                  aria-label="View customer"
                >
                  <Eye size={17} />
                </button>

                <button
                  onClick={() => setConfirm(customer)}
                  className={`${secondaryButton} ${
                    customer.isActive
                      ? "text-red-600"
                      : "text-green-700"
                  }`}
                  aria-label={
                    customer.isActive
                      ? "Deactivate customer"
                      : "Activate customer"
                  }
                >
                  <Power size={17} />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </ManagementTable>

      {selected && (
        <CustomerDetails
          id={selected}
          onClose={() => setSelected(null)}
        />
      )}

      {confirm && (
        <Modal
          title={
            confirm.isActive
              ? "Deactivate Customer"
              : "Activate Customer"
          }
          busy={management.busy}
          onClose={() => setConfirm(null)}
        >
          <p className="text-sm leading-relaxed text-gray-600">
            Are you sure you want to{" "}
            {confirm.isActive
              ? "deactivate"
              : "activate"}{" "}
            <strong>{confirm.fullName}</strong>?
          </p>

          {confirm.isActive && (
            <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
              This customer will no longer be able
              to sign in. Existing order records
              will be preserved.
            </p>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <button
              disabled={management.busy}
              onClick={() => setConfirm(null)}
              className={secondaryButton}
            >
              Cancel
            </button>

            <button
              disabled={management.busy}
              onClick={changeStatus}
              className={buttonClass}
            >
              {management.busy
                ? "Updating..."
                : "Confirm"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
