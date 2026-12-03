import { useState } from "react";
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
// SECURITY AND ACCESS
// ==========================================

function SecurityAccess() {
  const items = [
    {
      icon: LockKeyhole,
      title: "Account Security",
      description:
        "Password management and account protection.",
      upcoming: true,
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
      className="rounded-2xl border border-[#E2E7E2]
        bg-white"
    >
      <div
        className="flex items-center gap-3 border-b
          border-[#E2E7E2] p-5 sm:p-6"
      >
        <div
          className="flex h-11 w-11 items-center
            justify-center rounded-xl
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

              {item.upcoming && (
                <span
                  className="rounded-full bg-gray-100
                    px-3 py-1 text-xs text-gray-500"
                >
                  Coming soon
                </span>
              )}

              {item.status && (
                <span
                  className="rounded-full
                    bg-emerald-50 px-3 py-1
                    text-xs font-medium text-emerald-700"
                >
                  {item.status}
                </span>
              )}

              {item.path && (
                <ChevronRight
                  size={18}
                  className="shrink-0 text-gray-400"
                />
              )}
            </>
          );

          return item.path ? (
            <Link
              key={item.title}
              to={item.path}
              className="flex items-center gap-3
                p-5 transition-colors
                hover:bg-gray-50 sm:p-6"
            >
              {content}
            </Link>
          ) : (
            <div
              key={item.title}
              className="flex flex-wrap items-center
                gap-3 p-5 sm:flex-nowrap sm:p-6"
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

  const profile = {
    ...user,
    ...preview,
  };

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

      <SecurityAccess />
    </div>
  );
}

export default function AdminProfile() {
  const { user } = useAuth();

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