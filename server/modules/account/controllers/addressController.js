import Address from "../models/Address.js";

import {
  ADDRESS_LABELS,
  MAX_CUSTOMER_ADDRESSES,
  SRI_LANKA_LOCATIONS,
  isValidDistrict,
} from "../../shipping/constants/sriLankaLocations.js";

function httpError(status, message) {
  const error = new Error(message);

  error.status = status;

  return error;
}

// CENTRALIZED ERROR HANDLING

function handleError(res, error) {
  if (
    error.name === "VersionError" ||
    error.code === 11000
  ) {
    return res.status(409).json({
      success: false,
      code: "ADDRESS_CONFLICT",
      message:
        "Your addresses were updated elsewhere. Refresh and try again.",
    });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: "Address validation failed.",
      errors: Object.values(error.errors).map(
        (item) => ({
          field: item.path,
          message: item.message,
        })
      ),
    });
  }

  if (error.status) {
    return res.status(error.status).json({
      success: false,
      message: error.message,
    });
  }

  console.error("Address service error:", error);

  return res.status(500).json({
    success: false,
    message:
      "Unable to process the address request.",
  });
}

// FORMAT RESPONSE

function formatAddressBook(book) {
  const addresses = book
    ? book.addresses.map(
        (address) => address.toObject()
      )
    : [];

  addresses.sort((a, b) => {
    if (a.isDefault !== b.isDefault) {
      return Number(b.isDefault) -
        Number(a.isDefault);
    }

    return (
      new Date(b.createdAt) -
      new Date(a.createdAt)
    );
  });

  return {
    addresses,

    defaultAddress:
      addresses.find(
        (address) => address.isDefault
      ) || null,

    count: addresses.length,

    maxAddresses: MAX_CUSTOMER_ADDRESSES,
  };
}

// FIND CUSTOMER'S ADDRESS BOOK

async function findAddressBook(customerId) {
  const book = await Address.findOne({
    customer: customerId,
  });

  if (!book) {
    throw httpError(
      404,
      "Address not found."
    );
  }

  return book;
}

// FIND CUSTOMER'S SAVED ADDRESS

function findSavedAddress(book, addressId) {
  const address =
    book.addresses.id(addressId);

  if (!address) {
    throw httpError(
      404,
      "Address not found."
    );
  }

  return address;
}

// GET LOCATION OPTIONS

export function getAddressLocations(req, res) {
  return res.status(200).json({
    success: true,

    country: "Sri Lanka",

    provinces: Object.entries(
      SRI_LANKA_LOCATIONS
    ).map(([name, districts]) => ({
      name,
      districts,
    })),

    labels: ADDRESS_LABELS,

    maxAddresses: MAX_CUSTOMER_ADDRESSES,
  });
}

// GET ALL CUSTOMER ADDRESSES

export async function getAddresses(req, res) {
  try {
    const book = await Address.findOne({
      customer: req.user._id,
    });

    return res.status(200).json({
      success: true,
      ...formatAddressBook(book),
    });
  } catch (error) {
    return handleError(res, error);
  }
}

// GET DEFAULT ADDRESS

export async function getDefaultAddress(
  req,
  res
) {
  try {
    const book = await Address.findOne({
      customer: req.user._id,
    });

    const address =
      book?.addresses.find(
        (item) => item.isDefault
      ) || null;

    return res.status(200).json({
      success: true,
      address,
    });
  } catch (error) {
    return handleError(res, error);
  }
}

// GET SINGLE ADDRESS

export async function getAddressById(
  req,
  res
) {
  try {
    const book = await findAddressBook(
      req.user._id
    );

    const address = findSavedAddress(
      book,
      req.params.id
    );

    return res.status(200).json({
      success: true,
      address,
    });
  } catch (error) {
    return handleError(res, error);
  }
}

// CREATE ADDRESS

export async function createAddress(req, res) {
  try {
    let book = await Address.findOne({
      customer: req.user._id,
    });

    if (!book) {
      book = new Address({
        customer: req.user._id,
        addresses: [],
      });
    }

    if (
      book.addresses.length >=
      MAX_CUSTOMER_ADDRESSES
    ) {
      throw httpError(
        400,
        `You can save a maximum of ${MAX_CUSTOMER_ADDRESSES} addresses.`
      );
    }

    const address = book.addAddress(
      req.validatedAddress
    );

    await book.save();

    return res.status(201).json({
      success: true,
      message: "Address added successfully.",
      address: address.toObject(),
      ...formatAddressBook(book),
    });
  } catch (error) {
    return handleError(res, error);
  }
}

// UPDATE ADDRESS

export async function updateAddress(req, res) {
  try {
    const book = await findAddressBook(
      req.user._id
    );

    const address = findSavedAddress(
      book,
      req.params.id
    );

    const {
      isDefault,
      ...updates
    } = req.validatedAddress;

    const province =
      updates.province ?? address.province;

    const district =
      updates.district ?? address.district;

    if (!isValidDistrict(province, district)) {
      throw httpError(
        400,
        "District does not belong to the selected province."
      );
    }

    if (
      address.isDefault &&
      isDefault === false
    ) {
      throw httpError(
        400,
        "Select another address as default instead."
      );
    }

    address.set(updates);

    if (isDefault === true) {
      book.setDefaultAddress(address._id);
    }

    await book.save();

    return res.status(200).json({
      success: true,
      message: "Address updated successfully.",
      address: address.toObject(),
      ...formatAddressBook(book),
    });
  } catch (error) {
    return handleError(res, error);
  }
}

// SET DEFAULT ADDRESS

export async function setDefaultAddress(
  req,
  res
) {
  try {
    const book = await findAddressBook(
      req.user._id
    );

    findSavedAddress(
      book,
      req.params.id
    );

    book.setDefaultAddress(req.params.id);

    await book.save();

    return res.status(200).json({
      success: true,
      message: "Default address updated.",
      ...formatAddressBook(book),
    });
  } catch (error) {
    return handleError(res, error);
  }
}

// DELETE ADDRESS

export async function deleteAddress(req, res) {
  try {
    const book = await findAddressBook(
      req.user._id
    );

    findSavedAddress(
      book,
      req.params.id
    );

    book.removeAddress(req.params.id);

    await book.save();

    return res.status(200).json({
      success: true,
      message: "Address deleted successfully.",
      ...formatAddressBook(book),
    });
  } catch (error) {
    return handleError(res, error);
  }
}