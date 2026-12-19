import {
  Link,
  useLocation,
} from "react-router-dom";

import {
  CheckCircle2,
  ArrowRight,
  Package,
} from "lucide-react";

import formatCurrency from "../../utils/formatCurrency";

export default function OrderConfirmation() {
  const location = useLocation();

  const order = location.state?.order;

  if (!order) {
    return (
      <main className="min-h-[70vh] bg-[#F8F7F4] px-4 py-16">
        <div className="mx-auto max-w-lg rounded-2xl border border-[#DCDDD7] bg-white p-8 text-center">
          <Package
            size={42}
            className="mx-auto mb-4 text-[#1F483A]"
          />

          <h1 className="text-2xl font-semibold text-[#1D392F]">
            Order information
          </h1>

          <p className="mt-3 text-[#737D76]">
            Visit your orders page to view your order information.
          </p>

          <Link
            to="/orders"
            className="mt-6 inline-flex rounded-xl bg-[#1F483A] px-6 py-3 text-white"
          >
            View my orders
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[75vh] bg-[#F8F7F4] px-4 py-16">
      <div className="mx-auto max-w-xl rounded-2xl border border-[#DCDDD7] bg-white p-6 text-center sm:p-10">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#E8EEE5]">
          <CheckCircle2
            size={42}
            className="text-[#1F483A]"
          />
        </div>

        <h1 className="mt-6 text-3xl font-semibold text-[#1D392F]">
          Order placed successfully!
        </h1>

        <p className="mt-3 text-[#737D76]">
          Thank you for shopping with VELORA.
        </p>

        <div className="mt-6 space-y-4 rounded-xl bg-[#F8F7F4] p-5 text-left">
          <div>
            <p className="text-xs text-[#737D76]">
              Order number
            </p>

            <p className="mt-1 break-all font-semibold text-[#1F483A]">
              {order.orderNumber}
            </p>
          </div>

          <div className="flex justify-between gap-3">
            <span className="text-sm text-[#737D76]">
              Payment method
            </span>

            <span className="text-sm font-medium">
              Cash on Delivery
            </span>
          </div>

          <div className="flex justify-between gap-3">
            <span className="text-sm text-[#737D76]">
              Order status
            </span>

            <span className="capitalize">
              {order.orderStatus}
            </span>
          </div>

          <div className="flex justify-between gap-3 border-t border-[#DCDDD7] pt-4">
            <span className="font-medium">
              Total payable
            </span>

            <span className="font-bold text-[#1F483A]">
              {formatCurrency(
                order.totals.grandTotal
              )}
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            to="/orders"
            className="flex flex-1 items-center justify-center rounded-xl bg-[#1F483A] px-5 py-3 text-white"
          >
            View my orders
          </Link>

          <Link
            to="/products"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#DCDDD7] px-5 py-3 text-[#1F483A]"
          >
            Continue shopping

            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </main>
  );
}