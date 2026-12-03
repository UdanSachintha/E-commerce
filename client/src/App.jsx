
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

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminAnalytics from
  "./pages/admin/AdminAnalytics";
import AdminProfile from "./pages/admin/AdminProfile";

// Route protection
import ProtectedRoute from "./routes/ProtectedRoute";
import GuestRoute from "./routes/GuestRoute";

import AdminLayout from
  "./layouts/AdminLayout";

import AdminPlaceholder from
  "./pages/admin/AdminPlaceholder";

import {
  Package,
  Layers,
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
            element={<ComingSoon title="Shopping Cart" />}
          />

          <Route
            path="/wishlist"
            element={<ComingSoon title="My Wishlist" />}
          />

          <Route
            path="/checkout"
            element={<ComingSoon title="Checkout" />}
          />

          <Route
            path="/orders"
            element={<ComingSoon title="My Orders" />}
          />

          <Route
            path="/account"
            element={<Account />}
          />

        </Route>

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
      element={
        <AdminPlaceholder
          title="Product Management"
          description="Manage your furniture products and collections."
          icon={Package}
        />
      }
    />

    {/* Category Management */}

    <Route
      path="categories"
      element={
        <AdminPlaceholder
          title="Category Management"
          description="Organize product categories and subcategories."
          icon={Layers}
        />
      }
    />

    {/* Inventory Management */}

    <Route
      path="inventory"
      element={
        <AdminPlaceholder
          title="Inventory Management"
          description="Monitor stock levels and product availability."
          icon={Warehouse}
        />
      }
    />

    {/* Order Management */}

    <Route
      path="orders"
      element={
        <AdminPlaceholder
          title="Order Management"
          description="Manage customer orders and fulfilment."
          icon={ShoppingBag}
        />
      }
    />

    {/* Customer Management */}

    <Route
      path="customers"
      element={
        <AdminPlaceholder
          title="Customer Management"
          description="Manage registered customer accounts."
          icon={Users}
        />
      }
    />

    {/* Review Management */}

    <Route
      path="reviews"
      element={
        <AdminPlaceholder
          title="Review Management"
          description="Monitor product ratings and customer feedback."
          icon={Star}
        />
      }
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
      element={
        <AdminPlaceholder
          title="Admin Settings"
          description="Manage your administrator account and preferences."
          icon={Settings}
        />
      }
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
  );
}
