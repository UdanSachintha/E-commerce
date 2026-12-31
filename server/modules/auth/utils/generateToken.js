import jwt from "jsonwebtoken";

export const getCookieOptions = () => {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  };
};


export const generateToken = (
  res,
  userId,
  rememberMe = false,
  tokenVersion = 0
) => {
  const expiresIn = rememberMe
    ? "7d"
    : "1d";

  const token = jwt.sign(
    {
      id: userId.toString(),
      tokenVersion,
    },
    process.env.JWT_SECRET,
    {
      expiresIn,
    }
  );

  res.cookie("token", token, {
    httpOnly: true,

    secure:
      process.env.NODE_ENV === "production",

    sameSite: "lax",

    path: "/",

    maxAge: rememberMe
      ? 7 * 24 * 60 * 60 * 1000
      : 24 * 60 * 60 * 1000,
  });

  return token;
};

// export default generateToken;