import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  UserRound,
  ShieldCheck,
  LockKeyhole,
  Mail,
  Pencil,
  Save,
  X,
  Settings,
  ChevronRight,
  Fingerprint,
  Info,
  Eye,
  EyeOff,
  CheckCircle2,
  Circle,
  KeyRound,
  ArrowRight,
} from "lucide-react";

import toast from "react-hot-toast";
import useAuth from "../../hooks/useAuth";

// ==========================================
// ADMIN AVATAR
// ==========================================

function ProfileAvatar({ name, avatar }) {
  const [imageError, setImageError] = useState(false);

  const initials = (name || "Administrator")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <div
      className="flex h-24 w-24 shrink-0 items-center
        justify-center overflow-hidden rounded-full
        border-4 border-white/20 bg-white/10
        text-3xl font-semibold text-white
        sm:h-28 sm:w-28"
    >
      {avatar && !imageError ? (
        <img
          src={avatar}
          alt="Administrator profile"
          onError={() => setImageError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        initials
      )}
    </div>
  );
}

// ==========================================
// PROFILE BANNER
// ==========================================

function ProfileBanner({ user }) {
  return (
    <section
      className="relative overflow-hidden rounded-2xl
        bg-[#1F483A] p-6 text-white sm:p-9"
    >
      {/* Decorative background */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute
          -right-20 -top-28 h-80 w-80 rounded-full
          border border-white/10"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute
          -bottom-32 right-20 h-72 w-72 rounded-full
          border border-white/10"
      />

      <div
        className="relative flex flex-col gap-5
          sm:flex-row sm:items-center"
      >
        <ProfileAvatar
          key={user.avatar || "initials"}
          name={user.fullName}
          avatar={user.avatar}
        />

        <div className="min-w-0 flex-1">
          <p
            className="text-xs font-medium uppercase
              tracking-[0.2em] text-white/60"
          >
            Velora Administration
          </p>

          <h2
            className="mt-2 break-words text-2xl
              font-semibold sm:text-3xl"
          >
            {user.fullName}
          </h2>

          <div
            className="mt-2 flex items-center gap-2
              text-sm text-white/70"
          >
            <Mail size={15} className="shrink-0" />

            <span className="break-all">
              {user.email}
            </span>
          </div>

          <span
            className="mt-4 inline-flex items-center
              gap-2 rounded-full border border-white/20
              bg-white/10 px-3 py-1.5 text-xs"
          >
            <ShieldCheck size={15} />
            Administrator
          </span>
        </div>
      </div>
    </section>
  );
}

// ==========================================
// ACCOUNT SUMMARY
// ==========================================

function AccountSummary({ user }) {
  const isGoogle = user.authProvider === "google";

  const items = [
    {
      icon: ShieldCheck,
      label: "Account Role",
      value: "Administrator",
      description: "Assigned administrative role",
    },
    {
      icon: Fingerprint,
      label: "Authentication",
      value: isGoogle
        ? "Google Account"
        : user.authProvider === "local"
          ? "Password Account"
          : "Not specified",
      description: "Account authentication method",
    },
    {
      icon: UserRound,
      label: "Account Type",
      value: "Management",
      description: "VELORA administration account",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.label}
            className="rounded-xl border border-[#E2E7E2]
              bg-white p-5"
          >
            <div
              className="flex h-11 w-11 items-center
                justify-center rounded-xl
                bg-[#E8EEE5] text-[#1F483A]"
            >
              <Icon size={21} />
            </div>

            <p className="mt-4 text-sm text-gray-500">
              {item.label}
            </p>

            <h3
              className="mt-1 text-lg font-semibold
                text-[#1D392F]"
            >
              {item.value}
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              {item.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}

// ==========================================
// PERSONAL INFORMATION
// ==========================================

function PersonalInformation({ user, onPreview }) {
  const [editing, setEditing] = useState(false);

  const [formData, setFormData] = useState({
    fullName: user.fullName || "",
    email: user.email || "",
  });

  const [errors, setErrors] = useState({});

  const inputClass = `
    w-full rounded-lg border px-4 py-3 text-sm
    outline-none transition-colors
    focus:border-[#1F483A]
    focus:ring-2 focus:ring-[#1F483A]/10
    disabled:cursor-default
    disabled:bg-[#F8F9F7]
    disabled:text-gray-600
  `;

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  }

  function handleEdit() {
    setFormData({
      fullName: user.fullName || "",
      email: user.email || "",
    });

    setErrors({});
    setEditing(true);
  }

  function handleCancel() {
    setFormData({
      fullName: user.fullName || "",
      email: user.email || "",
    });

    setErrors({});
    setEditing(false);
  }

  function validateForm() {
    const newErrors = {};

    const fullName = formData.fullName.trim();
    const email = formData.email.trim();

    if (!fullName) {
      newErrors.fullName = "Full name is required.";
    } else if (fullName.length < 2) {
      newErrors.fullName =
        "Full name must contain at least 2 characters.";
    } else if (fullName.length > 100) {
      newErrors.fullName =
        "Full name cannot exceed 100 characters.";
    }

    if (!email) {
      newErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Enter a valid email address.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    const updatedProfile = {
      fullName: formData.fullName.trim(),
      email: formData.email.trim().toLowerCase(),
    };

    onPreview(updatedProfile);
    setFormData(updatedProfile);
    setEditing(false);

    toast.success(
      "Profile preview updated. Changes are not saved to the database."
    );
  }

  return (
    <section
      className="rounded-2xl border border-[#E2E7E2]
        bg-white"
    >
      {/* Section header */}

      <div
        className="flex flex-wrap items-center
          justify-between gap-4 border-b
          border-[#E2E7E2] p-5 sm:p-6"
      >
        <div className="flex items-center gap-3">
          <div
            className="flex h-11 w-11 shrink-0
              items-center justify-center rounded-xl
              bg-[#E8EEE5] text-[#1F483A]"
          >
            <UserRound size={21} />
          </div>

          <div>
            <h2
              className="font-semibold text-[#1D392F]
                sm:text-lg"
            >
              Personal Information
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Manage your administrator details.
            </p>
          </div>
        </div>

        {!editing && (
          <button
            type="button"
            onClick={handleEdit}
            className="inline-flex items-center gap-2
              rounded-lg border border-[#DCE3DC]
              px-4 py-2.5 text-sm font-medium
              text-[#1F483A] transition-colors
              hover:bg-[#E8EEE5]"
          >
            <Pencil size={15} />
            Edit Profile
          </button>
        )}
      </div>

      {/* Profile form */}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="p-5 sm:p-6"
      >
        <div className="grid gap-6 md:grid-cols-2">
          {/* Full name */}

          <div>
            <label
              htmlFor="admin-full-name"
              className="mb-2 block text-sm
                font-medium text-gray-700"
            >
              Full Name
            </label>

            <input
              id="admin-full-name"
              name="fullName"
              type="text"
              autoComplete="name"
              value={formData.fullName}
              onChange={handleChange}
              disabled={!editing}
              maxLength={100}
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={
                errors.fullName
                  ? "admin-name-error"
                  : undefined
              }
              className={`${inputClass} ${
                errors.fullName
                  ? "border-red-400"
                  : "border-[#E2E7E2]"
              }`}
            />

            {errors.fullName && (
              <p
                id="admin-name-error"
                className="mt-1.5 text-xs text-red-600"
              >
                {errors.fullName}
              </p>
            )}
          </div>

          {/* Email address */}

          <div>
            <label
              htmlFor="admin-email"
              className="mb-2 block text-sm
                font-medium text-gray-700"
            >
              Email Address
            </label>

            <input
              id="admin-email"
              name="email"
              type="email"
              autoComplete="email"
              value={formData.email}
              onChange={handleChange}
              disabled={!editing}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={
                errors.email
                  ? "admin-email-error"
                  : undefined
              }
              className={`${inputClass} ${
                errors.email
                  ? "border-red-400"
                  : "border-[#E2E7E2]"
              }`}
            />

            {errors.email && (
              <p
                id="admin-email-error"
                className="mt-1.5 text-xs text-red-600"
              >
                {errors.email}
              </p>
            )}
          </div>

          {/* Administrator role */}

          <div>
            <label
              htmlFor="admin-role"
              className="mb-2 block text-sm
                font-medium text-gray-700"
            >
              Account Role
            </label>

            <div className="relative">
              <input
                id="admin-role"
                value="Administrator"
                disabled
                className={`${inputClass}
                  border-[#E2E7E2] pr-10`}
              />

              <LockKeyhole
                size={16}
                className="absolute right-4 top-3.5
                  text-gray-400"
              />
            </div>

            <p className="mt-2 text-xs text-gray-400">
              Your assigned role cannot be edited here.
            </p>
          </div>

          {/* Authentication method */}

          <div>
            <label
              htmlFor="admin-auth-provider"
              className="mb-2 block text-sm
                font-medium text-gray-700"
            >
              Authentication Method
            </label>

            <input
              id="admin-auth-provider"
              value={
                user.authProvider === "google"
                  ? "Google Authentication"
                  : user.authProvider === "local"
                    ? "Email and Password"
                    : "Not specified"
              }
              disabled
              className={`${inputClass}
                border-[#E2E7E2]`}
            />
          </div>
        </div>

        {editing && (
          <>
            <div
              className="mt-6 flex items-start gap-3
                rounded-lg border border-blue-100
                bg-blue-50 p-4 text-sm text-blue-700"
            >
              <Info size={18} className="mt-0.5 shrink-0" />

              <p>
                Profile editing is currently in preview
                mode. Changes will not be saved
                permanently until backend integration
                is completed.
              </p>
            </div>

            <div
              className="mt-6 flex flex-wrap
                justify-end gap-3 border-t
                border-[#E2E7E2] pt-5"
            >
              <button
                type="button"
                onClick={handleCancel}
                className="inline-flex items-center
                  justify-center gap-2 rounded-lg
                  border border-[#E2E7E2] px-5 py-2.5
                  text-sm font-medium text-gray-600
                  hover:bg-gray-50"
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="submit"
                className="inline-flex items-center
                  justify-center gap-2 rounded-lg
                  bg-[#1F483A] px-5 py-2.5 text-sm
                  font-medium text-white
                  transition-colors hover:bg-[#16382D]"
              >
                <Save size={16} />
                Preview Changes
              </button>
            </div>
          </>
        )}
      </form>
    </section>
  );
}

// ==========================================
// PASSWORD INPUT
// ==========================================

function PasswordInput({
  id,
  label,
  name,
  value,
  onChange,
  placeholder,
  error,
  autoComplete = "new-password",
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm
          font-medium text-gray-700"
      >
        {label}
      </label>

      <div className="relative">
        <LockKeyhole
          size={17}
          className="pointer-events-none absolute
            left-3.5 top-1/2 -translate-y-1/2
            text-gray-400"
        />

        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${id}-error` : undefined
          }
          className={`w-full rounded-lg border
            bg-white py-3 pl-11 pr-12 text-sm
            outline-none transition-colors
            placeholder:text-gray-400
            focus:border-[#1F483A]
            focus:ring-2 focus:ring-[#1F483A]/10
            ${
              error
                ? "border-red-400"
                : "border-[#E2E7E2]"
            }`}
        />

        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={
            visible
              ? `Hide ${label.toLowerCase()}`
              : `Show ${label.toLowerCase()}`
          }
          className="absolute right-3 top-1/2
            -translate-y-1/2 rounded-md p-1
            text-gray-400 transition-colors
            hover:text-[#1F483A]"
        >
          {visible ? (
            <EyeOff size={18} />
          ) : (
            <Eye size={18} />
          )}
        </button>
      </div>

      {error && (
        <p
          id={`${id}-error`}
          className="mt-1.5 text-xs text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}

// ==========================================
// PASSWORD REQUIREMENTS
// ==========================================

function getPasswordRequirements(password) {
  return [
    {
      label: "At least 8 characters",
      valid: password.length >= 8,
    },
    {
      label: "At least one uppercase letter",
      valid: /[A-Z]/.test(password),
    },
    {
      label: "At least one lowercase letter",
      valid: /[a-z]/.test(password),
    },
    {
      label: "At least one number",
      valid: /[0-9]/.test(password),
    },
    {
      label: "At least one special character",
      valid: /[^A-Za-z0-9\s]/.test(password),
    },
  ];
}

// ==========================================
// PASSWORD STRENGTH
// ==========================================

function PasswordStrength({ password }) {
  const requirements =
    getPasswordRequirements(password);

  const score = requirements.filter(
    (requirement) => requirement.valid
  ).length;

  let strength = "Not entered";
  let barColor = "bg-gray-200";
  let textColor = "text-gray-400";

  if (password) {
    if (score <= 2) {
      strength = "Weak";
      barColor = "bg-red-500";
      textColor = "text-red-600";
    } else if (score <= 4) {
      strength = "Medium";
      barColor = "bg-amber-500";
      textColor = "text-amber-600";
    } else {
      strength = "Strong";
      barColor = "bg-emerald-500";
      textColor = "text-emerald-600";
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-gray-500">
          Password strength
        </p>

        <span
          className={`text-xs font-semibold ${textColor}`}
        >
          {strength}
        </span>
      </div>

      <div
        role="progressbar"
        aria-label="Password requirements satisfied"
        aria-valuemin={0}
        aria-valuemax={5}
        aria-valuenow={score}
        className="flex gap-1.5"
      >
        {[1, 2, 3, 4, 5].map((level) => (
          <div
            key={level}
            className={`h-1.5 flex-1 rounded-full
              transition-colors duration-300
              ${
                password && level <= score
                  ? barColor
                  : "bg-gray-200"
              }`}
          />
        ))}
      </div>

      <div
        className="rounded-xl border border-[#E2E7E2]
          bg-[#F8F9F7] p-4"
      >
        <p
          className="mb-3 text-xs font-semibold
            text-[#1D392F]"
        >
          Password requirements
        </p>

        <div className="space-y-2.5">
          {requirements.map((requirement) => (
            <div
              key={requirement.label}
              className="flex items-center gap-2"
            >
              {requirement.valid ? (
                <CheckCircle2
                  size={15}
                  className="shrink-0 text-emerald-600"
                />
              ) : (
                <Circle
                  size={15}
                  className="shrink-0 text-gray-400"
                />
              )}

              <span
                className={`text-xs ${
                  requirement.valid
                    ? "text-emerald-700"
                    : "text-gray-500"
                }`}
              >
                {requirement.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// CHANGE PASSWORD SECTION
// ==========================================

function ChangePassword({ user }) {
  const initialForm = {
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  };

  const [formData, setFormData] =
    useState(initialForm);

  const [errors, setErrors] = useState({});
  const [formVersion, setFormVersion] = useState(0);

  const isLocalAccount =
    user.authProvider === "local";

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors({});
  }

  function resetForm() {
    setFormData(initialForm);
    setErrors({});

    // Remount password fields to hide passwords.
    setFormVersion((previous) => previous + 1);
  }

  function validateForm() {
    const newErrors = {};

    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = formData;

    // Validate current password.

    if (!currentPassword) {
      newErrors.currentPassword =
        "Current password is required.";
    }

    // Validate new password.

    if (!newPassword) {
      newErrors.newPassword =
        "New password is required.";
    } else if (
      !getPasswordRequirements(newPassword).every(
        (requirement) => requirement.valid
      )
    ) {
      newErrors.newPassword =
        "Please satisfy all password requirements.";
    } else if (
      new TextEncoder().encode(newPassword).length > 72
    ) {
      newErrors.newPassword =
        "Password cannot exceed 72 bytes.";
    } else if (newPassword === currentPassword) {
      newErrors.newPassword =
        "New password must differ from your current password.";
    }

    // Validate password confirmation.

    if (!confirmPassword) {
      newErrors.confirmPassword =
        "Please confirm your new password.";
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword =
        "Passwords do not match.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!isLocalAccount) {
      return;
    }

    if (!validateForm()) {
      return;
    }

    toast(
      "Password validation passed. No password was changed.",
      {
        icon: "🔒",
        duration: 4500,
      }
    );

    resetForm();
  }

  return (
    <section
      id="admin-security"
      tabIndex={-1}
      className="scroll-mt-24 rounded-2xl
        border border-[#E2E7E2] bg-white"
    >
      {/* Section header */}

      <div
        className="flex items-center gap-3
          border-b border-[#E2E7E2] p-5 sm:p-6"
      >
        <div
          className="flex h-11 w-11 shrink-0
            items-center justify-center rounded-xl
            bg-[#E8EEE5] text-[#1F483A]"
        >
          <KeyRound size={22} />
        </div>

        <div>
          <h2
            className="font-semibold text-[#1D392F]
              sm:text-lg"
          >
            Change Password
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Manage your administrator account password.
          </p>
        </div>
      </div>

      {/* Authentication provider check */}

      {!isLocalAccount ? (
        <div className="p-5 sm:p-6">
          <div
            className="flex items-start gap-3
              rounded-xl border border-[#E2E7E2]
              bg-[#F8F9F7] p-4"
          >
            <Info
              size={20}
              className="mt-0.5 shrink-0
                text-[#1F483A]"
            />

            <div>
              <h3
                className="text-sm font-semibold
                  text-[#1D392F]"
              >
                Password management unavailable
              </h3>

              <p
                className="mt-2 text-sm
                  leading-relaxed text-gray-500"
              >
                {user.authProvider === "google"
                  ? "Your account uses Google authentication. Manage your password through your Google account."
                  : "Your authentication method could not be confirmed."}
              </p>

              {user.authProvider === "google" && (
                <a
                  href="https://myaccount.google.com/security"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center
                    gap-2 text-sm font-medium
                    text-[#1F483A] hover:underline"
                >
                  Manage Google Account
                  <ArrowRight size={15} />
                </a>
              )}
            </div>
          </div>
        </div>
      ) : (
        <form
          key={formVersion}
          onSubmit={handleSubmit}
          noValidate
          className="p-5 sm:p-6"
        >
          <div className="grid gap-8 xl:grid-cols-2">
            {/* Password fields */}

            <div className="space-y-5">
              <PasswordInput
                id="admin-current-password"
                label="Current Password"
                name="currentPassword"
                value={formData.currentPassword}
                onChange={handleChange}
                placeholder="Enter current password"
                error={errors.currentPassword}
                autoComplete="current-password"
              />

              <PasswordInput
                id="admin-new-password"
                label="New Password"
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                placeholder="Enter new password"
                error={errors.newPassword}
              />

              <PasswordInput
                id="admin-confirm-password"
                label="Confirm New Password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm new password"
                error={errors.confirmPassword}
              />

              {formData.confirmPassword &&
                formData.newPassword &&
                formData.newPassword ===
                  formData.confirmPassword && (
                  <div
                    className="flex items-center gap-2
                      text-xs text-emerald-600"
                  >
                    <CheckCircle2 size={15} />
                    Passwords match
                  </div>
                )}
            </div>

            {/* Password strength */}

            <div>
              <PasswordStrength
                password={formData.newPassword}
              />

              <div
                className="mt-5 flex items-start gap-3
                  rounded-xl bg-[#E8EEE5] p-4"
              >
                <ShieldCheck
                  size={21}
                  className="shrink-0 text-[#1F483A]"
                />

                <div>
                  <h3
                    className="text-sm font-semibold
                      text-[#1D392F]"
                  >
                    Protect your administrator account
                  </h3>

                  <p
                    className="mt-1.5 text-xs
                      leading-relaxed text-gray-600"
                  >
                    Use a long, unique password.
                    Avoid personal information and
                    passwords used on other websites.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Development notice */}

          <div
            className="mt-6 flex items-start gap-3
              rounded-lg border border-amber-200
              bg-amber-50 p-4 text-sm text-amber-800"
          >
            <Info
              size={18}
              className="mt-0.5 shrink-0"
            />

            <p>
              This feature is currently in UI preview
              mode. Use sample passwords only.
              Your current password will not be
              verified or changed until backend
              integration is completed.
            </p>
          </div>

          {/* Form actions */}

          <div
            className="mt-6 flex flex-wrap
              justify-end gap-3 border-t
              border-[#E2E7E2] pt-5"
          >
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center
                justify-center gap-2 rounded-lg
                border border-[#E2E7E2] px-5 py-2.5
                text-sm font-medium text-gray-600
                transition-colors hover:bg-gray-50"
            >
              <X size={16} />
              Cancel
            </button>

            <button
              type="submit"
              className="inline-flex items-center
                justify-center gap-2 rounded-lg
                bg-[#1F483A] px-5 py-2.5
                text-sm font-medium text-white
                transition-colors hover:bg-[#16382D]"
            >
              <ShieldCheck size={17} />
              Validate Password
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
// ==========================================
// SECURITY AND ACCESS
// ==========================================

// ==========================================
// SECURITY AND ACCESS
// ==========================================

function SecurityAccess({ onOpenSecurity }) {
  const items = [
    {
      icon: LockKeyhole,
      title: "Account Security",
      description:
        "Manage your password and account protection.",
      action: onOpenSecurity,
    },
    {
      icon: ShieldCheck,
      title: "Administrative Access",
      description:
        "Your account has the assigned administrator role.",
      status: "Administrator",
    },
    {
      icon: Settings,
      title: "Store Settings",
      description:
        "Manage store information and business preferences.",
      path: "/admin/settings",
    },
  ];

  return (
    <section
      className="rounded-2xl border
        border-[#E2E7E2] bg-white"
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
          <ShieldCheck size={22} />
        </div>

        <div>
          <h2
            className="font-semibold text-[#1D392F]
              sm:text-lg"
          >
            Security & Access
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Manage your administrative account access.
          </p>
        </div>
      </div>

      <div className="divide-y divide-[#E2E7E2]">
        {items.map((item) => {
          const Icon = item.icon;

          const content = (
            <>
              <div
                className="flex h-10 w-10 shrink-0
                  items-center justify-center
                  rounded-lg bg-[#F0F4EF]
                  text-[#1F483A]"
              >
                <Icon size={19} />
              </div>

              <div className="min-w-0 flex-1">
                <h3
                  className="text-sm font-medium
                    text-[#1D392F]"
                >
                  {item.title}
                </h3>

                <p
                  className="mt-1 text-xs
                    leading-relaxed text-gray-500
                    sm:text-sm"
                >
                  {item.description}
                </p>
              </div>

              {item.status && (
                <span
                  className="rounded-full
                    bg-emerald-50 px-3 py-1
                    text-xs font-medium
                    text-emerald-700"
                >
                  {item.status}
                </span>
              )}

              {(item.path || item.action) && (
                <ChevronRight
                  size={18}
                  className="shrink-0 text-gray-400"
                />
              )}
            </>
          );

          const rowClass = `
            flex w-full items-center gap-3
            p-5 text-left transition-colors
            sm:p-6
          `;

          if (item.action) {
            return (
              <button
                key={item.title}
                type="button"
                onClick={item.action}
                className={`${rowClass} hover:bg-gray-50`}
              >
                {content}
              </button>
            );
          }

          if (item.path) {
            return (
              <Link
                key={item.title}
                to={item.path}
                className={`${rowClass} hover:bg-gray-50`}
              >
                {content}
              </Link>
            );
          }

          return (
            <div
              key={item.title}
              className={`${rowClass} flex-wrap sm:flex-nowrap`}
            >
              {content}
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ==========================================
// ADMIN PROFILE PAGE
// ==========================================

function ProfileContent({ user }) {
  const [preview, setPreview] = useState(null);

  const securityRef = useRef(null);


  const profile = {
    ...user,
    ...preview,
  };

  function handleOpenSecurity() {
  const section = securityRef.current;

  if (!section) {
    return;
  }

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  section.scrollIntoView({
    behavior: reduceMotion ? "instant" : "smooth",
    block: "start",
  });

  section
    .querySelector("#admin-security")
    ?.focus({ preventScroll: true });
}

  return (
    <div className="space-y-6">
      {/* Page heading */}

      <div>
        <p
          className="text-xs font-semibold uppercase
            tracking-[0.18em] text-[#547E6B]"
        >
          Account Management
        </p>

        <h1
          className="mt-2 text-3xl font-semibold
            text-[#1D392F] sm:text-4xl"
        >
          My Profile
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Manage your administrative identity,
          personal information and account access.
        </p>
      </div>

      {preview && (
        <div
          className="flex flex-wrap items-center gap-3
            rounded-xl border border-amber-200
            bg-amber-50 p-4 text-sm text-amber-800"
        >
          <Info size={18} className="shrink-0" />

          <p className="flex-1">
            You are viewing unsaved profile changes.
          </p>

          <button
            type="button"
            onClick={() => setPreview(null)}
            className="font-medium underline"
          >
            Reset Preview
          </button>
        </div>
      )}

      <ProfileBanner user={profile} />

      <AccountSummary user={user} />

      <PersonalInformation
        key={JSON.stringify([
          profile.fullName,
          profile.email,
        ])}
        user={profile}
        onPreview={setPreview}
      />

      <SecurityAccess
  onOpenSecurity={handleOpenSecurity}
/>

<div
  ref={securityRef}
  className="scroll-mt-24"
>
  <ChangePassword user={user} />
</div>
    </div>
  );
}

export default function AdminProfile() {
  const { user } = useAuth();

console.log("Auth provider:", user?.authProvider);

  if (!user) {
    return (
      <div
        className="flex min-h-[50vh] items-center
          justify-center text-sm text-gray-500"
      >
        Administrator information is unavailable.
      </div>
    );
  }

  return (
    <ProfileContent
      key={JSON.stringify([
        user.id,
        user.fullName,
        user.email,
        user.authProvider,
      ])}
      user={user}
    />
  );
}