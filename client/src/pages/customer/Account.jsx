import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, LayoutDashboard, UserRound, Package, Heart, MapPin, ShieldCheck, LogOut, ChevronRight, LoaderCircle, ArrowRight, Mail, ShoppingBag, Phone, Pencil, Save, Info, Plus, X, LockKeyhole, ExternalLink } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import toast from "react-hot-toast";
import useAuth from "../../hooks/useAuth";
import InputField from "../../components/common/InputField";

function AccountAvatar({
  user,
  size = "large",
}) {
  const [failedImage, setFailedImage] =
    useState(null);

  const initials = (user?.fullName || "Customer")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0))
    .join("")
    .toUpperCase();

  const sizes = {
    small: "h-10 w-10 text-sm",
    medium: "h-14 w-14 text-lg",
    large: "h-20 w-20 text-2xl",
  };

  const showImage =
    user?.avatar &&
    failedImage !== user.avatar;

  return (
    <div
      className={`flex shrink-0 items-center
        justify-center overflow-hidden
        rounded-full bg-soft-green
        font-semibold text-primary
        ${sizes[size] || sizes.large}`}
    >

      {showImage ? (

        <img
          src={user.avatar}
          alt={`${user.fullName || "Customer"} profile`}
          referrerPolicy="no-referrer"
          onError={() =>
            setFailedImage(user.avatar)
          }
          className="h-full w-full object-cover"
        />

      ) : (

        initials

      )}

    </div>
  );
}

const validTabs = [
  "overview",
  "profile",
  "addresses",
  "security",
];















export default function Account() {
  const { user, logout, loading } =
    useAuth();

  const navigate = useNavigate();

  const [searchParams] =
    useSearchParams();

  const reduceMotion =
    useReducedMotion();

  const [loggingOut, setLoggingOut] =
    useState(false);

  // Get active section from URL

  const requestedTab =
    searchParams.get("tab") ||
    "overview";

  const activeTab =
    validTabs.includes(requestedTab)
      ? requestedTab
      : "overview";

  // Update browser tab title

  useEffect(() => {
    const previousTitle =
      document.title;

    document.title =
      "My Account | VELORA";

    return () => {
      document.title = previousTitle;
    };
  }, []);

  // Sign out customer

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {

      await logout(() => {

        navigate("/", {
          replace: true,
          flushSync: true,
        });

      });

      toast.success(
        "Signed out successfully."
      );

    } catch (error) {

      toast.error(
        error.response?.data?.message ||
        "Unable to log out. Please try again."
      );

    } finally {

      setLoggingOut(false);

    }
  };

  // Loading state

  if (loading) {
    return (
      <div className="flex min-h-[400px]
        items-center justify-center">

        <div
          role="status"
          aria-label="Loading account"
          className="h-10 w-10 animate-spin
            rounded-full border-4
            border-soft-green
            border-t-primary"
        />

      </div>
    );
  }

  // ProtectedRoute handles unauthenticated users

  if (!user) return null;

  // Render selected account section

  const renderContent = () => {
    switch (activeTab) {

      case "profile":
        return (
          <PersonalDetails
            key={user.id || user.email}
            user={user}
          />
        );

      case "addresses":
        return <AddressManagement />;

      case "security":
        return (
          <AccountSecurity user={user} />
        );

      default:
        return (
          <AccountOverview user={user} />
        );
    }
  };

  return (
    <div className="w-full space-y-8
      pb-8 lg:space-y-10">

      {/* Page heading */}

      <header>

        <Link
          to="/shop"
          className="mb-6 inline-flex
            items-center gap-2 text-sm
            text-muted hover:text-primary"
        >

          <ArrowLeft size={17} />

          Back to Shop

        </Link>

        <p className="mb-3 text-[11px]
          font-medium uppercase
          tracking-[0.25em] text-muted">

          Your personal space

        </p>

        <h1 className="font-serif text-4xl
          text-heading sm:text-5xl">

          My Account

        </h1>

        <p className="mt-4 text-sm
          leading-7 text-muted">

          Manage your profile and shopping
          experience in one place.

        </p>

      </header>

      {/* Account layout */}

      <div className="grid items-start
        gap-6 lg:grid-cols-[260px_minmax(0,1fr)]
        xl:grid-cols-[290px_minmax(0,1fr)]
        xl:gap-8">

        {/* Sidebar */}

        <AccountSidebar
          user={user}
          activeTab={activeTab}
          onLogout={handleLogout}
          loggingOut={loggingOut}
        />

        {/* Main account content */}

        <motion.main
          key={activeTab}
          initial={
            reduceMotion
              ? false
              : { opacity: 0, y: 12 }
          }
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration:
              reduceMotion ? 0 : 0.35,
          }}
          className="min-w-0"
        >

          {renderContent()}

        </motion.main>

      </div>

    </div>
  );
}

const menuItems = [
  {
    id: "overview",
    label: "Overview",
    icon: LayoutDashboard,
    path: "/account",
  },
  {
    id: "profile",
    label: "Personal Details",
    icon: UserRound,
    path: "/account?tab=profile",
  },
  {
    id: "orders",
    label: "My Orders",
    icon: Package,
    path: "/orders",
  },
  {
    id: "wishlist",
    label: "My Wishlist",
    icon: Heart,
    path: "/wishlist",
  },
  {
    id: "addresses",
    label: "Addresses",
    icon: MapPin,
    path: "/account?tab=addresses",
  },
  {
    id: "security",
    label: "Security",
    icon: ShieldCheck,
    path: "/account?tab=security",
  },
];
function AccountSidebar({
  user,
  activeTab,
  onLogout,
  loggingOut,
}) {
  return (
    <aside className="overflow-hidden
      rounded-2xl border border-border
      bg-white lg:sticky lg:top-6">

      {/* Customer information */}

      <div className="flex flex-col
        items-center border-b border-border
        px-5 py-8 text-center">

        <AccountAvatar user={user} />

        <h2 className="mt-4 break-words
          text-base font-semibold text-heading">
          {user.fullName}
        </h2>

        <p className="mt-1 max-w-full
          break-all text-xs text-muted">
          {user.email}
        </p>

        <span className="mt-4 rounded-full
          bg-soft-green px-4 py-1.5
          text-[10px] font-medium uppercase
          tracking-wider text-primary">

          VELORA Customer

        </span>

      </div>

      {/* Navigation menu */}

      <nav
        aria-label="Account navigation"
        className="grid grid-cols-2
          gap-1 p-3 lg:grid-cols-1"
      >

        {menuItems.map((item) => {

          const Icon = item.icon;

          const isActive =
            activeTab === item.id;

          return (

            <Link
              key={item.id}
              to={item.path}
              aria-current={
                isActive ? "page" : undefined
              }
              className={`group flex min-w-0
                items-center gap-3 rounded-lg
                px-3 py-3.5 text-sm
                transition-colors
                ${
                  isActive
                    ? "bg-soft-green font-semibold text-primary"
                    : "text-muted hover:bg-background hover:text-primary"
                }`}
            >

              <Icon
                size={19}
                strokeWidth={1.7}
                className="shrink-0"
              />

              <span className="flex-1">
                {item.label}
              </span>

              <ChevronRight
                size={15}
                className="hidden opacity-50
                  lg:block"
              />

            </Link>

          );
        })}

      </nav>

      {/* Sign out */}

      <div className="border-t
        border-border p-3">

        <button
          type="button"
          disabled={loggingOut}
          onClick={onLogout}
          className="flex w-full items-center
            gap-3 rounded-lg px-3 py-3.5
            text-sm font-medium text-red-600
            transition-colors hover:bg-red-50
            disabled:cursor-not-allowed
            disabled:opacity-50"
        >

          {loggingOut ? (

            <LoaderCircle
              size={19}
              className="animate-spin"
            />

          ) : (

            <LogOut size={19} />

          )}

          {loggingOut
            ? "Signing out..."
            : "Sign Out"}

        </button>

      </div>

    </aside>
  );
}

const quickLinks = [
  {
    icon: Package,
    title: "My Orders",
    description: "View and track your purchases",
    path: "/orders",
  },
  {
    icon: Heart,
    title: "My Wishlist",
    description: "Explore your favourite pieces",
    path: "/wishlist",
  },
  {
    icon: MapPin,
    title: "My Addresses",
    description: "Manage delivery addresses",
    path: "/account?tab=addresses",
  },
  {
    icon: ShieldCheck,
    title: "Account Security",
    description: "Manage your account access",
    path: "/account?tab=security",
  },
];
function AccountOverview({
  user,
}) {
  const firstName =
    user.fullName?.trim().split(/\s+/)[0] ||
    "Customer";

  return (
    <div className="space-y-7">

      {/* Welcome banner */}

      <section className="relative
        min-h-[250px] overflow-hidden
        rounded-2xl bg-primary">

        <img
          src="/images/account/account-banner.jpg"
          alt=""
          className="absolute inset-0
            h-full w-full object-cover"
        />

        <div className="absolute inset-0
          bg-gradient-to-r from-primary
          via-primary/90 to-primary/30"
        />

        <div className="relative z-10
          flex min-h-[250px] max-w-xl
          flex-col justify-center
          p-7 text-white sm:p-10">

          <p className="mb-4 text-[10px]
            uppercase tracking-[0.25em]
            text-white/70">

            Welcome to your space

          </p>

          <h2 className="font-serif text-3xl
            leading-tight sm:text-4xl">

            Welcome back, {firstName}.

          </h2>

          <p className="mt-4 max-w-sm
            text-sm leading-7 text-white/80">

            Make yourself at home.
            Your next favourite piece
            is waiting to be discovered.

          </p>

          <Link
            to="/products"
            className="mt-6 inline-flex
              w-fit items-center gap-2
              rounded-lg bg-white
              px-5 py-3 text-sm font-medium
              text-primary transition-colors
              hover:bg-soft-green"
          >

            Continue Shopping

            <ArrowRight size={17} />

          </Link>

        </div>

      </section>

      {/* Quick navigation cards */}

      <section className="grid
        gap-4 sm:grid-cols-2">

        {quickLinks.map((item) => {

          const Icon = item.icon;

          return (

            <Link
              key={item.title}
              to={item.path}
              className="group rounded-2xl
                border border-border
                bg-white p-5
                transition-all duration-300
                hover:-translate-y-1
                hover:border-primary/40
                hover:shadow-md"
            >

              <div className="flex
                items-start justify-between">

                <div className="flex h-12
                  w-12 items-center
                  justify-center rounded-xl
                  bg-soft-green text-primary">

                  <Icon
                    size={23}
                    strokeWidth={1.6}
                  />

                </div>

                <ArrowRight
                  size={19}
                  className="text-muted
                    transition-transform
                    group-hover:translate-x-1
                    group-hover:text-primary"
                />

              </div>

              <h3 className="mt-5
                font-semibold text-heading">

                {item.title}

              </h3>

              <p className="mt-2 text-xs
                leading-6 text-muted">

                {item.description}

              </p>

            </Link>

          );
        })}

      </section>

      {/* Personal information */}

      <section className="rounded-2xl
        border border-border bg-white
        p-6 sm:p-8">

        <div className="flex flex-wrap
          items-center justify-between
          gap-3">

          <h2 className="font-serif
            text-2xl text-heading">

            Personal Information

          </h2>

          <Link
            to="/account?tab=profile"
            className="inline-flex items-center
              gap-2 text-sm font-medium
              text-primary hover:underline"
          >

            View Profile

            <ArrowRight size={16} />

          </Link>

        </div>

        <div className="mt-6 grid
          gap-4 sm:grid-cols-2">

          <div className="flex min-w-0
            items-center gap-4 rounded-xl
            bg-background p-4">

            <UserRound
              size={23}
              className="shrink-0 text-primary"
            />

            <div className="min-w-0">

              <p className="text-xs text-muted">
                Full Name
              </p>

              <p className="mt-1 break-words
                text-sm font-medium text-heading">

                {user.fullName}

              </p>

            </div>

          </div>

          <div className="flex min-w-0
            items-center gap-4 rounded-xl
            bg-background p-4">

            <Mail
              size={23}
              className="shrink-0 text-primary"
            />

            <div className="min-w-0">

              <p className="text-xs text-muted">
                Email Address
              </p>

              <p className="mt-1 break-all
                text-sm font-medium text-heading">

                {user.email}

              </p>

            </div>

          </div>

        </div>

      </section>

      {/* Recent orders preview */}

      <section className="rounded-2xl
        border border-border bg-white
        p-6 sm:p-8">

        <div className="flex flex-wrap
          items-center justify-between
          gap-3">

          <h2 className="font-serif
            text-2xl text-heading">

            Recent Orders

          </h2>

          <Link
            to="/orders"
            className="text-sm font-medium
              text-primary hover:underline"
          >

            View All Orders

          </Link>

        </div>

        <div className="flex flex-col
          items-center py-10 text-center">

          <div className="flex h-16 w-16
            items-center justify-center
            rounded-full bg-soft-green">

            <ShoppingBag
              size={28}
              strokeWidth={1.5}
              className="text-primary"
            />

          </div>

          <h3 className="mt-5 font-medium
            text-heading">

            Your shopping journey

          </h3>

          <p className="mt-2 max-w-sm
            text-sm leading-6 text-muted">

            Your recent purchases will
            appear here when order
            management is available.

          </p>

          <Link
            to="/products"
            className="mt-5 rounded-lg
              border border-primary
              px-5 py-3 text-sm
              font-medium text-primary
              hover:bg-soft-green"
          >

            Explore Collection

          </Link>

        </div>

      </section>

    </div>
  );
}
function PersonalDetails({
  user,
}) {
  const [editing, setEditing] =
    useState(false);

  const [formData, setFormData] =
    useState({
      fullName: user.fullName || "",
      email: user.email || "",
      phone: user.phone || "",
    });

  const [errors, setErrors] =
    useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };

  const handleEdit = () => {
    setFormData({
      fullName: user.fullName || "",
      email: user.email || "",
      phone: user.phone || "",
    });

    setErrors({});
    setEditing(true);
  };

  const handleCancel = () => {
    setFormData({
      fullName: user.fullName || "",
      email: user.email || "",
      phone: user.phone || "",
    });

    setErrors({});
    setEditing(false);
  };

  const validateForm = () => {
    const newErrors = {};

    const fullName =
      formData.fullName.trim();

    if (!fullName) {
      newErrors.fullName =
        "Full name is required.";
    } else if (
      fullName.length < 2 ||
      fullName.length > 100
    ) {
      newErrors.fullName =
        "Name must contain 2–100 characters.";
    }

    const phone = formData.phone
      .replace(/[\s()-]/g, "");

    if (
      phone &&
      !/^\+[1-9]\d{6,14}$/.test(phone)
    ) {
      newErrors.phone =
        "Enter an international phone number, such as +947XXXXXXXX.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!validateForm()) return;

    toast(
      "Profile update API is not connected yet.",
      { icon: "ℹ️" }
    );
  };

  return (
    <section className="rounded-2xl
      border border-border bg-white
      p-6 sm:p-8">

      {/* Section heading */}

      <div className="flex flex-wrap
        items-start justify-between gap-4">

        <div>

          <h2 className="font-serif
            text-3xl text-heading">

            Personal Details

          </h2>

          <p className="mt-3 text-sm
            leading-6 text-muted">

            Manage your personal information
            and contact details.

          </p>

        </div>

        {!editing && (

          <button
            type="button"
            onClick={handleEdit}
            className="inline-flex items-center
              gap-2 rounded-lg border
              border-primary px-4 py-3
              text-sm font-medium text-primary
              hover:bg-soft-green"
          >

            <Pencil size={16} />

            Edit Profile

          </button>

        )}

      </div>

      {/* Profile avatar */}

      <div className="my-8 flex
        items-center gap-5 border-y
        border-border py-6">

        <AccountAvatar user={user} />

        <div>

          <h3 className="font-semibold
            text-heading">

            {user.fullName}

          </h3>

          <p className="mt-1 text-xs
            text-muted">

            VELORA Customer

          </p>

        </div>

      </div>

      {/* Profile form */}

      <form
        noValidate
        onSubmit={handleSubmit}
        className="max-w-2xl space-y-6"
      >

        <InputField
          label="Full Name"
          name="fullName"
          placeholder="Enter your full name"
          value={formData.fullName}
          onChange={handleChange}
          error={errors.fullName}
          icon={UserRound}
          autoComplete="name"
          disabled={!editing}
          required
        />

        <InputField
          label="Email Address"
          name="email"
          type="email"
          value={formData.email}
          icon={Mail}
          disabled
          helperText="Email changes require a separate verification process."
        />

        <InputField
          label="Phone Number"
          name="phone"
          type="tel"
          placeholder="+94 7X XXX XXXX"
          value={formData.phone}
          onChange={handleChange}
          error={errors.phone}
          icon={Phone}
          autoComplete="tel"
          disabled={!editing}
          helperText="Optional. Include your country code."
        />

        {editing && (

          <>

            <div className="flex items-start
              gap-3 rounded-xl bg-soft-green
              p-4 text-xs leading-6
              text-primary">

              <Info
                size={18}
                className="mt-0.5 shrink-0"
              />

              Profile editing is currently
              a preview. Changes will not
              be saved until the profile
              update API is connected.

            </div>

            <div className="flex flex-wrap
              gap-3">

              <button
                type="submit"
                className="inline-flex
                  items-center gap-2
                  rounded-lg bg-primary
                  px-6 py-3 text-sm
                  font-medium text-white
                  hover:bg-heading"
              >

                <Save size={17} />

                Save Changes

              </button>

              <button
                type="button"
                onClick={handleCancel}
                className="rounded-lg border
                  border-border px-6 py-3
                  text-sm font-medium
                  text-heading
                  hover:bg-background"
              >

                Cancel

              </button>

            </div>

          </>

        )}

      </form>

    </section>
  );
}

const provinces = [
  "Western",
  "Central",
  "Southern",
  "Northern",
  "Eastern",
  "North Western",
  "North Central",
  "Uva",
  "Sabaragamuwa",
];

const initialAddress = {
  type: "Home",
  recipientName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  postalCode: "",
  province: "",
  country: "Sri Lanka",
  isDefault: false,
};
function AddressManagement() {
  const [showForm, setShowForm] =
    useState(false);

  const [formData, setFormData] =
    useState({ ...initialAddress });

  const [errors, setErrors] =
    useState({});

  const handleChange = (event) => {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };

  const closeForm = () => {
    setShowForm(false);
    setFormData({ ...initialAddress });
    setErrors({});
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const newErrors = {};

    const requiredFields = {
      recipientName: "Recipient name",
      phone: "Phone number",
      addressLine1: "Address",
      city: "City",
      postalCode: "Postal code",
      province: "Province",
    };

    Object.entries(requiredFields)
      .forEach(([field, label]) => {
        if (!formData[field].trim()) {
          newErrors[field] =
            `${label} is required.`;
        }
      });

    const phone = formData.phone
      .replace(/[\s()-]/g, "");

    if (
      phone &&
      !/^\+[1-9]\d{6,14}$/.test(phone)
    ) {
      newErrors.phone =
        "Enter a valid international phone number.";
    }

    if (
      formData.postalCode &&
      !/^\d{5}$/.test(
        formData.postalCode.trim()
      )
    ) {
      newErrors.postalCode =
        "Enter a five-digit postal code.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    toast(
      "Address management API is not connected yet.",
      { icon: "ℹ️" }
    );
  };

  return (
    <section className="rounded-2xl
      border border-border bg-white
      p-6 sm:p-8">

      {/* Heading */}

      <div className="flex flex-wrap
        items-start justify-between gap-4">

        <div>

          <h2 className="font-serif
            text-3xl text-heading">

            My Addresses

          </h2>

          <p className="mt-3 text-sm
            leading-6 text-muted">

            Manage your delivery addresses
            for a smoother checkout experience.

          </p>

        </div>

        {!showForm && (

          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="inline-flex items-center
              gap-2 rounded-lg bg-primary
              px-4 py-3 text-sm
              font-medium text-white
              hover:bg-heading"
          >

            <Plus size={18} />

            Add Address

          </button>

        )}

      </div>

      {/* Empty state */}

      {!showForm && (

        <div className="flex flex-col
          items-center py-16 text-center">

          <div className="flex h-24 w-24
            items-center justify-center
            rounded-full bg-soft-green">

            <MapPin
              size={40}
              strokeWidth={1.5}
              className="text-primary"
            />

          </div>

          <h3 className="mt-6 font-serif
            text-2xl text-heading">

            Your delivery addresses

          </h3>

          <p className="mt-3 max-w-sm
            text-sm leading-7 text-muted">

            Prepare your delivery information
            for future purchases. Address
            storage will be available later.

          </p>

          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="mt-6 inline-flex
              items-center gap-2 rounded-lg
              border border-primary
              px-5 py-3 text-sm
              font-medium text-primary
              hover:bg-soft-green"
          >

            <Plus size={17} />

            Add an Address

          </button>

        </div>

      )}

      {/* Address form */}

      {showForm && (

        <form
          noValidate
          onSubmit={handleSubmit}
          className="mt-8 space-y-6
            border-t border-border pt-7"
        >

          <div className="flex items-center
            justify-between">

            <h3 className="font-serif
              text-xl text-heading">

              Add Delivery Address

            </h3>

            <button
              type="button"
              onClick={closeForm}
              aria-label="Close address form"
              className="rounded-lg p-2
                text-muted hover:bg-background"
            >

              <X size={21} />

            </button>

          </div>

          {/* Address type */}

          <fieldset>

            <legend className="mb-3
              text-sm font-medium
              text-heading">

              Address Type

            </legend>

            <div className="flex
              flex-wrap gap-3">

              {["Home", "Office", "Other"]
                .map((type) => (

                  <label
                    key={type}
                    className={`flex cursor-pointer
                      items-center gap-2 rounded-lg
                      border px-4 py-3 text-sm
                      ${
                        formData.type === type
                          ? "border-primary bg-soft-green text-primary"
                          : "border-border text-muted"
                      }`}
                  >

                    <input
                      type="radio"
                      name="type"
                      value={type}
                      checked={
                        formData.type === type
                      }
                      onChange={handleChange}
                      className="accent-primary"
                    />

                    {type}

                  </label>

                ))}

            </div>

          </fieldset>

          <div className="grid gap-5
            sm:grid-cols-2">

            <InputField
              label="Recipient Name"
              name="recipientName"
              value={formData.recipientName}
              onChange={handleChange}
              error={errors.recipientName}
              icon={UserRound}
              placeholder="Full name"
              autoComplete="name"
              required
            />

            <InputField
              label="Phone Number"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              error={errors.phone}
              icon={Phone}
              placeholder="+94 7X XXX XXXX"
              autoComplete="tel"
              required
            />

          </div>

          <InputField
            label="Address Line 1"
            name="addressLine1"
            value={formData.addressLine1}
            onChange={handleChange}
            error={errors.addressLine1}
            placeholder="House number and street"
            autoComplete="address-line1"
            required
          />

          <InputField
            label="Address Line 2 (Optional)"
            name="addressLine2"
            value={formData.addressLine2}
            onChange={handleChange}
            placeholder="Apartment or additional information"
            autoComplete="address-line2"
          />

          <div className="grid gap-5
            sm:grid-cols-2">

            <InputField
              label="City"
              name="city"
              value={formData.city}
              onChange={handleChange}
              error={errors.city}
              placeholder="Enter city"
              autoComplete="address-level2"
              required
            />

            <InputField
              label="Postal Code"
              name="postalCode"
              value={formData.postalCode}
              onChange={handleChange}
              error={errors.postalCode}
              placeholder="Enter postal code"
              autoComplete="postal-code"
              required
            />

          </div>

          <div className="grid gap-5
            sm:grid-cols-2">

            <div>

              <label
                htmlFor="address-province"
                className="mb-2 block
                  text-sm font-medium
                  text-heading"
              >

                Province *

              </label>

              <select
                id="address-province"
                name="province"
                value={formData.province}
                onChange={handleChange}
                autoComplete="address-level1"
                aria-invalid={Boolean(
                  errors.province
                )}
                aria-describedby={
                  errors.province
                    ? "province-error"
                    : undefined
                }
                className={`min-h-[54px]
                  w-full rounded-xl border
                  bg-white px-4 text-sm
                  text-heading outline-none
                  focus:border-primary
                  ${
                    errors.province
                      ? "border-red-400"
                      : "border-border"
                  }`}
              >

                <option value="">
                  Select province
                </option>

                {provinces.map((province) => (

                  <option
                    key={province}
                    value={province}
                  >

                    {province}

                  </option>

                ))}

              </select>

              {errors.province && (

                <p
                  id="province-error"
                  className="mt-2 text-xs
                    text-red-600"
                >

                  {errors.province}

                </p>

              )}

            </div>

            <InputField
              label="Country"
              name="country"
              value={formData.country}
              disabled
            />

          </div>

          <label className="flex
            cursor-pointer items-center
            gap-3 text-sm text-heading">

            <input
              type="checkbox"
              name="isDefault"
              checked={formData.isDefault}
              onChange={handleChange}
              className="h-4 w-4
                accent-primary"
            />

            Set as default delivery address

          </label>

          <p className="rounded-lg
            bg-soft-green p-4 text-xs
            leading-6 text-primary">

            This is a frontend preview.
            Addresses will not be saved
            until the backend API is connected.

          </p>

          <div className="flex
            flex-wrap gap-3">

            <button
              type="submit"
              className="rounded-lg bg-primary
                px-6 py-3 text-sm
                font-medium text-white
                hover:bg-heading"
            >

              Save Address

            </button>

            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg border
                border-border px-6 py-3
                text-sm font-medium
                text-heading
                hover:bg-background"
            >

              Cancel

            </button>

          </div>

        </form>

      )}

    </section>
  );
}
function AccountSecurity({
  user,
}) {
  const isGoogleUser =
    user.authProvider === "google";

  const isLocalUser =
    user.authProvider === "local";

  const [formData, setFormData] =
    useState({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });

  const [errors, setErrors] =
    useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const newErrors = {};

    if (!formData.currentPassword) {
      newErrors.currentPassword =
        "Current password is required.";
    }

    if (formData.newPassword.length < 8) {
      newErrors.newPassword =
        "Password must contain at least 8 characters.";
    } else if (
      !/\d/.test(formData.newPassword)
    ) {
      newErrors.newPassword =
        "Password must include a number.";
    } else if (
      new TextEncoder()
        .encode(formData.newPassword)
        .length > 72
    ) {
      newErrors.newPassword =
        "Password exceeds the allowed length.";
    } else if (
      formData.newPassword ===
      formData.currentPassword
    ) {
      newErrors.newPassword =
        "Choose a different password.";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword =
        "Please confirm your new password.";
    } else if (
      formData.newPassword !==
      formData.confirmPassword
    ) {
      newErrors.confirmPassword =
        "Passwords do not match.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    toast(
      "Password update API is not connected yet.",
      { icon: "ℹ️" }
    );

    setFormData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  };

  return (
    <section className="rounded-2xl
      border border-border bg-white
      p-6 sm:p-8">

      <h2 className="font-serif
        text-3xl text-heading">

        Account Security

      </h2>

      <p className="mt-3 text-sm
        leading-6 text-muted">

        Manage your authentication method
        and account access.

      </p>

      {/* Authentication method */}

      <div className="my-7 flex
        items-center gap-4 rounded-xl
        bg-soft-green p-5">

        <div className="flex h-12 w-12
          shrink-0 items-center
          justify-center rounded-full
          bg-white text-primary">

          <ShieldCheck size={25} />

        </div>

        <div>

          <h3 className="font-semibold
            text-heading">

            {isGoogleUser
              ? "Google Account"
              : isLocalUser
                ? "Email & Password"
                : "Authentication Method"}

          </h3>

          <p className="mt-2 text-xs
            leading-6 text-muted">

            {isGoogleUser
              ? "Your account uses Google Sign-In."
              : isLocalUser
                ? "Your account uses email and password authentication."
                : "Your authentication method is currently unavailable."}

          </p>

        </div>

      </div>

      {/* Google authentication */}

      {isGoogleUser && (

        <div className="space-y-5">

          <h3 className="font-serif
            text-2xl text-heading">

            Manage Google Account

          </h3>

          <p className="text-sm leading-7
            text-muted">

            Your password and Google
            authentication settings are
            managed through your Google
            account.

          </p>

          <a
            href="https://myaccount.google.com/security"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center
              gap-2 rounded-lg border
              border-primary px-5 py-3
              text-sm font-medium text-primary
              hover:bg-soft-green"
          >

            Manage Google Security

            <ExternalLink size={16} />

          </a>

        </div>

      )}

      {/* Local authentication */}

      {isLocalUser && (

        <form
          noValidate
          onSubmit={handleSubmit}
          className="max-w-xl space-y-6"
        >

          <h3 className="font-serif
            text-2xl text-heading">

            Change Password

          </h3>

          <InputField
            label="Current Password"
            name="currentPassword"
            type="password"
            placeholder="Enter current password"
            value={formData.currentPassword}
            onChange={handleChange}
            error={errors.currentPassword}
            icon={LockKeyhole}
            autoComplete="current-password"
            required
          />

          <InputField
            label="New Password"
            name="newPassword"
            type="password"
            placeholder="Enter new password"
            value={formData.newPassword}
            onChange={handleChange}
            error={errors.newPassword}
            icon={LockKeyhole}
            autoComplete="new-password"
            helperText="Use at least 8 characters and include a number."
            required
          />

          <InputField
            label="Confirm New Password"
            name="confirmPassword"
            type="password"
            placeholder="Confirm new password"
            value={formData.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            icon={LockKeyhole}
            autoComplete="new-password"
            required
          />

          <div className="flex items-start
            gap-3 rounded-xl bg-background
            p-4 text-xs leading-6
            text-muted">

            <Info
              size={18}
              className="shrink-0 text-primary"
            />

            Password changes are not
            available yet. This form
            currently demonstrates
            frontend validation only.

          </div>

          <button
            type="submit"
            className="rounded-lg bg-primary
              px-6 py-3.5 text-sm
              font-medium text-white
              hover:bg-heading"
          >

            Update Password

          </button>

        </form>

      )}

    </section>
  );
}
