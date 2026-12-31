import { useRef, useState, useEffect, } from "react";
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
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import toast from "react-hot-toast";
import useAuth from "../../auth/hooks/useAuth";

import {useNavigate } from "react-router-dom";

import {
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
} from "../../admin/services/adminApi";


// ==========================================
// API FIELD ERROR FORMATTER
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

// ==========================================
// PERSONAL INFORMATION
// ==========================================

function PersonalInformation({
  user,
  onSave,
}) {
  const [isEditing, setIsEditing] =
    useState(false);

  const [isSaving, setIsSaving] =
    useState(false);

  const [fullName, setFullName] =
    useState(user.fullName || "");

  const [errors, setErrors] =
    useState({});

  const [formError, setFormError] =
    useState("");

  const submittingRef = useRef(false);

  const hasChanges =
    fullName.trim() !== user.fullName;

  // START EDITING

  const handleEdit = () => {
    setFullName(user.fullName || "");
    setErrors({});
    setFormError("");
    setIsEditing(true);
  };

  // CANCEL EDITING

  const handleCancel = () => {
    if (submittingRef.current) return;

    setFullName(user.fullName || "");
    setErrors({});
    setFormError("");
    setIsEditing(false);
  };

  // HANDLE INPUT

  const handleChange = (event) => {
    setFullName(event.target.value);

    setErrors((previous) => ({
      ...previous,
      fullName: "",
    }));

    setFormError("");
  };

  // VALIDATE FORM

  const validateForm = () => {
    const nextErrors = {};

    if (!fullName.trim()) {
      nextErrors.fullName =
        "Full name is required.";
    } else if (
      fullName.trim().length < 2
    ) {
      nextErrors.fullName =
        "Full name must contain at least 2 characters.";
    } else if (
      fullName.trim().length > 100
    ) {
      nextErrors.fullName =
        "Full name cannot exceed 100 characters.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  // SAVE PROFILE

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      submittingRef.current ||
      !isEditing
    ) {
      return;
    }

    if (!validateForm()) {
      return;
    }

    if (!hasChanges) {
      setIsEditing(false);
      return;
    }

    submittingRef.current = true;

    setIsSaving(true);
    setFormError("");

    try {
      const response =
        await updateAdminProfile({
          fullName: fullName.trim(),
        });

      onSave(response.user);

      setFullName(
        response.user.fullName
      );

      setIsEditing(false);

      toast.success(
        response.message ||
          "Profile updated successfully."
      );
    } catch (error) {
      const fieldErrors =
        getApiFieldErrors(error);

      setErrors(fieldErrors);

      const message =
        error.response?.data?.message ||
        "Unable to update your profile.";

      setFormError(message);

      toast.error(message);
    } finally {
      submittingRef.current = false;
      setIsSaving(false);
    }
  };

  return (
    <section
      className="rounded-2xl border
        border-[#E2E7E2] bg-white
        p-5 sm:p-6"
    >
      {/* SECTION HEADER */}

      <div
        className="mb-6 flex flex-wrap
          items-start justify-between
          gap-4"
      >
        <div className="flex gap-3">
          <div
            className="flex h-11 w-11
              shrink-0 items-center
              justify-center rounded-xl
              bg-[#E8EEE5] text-[#1F483A]"
          >
            <UserRound size={21} />
          </div>

          <div>
            <h2
              className="text-lg font-semibold
                text-[#1D392F]"
            >
              Personal Information
            </h2>

            <p
              className="mt-1 text-sm
                text-[#737D76]"
            >
              Manage your administrator
              account information.
            </p>
          </div>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={handleEdit}
            className="inline-flex items-center
              gap-2 rounded-lg border
              border-[#DCDDD7] px-4 py-2
              text-sm font-medium
              text-[#1F483A] transition
              hover:bg-[#E8EEE5]"
          >
            <Pencil size={16} />
            Edit Profile
          </button>
        )}
      </div>

      {/* ERROR MESSAGE */}

      {formError && (
        <div
          role="alert"
          className="mb-5 flex items-start
            gap-3 rounded-xl border
            border-red-200 bg-red-50
            p-4 text-sm text-red-700"
        >
          <AlertCircle
            size={18}
            className="shrink-0"
          />

          {formError}
        </div>
      )}

      {/* PROFILE FORM */}

      <form
        onSubmit={handleSubmit}
        noValidate
      >
        <fieldset
          disabled={isSaving}
          className="grid gap-5
            sm:grid-cols-2"
        >
          {/* FULL NAME */}

          <div>
            <label
              htmlFor="admin-full-name"
              className="mb-2 block text-sm
                font-medium text-[#1D392F]"
            >
              Full Name
            </label>

            <input
              id="admin-full-name"
              type="text"
              value={fullName}
              onChange={handleChange}
              readOnly={!isEditing}
              maxLength={100}
              autoComplete="name"
              aria-invalid={
                Boolean(errors.fullName)
              }
              aria-describedby={
                errors.fullName
                  ? "admin-full-name-error"
                  : undefined
              }
              className={`w-full rounded-xl
                border px-4 py-3 text-sm
                outline-none transition
                ${
                  errors.fullName
                    ? "border-red-400"
                    : "border-[#DCDDD7]"
                }
                ${
                  isEditing
                    ? "bg-white focus:border-[#1F483A] focus:ring-2 focus:ring-[#1F483A]/10"
                    : "bg-[#F8F9F7] text-[#737D76]"
                }`}
            />

            {errors.fullName && (
              <p
                id="admin-full-name-error"
                className="mt-1.5 text-xs
                  text-red-600"
              >
                {errors.fullName}
              </p>
            )}
          </div>

          {/* EMAIL ADDRESS */}

          <div>
            <label
              htmlFor="admin-email"
              className="mb-2 block text-sm
                font-medium text-[#1D392F]"
            >
              Email Address
            </label>

            <input
              id="admin-email"
              type="email"
              value={user.email || ""}
              readOnly
              className="w-full rounded-xl
                border border-[#DCDDD7]
                bg-[#F8F9F7] px-4 py-3
                text-sm text-[#737D76]"
            />

            <p
              className="mt-1.5 text-xs
                text-[#737D76]"
            >
              Email address cannot be
              changed here.
            </p>
          </div>

          {/* ACCOUNT ROLE */}

          <div>
            <label
              htmlFor="admin-role"
              className="mb-2 block text-sm
                font-medium text-[#1D392F]"
            >
              Account Role
            </label>

            <input
              id="admin-role"
              value="Administrator"
              readOnly
              className="w-full rounded-xl
                border border-[#DCDDD7]
                bg-[#F8F9F7] px-4 py-3
                text-sm text-[#737D76]"
            />
          </div>

          {/* AUTHENTICATION METHOD */}

          <div>
            <label
              htmlFor="admin-auth-provider"
              className="mb-2 block text-sm
                font-medium text-[#1D392F]"
            >
              Authentication Method
            </label>

            <input
              id="admin-auth-provider"
              value={
                user.authProvider === "google"
                  ? "Google Account"
                  : user.authProvider === "local"
                    ? "Password Account"
                    : "Not specified"
              }
              readOnly
              className="w-full rounded-xl
                border border-[#DCDDD7]
                bg-[#F8F9F7] px-4 py-3
                text-sm text-[#737D76]"
            />
          </div>
        </fieldset>

        {/* FORM ACTIONS */}

        {isEditing && (
          <div
            className="mt-6 flex flex-wrap
              items-center justify-end gap-3
              border-t border-[#E2E7E2]
              pt-5"
          >
            <button
              type="button"
              onClick={handleCancel}
              disabled={isSaving}
              className="inline-flex items-center
                gap-2 rounded-xl border
                border-[#DCDDD7] px-5 py-2.5
                text-sm font-medium
                text-[#737D76]
                hover:bg-gray-50
                disabled:opacity-50"
            >
              <X size={16} />
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                isSaving || !hasChanges
              }
              className="inline-flex items-center
                justify-center gap-2
                rounded-xl bg-[#1F483A]
                px-5 py-2.5 text-sm
                font-medium text-white
                transition hover:bg-[#17392E]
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
                : "Save Changes"}
            </button>
          </div>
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

// ==========================================
// CHANGE ADMINISTRATOR PASSWORD
// ==========================================

function ChangePassword({
  user,
  onPasswordChanged,
}) {
  const initialForm = {
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  };

  const [formData, setFormData] =
    useState(initialForm);

  const [errors, setErrors] =
    useState({});

  const [formError, setFormError] =
    useState("");

  const [isSaving, setIsSaving] =
    useState(false);

  const [formVersion, setFormVersion] =
    useState(0);

  const submittingRef = useRef(false);

  const isLocalAccount =
    user.authProvider === "local";

  // HANDLE INPUT CHANGE

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
      ...(name === "newPassword"
        ? { confirmPassword: "" }
        : {}),
    }));

    setFormError("");
  };

  // RESET FORM

  const resetForm = () => {
    setFormData(initialForm);
    setErrors({});
    setFormError("");

    setFormVersion(
      (previous) => previous + 1
    );
  };

  // VALIDATE PASSWORD FORM

  const validateForm = () => {
    const nextErrors = {};

    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = formData;

    const encoder = new TextEncoder();

    if (!currentPassword) {
      nextErrors.currentPassword =
        "Current password is required.";
    } else if (
      encoder.encode(currentPassword)
        .length > 72
    ) {
      nextErrors.currentPassword =
        "Password cannot exceed 72 bytes.";
    }

    if (!newPassword) {
      nextErrors.newPassword =
        "New password is required.";
    } else if (
      newPassword.length < 8 ||
      !/[A-Z]/.test(newPassword) ||
      !/[a-z]/.test(newPassword) ||
      !/[0-9]/.test(newPassword) ||
      !/[^A-Za-z0-9\s]/.test(newPassword)
    ) {
      nextErrors.newPassword =
        "New password must meet all password requirements.";
    } else if (
      encoder.encode(newPassword)
        .length > 72
    ) {
      nextErrors.newPassword =
        "Password cannot exceed 72 bytes.";
    } else if (
      newPassword === currentPassword
    ) {
      nextErrors.newPassword =
        "New password must be different from your current password.";
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword =
        "Please confirm your new password.";
    } else if (
      confirmPassword !== newPassword
    ) {
      nextErrors.confirmPassword =
        "Passwords do not match.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  // SUBMIT PASSWORD CHANGE

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !isLocalAccount ||
      submittingRef.current
    ) {
      return;
    }

    if (!validateForm()) {
      return;
    }

    submittingRef.current = true;

    setIsSaving(true);
    setFormError("");

    try {
      const response =
        await changeAdminPassword({
          currentPassword:
            formData.currentPassword,

          newPassword:
            formData.newPassword,

          confirmPassword:
            formData.confirmPassword,
        });

      resetForm();

      toast.success(
        response.message ||
          "Password changed successfully."
      );

      // BACKEND INVALIDATES THE SESSION

      onPasswordChanged();
    } catch (error) {
      const fieldErrors =
        getApiFieldErrors(error);

      setErrors(fieldErrors);

      const message =
        error.response?.data?.message ||
        "Unable to change your password.";

      setFormError(message);

      toast.error(message);
    } finally {
      submittingRef.current = false;
      setIsSaving(false);
    }
  };

  return (
    <section
      id="admin-security"
      tabIndex={-1}
      className="rounded-2xl border
        border-[#E2E7E2] bg-white
        p-5 outline-none sm:p-6"
    >
      {/* SECTION HEADER */}

      <div className="mb-6 flex gap-3">
        <div
          className="flex h-11 w-11
            shrink-0 items-center
            justify-center rounded-xl
            bg-[#E8EEE5] text-[#1F483A]"
        >
          <LockKeyhole size={21} />
        </div>

        <div>
          <h2
            className="text-lg font-semibold
              text-[#1D392F]"
          >
            Change Password
          </h2>

          <p
            className="mt-1 text-sm
              text-[#737D76]"
          >
            Update your password to keep
            your administrator account secure.
          </p>
        </div>
      </div>

      {/* NON-LOCAL ACCOUNT */}

      {!isLocalAccount ? (
        <div
          className="rounded-xl border
            border-[#E2E7E2] bg-[#F8F9F7]
            p-5"
        >
          <div className="flex gap-3">
            <Info
              size={20}
              className="shrink-0
                text-[#1F483A]"
            />

            <div>
              <h3
                className="font-medium
                  text-[#1D392F]"
              >
                Password management unavailable
              </h3>

              <p
                className="mt-2 text-sm
                  text-[#737D76]"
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
                  className="mt-3 inline-block
                    text-sm font-medium
                    text-[#1F483A]
                    hover:underline"
                >
                  Manage Google Account
                </a>
              )}
            </div>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
        >
          {/* API ERROR */}

          {formError && (
            <div
              role="alert"
              className="mb-5 flex
                items-start gap-3 rounded-xl
                border border-red-200
                bg-red-50 p-4 text-sm
                text-red-700"
            >
              <AlertCircle
                size={18}
                className="shrink-0"
              />

              {formError}
            </div>
          )}

          <fieldset
            disabled={isSaving}
            className="space-y-5"
          >
            {/* CURRENT PASSWORD */}

            <PasswordInput
              key={`current-${formVersion}`}
              id="admin-current-password"
              label="Current Password"
              name="currentPassword"
              value={
                formData.currentPassword
              }
              onChange={handleChange}
              placeholder="Enter current password"
              error={
                errors.currentPassword
              }
              autoComplete="current-password"
            />

            {/* NEW PASSWORD */}

            <PasswordInput
              key={`new-${formVersion}`}
              id="admin-new-password"
              label="New Password"
              name="newPassword"
              value={formData.newPassword}
              onChange={handleChange}
              placeholder="Enter new password"
              error={errors.newPassword}
              autoComplete="new-password"
            />

            {/* PASSWORD STRENGTH */}

            <PasswordStrength
              password={formData.newPassword}
            />

            {/* CONFIRM PASSWORD */}

            <PasswordInput
              key={`confirm-${formVersion}`}
              id="admin-confirm-password"
              label="Confirm New Password"
              name="confirmPassword"
              value={
                formData.confirmPassword
              }
              onChange={handleChange}
              placeholder="Confirm new password"
              error={
                errors.confirmPassword
              }
              autoComplete="new-password"
            />
          </fieldset>

          {/* SECURITY NOTICE */}

          <div
            className="mt-6 flex items-start
              gap-3 rounded-xl border
              border-amber-200 bg-amber-50
              p-4"
          >
            <ShieldCheck
              size={20}
              className="shrink-0
                text-amber-700"
            />

            <div>
              <h3
                className="text-sm font-medium
                  text-amber-800"
              >
                Session Security
              </h3>

              <p
                className="mt-1 text-sm
                  leading-relaxed
                  text-amber-700"
              >
                Changing your password will
                invalidate your existing
                sessions. You will need to
                sign in again using your
                new password.
              </p>
            </div>
          </div>

          {/* FORM ACTIONS */}

          <div
            className="mt-6 flex flex-wrap
              justify-end gap-3 border-t
              border-[#E2E7E2] pt-5"
          >
            <button
              type="button"
              onClick={resetForm}
              disabled={isSaving}
              className="rounded-xl border
                border-[#DCDDD7] px-5 py-2.5
                text-sm font-medium
                text-[#737D76]
                hover:bg-gray-50
                disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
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
                <LockKeyhole size={17} />
              )}

              {isSaving
                ? "Changing Password..."
                : "Change Password"}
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

// ==========================================
// ADMINISTRATOR PROFILE CONTENT
// ==========================================

function ProfileContent({
  user,
  onProfileUpdated,
  onPasswordChanged,
}) {
  const securityRef = useRef(null);

  // SCROLL TO SECURITY SECTION

  const handleOpenSecurity = () => {
    const prefersReducedMotion =
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

    securityRef.current?.scrollIntoView({
      behavior: prefersReducedMotion
        ? "auto"
        : "smooth",

      block: "start",
    });

    securityRef.current
      ?.querySelector("#admin-security")
      ?.focus({
        preventScroll: true,
      });
  };

  return (
    <div className="space-y-6">
      {/* PAGE HEADING */}

      <div>
        <p
          className="mb-2 text-xs
            font-semibold uppercase
            tracking-wider text-[#737D76]"
        >
          Account Management
        </p>

        <h1
          className="text-2xl font-semibold
            text-[#1D392F] sm:text-3xl"
        >
          Administrator Profile
        </h1>

        <p
          className="mt-2 text-sm
            text-[#737D76]"
        >
          Manage your personal information,
          administrator access and account
          security.
        </p>
      </div>

      {/* PROFILE BANNER */}

      <ProfileBanner user={user} />

      {/* ACCOUNT SUMMARY */}

      <AccountSummary user={user} />

      {/* PERSONAL INFORMATION */}

      <PersonalInformation
        key={JSON.stringify([
          user.id,
          user.fullName,
        ])}
        user={user}
        onSave={onProfileUpdated}
      />

      {/* SECURITY ACCESS */}

      <SecurityAccess
        onOpenSecurity={handleOpenSecurity}
      />

      {/* CHANGE PASSWORD */}

      <div
        ref={securityRef}
        className="scroll-mt-24"
      >
        <ChangePassword
          user={user}
          onPasswordChanged={
            onPasswordChanged
          }
        />
      </div>
    </div>
  );
}

// ==========================================
// ADMINISTRATOR PROFILE PAGE
// ==========================================

export default function AdminProfile() {
  const {
    user,
    updateUser,
    clearSession,
  } = useAuth();

  const navigate = useNavigate();

  const [profile, setProfile] =
    useState(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [loadError, setLoadError] =
    useState("");

  const [retryCount, setRetryCount] =
    useState(0);

  const [sessionExpired, setSessionExpired] =
  useState(false);

  const userId = user?.id;

  // LOAD ADMINISTRATOR PROFILE

  useEffect(() => {
    if (!userId) {
      setProfile(null);
      setIsLoading(false);
      return;
    }

    let active = true;

    const loadProfile = async () => {
      setIsLoading(true);
      setLoadError("");
      setProfile(null);

      try {
        const response =
          await getAdminProfile();

        if (!active) {
          return;
        }

        setProfile(response.user);
      } catch (error) {
        if (!active) {
          return;
        }

        if (error.response?.status === 401) {
           setSessionExpired(true);
            return;
     }

        setLoadError(
          error.response?.data?.message ||
            "Unable to retrieve your administrator profile."
        );
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, [userId, retryCount]);

  // RETRY PROFILE REQUEST

  const handleRetry = () => {
    setRetryCount(
      (previous) => previous + 1
    );
  };

  // HANDLE SUCCESSFUL PROFILE UPDATE

  const handleProfileUpdated = (
    updatedProfile
  ) => {
    setProfile(updatedProfile);

    updateUser(updatedProfile);
  };

  // HANDLE SUCCESSFUL PASSWORD CHANGE

  const handlePasswordChanged = () => {
    clearSession();

    navigate("/login", {
      replace: true,
    });
  };

  // LOADING STATE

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

        <p
          className="text-sm
            text-[#737D76]"
        >
          Loading administrator profile...
        </p>
      </div>
    );
  }

  // ERROR STATE

  if (loadError) {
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
            Unable to Load Profile
          </h2>

          <p
            role="alert"
            className="mt-2 text-sm
              text-[#737D76]"
          >
            {loadError}
          </p>

          <button
            type="button"
            onClick={handleRetry}
            className="mt-6 inline-flex
              items-center gap-2 rounded-xl
              bg-[#1F483A] px-5 py-3
              text-sm font-medium
              text-white
              hover:bg-[#17392E]"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // PROFILE UNAVAILABLE

  if (!user || !profile) {
    return (
      <div
        className="rounded-2xl border
          border-[#E2E7E2] bg-white
          p-8 text-center"
      >
        <p className="text-[#737D76]">
          Administrator profile is unavailable.
        </p>
      </div>
    );
  }

  // RENDER PROFILE PAGE

  return (
    <ProfileContent
      key={profile.id}
      user={profile}
      onProfileUpdated={
        handleProfileUpdated
      }
      onPasswordChanged={
        handlePasswordChanged
      }
    />
  );
}