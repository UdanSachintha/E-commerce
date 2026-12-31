
import {
  Routes,
  Route,
  Link,
} from "react-router-dom";

// Layouts
import PublicLayout from "./layouts/PublicLayout";
import CustomerLayout from "./layouts/CustomerLayout";

// Authentication pages
import Login from "./features/auth/pages/Login";
import Register from "./features/auth/pages/Register";
// Customer pages
import Home from "./features/home/pages/Home";
import Shop from "./features/catalog/pages/Shop";
import Account from "./features/account/pages/Account";
import Products from "./features/catalog/pages/Products";
import ProductDetails from "./features/catalog/pages/ProductDetails";
import Cart from "./features/cart/pages/Cart";
import Checkout from "./features/checkout/pages/Checkout";
import Wishlist from "./features/wishlist/pages/Wishlist";
import OrderConfirmation from
  "./features/orders/pages/OrderConfirmation";
import Orders from "./features/orders/pages/Orders";
import Notifications from "./features/notifications/pages/Notifications";

import {
  NotificationProvider,
} from "./features/notifications/context/NotificationContext";

// Admin pages
import AdminDashboard from "./features/admin/pages/AdminDashboard";
import AdminAnalytics from
  "./features/analytics/pages/AdminAnalytics";
import AdminProfile from "./features/account/pages/AdminProfile";
import AdminSettings from "./features/settings/pages/AdminSettings";
import AdminCategories from "./features/catalog/pages/AdminCategories";
import AdminProducts from "./features/catalog/pages/AdminProducts";
import AdminProductForm from "./features/catalog/pages/AdminProductForm";import AdminInventory from "./features/inventory/pages/AdminInventory";
import AdminOrders from "./features/orders/pages/AdminOrders";
import AdminCustomers from "./features/account/pages/AdminCustomers";
import AdminReviews from "./features/reviews/pages/AdminReviews";
import AdminNotifications from
  "./features/notifications/pages/AdminNotifications";

// Route protection
import ProtectedRoute from "./routes/ProtectedRoute";
import GuestRoute from "./routes/GuestRoute";

import AdminLayout from
  "./layouts/AdminLayout";

import AdminPlaceholder from
  "./features/admin/pages/AdminPlaceholder";

import {
  Warehouse,
  ShoppingBag,
  Users,
  Star,
  ChartNoAxesCombined,
  Settings,
} from "lucide-react";

// Temporary page component
function ComingSoon({ title }) {
  return (
    <div
      className="flex min-h-[60vh] flex-col
        items-center justify-center
        px-5 text-center"
    >
      <h1
        className="font-serif text-4xl
          text-heading md:text-5xl"
      >
        {title}
      </h1>

      <p className="mt-4 text-muted">
        This feature is currently under development.
      </p>
    </div>
  );
}

// Page not found
function NotFound() {
  return (
    <div
      className="flex min-h-[70vh] flex-col
        items-center justify-center
        bg-background px-5 text-center"
    >
      <h1
        className="font-serif text-7xl
          text-primary"
      >
        404
      </h1>

      <h2
        className="mt-4 font-serif text-3xl
          text-heading"
      >
        Page not found
      </h2>

      <p className="mt-3 text-sm text-muted">
        The page you are looking for does not exist.
      </p>

      <Link
        to="/"
        className="mt-7 rounded-lg bg-primary
          px-6 py-3 text-white"
      >
        Back to Home
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <NotificationProvider>
    <Routes>

      {/* =========================
          PUBLIC ROUTES
      ========================= */}

      <Route element={<PublicLayout />}>

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/about"
          element={<ComingSoon title="Our Story" />}
        />

      </Route>


      {/* =========================
          GUEST ONLY ROUTES
      ========================= */}

      <Route element={<GuestRoute />}>

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

      </Route>


      {/* =========================
          CUSTOMER ONLY ROUTES
      ========================= */}

      <Route
        element={
          <ProtectedRoute
            allowedRoles={["customer"]}
          />
        }
      >

        <Route element={<CustomerLayout />}>

          <Route
            path="/shop"
            element={<Shop />}
          />

          <Route
            path="/products"
            element={<Products />}
          />

          <Route
            path="/products/:id"
            element={<ProductDetails />}
          />

          <Route
            path="/cart"
            element={<Cart />}
          />

          <Route
            path="/wishlist"
            element={<Wishlist />}
          />

          <Route
            path="/checkout"
            element={<Checkout />}
          />

          <Route
            path="/orders"
            element={<Orders />}
          />
 
          <Route
            path="/orders/:id"
            element={
              <OrderConfirmation isDetails />
            }
          />

          <Route
            path="/order-confirmation/:id"
            element={<OrderConfirmation />}
          />


          <Route
            path="/account"
            element={<Account />}
          />

          </Route>

          <Route
             path="/notifications"
             element={<Notifications />}
           />

      </Route>


      {/* =========================
          ADMIN ONLY ROUTES
      ========================= */}

      <Route
        element={
          <ProtectedRoute
            allowedRoles={["admin"]}
          />
        }
      >

        
{/* ADMIN PROTECTED ROUTES */}

<Route
  element={
    <ProtectedRoute
      allowedRoles={["admin"]}
    />
  }
>

  <Route
    path="/admin"
    element={<AdminLayout />}
  >

    {/* Admin Dashboard */}

    <Route
      index
      element={<AdminDashboard />}
    />

    {/* Administrator Profile */}

    <Route
      path="profile"
      element={<AdminProfile />}
    />
    {/* Product Management */}

    <Route
      path="products"
      element={<AdminProducts />}
    />

    <Route
      path="products/new"
      element={<AdminProductForm />}
    />

    <Route
      path="products/:id/edit"
      element={<AdminProductForm />}
    />

    {/* Category Management */}

    <Route path="categories"element={<AdminCategories />}/>

    {/* Inventory Management */}

    <Route path="inventory" element={<AdminInventory />} />

    {/* Order Management */}

    <Route path="orders" element={<AdminOrders />} />

    {/* Customer Management */}

    <Route path="customers" element={<AdminCustomers />} />

    {/* Review Management */}

    <Route path="reviews" element={<AdminReviews />} />

    <Route
      path="notifications"
      element={<AdminNotifications />}
    />

    {/* Sales Analytics */}

    <Route
      path="analytics"
      element={
        <AdminPlaceholder
          title="Sales Analytics"
          description="Monitor store performance and sales insights."
          icon={ChartNoAxesCombined}
        />
      }
    />

    {/* Admin Settings */}

    <Route
  path="settings"
  element={<AdminSettings />}
/>
      

  </Route>

</Route>


      </Route>


      {/* =========================
          PAGE NOT FOUND
      ========================= */}

      <Route
        path="*"
        element={<NotFound />}
      />

    </Routes>
    </NotificationProvider>
  );
}
