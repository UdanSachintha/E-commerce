
import { useState } from "react";

import {
  ShieldCheck,
  LockKeyhole,
  ExternalLink,
  Info,
} from "lucide-react";

import toast from "react-hot-toast";

import InputField from "../common/InputField";

export default function AccountSecurity({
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
