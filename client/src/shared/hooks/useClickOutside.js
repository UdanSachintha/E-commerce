import { useEffect } from "react";

export default function useClickOutside(
  ref,
  handler,
  enabled = true
) {
  useEffect(() => {
    if (!enabled) return;

    function handleMouseDown(event) {
      if (
        ref.current &&
        !ref.current.contains(event.target)
      ) {
        handler(event);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        handler(event);
      }
    }

    document.addEventListener(
      "mousedown",
      handleMouseDown
    );
    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleMouseDown
      );
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [ref, handler, enabled]);
}
