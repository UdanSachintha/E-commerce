
import { useState } from "react";
import { getAuthRedirect } from "../../utils/authRedirect";
import { Mail, LockKeyhole } from "lucide-react";
import {
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  ArrowRight,
  LoaderCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import AuthLayout from "../../layouts/AuthLayout";
import InputField from "../../components/common/InputField";
import useAuth from "../../hooks/useAuth";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: location.state?.email || "",
    password: "",
  });

  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setMessage("");
  };

  const validate = () => {
    const newErrors = {};

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(formData.email.trim())) {
      newErrors.email =
        "Please enter a valid email address.";
    }

    if (!formData.password) {
      newErrors.password =
        "Please enter your password.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading || !validate()) return;

    setLoading(true);
    setMessage("");

    try {
      const data = await login({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        rememberMe,
      });

      const firstName = data.user.fullName.split(" ")[0];

      toast.success(`Welcome back, ${firstName}!`);

      if (data.user.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate(getAuthRedirect(data.user), {
  replace: true,
});
      }

    } catch (error) {
      const response = error.response?.data;

      if (Array.isArray(response?.errors)) {
        const fieldErrors = {};

        response.errors.forEach((item) => {
          if (!fieldErrors[item.field]) {
            fieldErrors[item.field] = item.message;
          }
        });

        setErrors(fieldErrors);
      }

      const errorMessage =
        response?.message ||
        "Unable to sign in. Please try again.";

      setMessage(errorMessage);
      toast.error(errorMessage);

    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout variant="login">

      <h1 className="font-display text-4xl
        leading-tight text-heading">
        Welcome home.
      </h1>

      <p className="mt-3 text-sm text-muted">
        Your next favorite thing is waiting for you.
      </p>

      {/* Google login
      <button
        type="button"
        onClick={() =>
          toast("Google authentication coming soon.")
        }
        className="mt-8 h-12 w-full rounded-md
          bg-soft-green px-4 text-left text-sm
          font-medium hover:bg-cream"
      >
        Continue with Google
      </button>

      {/* Divider */}
      {/* <div className="my-7 flex items-center gap-3">

        <div className="h-px flex-1 bg-border" />

        <span className="text-xs text-muted">
          or use your email
        </span>

        <div className="h-px flex-1 bg-border" />

      </div> */}

      {/* Login form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-6"
      >

        <InputField
          label="Email address"
          name="email"
          type="email"
          placeholder="alex@example.com"
          value={formData.email}
          onChange={handleChange}
          error={errors.email}
          autoComplete="email"
          success={
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    formData.email
  ) && !errors.email
}
          icon={Mail}
          required
        />

        <InputField
          label="Password"
          name="password"
          type="password"
          placeholder="••••••••••••"
          value={formData.password}
          onChange={handleChange}
          error={errors.password}
          autoComplete="current-password"
          icon={LockKeyhole}
          required
        />

        <div className="flex flex-wrap items-center
          justify-between gap-3 text-xs">

          <label className="flex cursor-pointer
            items-center gap-2 text-muted">

            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) =>
                setRememberMe(e.target.checked)
              }
              className="h-4 w-4 accent-primary"
            />

            Remember me

          </label>

          <button
            type="button"
            onClick={() =>
              toast("Password recovery coming soon.")
            }
            className="text-primary hover:underline"
          >
            Forgot password?
          </button>

        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex h-12 w-full items-center
            gap-2 rounded-md bg-primary px-4
            text-sm font-medium text-white
            hover:bg-heading disabled:cursor-not-allowed
            disabled:opacity-60"
        >

          {loading ? (
            <>
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
              Signing in...
            </>
          ) : (
            <>
              Sign in
              <ArrowRight size={16} />
            </>
          )}

        </button>

      </form>

      {message && (
        <p
          role="alert"
          className="mt-4 rounded-md bg-red-50
            p-3 text-sm text-red-700"
        >
          {message}
        </p>
      )}

      <p className="mt-5 text-xs text-muted">
        Sign in to access your account.
      </p>

      <div className="mt-7 border-t border-border pt-7">

        <p className="text-sm text-primary">
          New here?

          <Link
            to="/register"
            className="ml-2 font-medium hover:underline"
          >
            Create an account
          </Link>
        </p>

      </div>

    </AuthLayout>
  );
}
