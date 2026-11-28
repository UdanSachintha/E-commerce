
import jwt from "jsonwebtoken";

export const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
});

export const generateToken = (
  res,
  userId,
  rememberMe = false
) => {
  const expiresIn = rememberMe ? "7d" : "1d";

  const token = jwt.sign(
    { id: userId.toString() },
    process.env.JWT_SECRET,
    { expiresIn }
  );

  const cookieOptions = getCookieOptions();

  if (rememberMe) {
    cookieOptions.maxAge = 7 * 24 * 60 * 60 * 1000;
  }

  res.cookie("token", token, cookieOptions);
};
