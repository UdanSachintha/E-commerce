import NotificationEvent from "../modules/notifications/models/NotificationEvent.js";
import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import Cart from "../modules/cart/models/Cart.js";
import Product from "../modules/catalog/models/Product.js";
import Category from "../modules/catalog/models/Category.js";
import Address from "../modules/account/models/Address.js";
import StoreSettings from "../modules/settings/models/StoreSettings.js";
import User from "../modules/auth/models/user.js";
import Order from "../modules/orders/models/Order.js";
import StockMovement from "../modules/inventory/models/StockMovement.js";
import { buildCheckoutData } from "../modules/checkout/services/checkoutService.js";
import { executeOrderPlacement } from "../modules/orders/services/orderPlacementService.js";
import { executeOrderStatusUpdate } from "../modules/orders/services/orderLifecycleService.js";
import { validateOrderStatusUpdate } from "../modules/orders/controllers/orderLifecycleController.js";
import { generateCheckoutToken, generateIdempotencyKey } from "../modules/checkout/utils/checkoutUtils.js";

function query(data) {
  return {
    select() { return this; },
    session() { return this; },
    lean: async () => data,
    then: (resolve, reject) => Promise.resolve(data).then(resolve, reject),
  };
}

test("COD checkout validates the order and stock movement and replays safely", async t => {
  const previous = process.env.CHECKOUT_TOKEN_SECRET;
  process.env.CHECKOUT_TOKEN_SECRET = "test-only-checkout-secret-for-order-placement";
  t.after(() => {
    if (previous === undefined) delete process.env.CHECKOUT_TOKEN_SECRET;
    else process.env.CHECKOUT_TOKEN_SECRET = previous;
  });
  const customer = new User({ fullName: "Test Customer", email: "test@example.com" });
  const customerId = customer._id;
  const category = new Category({ isActive: true });
  const product = new Product({
    name: "Test desk", sku: "TEST-01", slug: "test-desk", category: category._id,
    price: 600, salePrice: 500, stock: 3, isActive: true,
  });
  const cart = new Cart({ customer: customerId, items: [{ product: product._id, quantity: 2 }] });
  const book = new Address({ addresses: [{
    fullName: customer.fullName, phone: "+94771234567", province: "Western",
    district: "Colombo", city: "Colombo", addressLine1: "1 Main Road",
    postalCode: "00100", country: "Sri Lanka",
  }] });
  t.mock.method(mongoose, "startSession", async () => ({
    inTransaction: () => true, withTransaction: fn => fn(), endSession() {},
  }));
  t.mock.method(User, "findOne", () => query(customer));
  t.mock.method(Address, "findOne", () => query(book));
  t.mock.method(StoreSettings, "findOne", () => query({
    storeActive: true, currency: "LKR", deliveryEnabled: true,
    deliveryCharge: 125, freeDeliveryEnabled: true,
    freeDeliveryThreshold: 2000, estimatedDeliveryDays: 3,
  }));
  t.mock.method(Cart, "findOne", () => query(cart));
  t.mock.method(Category, "find", () => query([category]));
  t.mock.method(Product, "find", () => query([product]));
  let saved;
  t.mock.method(Order, "findOne", () => query(saved));
  t.mock.method(Order.prototype, "save", async function () {
    await this.validate();
    saved = this;
  });
  t.mock.method(Product, "findOneAndUpdate", async () => product);
  t.mock.method(StockMovement, "create", async ([movement]) => {
    const document = new StockMovement(movement);
    await document.validate();
    assert.equal(movement.type, "decrease");
    assert.equal(movement.newStock, 1);
    return [document];
  });
  t.mock.method(NotificationEvent, "updateOne", async () => {
    return { upsertedCount: 1 };
  });
  t.mock.method(Cart, "updateOne", async () => ({ modifiedCount: 1 }));
  const { snapshot } = await buildCheckoutData({
    customerId, addressId: String(book.addresses[0]._id), paymentMethod: "cod",
  });
  const idempotencyKey = generateIdempotencyKey();
  const checkoutToken = generateCheckoutToken({ customerId, snapshot, idempotencyKey });
  const request = { customerId, checkoutToken, idempotencyKey };
  const { order } = await executeOrderPlacement(request);
  assert.equal(order.totals.grandTotal, 1125);
  assert.equal(order.payment.method, "cash-on-delivery");
  assert.equal((await executeOrderPlacement(request)).replayed, true);
  assert.equal(Product.findOneAndUpdate.mock.callCount(), 1);
  assert.equal(Cart.updateOne.mock.callCount(), 1);

  await t.test("admin can advance a pending order through delivery", async () => {
    t.mock.method(Order, "findById", () => query(order));
    const actorId = new mongoose.Types.ObjectId();
    for (const status of ["confirmed", "processing", "shipped", "delivered"]) {
      const body = { status, reason: "Admin update" };
      if (status === "shipped") body.trackingNumber = "TEST-123";
      const req = { params: { id: order.id }, body };
      validateOrderStatusUpdate(req, {}, () => {});
      await executeOrderStatusUpdate({
        orderId: order.id, actorId, nextStatus: status,
        reason: req.validatedOrderUpdate.reason,
        trackingNumber: req.validatedOrderUpdate.trackingNumber,
      });
      assert.equal(order.orderStatus, status);
      assert.equal(order.statusHistory.at(-1).status, status);
    }
    assert.equal(order.shipping.trackingNumber, "TEST-123");
    assert.ok(order.shipping.deliveredAt);
  });
});
