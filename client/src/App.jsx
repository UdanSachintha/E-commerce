
import {
  Routes,
  Route,
  Link,
} from "react-router-dom";

// Layouts
import PublicLayout from "./layouts/PublicLayout";
import CustomerLayout from "./layouts/CustomerLayout";

// Authentication pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
// Customer pages
import Home from "./pages/customer/Home";
import Shop from "./pages/customer/Shop";
import Account from "./pages/customer/Account";
import Products from "./pages/customer/Products";
import ProductDetails from "./pages/customer/ProductDetails";
import Cart from "./pages/customer/Cart";
import Checkout from "./pages/customer/checkout";
import Wishlist from "./pages/customer/Wishlist";
import OrderConfirmation from
  "./pages/customer/OrderConfirmation";
import Orders from "./pages/customer/Orders";
import Notifications from "./pages/customer/Notifications";

import {
  NotificationProvider,
} from "./context/NotificationContext";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminAnalytics from
  "./pages/admin/AdminAnalytics";
import AdminProfile from "./pages/admin/AdminProfile";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminProductForm from "./pages/admin/AdminProductForm";import AdminInventory from "./pages/admin/AdminInventory";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminCustomers from "./pages/admin/AdminCustomers";
import AdminReviews from "./pages/admin/AdminReviews";
import AdminNotifications from
  "./pages/admin/AdminNotifications";

// Route protection
import ProtectedRoute from "./routes/ProtectedRoute";
import GuestRoute from "./routes/GuestRoute";

import AdminLayout from
  "./layouts/AdminLayout";

import AdminPlaceholder from
  "./pages/admin/AdminPlaceholder";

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
