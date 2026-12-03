import { useState } from "react";
import {
  Store,
  Mail,
  Globe,
  Truck,
  Settings,
  Save,
  RotateCcw,
  Info,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";

import toast from "react-hot-toast";

// ==========================================
// INITIAL STORE SETTINGS
// ==========================================

const initialSettings = {
  // General information
  storeName: "VELORA Furniture & Living",
  storeDescription:
    "Modern furniture for beautiful living spaces.",
  website: "",

  // Contact information
  businessEmail: "",
  businessPhone: "",
  businessAddress: "",
  city: "",
  country: "Sri Lanka",

  // Regional settings
  currency: "LKR",
  timezone: "Asia/Colombo",
  language: "en",

  // Delivery settings
  deliveryEnabled: true,
  deliveryCharge: "1500",
  freeDeliveryEnabled: false,
  freeDeliveryThreshold: "100000",
  estimatedDeliveryDays: "5",

  // Store operations
  storeActive: true,
  maintenanceMode: false,
  maintenanceMessage:
    "Our store is temporarily unavailable. Please check back soon.",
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
    id: "operations",
    label: "Operations",
    icon: Settings,
  },
];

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
// ADMIN SETTINGS PAGE
// ==========================================

export default function AdminSettings() {
  const [activeTab, setActiveTab] =
    useState("general");

  const [settings, setSettings] =
    useState({ ...initialSettings });

  const [errors, setErrors] = useState({});

  const [previewSettings, setPreviewSettings] =
    useState(null);

  const isDirty =
    JSON.stringify(settings) !==
    JSON.stringify(
      previewSettings || initialSettings
    );

  // ========================================
  // INPUT CHANGE
  // ========================================

  function handleChange(event) {
    const { name, value } = event.target;

    setSettings((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  }

  // ========================================
  // TOGGLE CHANGE
  // ========================================

  function handleToggle(name, value) {
    setSettings((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors({});
  }

  // ========================================
  // FORM VALIDATION
  // ========================================

  function validateSettings() {
    const newErrors = {};

    // General information

    const storeName = settings.storeName.trim();

    if (!storeName) {
      newErrors.storeName =
        "Store name is required.";
    } else if (
      storeName.length < 2 ||
      storeName.length > 100
    ) {
      newErrors.storeName =
        "Store name must contain 2–100 characters.";
    }

    if (settings.storeDescription.length > 500) {
      newErrors.storeDescription =
        "Description cannot exceed 500 characters.";
    }

    if (settings.website.trim()) {
      try {
        const url = new URL(
          settings.website.trim()
        );

        if (
          !["http:", "https:"].includes(
            url.protocol
          )
        ) {
          throw new Error("Invalid protocol");
        }
      } catch {
        newErrors.website =
          "Enter a valid HTTP or HTTPS website URL.";
      }
    }

    // Contact information

    if (
      settings.businessEmail.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        settings.businessEmail.trim()
      )
    ) {
      newErrors.businessEmail =
        "Enter a valid business email.";
    }

    if (settings.businessPhone.trim()) {
      const phone = settings.businessPhone
        .trim()
        .replace(/[\s()-]/g, "");

      if (!/^\+?[0-9]{7,15}$/.test(phone)) {
        newErrors.businessPhone =
          "Enter a valid business phone number.";
      }
    }

    // Delivery settings

    if (settings.deliveryEnabled) {
      const charge = Number(
        settings.deliveryCharge
      );

      const days = Number(
        settings.estimatedDeliveryDays
      );

      if (
        settings.deliveryCharge.trim() === "" ||
        !Number.isFinite(charge) ||
        charge < 0
      ) {
        newErrors.deliveryCharge =
          "Enter a valid non-negative delivery charge.";
      }

      if (
        !Number.isInteger(days) ||
        days < 1
      ) {
        newErrors.estimatedDeliveryDays =
          "Enter a whole number of at least 1 day.";
      }

      if (settings.freeDeliveryEnabled) {
        const threshold = Number(
          settings.freeDeliveryThreshold
        );

        if (
          settings.freeDeliveryThreshold.trim() === "" ||
          !Number.isFinite(threshold) ||
          threshold < 0
        ) {
          newErrors.freeDeliveryThreshold =
            "Enter a valid minimum order amount.";
        }
      }
    }

    // Maintenance settings

    if (
      settings.maintenanceMode &&
      !settings.maintenanceMessage.trim()
    ) {
      newErrors.maintenanceMessage =
        "Maintenance message is required.";
    }

    setErrors(newErrors);

    return newErrors;
  }

  // ========================================
  // FIND FIRST INVALID SECTION
  // ========================================

  function findErrorTab(validationErrors) {
    const fieldsByTab = {
      general: [
        "storeName",
        "storeDescription",
        "website",
      ],
      contact: [
        "businessEmail",
        "businessPhone",
      ],
      delivery: [
        "deliveryCharge",
        "estimatedDeliveryDays",
        "freeDeliveryThreshold",
      ],
      operations: [
        "maintenanceMessage",
      ],
    };

    return Object.keys(fieldsByTab).find(
      (tab) =>
        fieldsByTab[tab].some(
          (field) => validationErrors[field]
        )
    );
  }

  // ========================================
  // PREVIEW SETTINGS
  // ========================================

  function handleSubmit(event) {
    event.preventDefault();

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

    setPreviewSettings({ ...settings });

    toast.success(
      "Settings preview updated. No database changes were made."
    );
  }

  // ========================================
  // RESET CHANGES
  // ========================================

  function handleReset() {
    setSettings({
      ...(previewSettings || initialSettings),
    });

    setErrors({});

    toast.success("Unsaved changes discarded.");
  }

  function handleRestoreDefaults() {
    setSettings({ ...initialSettings });
    setPreviewSettings(null);
    setErrors({});

    toast.success(
      "Default preview settings restored."
    );
  }

  // ========================================
  // RENDER ACTIVE SECTION
  // ========================================

  const sectionProps = {
    settings,
    errors,
    onChange: handleChange,
    onToggle: handleToggle,
  };

  function renderSection() {
    switch (activeTab) {
      case "general":
        return (
          <GeneralSettings {...sectionProps} />
        );

      case "contact":
        return (
          <ContactSettings {...sectionProps} />
        );

      case "regional":
        return (
          <RegionalSettings {...sectionProps} />
        );

      case "delivery":
        return (
          <DeliverySettings {...sectionProps} />
        );

      case "operations":
        return (
          <OperationSettings {...sectionProps} />
        );

      default:
        return (
          <GeneralSettings {...sectionProps} />
        );
    }
  }

  // ========================================
  // PAGE UI
  // ========================================

  return (
    <div className="space-y-6">
      {/* Page heading */}

      <div>
        <p
          className="text-xs font-semibold uppercase
            tracking-[0.18em] text-[#547E6B]"
        >
          Store Management
        </p>

        <h1
          className="mt-2 text-3xl font-semibold
            text-[#1D392F] sm:text-4xl"
        >
          Store Settings
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Manage your business information,
          delivery options and store preferences.
        </p>
      </div>

      {/* Store banner */}

      <section
        className="relative overflow-hidden
          rounded-2xl bg-[#1F483A]
          p-6 text-white sm:p-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute
            -right-20 -top-32 h-80 w-80
            rounded-full border border-white/10"
        />

        <div
          className="relative flex flex-col gap-4
            sm:flex-row sm:items-center"
        >
          <div
            className="flex h-16 w-16 shrink-0
              items-center justify-center rounded-2xl
              border border-white/20 bg-white/10"
          >
            <Store size={32} />
          </div>

          <div className="min-w-0 flex-1">
            <p
              className="text-xs uppercase
                tracking-[0.15em] text-white/60"
            >
              Business Configuration
            </p>

            <h2
              className="mt-2 break-words text-xl
                font-semibold sm:text-2xl"
            >
              {settings.storeName || "Your Store"}
            </h2>

            <p className="mt-1 text-sm text-white/70">
              Store information and operational preferences
            </p>
          </div>
        </div>
      </section>

      {/* Preview notice */}

      <div
        className="flex items-start gap-3
          rounded-xl border border-blue-100
          bg-blue-50 p-4 text-sm text-blue-700"
      >
        <Info
          size={18}
          className="mt-0.5 shrink-0"
        />

        <p>
          Store settings are currently in preview
          mode. Changes do not affect the live
          storefront and are not saved to the database.
        </p>
      </div>

      {/* Settings navigation */}

      <nav
        aria-label="Store settings sections"
        className="flex flex-wrap gap-2
          rounded-xl border border-[#E2E7E2]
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
              aria-pressed={isActive}
              onClick={() =>
                setActiveTab(tab.id)
              }
              className={`inline-flex items-center
                gap-2 rounded-lg px-4 py-3
                text-sm font-medium
                transition-colors
                ${
                  isActive
                    ? "bg-[#1F483A] text-white"
                    : "text-gray-600 hover:bg-[#E8EEE5] hover:text-[#1F483A]"
                }`}
            >
              <Icon size={17} />
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Settings form */}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-6"
      >
        {renderSection()}

        {/* Form status and actions */}

        <div
          className="flex flex-col gap-4
            rounded-xl border border-[#E2E7E2]
            bg-white p-5 lg:flex-row
            lg:items-center lg:justify-between"
        >
          <div>
            {isDirty ? (
              <div
                className="flex items-center gap-2
                  text-sm text-amber-600"
              >
                <AlertTriangle size={16} />
                Unpreviewed changes
              </div>
            ) : previewSettings ? (
              <div
                className="flex items-center gap-2
                  text-sm text-emerald-600"
              >
                <CheckCircle2 size={16} />
                Preview is up to date
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                No changes made
              </p>
            )}

            <p className="mt-1 text-xs text-gray-400">
              Settings are not permanently saved.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleReset}
              disabled={!isDirty}
              className="inline-flex items-center
                justify-center gap-2 rounded-lg
                border border-[#E2E7E2]
                px-5 py-2.5 text-sm font-medium
                text-gray-600 hover:bg-gray-50
                disabled:cursor-not-allowed
                disabled:opacity-50"
            >
              <RotateCcw size={16} />
              Reset Changes
            </button>

            <button
              type="submit"
              className="inline-flex items-center
                justify-center gap-2 rounded-lg
                bg-[#1F483A] px-5 py-2.5
                text-sm font-medium text-white
                transition-colors hover:bg-[#16382D]"
            >
              <Save size={16} />
              Preview Settings
            </button>
          </div>
        </div>
      </form>

      {/* Restore defaults */}

      <section
        className="flex flex-col gap-4
          rounded-xl border border-[#E2E7E2]
          bg-white p-5 sm:flex-row
          sm:items-center sm:justify-between"
      >
        <div>
          <h3
            className="text-sm font-semibold
              text-[#1D392F]"
          >
            Restore Default Settings
          </h3>

          <p className="mt-1 text-xs text-gray-500">
            Reset the configuration preview to its
            original default values.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRestoreDefaults}
          className="inline-flex items-center
            justify-center gap-2 rounded-lg
            border border-[#E2E7E2]
            px-4 py-2.5 text-sm font-medium
            text-gray-600 hover:bg-gray-50"
        >
          <RotateCcw size={16} />
          Restore Defaults
        </button>
      </section>
    </div>
  );
}