import mongoose from "mongoose";

import {
  ADDRESS_LABELS,
  MAX_CUSTOMER_ADDRESSES,
  SRI_LANKA_PROVINCES,
  isValidDistrict,
  normalizeSriLankanPhone,
} from "../../shipping/constants/sriLankaLocations.js";

const savedAddressSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      enum: ADDRESS_LABELS,
      default: "Home",
      required: true,
    },

    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
      set: (value) =>
        normalizeSriLankanPhone(value) ?? value,
      match: /^\+94[1-9]\d{8}$/,
    },

    alternativePhone: {
      type: String,
      default: "",
      trim: true,
      set: (value) =>
        normalizeSriLankanPhone(value) ?? value,
      validate: {
        validator(value) {
          return (
            value === "" ||
            /^\+94[1-9]\d{8}$/.test(value)
          );
        },
        message: "Invalid alternative phone number.",
      },
    },

    addressLine1: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    addressLine2: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },

    city: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    province: {
      type: String,
      required: true,
      enum: SRI_LANKA_PROVINCES,
    },

    district: {
      type: String,
      required: true,
      trim: true,
      validate: {
        validator(value) {
          return isValidDistrict(
            this.province,
            value
          );
        },
        message:
          "District does not belong to the selected province.",
      },
    },

    postalCode: {
      type: String,
      required: true,
      trim: true,
      match: [
        /^\d{5}$/,
        "Postal code must contain five digits.",
      ],
    },

    country: {
      type: String,
      enum: ["Sri Lanka"],
      default: "Sri Lanka",
      required: true,
    },

    deliveryInstructions: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    isDefault: {
      type: Boolean,
      default: false,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const addressSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      immutable: true,
    },

    addresses: {
      type: [savedAddressSchema],
      default: [],

      validate: {
        validator(addresses) {
          return (
            addresses.length <=
            MAX_CUSTOMER_ADDRESSES
          );
        },

        message: `Maximum ${MAX_CUSTOMER_ADDRESSES} addresses allowed.`,
      },
    },
  },
  {
    timestamps: true,

    optimisticConcurrency: true,

    toJSON: {
      transform(_document, result) {
        delete result.__v;
        return result;
      },
    },
  }
);

// VALIDATE DEFAULT ADDRESS CONSISTENCY

addressSchema.pre("validate", function () {
  const addresses = this.addresses || [];

  if (addresses.length === 0) {
    return;
  }

  const defaultCount = addresses.filter(
    (address) => address.isDefault
  ).length;

  if (defaultCount !== 1) {
    this.invalidate(
      "addresses",
      "Exactly one saved address must be the default."
    );
  }
});

// SET DEFAULT ADDRESS

addressSchema.methods.setDefaultAddress =
  function (addressId) {
    const selected =
      this.addresses.id(addressId);

    if (!selected) {
      throw new Error("Address not found.");
    }

    for (const address of this.addresses) {
      address.isDefault =
        String(address._id) ===
        String(addressId);
    }

    return selected;
  };

// ADD NEW ADDRESS

addressSchema.methods.addAddress =
  function (data) {
    if (
      this.addresses.length >=
      MAX_CUSTOMER_ADDRESSES
    ) {
      throw new Error(
        `Maximum ${MAX_CUSTOMER_ADDRESSES} addresses allowed.`
      );
    }

    const shouldBeDefault =
      this.addresses.length === 0 ||
      data.isDefault === true;

    this.addresses.push({
      ...data,
      isDefault: false,
    });

    const address =
      this.addresses[this.addresses.length - 1];

    if (shouldBeDefault) {
      this.setDefaultAddress(address._id);
    }

    return address;
  };

// REMOVE ADDRESS

addressSchema.methods.removeAddress =
  function (addressId) {
    const address =
      this.addresses.id(addressId);

    if (!address) {
      throw new Error("Address not found.");
    }

    const wasDefault = address.isDefault;

    address.deleteOne();

    if (
      wasDefault &&
      this.addresses.length > 0
    ) {
      this.setDefaultAddress(
        this.addresses[0]._id
      );
    }

    return this;
  };

const Address = mongoose.model(
  "Address",
  addressSchema
);

export default Address;