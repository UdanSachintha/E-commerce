
import { useState } from "react";

import {
  UserRound,
  Mail,
  Phone,
  Pencil,
  Save,
  Info,
} from "lucide-react";

import toast from "react-hot-toast";

import AccountAvatar from "./AccountAvatar";

import InputField from "../common/InputField";

export default function PersonalDetails({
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
