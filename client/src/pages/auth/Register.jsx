
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, LoaderCircle } from "lucide-react";
import toast from "react-hot-toast";

import AuthLayout from "../../layouts/AuthLayout";
import InputField from "../../components/common/InputField";
import { registerUser } from "../../services/authApi";

export default function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
  });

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

    const fullName = formData.fullName.trim();

    if (fullName.length < 2 || fullName.length > 100) {
      newErrors.fullName =
        "Full name must contain 2–100 characters.";
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(formData.email.trim())) {
      newErrors.email =
        "Please enter a valid email address.";
    }

    if (
      formData.password.length < 8 ||
      !/\d/.test(formData.password)
    ) {
      newErrors.password =
        "Use at least 8 characters, including a number.";
    } else if (
      new TextEncoder().encode(formData.password).length > 72
    ) {
      newErrors.password = "Password is too long.";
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
      const data = await registerUser({
        fullName: formData.fullName.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      toast.success(data.message);

      navigate("/login", {
        replace: true,
        state: {
          email: formData.email.trim().toLowerCase(),
        },
      });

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
        "Unable to create account. Please try again.";

      setMessage(errorMessage);
      toast.error(errorMessage);

    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>

      <h1 className="font-display text-4xl
        leading-tight text-heading">
        Make yourself at home.
      </h1>

      <p className="mt-3 text-sm text-muted">
        Create an account for a more considered
        kind of shopping.
      </p>

      {/* Google registration */}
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
      <div className="my-7 flex items-center gap-3">
        <div className="h-px flex-1 bg-border" />

        <span className="text-xs text-muted">
          or use your email
        </span>

        <div className="h-px flex-1 bg-border" />
      </div>

      {/* Registration form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-6"
      >

        <InputField
          label="Full name"
          name="fullName"
          placeholder="Alex Morgan"
          value={formData.fullName}
          onChange={handleChange}
          error={errors.fullName}
          autoComplete="name"
          required
        />

        <InputField
          label="Email address"
          name="email"
          type="email"
          placeholder="alex@example.com"
          value={formData.email}
          onChange={handleChange}
          error={errors.email}
          autoComplete="email"
          required
        />

        <InputField
          label="Password"
          name="password"
          type="password"
          placeholder="Create a password · 8+ characters"
          value={formData.password}
          onChange={handleChange}
          error={errors.password}
          helperText="Use at least 8 characters, including a number."
          autoComplete="new-password"
          required
        />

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
              Creating account...
            </>
          ) : (
            <>
              Create account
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
        By continuing, you agree to our Terms & Privacy Policy.
      </p>

      <div className="mt-7 border-t border-border pt-7">

        <p className="text-sm text-primary">
          Already part of the family?

          <Link
            to="/login"
            className="ml-2 font-medium hover:underline"
          >
            Sign in
          </Link>
        </p>

      </div>

    </AuthLayout>
  );
}
