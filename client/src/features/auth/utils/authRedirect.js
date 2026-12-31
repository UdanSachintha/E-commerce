export function getAuthRedirect(user) {
  if (user?.role === "admin") {
    return "/admin";
  }

  if (user?.role === "customer") {
    return "/shop";
  }

  return "/";
}