import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  MapPin,
  Plus,
  House,
  BriefcaseBusiness,
  Pencil,
  Trash2,
  Check,
  X,
  Phone,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import toast from "react-hot-toast";

import useAuth from "../../auth/hooks/useAuth";

import {
  getAddresses,
  getAddressLocations,
  createAddress,
  updateAddress,
  setDefaultAddress,
  deleteAddress,
} from "../services/addressApi";

// STYLES

const primaryButton =
  "inline-flex items-center justify-center gap-2 " +
  "rounded-lg bg-[#1F483A] px-4 py-3 text-sm " +
  "font-medium text-white transition " +
  "hover:bg-[#16382C] disabled:cursor-not-allowed " +
  "disabled:opacity-50";

const secondaryButton =
  "inline-flex items-center justify-center gap-2 " +
  "rounded-lg border border-[#DCDDD7] bg-white " +
  "px-4 py-3 text-sm font-medium text-[#1F483A] " +
  "transition hover:bg-[#E8EEE5] " +
  "disabled:cursor-not-allowed disabled:opacity-50";

const inputClass =
  "w-full rounded-lg border border-[#DCDDD7] " +
  "bg-white px-3.5 py-3 text-sm text-[#1D392F] " +
  "outline-none transition placeholder:text-gray-400 " +
  "focus:border-[#1F483A] focus:ring-2 " +
  "focus:ring-[#1F483A]/10 " +
  "disabled:bg-gray-100";

// EMPTY FORM

function createEmptyForm(fullName = "") {
  return {
    label: "Home",
    fullName,
    phone: "",
    alternativePhone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    province: "",
    district: "",
    postalCode: "",
    country: "Sri Lanka",
    deliveryInstructions: "",
    isDefault: false,
  };
}

// FORMAT EXISTING ADDRESS

function createEditForm(address) {
  const form = createEmptyForm();

  for (const field of Object.keys(form)) {
    if (address[field] !== undefined) {
      form[field] = address[field];
    }
  }

  return form;
}

// PHONE NORMALIZATION

function normalizePhone(value) {
  const cleaned = value
    .trim()
    .replace(/[\s()-]/g, "");

  if (/^0\d{9}$/.test(cleaned)) {
    return `+94${cleaned.slice(1)}`;
  }

  if (/^94\d{9}$/.test(cleaned)) {
    return `+${cleaned}`;
  }

  if (/^0094\d{9}$/.test(cleaned)) {
    return `+${cleaned.slice(2)}`;
  }

  return cleaned;
}

// FRONTEND VALIDATION

function validateForm(form, locations) {
  const errors = {};

  if (form.fullName.trim().length < 2) {
    errors.fullName =
      "Enter your full name.";
  }

  if (
    !/^\+94[1-9]\d{8}$/.test(
      normalizePhone(form.phone)
    )
  ) {
    errors.phone =
      "Enter a valid Sri Lankan phone number.";
  }

  if (
    form.alternativePhone.trim() &&
    !/^\+94[1-9]\d{8}$/.test(
      normalizePhone(form.alternativePhone)
    )
  ) {
    errors.alternativePhone =
      "Enter a valid alternative phone number.";
  }

  if (!form.addressLine1.trim()) {
    errors.addressLine1 =
      "Address line 1 is required.";
  }

  if (!form.city.trim()) {
    errors.city = "City is required.";
  }

  const province = locations.find(
    (item) => item.name === form.province
  );

  if (!province) {
    errors.province = "Select a province.";
  }

  if (
    !province?.districts.includes(
      form.district
    )
  ) {
    errors.district = "Select a valid district.";
  }

  if (!/^\d{5}$/.test(form.postalCode.trim())) {
    errors.postalCode =
      "Enter a five-digit postal code.";
  }

  return errors;
}

// API ERROR MESSAGE

function getErrorMessage(error) {
  return (
    error.response?.data?.message ||
    "Something went wrong. Please try again."
  );
}

// FORM FIELD

function FormField({
  label,
  name,
  error,
  required = false,
  children,
  className = "",
}) {
  return (
    <div className={className}>
      <label
        htmlFor={`address-${name}`}
        className="mb-2 block text-sm font-medium text-[#1D392F]"
      >
        {label}

        {required && (
          <span className="ml-1 text-red-500">
            *
          </span>
        )}
      </label>

      {children}

      {error && (
        <p
          id={`address-${name}-error`}
          className="mt-1.5 text-xs text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}

// ADDRESS CARD

function AddressCard({
  address,
  busy,
  onEdit,
  onDelete,
  onSetDefault,
}) {
  const Icon =
    address.label === "Home"
      ? House
      : address.label === "Work"
        ? BriefcaseBusiness
        : MapPin;

  return (
    <article
      className={`flex flex-col rounded-xl border bg-white p-5 transition ${
        address.isDefault
          ? "border-[#1F483A]"
          : "border-[#DCDDD7]"
      }`}
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-[#E8EEE5] p-2.5">
            <Icon
              size={19}
              className="text-[#1F483A]"
            />
          </div>

          <h3 className="font-semibold text-[#1D392F]">
            {address.label}
          </h3>
        </div>

        {address.isDefault && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#E8EEE5] px-3 py-1 text-xs font-medium text-[#1F483A]">
            <Check size={12} />
            Default
          </span>
        )}
      </div>

      <div className="flex-1 space-y-1 break-words text-sm leading-relaxed text-[#737D76]">
        <p className="font-semibold text-[#1D392F]">
          {address.fullName}
        </p>

        <p>{address.addressLine1}</p>

        {address.addressLine2 && (
          <p>{address.addressLine2}</p>
        )}

        <p>
          {address.city}, {address.district}
        </p>

        <p>
          {address.province} Province
        </p>

        <p>
          {address.postalCode}, {address.country}
        </p>

        <div className="flex items-center gap-2 pt-2">
          <Phone size={14} />
          {address.phone}
        </div>

        {address.alternativePhone && (
          <p>
            Alternative: {address.alternativePhone}
          </p>
        )}

        {address.deliveryInstructions && (
          <p className="mt-3 rounded-lg bg-[#F8F7F4] p-3 text-xs">
            {address.deliveryInstructions}
          </p>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[#DCDDD7] pt-4">
        <button
          type="button"
          disabled={busy}
          onClick={() => onEdit(address)}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#1F483A] hover:underline disabled:opacity-50"
        >
          <Pencil size={15} />
          Edit
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={() => onDelete(address)}
          className="inline-flex items-center gap-2 text-sm font-medium text-red-600 hover:underline disabled:opacity-50"
        >
          <Trash2 size={15} />
          Delete
        </button>
      </div>

      {!address.isDefault && (
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            onSetDefault(address._id)
          }
          className={`${secondaryButton} mt-4 w-full`}
        >
          Set as Default
        </button>
      )}
    </article>
  );
}

// ADDRESS FORM MODAL

function AddressFormModal({
  address,
  fullName,
  locations,
  labels,
  firstAddress,
  busy,
  onClose,
  onSave,
}) {
  const dialogRef = useRef(null);

  const [form, setForm] = useState(() =>
    address
      ? createEditForm(address)
      : {
          ...createEmptyForm(fullName),
          isDefault: firstAddress,
        }
  );

  const [errors, setErrors] = useState({});

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    return () => {
      dialog?.close();
    };
  }, []);

  const districts =
    locations.find(
      (item) => item.name === form.province
    )?.districts || [];

  function handleChange(event) {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        type === "checkbox"
          ? checked
          : value,

      ...(name === "province"
        ? { district: "" }
        : {}),
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
      ...(name === "province"
        ? { district: "" }
        : {}),
      general: "",
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (busy) return;

    const validationErrors =
      validateForm(form, locations);

    setErrors(validationErrors);

    if (
      Object.keys(validationErrors).length > 0
    ) {
      return;
    }

    const payload = {
      ...form,

      fullName: form.fullName.trim(),

      phone: normalizePhone(form.phone),

      alternativePhone:
        form.alternativePhone.trim()
          ? normalizePhone(
              form.alternativePhone
            )
          : "",

      addressLine1:
        form.addressLine1.trim(),

      addressLine2:
        form.addressLine2.trim(),

      city: form.city.trim(),

      postalCode: form.postalCode.trim(),

      deliveryInstructions:
        form.deliveryInstructions.trim(),
    };

    try {
      await onSave(
        payload,
        address?._id
      );
    } catch (error) {
      const apiErrors =
        error.response?.data?.errors || [];

      const fieldErrors = {};

      for (const item of apiErrors) {
        const field =
          item.field?.split(".").at(-1);

        if (field) {
          fieldErrors[field] = item.message;
        }
      }

      setErrors({
        ...fieldErrors,
        general: getErrorMessage(error),
      });
    }
  }

  function renderInput(
    name,
    label,
    {
      required = false,
      placeholder = "",
      type = "text",
      maxLength = 200,
      className = "",
      readOnly = false,
    } = {}
  ) {
    return (
      <FormField
        label={label}
        name={name}
        required={required}
        error={errors[name]}
        className={className}
      >
        <input
          id={`address-${name}`}
          name={name}
          type={type}
          value={form[name]}
          onChange={handleChange}
          placeholder={placeholder}
          maxLength={maxLength}
          disabled={busy}
          readOnly={readOnly}
          required={required}
          aria-invalid={Boolean(errors[name])}
          aria-describedby={
            errors[name]
              ? `address-${name}-error`
              : undefined
          }
          className={`${inputClass} ${
            errors[name]
              ? "border-red-500"
              : ""
          }`}
        />
      </FormField>
    );
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="address-form-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!busy) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl bg-white p-0 shadow-2xl backdrop:bg-black/50"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#DCDDD7] bg-white px-5 py-4 sm:px-7">
        <div>
          <h2
            id="address-form-title"
            className="text-xl font-semibold text-[#1D392F]"
          >
            {address
              ? "Edit Delivery Address"
              : "Add Delivery Address"}
          </h2>

          <p className="mt-1 text-sm text-[#737D76]">
            Enter your delivery information.
          </p>
        </div>

        <button
          type="button"
          aria-label="Close address form"
          disabled={busy}
          onClick={onClose}
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
        >
          <X size={21} />
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5 p-5 sm:p-7"
      >
        {errors.general && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            <AlertCircle
              size={18}
              className="shrink-0"
            />

            {errors.general}
          </div>
        )}

        <FormField
          label="Address Type"
          name="label"
          error={errors.label}
        >
          <div className="flex flex-wrap gap-2">
            {labels.map((label) => (
              <button
                key={label}
                type="button"
                disabled={busy}
                aria-pressed={form.label === label}
                onClick={() =>
                  setForm((previous) => ({
                    ...previous,
                    label,
                  }))
                }
                className={`rounded-lg border px-5 py-2.5 text-sm transition ${
                  form.label === label
                    ? "border-[#1F483A] bg-[#E8EEE5] font-medium text-[#1F483A]"
                    : "border-[#DCDDD7] text-[#737D76] hover:bg-gray-50"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </FormField>

        {renderInput(
          "fullName",
          "Recipient Full Name",
          {
            required: true,
            placeholder: "Enter full name",
            maxLength: 100,
          }
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {renderInput("phone", "Phone Number", {
            required: true,
            placeholder: "0771234567",
            type: "tel",
            maxLength: 25,
          })}

          {renderInput(
            "alternativePhone",
            "Alternative Phone",
            {
              placeholder: "Optional",
              type: "tel",
              maxLength: 25,
            }
          )}
        </div>

        {renderInput(
          "addressLine1",
          "Address Line 1",
          {
            required: true,
            placeholder: "House number and street",
          }
        )}

        {renderInput(
          "addressLine2",
          "Address Line 2",
          {
            placeholder: "Apartment, building or landmark",
          }
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label="Province"
            name="province"
            required
            error={errors.province}
          >
            <select
              id="address-province"
              name="province"
              value={form.province}
              onChange={handleChange}
              disabled={busy}
              aria-invalid={Boolean(errors.province)}
              className={inputClass}
            >
              <option value="">
                Select province
              </option>

              {locations.map((province) => (
                <option
                  key={province.name}
                  value={province.name}
                >
                  {province.name}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            label="District"
            name="district"
            required
            error={errors.district}
          >
            <select
              id="address-district"
              name="district"
              value={form.district}
              onChange={handleChange}
              disabled={
                busy || !form.province
              }
              aria-invalid={Boolean(errors.district)}
              className={inputClass}
            >
              <option value="">
                Select district
              </option>

              {districts.map((district) => (
                <option
                  key={district}
                  value={district}
                >
                  {district}
                </option>
              ))}
            </select>
          </FormField>

          {renderInput("city", "City", {
            required: true,
            placeholder: "Enter city",
            maxLength: 100,
          })}

          {renderInput(
            "postalCode",
            "Postal Code",
            {
              required: true,
              placeholder: "00300",
              maxLength: 5,
            }
          )}
        </div>

        {renderInput("country", "Country", {
          required: true,
          readOnly: true,
        })}

        <FormField
          label="Delivery Instructions"
          name="deliveryInstructions"
          error={errors.deliveryInstructions}
        >
          <textarea
            id="address-deliveryInstructions"
            name="deliveryInstructions"
            value={form.deliveryInstructions}
            onChange={handleChange}
            disabled={busy}
            maxLength={500}
            rows={3}
            placeholder="Special instructions for the delivery team..."
            className={`${inputClass} resize-y`}
          />

          <p className="mt-1 text-right text-xs text-[#737D76]">
            {form.deliveryInstructions.length}/500
          </p>
        </FormField>

        <label className="flex items-start gap-3 rounded-lg bg-[#F8F7F4] p-4">
          <input
            type="checkbox"
            name="isDefault"
            checked={form.isDefault}
            onChange={handleChange}
            disabled={
              busy ||
              firstAddress ||
              address?.isDefault
            }
            className="mt-0.5 h-4 w-4 accent-[#1F483A]"
          />

          <span>
            <span className="block text-sm font-medium text-[#1D392F]">
              Set as default delivery address
            </span>

            <span className="mt-1 block text-xs text-[#737D76]">
              Use this address automatically during checkout.
            </span>
          </span>
        </label>

        <div className="flex flex-col-reverse gap-3 border-t border-[#DCDDD7] pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className={secondaryButton}
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={busy}
            className={primaryButton}
          >
            {busy && (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            )}

            {busy
              ? "Saving..."
              : address
                ? "Save Changes"
                : "Save Address"}
          </button>
        </div>
      </form>
    </dialog>
  );
}

// DELETE CONFIRMATION MODAL

function DeleteAddressModal({
  address,
  busy,
  onClose,
  onConfirm,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    return () => {
      dialog?.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-address-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!busy) onClose();
      }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-6 shadow-xl backdrop:bg-black/50"
    >
      <div className="mb-4 inline-flex rounded-full bg-red-50 p-3 text-red-600">
        <Trash2 size={24} />
      </div>

      <h2
        id="delete-address-title"
        className="text-xl font-semibold text-[#1D392F]"
      >
        Delete Address?
      </h2>

      <p className="mt-3 text-sm leading-relaxed text-[#737D76]">
        Are you sure you want to delete your{" "}
        <strong>{address.label}</strong>{" "}
        delivery address?
      </p>

      <div className="mt-4 rounded-lg bg-[#F8F7F4] p-3 text-sm text-[#1D392F]">
        <p>{address.addressLine1}</p>
        <p>{address.city}</p>
      </div>

      {address.isDefault && (
        <p className="mt-3 text-xs text-amber-700">
          Another saved address will become the
          default if one is available.
        </p>
      )}

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          autoFocus
          disabled={busy}
          onClick={onClose}
          className={secondaryButton}
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={onConfirm}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-3 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
        >
          {busy && (
            <LoaderCircle
              size={16}
              className="animate-spin"
            />
          )}

          {busy ? "Deleting..." : "Delete Address"}
        </button>
      </div>
    </dialog>
  );
}

// MAIN ADDRESS MANAGEMENT COMPONENT

export default function AddressManagement() {
  const { user } = useAuth();

  const [addresses, setAddresses] =
    useState([]);

  const [locations, setLocations] =
    useState([]);

  const [labels, setLabels] =
    useState(["Home", "Work", "Other"]);

  const [maxAddresses, setMaxAddresses] =
    useState(10);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [busy, setBusy] =
    useState(false);

  const [formOpen, setFormOpen] =
    useState(false);

  const [editingAddress, setEditingAddress] =
    useState(null);

  const [deletingAddress, setDeletingAddress] =
    useState(null);

  const mutationLock = useRef(false);

  const requestRef = useRef(null);

  // LOAD ADDRESSES

  const loadAddresses = useCallback(async () => {
    requestRef.current?.abort();

    const controller =
      new AbortController();

    requestRef.current = controller;

    setLoading(true);
    setError("");

    try {
      const [addressData, locationData] =
        await Promise.all([
          getAddresses(controller.signal),
          getAddressLocations(controller.signal),
        ]);

      if (controller.signal.aborted) return;

      setAddresses(addressData.addresses);

      setMaxAddresses(
        addressData.maxAddresses
      );

      setLocations(
        locationData.provinces
      );

      setLabels(
        locationData.labels
      );
    } catch (requestError) {
      if (controller.signal.aborted) return;

      setError(
        getErrorMessage(requestError)
      );
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadAddresses();

    return () => {
      requestRef.current?.abort();
    };
  }, [loadAddresses]);

  // RUN MUTATION SAFELY

  async function runMutation(action) {
    if (mutationLock.current) {
      return;
    }

    mutationLock.current = true;

    requestRef.current?.abort();

    setBusy(true);

    try {
      const response = await action();

      setAddresses(response.addresses);

      setMaxAddresses(
        response.maxAddresses
      );

      toast.success(
        response.message ||
          "Address updated successfully."
      );

      return response;
    } catch (requestError) {
      const status =
        requestError.response?.status;

      if (
        status === 409 ||
        status === 404 ||
        !requestError.response ||
        status >= 500
      ) {
        await loadAddresses();
      }

      throw requestError;
    } finally {
      mutationLock.current = false;

      setBusy(false);
    }
  }

  // OPEN ADD FORM

  function handleAdd() {
    setEditingAddress(null);

    setFormOpen(true);
  }

  // OPEN EDIT FORM

  function handleEdit(address) {
    setEditingAddress(address);

    setFormOpen(true);
  }

  // CLOSE FORM

  function handleCloseForm() {
    setFormOpen(false);

    setEditingAddress(null);
  }

  // SAVE ADDRESS

  async function handleSave(data, id) {
    const response = await runMutation(
      () =>
        id
          ? updateAddress(id, data)
          : createAddress(data)
    );

    if (response) {
      handleCloseForm();
    }
  }

  // SET DEFAULT

  async function handleSetDefault(id) {
    try {
      await runMutation(
        () => setDefaultAddress(id)
      );
    } catch (requestError) {
      toast.error(
        getErrorMessage(requestError)
      );
    }
  }

  // DELETE ADDRESS

  async function handleDelete() {
    if (!deletingAddress) return;

    try {
      const response = await runMutation(
        () =>
          deleteAddress(
            deletingAddress._id
          )
      );

      if (response) {
        setDeletingAddress(null);
      }
    } catch (requestError) {
      toast.error(
        getErrorMessage(requestError)
      );

      if (
        requestError.response?.status === 404
      ) {
        setDeletingAddress(null);
      }
    }
  }

  return (
    <section className="space-y-6">
      {/* HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-semibold text-[#1D392F]">
            Delivery Addresses
          </h2>

          <p className="mt-1 text-sm text-[#737D76]">
            Manage your saved delivery locations.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={
            loading ||
            busy ||
            Boolean(error) ||
            addresses.length >= maxAddresses
          }
          className={primaryButton}
        >
          <Plus size={18} />
          Add Address
        </button>
      </div>

      {/* LOADING STATE */}

      {loading && (
        <div
          role="status"
          className="grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          {[1, 2].map((item) => (
            <div
              key={item}
              className="animate-pulse space-y-4 rounded-xl border border-[#DCDDD7] bg-white p-6"
            >
              <div className="h-9 w-24 rounded bg-gray-200" />

              <div className="h-4 w-2/3 rounded bg-gray-200" />

              <div className="h-4 w-full rounded bg-gray-100" />

              <div className="h-4 w-3/4 rounded bg-gray-100" />

              <div className="h-4 w-1/2 rounded bg-gray-100" />

              <div className="h-9 rounded bg-gray-100" />
            </div>
          ))}

          <span className="sr-only">
            Loading addresses
          </span>
        </div>
      )}

      {/* ERROR STATE */}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-white p-8 text-center"
        >
          <AlertCircle
            size={35}
            className="mx-auto text-red-500"
          />

          <h3 className="mt-4 font-semibold text-[#1D392F]">
            Unable to load addresses
          </h3>

          <p className="mt-2 text-sm text-[#737D76]">
            {error}
          </p>

          <button
            type="button"
            onClick={loadAddresses}
            disabled={busy}
            className={`${secondaryButton} mt-5`}
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      )}

      {/* EMPTY STATE */}

      {!loading &&
        !error &&
        addresses.length === 0 && (
          <div className="rounded-xl border border-dashed border-[#DCDDD7] bg-white px-5 py-14 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#E8EEE5]">
              <MapPin
                size={34}
                className="text-[#1F483A]"
              />
            </div>

            <h3 className="mt-5 text-xl font-semibold text-[#1D392F]">
              No saved addresses
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#737D76]">
              Add a delivery address to make
              your future checkout experience
              faster and easier.
            </p>

            <button
              type="button"
              disabled={busy}
              onClick={handleAdd}
              className={`${primaryButton} mt-6`}
            >
              <Plus size={17} />
              Add Your First Address
            </button>
          </div>
        )}

      {/* ADDRESS LIST */}

      {!loading &&
        !error &&
        addresses.length > 0 && (
          <>
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#737D76]">
                {addresses.length} of{" "}
                {maxAddresses} saved addresses
              </p>

              <button
                type="button"
                disabled={busy}
                onClick={loadAddresses}
                aria-label="Refresh addresses"
                className="rounded-lg p-2 text-[#1F483A] hover:bg-[#E8EEE5] disabled:opacity-50"
              >
                <RefreshCw size={17} />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {addresses.map((address) => (
                <AddressCard
                  key={address._id}
                  address={address}
                  busy={busy}
                  onEdit={handleEdit}
                  onDelete={setDeletingAddress}
                  onSetDefault={handleSetDefault}
                />
              ))}
            </div>

            {addresses.length >= maxAddresses && (
              <p className="rounded-lg bg-[#E8EEE5] p-3 text-sm text-[#1F483A]">
                You have reached the maximum
                number of saved addresses.
              </p>
            )}
          </>
        )}

      {/* ADD / EDIT MODAL */}

      {formOpen && (
        <AddressFormModal
          key={
            editingAddress?._id || "new-address"
          }
          address={editingAddress}
          fullName={user?.fullName || ""}
          locations={locations}
          labels={labels}
          firstAddress={
            addresses.length === 0
          }
          busy={busy}
          onClose={handleCloseForm}
          onSave={handleSave}
        />
      )}

      {/* DELETE MODAL */}

      {deletingAddress && (
        <DeleteAddressModal
          address={deletingAddress}
          busy={busy}
          onClose={() =>
            setDeletingAddress(null)
          }
          onConfirm={handleDelete}
        />
      )}
    </section>
  );
}