import crypto from "node:crypto";

const QUOTE_VALIDITY_SECONDS = 300;

function getSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured.");
  }

  return secret;
}

export function createCartSnapshot(cart) {
  return {
    currency: cart.currency || "LKR",

    items: cart.items
      .map((item) => ({
        productId: String(item.productId),

        quantity: item.quantity,

        effectivePrice: item.effectivePrice,

        isAvailable: item.isAvailable,
      }))
      .sort((a, b) =>
        a.productId.localeCompare(b.productId)
      ),

    subtotal: cart.subtotal,
  };
}

export function createCartFingerprint(cart) {
  return crypto
    .createHash("sha256")
    .update(
      JSON.stringify(createCartSnapshot(cart))
    )
    .digest("hex");
}

export function createCheckoutToken(customerId, cart) {
  const now = Math.floor(Date.now() / 1000);

  const payload = {
    purpose: "cart-checkout",

    customerId: String(customerId),

    fingerprint: createCartFingerprint(cart),

    issuedAt: now,

    expiresAt: now + QUOTE_VALIDITY_SECONDS,
  };

  const encodedPayload = Buffer.from(
    JSON.stringify(payload)
  ).toString("base64url");

  const signature = crypto
    .createHmac("sha256", getSecret())
    .update(`cart-checkout:${encodedPayload}`)
    .digest("base64url");

  return {
    token: `${encodedPayload}.${signature}`,

    expiresAt: new Date(
      payload.expiresAt * 1000
    ).toISOString(),
  };
}

export function verifyCheckoutToken(
  token,
  customerId,
  cart
) {
  try {
    if (
      typeof token !== "string" ||
      token.length > 4096
    ) {
      return false;
    }

    const parts = token.split(".");

    if (parts.length !== 2) {
      return false;
    }

    const [encodedPayload, signature] = parts;

    const expectedSignature = crypto
      .createHmac("sha256", getSecret())
      .update(`cart-checkout:${encodedPayload}`)
      .digest();

    const receivedSignature = Buffer.from(
      signature,
      "base64url"
    );

    if (
      receivedSignature.length !==
      expectedSignature.length
    ) {
      return false;
    }

    if (
      !crypto.timingSafeEqual(
        receivedSignature,
        expectedSignature
      )
    ) {
      return false;
    }

    const payload = JSON.parse(
      Buffer.from(
        encodedPayload,
        "base64url"
      ).toString("utf8")
    );

    const now = Math.floor(Date.now() / 1000);

    return (
      payload.purpose === "cart-checkout" &&
      payload.customerId === String(customerId) &&
      Number.isInteger(payload.expiresAt) &&
      payload.expiresAt > now &&
      payload.fingerprint ===
        createCartFingerprint(cart) &&
      cart.canCheckout === true
    );
  } catch {
    return false;
  }
}