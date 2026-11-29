
import { useState } from "react";

export default function AccountAvatar({
  user,
  size = "large",
}) {
  const [failedImage, setFailedImage] =
    useState(null);

  const initials = (user?.fullName || "Customer")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0))
    .join("")
    .toUpperCase();

  const sizes = {
    small: "h-10 w-10 text-sm",
    medium: "h-14 w-14 text-lg",
    large: "h-20 w-20 text-2xl",
  };

  const showImage =
    user?.avatar &&
    failedImage !== user.avatar;

  return (
    <div
      className={`flex shrink-0 items-center
        justify-center overflow-hidden
        rounded-full bg-soft-green
        font-semibold text-primary
        ${sizes[size] || sizes.large}`}
    >

      {showImage ? (

        <img
          src={user.avatar}
          alt={`${user.fullName || "Customer"} profile`}
          referrerPolicy="no-referrer"
          onError={() =>
            setFailedImage(user.avatar)
          }
          className="h-full w-full object-cover"
        />

      ) : (

        initials

      )}

    </div>
  );
}
