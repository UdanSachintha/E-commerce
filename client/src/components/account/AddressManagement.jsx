
import { useState } from "react";

import {
  MapPin,
  Plus,
  UserRound,
  Phone,
  X,
} from "lucide-react";

import toast from "react-hot-toast";

import InputField from "../common/InputField";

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

export default function AddressManagement() {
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
