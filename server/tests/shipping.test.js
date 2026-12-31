import test from "node:test";
import assert from "node:assert/strict";
import Cart from "../modules/cart/models/Cart.js";
import Product from "../modules/catalog/models/Product.js";
import Category from "../modules/catalog/models/Category.js";
import Address from "../modules/account/models/Address.js";
import StoreSettings from "../modules/settings/models/StoreSettings.js";
import { buildShippingQuote } from "../modules/shipping/services/shippingService.js";
import { calculateEstimatedDeliveryDate } from "../modules/shipping/utils/shippingUtils.js";

function query(data) {
  return { select() { return this; }, lean: async () => data };
}

for (const [salePrice, subtotal, charge, grandTotal] of [
  [499.99, 999.98, 125.50, 1125.48],
  [500, 1000, 0, 1000],
  [500.01, 1000.02, 0, 1000.02],
]) {
  test(`shipping for discounted subtotal ${subtotal}`, async (t) => {
    const category = new Category({ isActive: true });
    const product = new Product({
      category: category._id, price: 600, salePrice, stock: 2, isActive: true,
    });
    const cart = new Cart({ items: [{ product: product._id, quantity: 2 }] });
    const book = new Address({ addresses: [{
      province: "Western", district: "Colombo", city: "Colombo",
      addressLine1: "1 Main Road", postalCode: "00100", country: "Sri Lanka",
    }] });
    t.mock.method(Address, "findOne", async () => book);
    t.mock.method(StoreSettings, "findOne", () => query({
      storeActive: true, currency: "LKR", deliveryEnabled: true,
      deliveryCharge: 125.50, freeDeliveryEnabled: true,
      freeDeliveryThreshold: 1000, estimatedDeliveryDays: 3,
    }));
    t.mock.method(Cart, "findOne", () => query(cart.toObject()));
    t.mock.method(Category, "find", () => query([category]));
    t.mock.method(Product, "find", (filter) => {
      assert.deepEqual(filter._id.$in, [product._id]);
      return query([product]);
    });

    const { totals, shipping } = await buildShippingQuote({
      customerId: "customer", addressId: String(book.addresses[0]._id),
    });
    assert.equal(totals.originalSubtotal, 1200);
    assert.equal(totals.productDiscount, Number((1200 - subtotal).toFixed(2)));
    assert.equal(totals.subtotal, subtotal);
    assert.equal(totals.shippingCharge, charge);
    assert.equal(shipping.isFreeDelivery, charge === 0);
    assert.equal(totals.grandTotal, grandTotal);
    assert.equal(shipping.estimatedDeliveryDate,
      calculateEstimatedDeliveryDate(3, new Date(shipping.quotedAt)));
  });
}

test("delivery days start at Sri Lankan midnight across year end", () => {
  assert.equal(calculateEstimatedDeliveryDate(3, new Date("2026-12-31T18:29Z")), "2027-01-03");
  assert.equal(calculateEstimatedDeliveryDate(3, new Date("2026-12-31T18:30Z")), "2027-01-04");
});
