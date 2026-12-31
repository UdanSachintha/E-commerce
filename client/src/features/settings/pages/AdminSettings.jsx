import {
  useState,
  useEffect,
  useRef,
} from "react";
import {
  Store,
  Mail,
  Globe,
  Truck,
  Settings,
  Save,
  RotateCcw,
  RefreshCw,
  Info,
  AlertTriangle,
  CheckCircle2,
  LoaderCircle,
  AlertCircle,
  Bell,
  ShoppingBag,
  PackageX,
  Package,
  CreditCard,
  UserRoundPlus,
  Star,
  ChartNoAxesCombined,
} from "lucide-react";

import {
  getStoreSettings,
  updateStoreSettings,
  getNotificationPreferences,
  updateNotificationPreferences,
} from "../../admin/services/adminApi";

import { useNavigate } from "react-router-dom";

import useAuth from "../../auth/hooks/useAuth";

import toast from "react-hot-toast";

// ==========================================
// NOTIFICATION TYPES
// ==========================================

const notificationTypes = [
  {
    id: "newOrder",
    title: "New Order Alerts",
    description:
      "Receive alerts when customers place new orders.",
    icon: ShoppingBag,
  },
  {
    id: "orderCancellation",
    title: "Order Cancellation",
    description:
      "Receive alerts when customer orders are cancelled.",
    icon: PackageX,
  },
  {
    id: "lowStock",
    title: "Low Stock Alerts",
    description:
      "Get notified when product stock reaches its minimum level.",
    icon: AlertTriangle,
  },
  {
    id: "outOfStock",
    title: "Out of Stock Alerts",
    description:
      "Get notified when products become unavailable.",
    icon: Package,
  },
  {
    id: "payment",
    title: "Payment Notifications",
    description:
      "Receive alerts about successful and failed payments.",
    icon: CreditCard,
  },
  {
    id: "customerRegistration",
    title: "Customer Registrations",
    description:
      "Get notified when new customers register.",
    icon: UserRoundPlus,
  },
  {
    id: "productReview",
    title: "Product Reviews",
    description:
      "Receive alerts when customers submit product reviews.",
    icon: Star,
  },
  {
    id: "salesReport",
    title: "Sales Reports",
    description:
      "Receive periodic store performance summaries.",
    icon: ChartNoAxesCombined,
  },
];

// ==========================================
// INITIAL STORE SETTINGS
// ==========================================

// ==========================================
// DEFAULT STORE SETTINGS
// ==========================================

const initialStoreSettings = {
  // GENERAL SETTINGS

  storeName: "VELORA Furniture & Living",

  storeDescription:
    "Modern furniture for beautiful living spaces.",

  website: "",

  // CONTACT SETTINGS

  businessEmail: "",
  businessPhone: "",
  businessAddress: "",
  city: "",
  country: "Sri Lanka",

  // REGIONAL SETTINGS

  currency: "LKR",
  timezone: "Asia/Colombo",
  language: "en",

  // DELIVERY SETTINGS

  deliveryEnabled: true,
  deliveryCharge: "1500",

  freeDeliveryEnabled: false,
  freeDeliveryThreshold: "100000",

  estimatedDeliveryDays: "5",

  // OPERATION SETTINGS

  storeActive: true,
  maintenanceMode: false,

  maintenanceMessage:
    "Our store is temporarily unavailable. Please check back soon.",
};

// ==========================================
// EXTRACT NOTIFICATION PREFERENCES
// ==========================================

function extractNotificationSettings(settings) {
  return {
    inAppNotifications:
      settings.inAppNotifications,

    emailNotifications:
      settings.emailNotifications,

    notificationPreferences:
      Object.fromEntries(
        notificationTypes.map(({ id }) => [
          id,
          {
            inApp:
              settings.notificationPreferences[id].inApp,

            email:
              settings.notificationPreferences[id].email,
          },
        ])
      ),

    salesReportFrequency:
      settings.salesReportFrequency,
  };
}

// ==========================================
// NORMALIZE NOTIFICATION PREFERENCES
// ==========================================

function normalizeNotificationSettings(data) {
  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    throw new Error(
      "Invalid notification preferences response."
    );
  }

  const defaults = initialNotificationSettings;

  const preferences = Object.fromEntries(
    notificationTypes.map(({ id }) => {
      const saved =
        data.notificationPreferences?.[id];

      const defaultPreference =
        defaults.notificationPreferences[id];

      return [
        id,
        {
          inApp:
            typeof saved?.inApp === "boolean"
              ? saved.inApp
              : defaultPreference.inApp,

          email:
            typeof saved?.email === "boolean"
              ? saved.email
              : defaultPreference.email,
        },
      ];
    })
  );

  return {
    inAppNotifications:
      typeof data.inAppNotifications === "boolean"
        ? data.inAppNotifications
        : defaults.inAppNotifications,

    emailNotifications:
      typeof data.emailNotifications === "boolean"
        ? data.emailNotifications
        : defaults.emailNotifications,

    notificationPreferences: preferences,

    salesReportFrequency:
      ["daily", "weekly", "monthly"].includes(
        data.salesReportFrequency
      )
        ? data.salesReportFrequency
        : defaults.salesReportFrequency,
  };
}

// ==========================================
// CREATE NOTIFICATION UPDATE PAYLOAD
// ==========================================

function createNotificationPayload(
  current,
  saved
) {
  const payload = {};

  const fields = [
    "inAppNotifications",
    "emailNotifications",
    "salesReportFrequency",
  ];

  for (const field of fields) {
    if (current[field] !== saved[field]) {
      payload[field] = current[field];
    }
  }

  const changedPreferences = {};

  for (const { id } of notificationTypes) {
    const currentPreference =
      current.notificationPreferences[id];

    const savedPreference =
      saved.notificationPreferences[id];

    const changedChannels = {};

    for (const channel of ["inApp", "email"]) {
      if (
        currentPreference[channel] !==
        savedPreference[channel]
      ) {
        changedChannels[channel] =
          currentPreference[channel];
      }
    }

    if (
      Object.keys(changedChannels).length > 0
    ) {
      changedPreferences[id] =
        changedChannels;
    }
  }

  if (
    Object.keys(changedPreferences).length > 0
  ) {
    payload.notificationPreferences =
      changedPreferences;
  }

  return payload;
}
// ==========================================
// DEFAULT NOTIFICATION PREFERENCES
// ==========================================

const initialNotificationSettings = {
  inAppNotifications: true,

  emailNotifications: true,

  notificationPreferences: {
    newOrder: {
      inApp: true,
      email: true,
    },

    orderCancellation: {
      inApp: true,
      email: true,
    },

    lowStock: {
      inApp: true,
      email: true,
    },

    outOfStock: {
      inApp: true,
      email: true,
    },

    payment: {
      inApp: true,
      email: true,
    },

    customerRegistration: {
      inApp: true,
      email: false,
    },

    productReview: {
      inApp: true,
      email: false,
    },

    salesReport: {
      inApp: false,
      email: true,
    },
  },

  salesReportFrequency: "weekly",
};

// ==========================================
// COMBINED FRONTEND DEFAULTS
// ==========================================

const initialSettings = {
  ...initialStoreSettings,
  ...initialNotificationSettings,
};

const settingsTabs = [
  {
    id: "general",
    label: "General",
    icon: Store,
  },
  {
    id: "contact",
    label: "Contact",
    icon: Mail,
  },
  {
    id: "regional",
    label: "Regional",
    icon: Globe,
  },
  {
    id: "delivery",
    label: "Delivery",
    icon: Truck,
  },

  {
  id: "notifications",
  label: "Notifications",
  icon: Bell,
},
  {
    id: "operations",
    label: "Operations",
    icon: Settings,
  },
];

// ==========================================
// EXTRACT STORE SETTINGS
// ==========================================

function extractStoreSettings(settings) {
  return Object.fromEntries(
    Object.keys(initialStoreSettings).map(
      (key) => [key, settings[key]]
    )
  );
}

// ==========================================
// CONVERT BACKEND SETTINGS TO FORM DATA
// ==========================================

function normalizeStoreSettings(data) {
  const normalized = {
    ...initialStoreSettings,
  };

  for (const key of Object.keys(
    initialStoreSettings
  )) {
    if (data[key] !== undefined) {
      normalized[key] = data[key];
    }
  }

  return {
    ...normalized,

    deliveryCharge: String(
      normalized.deliveryCharge
    ),

    freeDeliveryThreshold: String(
      normalized.freeDeliveryThreshold
    ),

    estimatedDeliveryDays: String(
      normalized.estimatedDeliveryDays
    ),
  };
}

// ==========================================
// PREPARE STORE SETTINGS API PAYLOAD
// ==========================================

function createStoreSettingsPayload(
  settings
) {
  const storeSettings =
    extractStoreSettings(settings);

  return {
    ...storeSettings,

    storeName:
      storeSettings.storeName.trim(),

    storeDescription:
      storeSettings.storeDescription.trim(),

    website:
      storeSettings.website.trim(),

    businessEmail:
      storeSettings.businessEmail
        .trim()
        .toLowerCase(),

    businessPhone:
      storeSettings.businessPhone.trim(),

    businessAddress:
      storeSettings.businessAddress.trim(),

    city:
      storeSettings.city.trim(),

    maintenanceMessage:
      storeSettings.maintenanceMessage.trim(),

    deliveryCharge: Number(
      storeSettings.deliveryCharge
    ),

    freeDeliveryThreshold: Number(
      storeSettings.freeDeliveryThreshold
    ),

    estimatedDeliveryDays: Number(
      storeSettings.estimatedDeliveryDays
    ),
  };
}

// ==========================================
// FORMAT BACKEND VALIDATION ERRORS
// ==========================================

function getApiFieldErrors(error) {
  const validationErrors =
    error.response?.data?.errors;

  if (!Array.isArray(validationErrors)) {
    return {};
  }

  const fieldErrors = {};

  for (const item of validationErrors) {
    const field = item.field || item.path;

    if (field && !fieldErrors[field]) {
      fieldErrors[field] = item.message;
    }
  }

  return fieldErrors;
}
// ==========================================
// SETTINGS FIELD
// ==========================================

function SettingsField({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder = "",
  error,
  helperText,
  disabled = false,
  options,
  multiline = false,
  required = false,
  min,
  step,
  maxLength,
}) {
  const inputClass = `
    w-full rounded-lg border bg-white
    px-4 py-3 text-sm text-gray-700
    outline-none transition-colors
    placeholder:text-gray-400
    focus:border-[#1F483A]
    focus:ring-2 focus:ring-[#1F483A]/10
    disabled:cursor-not-allowed
    disabled:bg-gray-50
    ${
      error
        ? "border-red-400"
        : "border-[#E2E7E2]"
    }
  `;

  const fieldProps = {
    id: `settings-${name}`,
    name,
    value,
    onChange,
    disabled,
    required,
    "aria-invalid": Boolean(error),
    "aria-describedby":
      error || helperText
        ? `settings-${name}-message`
        : undefined,
    className: inputClass,
  };

  return (
    <div>
      <label
        htmlFor={`settings-${name}`}
        className="mb-2 block text-sm
          font-medium text-gray-700"
      >
        {label}

        {required && (
          <span className="ml-1 text-red-500">
            *
          </span>
        )}
      </label>

      {options ? (
        <select {...fieldProps}>
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
            >
              {option.label}
            </option>
          ))}
        </select>
      ) : multiline ? (
        <textarea
          {...fieldProps}
          rows={4}
          placeholder={placeholder}
          maxLength={maxLength}
          className={`${inputClass} resize-y`}
        />
      ) : (
        <input
          {...fieldProps}
          type={type}
          placeholder={placeholder}
          min={min}
          step={step}
          maxLength={maxLength}
        />
      )}

      {(error || helperText) && (
        <p
          id={`settings-${name}-message`}
          className={`mt-1.5 text-xs ${
            error
              ? "text-red-600"
              : "text-gray-500"
          }`}
        >
          {error || helperText}
        </p>
      )}
    </div>
  );
}

// ==========================================
// TOGGLE SWITCH
// ==========================================

function ToggleSwitch({
  label,
  description,
  checked,
  onChange,
  disabled = false,
}) {
  return (
    <div
      className="flex items-center
        justify-between gap-4 py-2"
    >
      <div className="min-w-0 flex-1">
        <h3
          className="text-sm font-medium
            text-[#1D392F]"
        >
          {label}
        </h3>

        <p
          className="mt-1 text-xs
            leading-relaxed text-gray-500
            sm:text-sm"
        >
          {description}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11
          shrink-0 items-center rounded-full
          transition-colors duration-200
          focus-visible:outline-2
          focus-visible:outline-offset-2
          focus-visible:outline-[#1F483A]
          disabled:cursor-not-allowed
          disabled:opacity-50
          ${
            checked
              ? "bg-[#1F483A]"
              : "bg-gray-300"
          }`}
      >
        <span
          className={`inline-block h-4 w-4
            rounded-full bg-white shadow-sm
            transition-transform duration-200
            ${
              checked
                ? "translate-x-6"
                : "translate-x-1"
            }`}
        />
      </button>
    </div>
  );
}

// ==========================================
// SETTINGS SECTION
// ==========================================

function SettingsSection({
  icon: Icon,
  title,
  description,
  children,
}) {
  return (
    <section
      className="overflow-hidden rounded-2xl
        border border-[#E2E7E2] bg-white"
    >
      <div
        className="flex items-center gap-3
          border-b border-[#E2E7E2] p-5 sm:p-6"
      >
        <div
          className="flex h-11 w-11 shrink-0
            items-center justify-center rounded-xl
            bg-[#E8EEE5] text-[#1F483A]"
        >
          <Icon size={22} />
        </div>

        <div>
          <h2
            className="font-semibold
              text-[#1D392F] sm:text-lg"
          >
            {title}
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            {description}
          </p>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {children}
      </div>
    </section>
  );
}

// ==========================================
// GENERAL SETTINGS
// ==========================================

function GeneralSettings({
  settings,
  errors,
  onChange,
}) {
  return (
    <SettingsSection
      icon={Store}
      title="General Information"
      description="Manage your store's basic business information."
    >
      <div className="space-y-6">
        <SettingsField
          label="Store Name"
          name="storeName"
          value={settings.storeName}
          onChange={onChange}
          error={errors.storeName}
          placeholder="Enter store name"
          maxLength={100}
          required
        />

        <SettingsField
          label="Store Description"
          name="storeDescription"
          value={settings.storeDescription}
          onChange={onChange}
          error={errors.storeDescription}
          placeholder="Describe your business"
          maxLength={500}
          multiline
          helperText="A short description of your furniture business."
        />

        <SettingsField
          label="Store Website"
          name="website"
          type="url"
          value={settings.website}
          onChange={onChange}
          error={errors.website}
          placeholder="https://your-store.com"
          helperText="Your public business website URL."
        />
      </div>
    </SettingsSection>
  );
}

// ==========================================
// CONTACT SETTINGS
// ==========================================

function ContactSettings({
  settings,
  errors,
  onChange,
}) {
  return (
    <SettingsSection
      icon={Mail}
      title="Contact Information"
      description="Manage your public business contact details."
    >
      <div className="grid gap-6 md:grid-cols-2">
        <SettingsField
          label="Business Email"
          name="businessEmail"
          type="email"
          value={settings.businessEmail}
          onChange={onChange}
          error={errors.businessEmail}
          placeholder="support@example.com"
        />

        <SettingsField
          label="Business Phone"
          name="businessPhone"
          type="tel"
          value={settings.businessPhone}
          onChange={onChange}
          error={errors.businessPhone}
          placeholder="+94 77 123 4567"
        />

        <div className="md:col-span-2">
          <SettingsField
            label="Business Address"
            name="businessAddress"
            value={settings.businessAddress}
            onChange={onChange}
            placeholder="Enter your business address"
            multiline
          />
        </div>

        <SettingsField
          label="City"
          name="city"
          value={settings.city}
          onChange={onChange}
          placeholder="Enter city"
        />

        <SettingsField
          label="Country"
          name="country"
          value={settings.country}
          onChange={onChange}
          disabled
        />
      </div>
    </SettingsSection>
  );
}

// ==========================================
// REGIONAL SETTINGS
// ==========================================

function RegionalSettings({
  settings,
  onChange,
}) {
  return (
    <SettingsSection
      icon={Globe}
      title="Regional Settings"
      description="Configure your store's regional preferences."
    >
      <div className="grid gap-6 md:grid-cols-2">
        <SettingsField
          label="Store Currency"
          name="currency"
          value={settings.currency}
          onChange={onChange}
          options={[
            {
              label: "LKR - Sri Lankan Rupee",
              value: "LKR",
            },
            {
              label: "USD - US Dollar",
              value: "USD",
            },
            {
              label: "GBP - British Pound",
              value: "GBP",
            },
            {
              label: "EUR - Euro",
              value: "EUR",
            },
          ]}
          helperText="Preferred currency for the store."
        />

        <SettingsField
          label="Timezone"
          name="timezone"
          value={settings.timezone}
          onChange={onChange}
          options={[
            {
              label: "Asia/Colombo (UTC+05:30)",
              value: "Asia/Colombo",
            },
            {
              label: "Asia/Kolkata (UTC+05:30)",
              value: "Asia/Kolkata",
            },
            {
              label: "Coordinated Universal Time",
              value: "UTC",
            },
            {
              label: "Europe/London",
              value: "Europe/London",
            },
          ]}
        />

        <SettingsField
          label="Preferred Language"
          name="language"
          value={settings.language}
          onChange={onChange}
          options={[
            {
              label: "English",
              value: "en",
            },
            {
              label: "Sinhala",
              value: "si",
            },
            {
              label: "Tamil",
              value: "ta",
            },
          ]}
        />
      </div>

      <div
        className="mt-6 flex items-start gap-3
          rounded-xl border border-blue-100
          bg-blue-50 p-4 text-sm text-blue-700"
      >
        <Info
          size={18}
          className="mt-0.5 shrink-0"
        />

        <p>
          Regional preferences are currently for
          preview only. Changing these values does
          not convert product prices, translate the
          application or change existing timestamps.
        </p>
      </div>
    </SettingsSection>
  );
}

// ==========================================
// DELIVERY SETTINGS
// ==========================================

function DeliverySettings({
  settings,
  errors,
  onChange,
  onToggle,
}) {
  return (
    <SettingsSection
      icon={Truck}
      title="Delivery Settings"
      description="Manage delivery availability and charges."
    >
      <div className="space-y-6">
        <ToggleSwitch
          label="Enable Delivery"
          description="Allow customers to request delivery for their orders."
          checked={settings.deliveryEnabled}
          onChange={(value) =>
            onToggle("deliveryEnabled", value)
          }
        />

        <div className="border-t border-[#E2E7E2]" />

        <div className="grid gap-6 md:grid-cols-2">
          <SettingsField
            label="Standard Delivery Charge (LKR)"
            name="deliveryCharge"
            type="number"
            min={0}
            step="0.01"
            value={settings.deliveryCharge}
            onChange={onChange}
            error={errors.deliveryCharge}
            disabled={!settings.deliveryEnabled}
          />

          <SettingsField
            label="Estimated Delivery Days"
            name="estimatedDeliveryDays"
            type="number"
            min={1}
            step={1}
            value={settings.estimatedDeliveryDays}
            onChange={onChange}
            error={errors.estimatedDeliveryDays}
            disabled={!settings.deliveryEnabled}
          />
        </div>

        <div className="border-t border-[#E2E7E2]" />

        <ToggleSwitch
          label="Enable Free Delivery"
          description="Offer free delivery when the order subtotal reaches the configured minimum."
          checked={settings.freeDeliveryEnabled}
          disabled={!settings.deliveryEnabled}
          onChange={(value) =>
            onToggle("freeDeliveryEnabled", value)
          }
        />

        {settings.deliveryEnabled &&
          settings.freeDeliveryEnabled && (
            <SettingsField
              label="Free Delivery Minimum (LKR)"
              name="freeDeliveryThreshold"
              type="number"
              min={0}
              step="0.01"
              value={settings.freeDeliveryThreshold}
              onChange={onChange}
              error={errors.freeDeliveryThreshold}
              helperText="Minimum order subtotal required for free delivery."
            />
          )}

        <div
          className="rounded-xl border
            border-[#E2E7E2] bg-[#F8F9F7] p-5"
        >
          <h3
            className="text-sm font-semibold
              text-[#1D392F]"
          >
            Delivery Configuration Preview
          </h3>

          <div className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-gray-500">
                Delivery status
              </span>

              <span className="font-medium">
                {settings.deliveryEnabled
                  ? "Enabled"
                  : "Disabled"}
              </span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-gray-500">
                Standard charge
              </span>

              <span className="font-medium">
                {settings.deliveryEnabled
                  ? `Rs. ${settings.deliveryCharge || "0"}`
                  : "Not applicable"}
              </span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-gray-500">
                Free delivery
              </span>

              <span className="font-medium">
                {settings.deliveryEnabled &&
                settings.freeDeliveryEnabled
                  ? `Orders from Rs. ${settings.freeDeliveryThreshold}`
                  : "Not enabled"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </SettingsSection>
  );
}

// ==========================================
// STORE OPERATIONS
// ==========================================

function OperationSettings({
  settings,
  errors,
  onChange,
  onToggle,
}) {
  return (
    <SettingsSection
      icon={Settings}
      title="Store Operations"
      description="Manage store availability and maintenance preferences."
    >
      <div className="space-y-6">
        <ToggleSwitch
          label="Store Active"
          description="Configure whether the store should accept new customer orders."
          checked={settings.storeActive}
          onChange={(value) =>
            onToggle("storeActive", value)
          }
        />

        <div className="border-t border-[#E2E7E2]" />

        <ToggleSwitch
          label="Maintenance Mode"
          description="Configure temporary storefront restrictions during maintenance."
          checked={settings.maintenanceMode}
          onChange={(value) =>
            onToggle("maintenanceMode", value)
          }
        />

        {settings.maintenanceMode && (
          <>
            <div
              className="flex items-start gap-3
                rounded-xl border border-amber-200
                bg-amber-50 p-4"
            >
              <AlertTriangle
                size={20}
                className="mt-0.5 shrink-0
                  text-amber-600"
              />

              <div>
                <h3
                  className="text-sm font-semibold
                    text-amber-800"
                >
                  Maintenance Mode Selected
                </h3>

                <p
                  className="mt-1 text-sm
                    text-amber-700"
                >
                  This is a configuration preview.
                  Customers can still access the
                  existing storefront.
                </p>
              </div>
            </div>

            <SettingsField
              label="Maintenance Message"
              name="maintenanceMessage"
              value={settings.maintenanceMessage}
              onChange={onChange}
              error={errors.maintenanceMessage}
              maxLength={500}
              multiline
              required
              helperText="Message intended for customers during maintenance."
            />
          </>
        )}

        <div
          className="flex items-center gap-3
            rounded-xl bg-[#F8F9F7] p-4"
        >
          <div
            className={`h-3 w-3 shrink-0
              rounded-full ${
                settings.maintenanceMode
                  ? "bg-amber-500"
                  : settings.storeActive
                    ? "bg-emerald-500"
                    : "bg-red-500"
              }`}
          />

          <div>
            <p
              className="text-sm font-medium
                text-[#1D392F]"
            >
              Configured Store Status
            </p>

            <p className="mt-1 text-xs text-gray-500">
              {settings.maintenanceMode
                ? "Maintenance mode"
                : settings.storeActive
                  ? "Active"
                  : "Inactive"}
            </p>
          </div>
        </div>
      </div>
    </SettingsSection>
  );
}

// ==========================================
// NOTIFICATION SETTINGS
// ==========================================

function NotificationSettings({
  settings,
  errors,
  onChange,
  onToggle,
  onNotificationChange,
  onBulkNotificationChange,
}) {
  const preferences =
    settings.notificationPreferences;

  const inAppCount = settings.inAppNotifications
    ? notificationTypes.filter(
        (item) => preferences[item.id].inApp
      ).length
    : 0;

  const emailCount = settings.emailNotifications
    ? notificationTypes.filter(
        (item) => preferences[item.id].email
      ).length
    : 0;

  const reportsEnabled =
    (
      settings.inAppNotifications &&
      preferences.salesReport.inApp
    ) ||
    (
      settings.emailNotifications &&
      preferences.salesReport.email
    );

  return (
    <div className="space-y-6">

      {/* Notification channels */}

      <SettingsSection
        icon={Bell}
        title="Notification Channels"
        description="Choose how you receive important store updates."
      >
        <div className="space-y-5">

          <ToggleSwitch
            label="In-App Notifications"
            description="Receive notifications inside your administrator dashboard."
            checked={settings.inAppNotifications}
            onChange={(value) =>
              onToggle("inAppNotifications", value)
            }
          />

          <div className="border-t border-[#E2E7E2]" />

          <ToggleSwitch
            label="Email Notifications"
            description="Receive important business notifications through your registered email address."
            checked={settings.emailNotifications}
            onChange={(value) =>
              onToggle("emailNotifications", value)
            }
          />

          {!settings.inAppNotifications &&
            !settings.emailNotifications && (
              <div
                className="flex items-start gap-3
                  rounded-xl border border-amber-200
                  bg-amber-50 p-4"
              >
                <AlertTriangle
                  size={19}
                  className="shrink-0 text-amber-600"
                />

                <p className="text-sm text-amber-800">
                  All notification channels are disabled.
                  You may miss important business updates.
                </p>
              </div>
            )}

        </div>
      </SettingsSection>

      {/* Notification preferences */}

      <SettingsSection
        icon={Settings}
        title="Notification Types"
        description="Customize notification preferences for individual business events."
      >

        {/* Bulk actions */}

        <div
          className="mb-6 flex flex-wrap
            items-center justify-between gap-3"
        >
          <p className="text-sm text-gray-500">
            Manage all notification types.
          </p>

          <div className="flex flex-wrap gap-2">

            <button
              type="button"
              onClick={() =>
                onBulkNotificationChange(true)
              }
              className="rounded-lg border
                border-[#E2E7E2] px-4 py-2
                text-xs font-medium text-[#1F483A]
                transition-colors hover:bg-[#E8EEE5]"
            >
              Enable All
            </button>

            <button
              type="button"
              onClick={() =>
                onBulkNotificationChange(false)
              }
              className="rounded-lg border
                border-[#E2E7E2] px-4 py-2
                text-xs font-medium text-gray-600
                transition-colors hover:bg-gray-50"
            >
              Disable All
            </button>

          </div>
        </div>

        {/* Notification table */}

        <div className="overflow-x-auto">

          <table className="w-full min-w-[580px]">

            <thead>
              <tr
                className="border-b
                  border-[#E2E7E2] text-left"
              >
                <th
                  scope="col"
                  className="pb-4 text-xs font-semibold
                    uppercase tracking-wider text-gray-500"
                >
                  Notification
                </th>

                <th
                  scope="col"
                  className="w-24 pb-4 text-center
                    text-xs font-semibold uppercase
                    tracking-wider text-gray-500"
                >
                  In-App
                </th>

                <th
                  scope="col"
                  className="w-24 pb-4 text-center
                    text-xs font-semibold uppercase
                    tracking-wider text-gray-500"
                >
                  Email
                </th>
              </tr>
            </thead>

            <tbody
              className="divide-y divide-[#E2E7E2]"
            >
              {notificationTypes.map((item) => {
                const Icon = item.icon;

                return (
                  <tr
                    key={item.id}
                    className="transition-colors
                      hover:bg-gray-50/60"
                  >

                    {/* Notification information */}

                    <td className="py-5 pr-4">
                      <div
                        className="flex items-center gap-3"
                      >
                        <div
                          className="flex h-10 w-10
                            shrink-0 items-center
                            justify-center rounded-lg
                            bg-[#E8EEE5] text-[#1F483A]"
                        >
                          <Icon size={19} />
                        </div>

                        <div>
                          <h3
                            className="text-sm font-medium
                              text-[#1D392F]"
                          >
                            {item.title}
                          </h3>

                          <p
                            className="mt-1 text-xs
                              leading-relaxed text-gray-500"
                          >
                            {item.description}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* In-app checkbox */}

                    <td className="py-5 text-center">
                      <input
                        type="checkbox"
                        aria-label={`${item.title} in-app notification`}
                        checked={
                          settings.inAppNotifications &&
                          preferences[item.id].inApp
                        }
                        disabled={
                          !settings.inAppNotifications
                        }
                        onChange={(event) =>
                          onNotificationChange(
                            item.id,
                            "inApp",
                            event.target.checked
                          )
                        }
                        className="h-4 w-4 cursor-pointer
                          accent-[#1F483A]
                          disabled:cursor-not-allowed
                          disabled:opacity-40"
                      />
                    </td>

                    {/* Email checkbox */}

                    <td className="py-5 text-center">
                      <input
                        type="checkbox"
                        aria-label={`${item.title} email notification`}
                        checked={
                          settings.emailNotifications &&
                          preferences[item.id].email
                        }
                        disabled={
                          !settings.emailNotifications
                        }
                        onChange={(event) =>
                          onNotificationChange(
                            item.id,
                            "email",
                            event.target.checked
                          )
                        }
                        className="h-4 w-4 cursor-pointer
                          accent-[#1F483A]
                          disabled:cursor-not-allowed
                          disabled:opacity-40"
                      />
                    </td>

                  </tr>
                );
              })}
            </tbody>

          </table>

        </div>

        <div
          className="mt-5 flex items-start gap-3
            rounded-xl bg-[#F8F9F7] p-4"
        >
          <Info
            size={18}
            className="shrink-0 text-[#1F483A]"
          />

          <p className="text-xs leading-relaxed text-gray-500">
            Disabling a notification channel temporarily
            disables its individual notifications.
            Your selected preferences are preserved.
            Enable All and Disable All change individual
            preferences without changing the master switches.
          </p>
        </div>

      </SettingsSection>

      {/* Report preferences */}

      <SettingsSection
        icon={ChartNoAxesCombined}
        title="Report Preferences"
        description="Configure how frequently you receive business reports."
      >

        <SettingsField
          label="Sales Report Frequency"
          name="salesReportFrequency"
          value={settings.salesReportFrequency}
          onChange={onChange}
          disabled={!reportsEnabled}
          options={[
            {
              label: "Daily Report",
              value: "daily",
            },
            {
              label: "Weekly Report",
              value: "weekly",
            },
            {
              label: "Monthly Report",
              value: "monthly",
            },
          ]}
          helperText={
            reportsEnabled
              ? "Choose how frequently sales reports should be delivered."
              : "Enable sales report notifications to configure report frequency."
          }

          error={errors.salesReportFrequency}
        />

      </SettingsSection>

      {/* Notification summary */}

      <SettingsSection
        icon={CheckCircle2}
        title="Notification Summary"
        description="Overview of your configured notification preferences."
      >

        <div className="grid gap-4 sm:grid-cols-2">

          <div
            className="rounded-xl border
              border-[#E2E7E2] bg-[#F8F9F7] p-5"
          >
            <Bell
              size={23}
              className="text-[#1F483A]"
            />

            <p
              className="mt-4 text-3xl font-semibold
                text-[#1D392F]"
            >
              {inAppCount}
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Active in-app notification types
            </p>
          </div>

          <div
            className="rounded-xl border
              border-[#E2E7E2] bg-[#F8F9F7] p-5"
          >
            <Mail
              size={23}
              className="text-[#1F483A]"
            />

            <p
              className="mt-4 text-3xl font-semibold
                text-[#1D392F]"
            >
              {emailCount}
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Active email notification types
            </p>
          </div>

        </div>

      </SettingsSection>

    </div>
  );
}

// ==========================================
// ADMIN SETTINGS PAGE
// ==========================================

// ==========================================
// ADMINISTRATOR SETTINGS PAGE
// ==========================================

export default function AdminSettings() {
  const navigate = useNavigate();

  const { clearSession } = useAuth();

  // ========================================
  // STATE MANAGEMENT
  // ========================================

  const [activeTab, setActiveTab] =
    useState("general");

  const [settings, setSettings] =
    useState(() => ({
      ...initialSettings,
    }));

  const [savedSettings, setSavedSettings] =
    useState(null);

  const [errors, setErrors] =
    useState({});

  const [isLoading, setIsLoading] =
    useState(true);

  const [isSaving, setIsSaving] =
    useState(false);

  const [loadError, setLoadError] =
    useState("");

  const [saveError, setSaveError] =
    useState("");

  const [retryCount, setRetryCount] =
    useState(0);

  const submittingRef = useRef(false);

  // ==========================================
  // NOTIFICATION PREFERENCES STATE
  // ==========================================

  const [
    savedNotificationSettings,
    setSavedNotificationSettings,
  ] = useState(null);

  const [
    isNotificationLoading,
    setIsNotificationLoading,
  ] = useState(true);

  const [
    isNotificationSaving,
    setIsNotificationSaving,
  ] = useState(false);

  const [
    notificationLoadError,
    setNotificationLoadError,
  ] = useState("");

  const [
    notificationSaveError,
    setNotificationSaveError,
  ] = useState("");

  const [
    notificationErrors,
    setNotificationErrors,
  ] = useState({});

  const [
    notificationRetryCount,
    setNotificationRetryCount,
  ] = useState(0);

  const notificationSubmittingRef =
    useRef(false);

  // ========================================
  // DETECT UNSAVED CHANGES
  // ========================================

  const isDirty =
    savedSettings !== null &&
    JSON.stringify(
      extractStoreSettings(settings)
    ) !== JSON.stringify(savedSettings);

  const isNotificationDirty =
    savedNotificationSettings !== null &&
    JSON.stringify(
      extractNotificationSettings(settings)
    ) !==
      JSON.stringify(savedNotificationSettings);

  const isAnySaving =
    isSaving || isNotificationSaving;

  const isNotificationTab =
    activeTab === "notifications";

// ==========================================
// VALIDATE NOTIFICATION PREFERENCES
// ==========================================

const validateNotificationSettings = () => {
  const nextErrors = {};

  if (
    typeof settings.inAppNotifications !==
    "boolean"
  ) {
    nextErrors.inAppNotifications =
      "Invalid in-app notification setting.";
  }

  if (
    typeof settings.emailNotifications !==
    "boolean"
  ) {
    nextErrors.emailNotifications =
      "Invalid email notification setting.";
  }

  if (
    !["daily", "weekly", "monthly"].includes(
      settings.salesReportFrequency
    )
  ) {
    nextErrors.salesReportFrequency =
      "Select a valid sales report frequency.";
  }

  for (const { id } of notificationTypes) {
    const preference =
      settings.notificationPreferences?.[id];

    if (
      !preference ||
      typeof preference.inApp !== "boolean" ||
      typeof preference.email !== "boolean"
    ) {
      nextErrors[
        `notificationPreferences.${id}`
      ] = "Invalid notification preference.";
    }
  }

  setNotificationErrors(nextErrors);

  return nextErrors;
};

  // ========================================
  // LOAD STORE SETTINGS
  // ========================================

  useEffect(() => {
    let active = true;

    const loadSettings = async () => {
      setIsLoading(true);
      setLoadError("");

      try {
        const response =
          await getStoreSettings();

        if (!active) {
          return;
        }

        const normalized =
          normalizeStoreSettings(
            response.settings
          );

        setSettings((previous) => ({
          ...previous,
          ...normalized,
        }));

        setSavedSettings(normalized);

        setErrors({});
      } catch (error) {
        if (!active) {
          return;
        }

        if (error.response?.status === 401) {
          clearSession();

          navigate("/login", {
            replace: true,
          });

          return;
        }

        setLoadError(
          error.response?.data?.message ||
            "Unable to retrieve store settings."
        );
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    loadSettings();

    return () => {
      active = false;
    };
  }, [retryCount, clearSession, navigate]);

  // ==========================================
// LOAD NOTIFICATION PREFERENCES
// ==========================================

useEffect(() => {
  let active = true;

  const loadNotificationPreferences =
    async () => {
      setIsNotificationLoading(true);

      setNotificationLoadError("");

      try {
        const response =
          await getNotificationPreferences();

        if (!active) {
          return;
        }

        const normalized =
          normalizeNotificationSettings(
            response.preferences
          );

        setSettings((previous) => ({
          ...previous,
          ...normalized,
        }));

        setSavedNotificationSettings(
          normalized
        );

        setNotificationErrors({});
      } catch (error) {
        if (!active) {
          return;
        }

        if (
          error.response?.status === 401
        ) {
          clearSession();

          navigate("/login", {
            replace: true,
          });

          return;
        }

        setNotificationLoadError(
          error.response?.data?.message ||
            "Unable to retrieve notification preferences."
        );
      } finally {
        if (active) {
          setIsNotificationLoading(false);
        }
      }
    };

  loadNotificationPreferences();

  return () => {
    active = false;
  };
}, [
  notificationRetryCount,
  clearSession,
  navigate,
]);

// ==========================================
// SAVE NOTIFICATION PREFERENCES
// ==========================================

const handleSaveNotifications = async () => {
  if (
    notificationSubmittingRef.current ||
    submittingRef.current ||
    !isNotificationDirty ||
    !savedNotificationSettings
  ) {
    return;
  }

  const validationErrors =
    validateNotificationSettings();

  if (
    Object.keys(validationErrors).length > 0
  ) {
    setNotificationSaveError(
      "Please correct the notification preferences."
    );

    toast.error(
      "Please correct the highlighted fields."
    );

    return;
  }

  notificationSubmittingRef.current = true;

  setIsNotificationSaving(true);

  setNotificationSaveError("");

  try {
    const currentPreferences =
      extractNotificationSettings(settings);

    const payload =
      createNotificationPayload(
        currentPreferences,
        savedNotificationSettings
      );

    if (
      Object.keys(payload).length === 0
    ) {
      return;
    }

    const response =
      await updateNotificationPreferences(
        payload
      );

    const normalized =
      normalizeNotificationSettings(
        response.preferences
      );

    // UPDATE EDITABLE NOTIFICATION VALUES

    setSettings((previous) => ({
      ...previous,
      ...normalized,
    }));

    // UPDATE LAST SAVED PREFERENCES

    setSavedNotificationSettings(
      normalized
    );

    setNotificationErrors({});

    toast.success(
      response.message ||
        "Notification preferences updated successfully."
    );
  } catch (error) {
    if (
      error.response?.status === 401
    ) {
      clearSession();

      navigate("/login", {
        replace: true,
      });

      return;
    }

    const fieldErrors =
      getApiFieldErrors(error);

    setNotificationErrors(fieldErrors);

    const message =
      error.response?.data?.message ||
      "Unable to save notification preferences.";

    setNotificationSaveError(message);

    toast.error(message);
  } finally {
    notificationSubmittingRef.current =
      false;

    setIsNotificationSaving(false);
  }
};
  // ========================================
  // HANDLE TEXT INPUTS
  // ========================================

 const handleChange = (event) => {
  if (
    submittingRef.current ||
    notificationSubmittingRef.current
  ) {
    return;
  }

  const { name, value } = event.target;

  setSettings((previous) => ({
    ...previous,
    [name]: value,
  }));

  if (name === "salesReportFrequency") {
    setNotificationErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setNotificationSaveError("");
  } else {
    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setSaveError("");
  }
};

  // ========================================
  // HANDLE TOGGLE SWITCHES
  // ========================================

  const handleToggle = (name, value) => {
  if (
  submittingRef.current ||
  notificationSubmittingRef.current
) {
  return;
}

if (
  name === "inAppNotifications" ||
  name === "emailNotifications"
) {
  setSettings((previous) => ({
    ...previous,
    [name]: value,
  }));

  setNotificationSaveError("");

  setNotificationErrors({});

  return;
}
  setSettings((previous) => {
    const updated = {
      ...previous,
      [name]: value,
    };

    // RESTORE VALID VALUES WHEN
    // DISABLING DELIVERY

    if (
      name === "deliveryEnabled" &&
      !value
    ) {
      updated.deliveryCharge =
        savedSettings?.deliveryCharge ??
        initialStoreSettings.deliveryCharge;

      updated.estimatedDeliveryDays =
        savedSettings?.estimatedDeliveryDays ??
        initialStoreSettings.estimatedDeliveryDays;

      updated.freeDeliveryThreshold =
        savedSettings?.freeDeliveryThreshold ??
        initialStoreSettings.freeDeliveryThreshold;
    }

    // RESTORE VALID THRESHOLD WHEN
    // DISABLING FREE DELIVERY

    if (
      name === "freeDeliveryEnabled" &&
      !value
    ) {
      updated.freeDeliveryThreshold =
        savedSettings?.freeDeliveryThreshold ??
        initialStoreSettings.freeDeliveryThreshold;
    }

    return updated;
  });

  setErrors((previous) => {
    const updatedErrors = {
      ...previous,
      [name]: "",
    };

    if (
      name === "deliveryEnabled" &&
      !value
    ) {
      delete updatedErrors.deliveryCharge;
      delete updatedErrors.estimatedDeliveryDays;
      delete updatedErrors.freeDeliveryThreshold;
    }

    if (
      name === "freeDeliveryEnabled" &&
      !value
    ) {
      delete updatedErrors.freeDeliveryThreshold;
    }

    return updatedErrors;
  });

  setSaveError("");
};

  // ========================================
  // NOTIFICATION UI HANDLERS
  // ========================================

  // ==========================================
// UPDATE INDIVIDUAL NOTIFICATION EVENT
// ==========================================

const handleNotificationChange = (
  notificationId,
  channel,
  value
) => {
  if (
    submittingRef.current ||
    notificationSubmittingRef.current
  ) {
    return;
  }

  setSettings((previous) => ({
    ...previous,

    notificationPreferences: {
      ...previous.notificationPreferences,

      [notificationId]: {
        ...previous.notificationPreferences[
          notificationId
        ],

        [channel]: value,
      },
    },
  }));

  setNotificationSaveError("");

  setNotificationErrors({});
};

  // ==========================================
// ENABLE OR DISABLE ALL EVENT PREFERENCES
// ==========================================

const handleBulkNotificationChange = (
  value
) => {
  if (
    submittingRef.current ||
    notificationSubmittingRef.current
  ) {
    return;
  }

  setSettings((previous) => ({
    ...previous,

    notificationPreferences:
      Object.fromEntries(
        notificationTypes.map(({ id }) => [
          id,
          {
            inApp: value,
            email: value,
          },
        ])
      ),
  }));

  setNotificationSaveError("");

  setNotificationErrors({});
};


  // ========================================
  // VALIDATE STORE SETTINGS
  // ========================================

  const validateSettings = () => {
    const nextErrors = {};

    // GENERAL SETTINGS

    if (!settings.storeName.trim()) {
      nextErrors.storeName =
        "Store name is required.";
    } else if (
      settings.storeName.trim().length < 2
    ) {
      nextErrors.storeName =
        "Store name must contain at least 2 characters.";
    } else if (
      settings.storeName.trim().length > 100
    ) {
      nextErrors.storeName =
        "Store name cannot exceed 100 characters.";
    }

    if (
      settings.storeDescription.length > 500
    ) {
      nextErrors.storeDescription =
        "Store description cannot exceed 500 characters.";
    }

    if (settings.website.trim()) {
      try {
        const website = new URL(
          settings.website.trim()
        );

        if (
          !["http:", "https:"].includes(
            website.protocol
          )
        ) {
          throw new Error("Invalid protocol");
        }

        if (settings.website.length > 2048) {
          nextErrors.website =
            "Website URL is too long.";
        }
      } catch {
        nextErrors.website =
          "Enter a valid website URL using HTTP or HTTPS.";
      }
    }

    // CONTACT SETTINGS

    if (settings.businessEmail.trim()) {
      const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (
        !emailPattern.test(
          settings.businessEmail.trim()
        ) ||
        settings.businessEmail.length > 254
      ) {
        nextErrors.businessEmail =
          "Enter a valid business email address.";
      }
    }

    if (settings.businessPhone.trim()) {
      const normalizedPhone =
        settings.businessPhone.replace(
          /[\s()-]/g,
          ""
        );

      const phonePattern =
        /^\+?[0-9]{7,15}$/;

      if (
        !phonePattern.test(normalizedPhone) ||
        settings.businessPhone.length > 30
      ) {
        nextErrors.businessPhone =
          "Enter a valid business phone number.";
      }
    }

    if (
      settings.businessAddress.length > 500
    ) {
      nextErrors.businessAddress =
        "Business address cannot exceed 500 characters.";
    }

    if (settings.city.length > 100) {
      nextErrors.city =
        "City cannot exceed 100 characters.";
    }

    // REGIONAL SETTINGS

    if (
      !["LKR", "USD", "GBP", "EUR"].includes(
        settings.currency
      )
    ) {
      nextErrors.currency =
        "Select a supported currency.";
    }

    if (
      ![
        "Asia/Colombo",
        "Asia/Kolkata",
        "UTC",
        "Europe/London",
      ].includes(settings.timezone)
    ) {
      nextErrors.timezone =
        "Select a supported timezone.";
    }

    if (
      !["en", "si", "ta"].includes(
        settings.language
      )
    ) {
      nextErrors.language =
        "Select a supported language.";
    }

    // DELIVERY SETTINGS

    const deliveryCharge = Number(
      settings.deliveryCharge
    );

    if (
      String(settings.deliveryCharge).trim() === "" ||
      !Number.isFinite(deliveryCharge) ||
      deliveryCharge < 0
    ) {
      nextErrors.deliveryCharge =
        "Enter a valid delivery charge of zero or greater.";
    }

    const freeDeliveryThreshold = Number(
      settings.freeDeliveryThreshold
    );

    if (
      String(settings.freeDeliveryThreshold)
        .trim() === "" ||
      !Number.isFinite(
        freeDeliveryThreshold
      ) ||
      freeDeliveryThreshold < 0
    ) {
      nextErrors.freeDeliveryThreshold =
        "Enter a valid free delivery threshold.";
    }

    const estimatedDeliveryDays = Number(
      settings.estimatedDeliveryDays
    );

    if (
      String(settings.estimatedDeliveryDays)
        .trim() === "" ||
      !Number.isInteger(
        estimatedDeliveryDays
      ) ||
      estimatedDeliveryDays < 1 ||
      estimatedDeliveryDays > 365
    ) {
      nextErrors.estimatedDeliveryDays =
        "Estimated delivery days must be between 1 and 365.";
    }

    // OPERATION SETTINGS

    if (
      settings.maintenanceMode &&
      !settings.maintenanceMessage.trim()
    ) {
      nextErrors.maintenanceMessage =
        "Maintenance message is required.";
    }

    if (
      settings.maintenanceMessage.length > 500
    ) {
      nextErrors.maintenanceMessage =
        "Maintenance message cannot exceed 500 characters.";
    }

    setErrors(nextErrors);

    return nextErrors;
  };

  // ========================================
  // FIND TAB CONTAINING VALIDATION ERRORS
  // ========================================

  const findErrorTab = (
    validationErrors
  ) => {
    const tabFields = {
      general: [
        "storeName",
        "storeDescription",
        "website",
      ],

      contact: [
        "businessEmail",
        "businessPhone",
        "businessAddress",
        "city",
        "country",
      ],

      regional: [
        "currency",
        "timezone",
        "language",
      ],

      delivery: [
        "deliveryCharge",
        "freeDeliveryThreshold",
        "estimatedDeliveryDays",
      ],

      operations: [
        "maintenanceMessage",
      ],
    };

    return Object.keys(tabFields).find(
      (tab) =>
        tabFields[tab].some(
          (field) =>
            Boolean(validationErrors[field])
        )
    );
  };

  // ========================================
  // SAVE STORE SETTINGS
  // ========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

     if (isNotificationTab) {
    await handleSaveNotifications();
    return;
  }

  // SAVE STORE SETTINGS

  if (
    submittingRef.current ||
    notificationSubmittingRef.current ||
    !isDirty ||
    !savedSettings
  ) {
    return;
  }

    if (
      submittingRef.current ||
      isNotificationTab ||
      !isDirty ||
      !savedSettings
    ) {
      return;
    }

    const validationErrors =
      validateSettings();

    if (
      Object.keys(validationErrors).length > 0
    ) {
      const errorTab =
        findErrorTab(validationErrors);

      if (errorTab) {
        setActiveTab(errorTab);
      }

      toast.error(
        "Please correct the highlighted fields."
      );

      return;
    }

    submittingRef.current = true;

    setIsSaving(true);
    setSaveError("");

    try {
      const payload =
        createStoreSettingsPayload(settings);

      // SEND ONLY CHANGED STORE FIELDS

      const changedFields =
        Object.fromEntries(
          Object.entries(payload).filter(
            ([key]) =>
              settings[key] !==
              savedSettings[key]
          )
        );

      if (
        Object.keys(changedFields).length === 0
      ) {
        return;
      }

      const response =
        await updateStoreSettings(
          changedFields
        );

      const normalized =
        normalizeStoreSettings(
          response.settings
        );

      setSettings((previous) => ({
        ...previous,
        ...normalized,
      }));

      setSavedSettings(normalized);

      setErrors({});

      toast.success(
        response.message ||
          "Store settings updated successfully."
      );
    } catch (error) {
      if (error.response?.status === 401) {
        clearSession();

        navigate("/login", {
          replace: true,
        });

        return;
      }

      const fieldErrors =
        getApiFieldErrors(error);

      setErrors(fieldErrors);

      const errorTab =
        findErrorTab(fieldErrors);

      if (errorTab) {
        setActiveTab(errorTab);
      }

      const message =
        error.response?.data?.message ||
        "Unable to save store settings.";

      setSaveError(message);

      toast.error(message);
    } finally {
      submittingRef.current = false;

      setIsSaving(false);
    }
  };

  // ========================================
  // RESET UNSAVED STORE CHANGES
  // ========================================

  const handleReset = () => {
    if (
      submittingRef.current ||
      !savedSettings
    ) {
      return;
    }

    setSettings((previous) => ({
      ...previous,
      ...savedSettings,
    }));

    setErrors({});
    setSaveError("");

    toast.success(
      "Unsaved store changes discarded."
    );
  };

  // ========================================
  // RESTORE DEFAULT STORE SETTINGS
  // ========================================

  const handleRestoreDefaults = () => {
    if (submittingRef.current) return;

    setSettings((previous) => ({
      ...previous,
      ...initialStoreSettings,
    }));

    setErrors({});
    setSaveError("");

    toast.success(
      "Default values restored to the form. Save settings to apply them."
    );
  };

  // ========================================
  // RESET NOTIFICATION PREVIEW
  // ========================================

  // ==========================================
// RESET UNSAVED NOTIFICATION CHANGES
// ==========================================

const handleResetNotifications = () => {
  if (
    notificationSubmittingRef.current ||
    submittingRef.current ||
    !savedNotificationSettings
  ) {
    return;
  }

  setSettings((previous) => ({
    ...previous,
    ...normalizeNotificationSettings(
      savedNotificationSettings
    ),
  }));

  setNotificationErrors({});

  setNotificationSaveError("");

  toast.success(
    "Unsaved notification changes discarded."
  );
};

// ==========================================
// RESTORE DEFAULT NOTIFICATION PREFERENCES
// ==========================================

const handleRestoreNotificationDefaults =
  () => {
    if (
      notificationSubmittingRef.current ||
      submittingRef.current
    ) {
      return;
    }

    setSettings((previous) => ({
      ...previous,
      ...normalizeNotificationSettings(
        initialNotificationSettings
      ),
    }));

    setNotificationErrors({});

    setNotificationSaveError("");

    toast.success(
      "Default notification preferences restored. Save to apply them."
    );
  };

  const handleRetryNotifications = () => {
  setNotificationRetryCount(
    (previous) => previous + 1
  );
};

  // ========================================
  // RETRY FAILED REQUEST
  // ========================================

  const handleRetry = () => {
    setRetryCount(
      (previous) => previous + 1
    );
  };

  // ========================================
  // SETTINGS SECTION PROPS
  // ========================================

  const sectionProps = {
    settings,
    errors,

    onChange: handleChange,

    onToggle: handleToggle,

    onNotificationChange:
      handleNotificationChange,

    onBulkNotificationChange:
      handleBulkNotificationChange,
  };

  // ========================================
  // RENDER ACTIVE SETTINGS TAB
  // ========================================

  const renderSection = () => {
    switch (activeTab) {
      case "general":
        return (
          <GeneralSettings
            {...sectionProps}
          />
        );

      case "contact":
        return (
          <ContactSettings
            {...sectionProps}
          />
        );

      case "regional":
        return (
          <RegionalSettings
            {...sectionProps}
          />
        );

      case "delivery":
        return (
          <DeliverySettings
            {...sectionProps}
          />
        );

      case "operations":
        return (
          <OperationSettings
            {...sectionProps}
          />
        );

      case "notifications":
  // LOADING NOTIFICATION PREFERENCES

  if (isNotificationLoading) {
    return (
      <div
        role="status"
        className="flex min-h-[300px]
          flex-col items-center
          justify-center gap-4
          rounded-2xl border
          border-[#E2E7E2] bg-white p-8"
      >
        <LoaderCircle
          size={32}
          className="animate-spin
            text-[#1F483A]"
        />

        <p className="text-sm text-[#737D76]">
          Loading notification preferences...
        </p>
      </div>
    );
  }

  // NOTIFICATION LOADING ERROR

  if (
    notificationLoadError ||
    !savedNotificationSettings
  ) {
    return (
      <div
        className="rounded-2xl border
          border-[#E2E7E2] bg-white
          p-8 text-center"
      >
        <div
          className="mx-auto mb-4 flex
            h-14 w-14 items-center
            justify-center rounded-full
            bg-red-50 text-red-500"
        >
          <AlertCircle size={26} />
        </div>

        <h3
          className="font-semibold
            text-[#1D392F]"
        >
          Unable to Load Preferences
        </h3>

        <p
          role="alert"
          className="mt-2 text-sm
            text-[#737D76]"
        >
          {notificationLoadError ||
            "Notification preferences are unavailable."}
        </p>

        <button
          type="button"
          onClick={
            handleRetryNotifications
          }
          className="mt-5 inline-flex
            items-center gap-2 rounded-xl
            bg-[#1F483A] px-5 py-2.5
            text-sm font-medium text-white
            hover:bg-[#17392E]"
        >
          <RefreshCw size={16} />

          Try Again
        </button>
      </div>
    );
  }

  // NOTIFICATION PREFERENCES UI

  return (
    <NotificationSettings
      {...sectionProps}
      errors={notificationErrors}
    />
  );

      default:
        return (
          <GeneralSettings
            {...sectionProps}
          />
        );
    }
  };

  // ========================================
  // LOADING STATE
  // ========================================

  if (isLoading) {
    return (
      <div
        role="status"
        className="flex min-h-[60vh]
          flex-col items-center
          justify-center gap-4"
      >
        <LoaderCircle
          size={36}
          className="animate-spin
            text-[#1F483A]"
        />

        <p className="text-sm text-[#737D76]">
          Loading store settings...
        </p>
      </div>
    );
  }

  // ========================================
  // LOADING ERROR STATE
  // ========================================

  if (loadError || !savedSettings) {
    return (
      <div
        className="flex min-h-[60vh]
          items-center justify-center p-4"
      >
        <div
          className="w-full max-w-md
            rounded-2xl border
            border-[#E2E7E2] bg-white
            p-8 text-center"
        >
          <div
            className="mx-auto mb-4
              flex h-14 w-14 items-center
              justify-center rounded-full
              bg-red-50 text-red-500"
          >
            <AlertCircle size={28} />
          </div>

          <h2
            className="text-lg font-semibold
              text-[#1D392F]"
          >
            Unable to Load Settings
          </h2>

          <p
            role="alert"
            className="mt-2 text-sm
              text-[#737D76]"
          >
            {loadError ||
              "Store settings are unavailable."}
          </p>

          <button
            type="button"
            onClick={handleRetry}
            className="mt-6 inline-flex
              items-center gap-2 rounded-xl
              bg-[#1F483A] px-5 py-3
              text-sm font-medium
              text-white hover:bg-[#17392E]"
          >
            <RefreshCw size={16} />

            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ========================================
  // MAIN SETTINGS PAGE
  // ========================================

  return (
    <div className="space-y-6">
      {/* PAGE HEADING */}

      <div>
        <p
          className="mb-2 text-xs
            font-semibold uppercase
            tracking-wider text-[#737D76]"
        >
          Store Management
        </p>

        <h1
          className="text-2xl font-semibold
            text-[#1D392F] sm:text-3xl"
        >
          Store Settings
        </h1>

        <p
          className="mt-2 text-sm
            text-[#737D76]"
        >
          Manage your store configuration,
          delivery preferences and
          operational settings.
        </p>
      </div>

      {/* STORE BANNER */}

      <div
        className="relative overflow-hidden
          rounded-2xl bg-[#1F483A]
          p-6 text-white sm:p-8"
      >
        <div
          className="pointer-events-none
            absolute -right-16 -top-16
            h-56 w-56 rounded-full
            bg-white/5"
        />

        <div
          className="relative flex
            items-center gap-4"
        >
          <div
            className="flex h-16 w-16
              shrink-0 items-center
              justify-center rounded-2xl
              bg-white/10"
          >
            <Store size={30} />
          </div>

          <div>
            <p
              className="text-xs uppercase
                tracking-wider text-white/60"
            >
              Your Store
            </p>

            <h2
              className="mt-1 text-xl
                font-semibold sm:text-2xl"
            >
              {savedSettings.storeName}
            </h2>

            <p
              className="mt-2 text-sm
                text-white/70"
            >
              Manage your business
              configuration in one place.
            </p>
          </div>
        </div>
      </div>

      {/* SETTINGS TABS */}

      <nav
        aria-label="Settings sections"
        className="flex gap-2
          overflow-x-auto rounded-2xl
          border border-[#E2E7E2]
          bg-white p-2"
      >
        {settingsTabs.map((tab) => {
          const Icon = tab.icon;

          const isActive =
            activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              disabled={isAnySaving}
              aria-pressed={isActive}
              onClick={() =>
                setActiveTab(tab.id)
              }
              className={`flex shrink-0
                items-center gap-2
                rounded-xl px-4 py-3
                text-sm font-medium
                transition
                disabled:opacity-60
                ${
                  isActive
                    ? "bg-[#1F483A] text-white"
                    : "text-[#737D76] hover:bg-[#E8EEE5] hover:text-[#1F483A]"
                }`}
            >
              <Icon size={17} />

              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* NOTIFICATION INFORMATION */}

{isNotificationTab &&
  savedNotificationSettings &&
  !notificationLoadError &&
  !isNotificationLoading && (
    <div
      className="flex items-start gap-3
        rounded-xl border
        border-[#DCE5DA] bg-[#F0F5EF]
        p-4 text-sm text-[#1F483A]"
    >
      <Info
        size={20}
        className="shrink-0"
      />

      <div>
        <p className="font-medium">
          Personal Notification Preferences
        </p>

        <p className="mt-1 leading-relaxed">
          These preferences apply to your
          administrator account only.
          Changes are saved when you click
          Save Preferences.
        </p>
      </div>
    </div>
  )}

  {/* NOTIFICATION SAVE ERROR */}

{isNotificationTab &&
  notificationSaveError && (
    <div
      role="alert"
      className="flex items-start gap-3
        rounded-xl border border-red-200
        bg-red-50 p-4 text-sm
        text-red-700"
    >
      <AlertCircle
        size={20}
        className="shrink-0"
      />

      <div>
        <p className="font-medium">
          Unable to Save Preferences
        </p>

        <p className="mt-1">
          {notificationSaveError}
        </p>

        {Object.values(
          notificationErrors
        )
          .filter(Boolean)
          .map((message, index) => (
            <p
              key={index}
              className="mt-1"
            >
              {message}
            </p>
          ))}
      </div>
    </div>
  )}

      {/* SAVE ERROR */}

      {saveError && !isNotificationTab && (
        <div
          role="alert"
          className="flex items-start
            gap-3 rounded-xl border
            border-red-200 bg-red-50
            p-4 text-sm text-red-700"
        >
          <AlertCircle
            size={20}
            className="shrink-0"
          />

          <div>
            <p className="font-medium">
              Unable to Save Settings
            </p>

            <p className="mt-1">
              {saveError}
            </p>
          </div>
        </div>
      )}

      {/* SETTINGS FORM */}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-6"
      >
       <fieldset
  disabled={isAnySaving}
  className="min-w-0 space-y-6"
>
  {renderSection()}
</fieldset>

        {/* STORE SETTINGS ACTIONS */}

        {!isNotificationTab && (
          <div
            className="flex flex-wrap
              items-center justify-between
              gap-4 rounded-2xl border
              border-[#E2E7E2] bg-white p-5"
          >
            {/* SAVE STATUS */}

            <div
              className="flex items-center
                gap-2"
            >
              {isSaving ? (
                <>
                  <LoaderCircle
                    size={18}
                    className="animate-spin
                      text-[#1F483A]"
                  />

                  <span
                    className="text-sm
                      text-[#737D76]"
                  >
                    Saving settings...
                  </span>
                </>
              ) : isDirty ? (
                <>
                  <span
                    className="h-2.5 w-2.5
                      rounded-full bg-amber-500"
                  />

                  <span
                    className="text-sm
                      font-medium text-amber-700"
                  >
                    Unsaved changes
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle2
                    size={18}
                    className="text-green-600"
                  />

                  <span
                    className="text-sm
                      text-green-700"
                  >
                    All changes saved
                  </span>
                </>
              )}
            </div>

            {/* ACTION BUTTONS */}

            <div
              className="flex flex-wrap
                items-center gap-3"
            >
              <button
                type="button"
                onClick={handleReset}
                disabled={
                  !isDirty || isSaving
                }
                className="inline-flex
                  items-center gap-2
                  rounded-xl border
                  border-[#DCDDD7]
                  px-5 py-2.5 text-sm
                  font-medium
                  text-[#737D76]
                  hover:bg-gray-50
                  disabled:cursor-not-allowed
                  disabled:opacity-50"
              >
                <RotateCcw size={16} />

                Reset Changes
              </button>

              <button
                type="submit"
                disabled={
                  !isDirty || isSaving
                }
                className="inline-flex
                  items-center justify-center
                  gap-2 rounded-xl
                  bg-[#1F483A] px-5 py-2.5
                  text-sm font-medium
                  text-white transition
                  hover:bg-[#17392E]
                  disabled:cursor-not-allowed
                  disabled:opacity-50"
              >
                {isSaving ? (
                  <LoaderCircle
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <Save size={17} />
                )}

                {isSaving
                  ? "Saving..."
                  : "Save Settings"}
              </button>
            </div>
          </div>
        )}

        {/* NOTIFICATION PREFERENCES ACTIONS */}

{isNotificationTab &&
  savedNotificationSettings &&
  !isNotificationLoading &&
  !notificationLoadError && (
    <div
      className="flex flex-wrap
        items-center justify-between
        gap-4 rounded-2xl border
        border-[#E2E7E2] bg-white p-5"
    >
      {/* SAVE STATUS */}

      <div
        role="status"
        className="flex items-center gap-2"
      >
        {isNotificationSaving ? (
          <>
            <LoaderCircle
              size={18}
              className="animate-spin
                text-[#1F483A]"
            />

            <span
              className="text-sm
                text-[#737D76]"
            >
              Saving preferences...
            </span>
          </>
        ) : isNotificationDirty ? (
          <>
            <span
              className="h-2.5 w-2.5
                rounded-full bg-amber-500"
            />

            <span
              className="text-sm
                font-medium text-amber-700"
            >
              Unsaved changes
            </span>
          </>
        ) : (
          <>
            <CheckCircle2
              size={18}
              className="text-green-600"
            />

            <span
              className="text-sm
                text-green-700"
            >
              All preferences saved
            </span>
          </>
        )}
      </div>

      {/* ACTION BUTTONS */}

      <div
        className="flex flex-wrap
          items-center gap-3"
      >
        <button
          type="button"
          onClick={
            handleResetNotifications
          }
          disabled={
            !isNotificationDirty ||
            isAnySaving
          }
          className="inline-flex
            items-center gap-2
            rounded-xl border
            border-[#DCDDD7]
            px-5 py-2.5 text-sm
            font-medium text-[#737D76]
            hover:bg-gray-50
            disabled:cursor-not-allowed
            disabled:opacity-50"
        >
          <RotateCcw size={16} />

          Reset Changes
        </button>

        <button
          type="submit"
          disabled={
            !isNotificationDirty ||
            isAnySaving
          }
          className="inline-flex
            items-center justify-center
            gap-2 rounded-xl
            bg-[#1F483A]
            px-5 py-2.5 text-sm
            font-medium text-white
            transition
            hover:bg-[#17392E]
            disabled:cursor-not-allowed
            disabled:opacity-50"
        >
          {isNotificationSaving ? (
            <LoaderCircle
              size={17}
              className="animate-spin"
            />
          ) : (
            <Save size={17} />
          )}

          {isNotificationSaving
            ? "Saving..."
            : "Save Preferences"}
        </button>
      </div>
    </div>
  )}

      {/* RESTORE DEFAULT SETTINGS */}

      {!isNotificationTab && (
        <section
          className="rounded-2xl border
            border-[#E2E7E2] bg-white p-5"
        >
          <div
            className="flex flex-wrap
              items-center justify-between
              gap-4"
          >
            <div>
              <h3
                className="font-semibold
                  text-[#1D392F]"
              >
                Restore Default Settings
              </h3>

              <p
                className="mt-1 text-sm
                  text-[#737D76]"
              >
                Restore the original store
                configuration. Changes will
                only be applied after saving.
              </p>
            </div>

            <button
              type="button"
              disabled={isSaving}
              onClick={
                handleRestoreDefaults
              }
              className="inline-flex
                items-center gap-2
                rounded-xl border
                border-amber-200
                bg-amber-50 px-4 py-2.5
                text-sm font-medium
                text-amber-700
                hover:bg-amber-100
                disabled:opacity-50"
            >
              <RotateCcw size={16} />

              Restore Defaults
            </button>
          </div>
        </section>
      )}

      {/* RESTORE DEFAULT NOTIFICATION PREFERENCES */}

      {isNotificationTab &&
        savedNotificationSettings &&
        !isNotificationLoading &&
        !notificationLoadError && (
          <section
            className="rounded-2xl border
              border-[#E2E7E2] bg-white p-5"
          >
            <div
              className="flex flex-wrap
                items-center justify-between
                gap-4"
            >
              <div>
                <h3
                  className="font-semibold
                    text-[#1D392F]"
                >
                  Restore Default Preferences
                </h3>

                <p
                  className="mt-1 text-sm
                    text-[#737D76]"
                >
                  Restore the original notification
                  configuration for your account.
                  Save preferences to apply the
                  changes.
                </p>
              </div>

              <button
                type="button"
                disabled={isAnySaving}
                onClick={
                  handleRestoreNotificationDefaults
                }
                className="inline-flex
                  items-center gap-2 rounded-xl
                  border border-amber-200
                  bg-amber-50 px-4 py-2.5
                  text-sm font-medium
                  text-amber-700
                  hover:bg-amber-100
                  disabled:opacity-50"
              >
                <RotateCcw size={16} />

                Restore Defaults
              </button>
            </div>
          </section>
        )}
      </form>
    </div>
  );
}