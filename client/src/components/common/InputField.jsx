
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function InputField({
  label,
  name,
  type = "text",
  placeholder,
  value,
  onChange,
  error,
  helperText,
  autoComplete,
  required = false,
}) {
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";

  return (
    <div className="w-full">

      <label
        htmlFor={name}
        className="mb-2 block text-xs font-medium
          lg:mb-1
          text-heading"
      >
        {label}
      </label>

      <div className="relative">

        <input
          id={name}
          name={name}
          type={isPassword && showPassword ? "text" : type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error || helperText ? `${name}-message` : undefined
          }
          className={`h-12 w-full rounded-md border
            lg:h-10
            bg-white px-3.5 text-sm outline-none
            placeholder:text-muted
            focus:border-primary focus:ring-2
            focus:ring-primary/10
            ${isPassword ? "pr-12" : ""}
            ${error ? "border-red-500" : "border-border"}`}
        />

        {isPassword && (
          <button
            type="button"
            aria-label={showPassword
              ? "Hide password"
              : "Show password"}
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2
              -translate-y-1/2 text-muted"
          >
            {showPassword
              ? <EyeOff size={18} />
              : <Eye size={18} />}
          </button>
        )}

      </div>

      {(error || helperText) && (
        <p
          id={`${name}-message`}
          className={`mt-2 text-xs
            ${error ? "text-red-600" : "text-muted"}`}
        >
          {error || helperText}
        </p>
      )}

    </div>
  );
}
