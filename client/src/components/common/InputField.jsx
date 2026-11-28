
import { useId, useState } from "react";

import {
  Eye,
  EyeOff,
  CircleAlert,
  CircleCheck,
} from "lucide-react";

export default function InputField({
  label,
  name,
  type = "text",
  placeholder,
  value,
  onChange,
  onBlur,
  error,
  helperText,
  autoComplete,
  required = false,
  disabled = false,
  icon: Icon,
  success = false,
}) {
  const id = useId();

  const [showPassword, setShowPassword] =
    useState(false);

  const isPassword = type === "password";

  const inputType = isPassword
    ? showPassword
      ? "text"
      : "password"
    : type;

  const hasError = Boolean(error);

  const isSuccess = success && !hasError;

  const messageId = `${id}-message`;

  return (
    <div className="w-full">

      {/* Input label */}
      <label
        htmlFor={id}
        className="mb-2 block text-sm
          font-medium text-heading"
      >
        {label}

        {required && (
          <span className="ml-1 text-red-500">
            *
          </span>
        )}
      </label>

      {/* Input container */}
      <div
        className={`group relative flex
          min-h-[54px] items-center gap-3
          rounded-xl border bg-white px-4
          transition-all duration-200
          ${
            hasError
              ? "border-red-400 focus-within:ring-4 focus-within:ring-red-500/10"
              : isSuccess
                ? "border-primary focus-within:ring-4 focus-within:ring-primary/10"
                : "border-border hover:border-primary/50 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10"
          }
          ${
            disabled
              ? "cursor-not-allowed opacity-60"
              : ""
          }`}
      >

        {/* Left input icon */}
        {Icon && (
          <Icon
            size={20}
            strokeWidth={1.7}
            aria-hidden="true"
            className={`shrink-0 transition-colors
              ${
                hasError
                  ? "text-red-500"
                  : "text-muted group-focus-within:text-primary"
              }`}
          />
        )}

        {/* Actual input field */}
        <input
          id={id}
          name={name}
          type={inputType}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          aria-invalid={hasError}
          aria-describedby={
            error || helperText
              ? messageId
              : undefined
          }
          className="auth-input min-w-0 flex-1
            bg-transparent py-4 text-base
            text-heading outline-none
            placeholder:text-muted/80
            disabled:cursor-not-allowed
            sm:text-sm"
        />

        {/* Password visibility button */}
        {isPassword && (
          <button
            type="button"
            disabled={disabled}
            onClick={() =>
              setShowPassword((previous) => !previous)
            }
            aria-label={
              showPassword
                ? "Hide password"
                : "Show password"
            }
            aria-controls={id}
            className="shrink-0 rounded-md p-1
              text-muted transition-colors
              hover:text-primary
              focus-visible:outline-2
              focus-visible:outline-primary"
          >
            {showPassword ? (
              <EyeOff size={20} strokeWidth={1.7} />
            ) : (
              <Eye size={20} strokeWidth={1.7} />
            )}
          </button>
        )}

        {/* Success icon */}
        {isSuccess && !isPassword && (
          <CircleCheck
            size={19}
            aria-label="Valid input"
            className="shrink-0 text-primary"
          />
        )}

        {/* Error icon */}
        {hasError && !isPassword && (
          <CircleAlert
            size={19}
            aria-hidden="true"
            className="shrink-0 text-red-500"
          />
        )}

      </div>

      {/* Validation error message */}
      {hasError && (
        <p
          id={messageId}
          role="alert"
          className="mt-2 flex items-start gap-1.5
            text-xs leading-relaxed text-red-600"
        >
          <CircleAlert
            size={14}
            aria-hidden="true"
            className="mt-0.5 shrink-0"
          />

          {error}
        </p>
      )}

      {/* Helper message */}
      {!hasError && helperText && (
        <p
          id={messageId}
          className="mt-2 text-xs
            leading-relaxed text-muted"
        >
          {helperText}
        </p>
      )}

    </div>
  );
}
