
import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import toast from "react-hot-toast";

import {
  CloudUpload,
  Image as ImageIcon,
  Images,
  ImagePlus,
  Plus,
  X,
  Star,
  Upload,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  Info,
  Eye,
  Pencil,
  Trash2,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Package,
  Wallet,
  Boxes,
  Ruler,
  Settings2,
  Save,
} from "lucide-react";

import {
  getProductImages,
  uploadProductImages,
  setPrimaryImage,
  updateProductImage,
  reorderProductImages,
  deleteProductImage,
} from "../../uploads/services/uploadApi";

import {
  getProduct,
  createProduct,
  updateProduct,
  getProductCategories,
} from "../services/productApi";

const rooms = [
  { value: "living-room", label: "Living Room" },
  { value: "bedroom", label: "Bedroom" },
  { value: "dining-room", label: "Dining Room" },
  { value: "office", label: "Office" },
  { value: "outdoor", label: "Outdoor" },
  { value: "decor", label: "Decor" },
];

const initialForm = {
  name: "",
  sku: "",
  description: "",
  shortDescription: "",
  brand: "VELORA",
  category: "",
  room: [],
  tags: "",
  price: "",
  salePrice: "",
  costPrice: "",
  stock: "0",
  lowStockThreshold: "5",
  images: [],
  material: "",
  color: "",
  dimensions: {
    width: "",
    height: "",
    depth: "",
    unit: "cm",
  },
  weight: "",
  assemblyRequired: false,
  warranty: "",
  careInstructions: "",
  isActive: false,
  isFeatured: false,
};

const inputClass =
  "w-full rounded-xl border border-[#DCE2DC] bg-white px-3.5 py-3 text-sm text-gray-800 outline-none transition focus:border-[#1F483A] focus:ring-2 focus:ring-[#1F483A]/10";

const toInput = (value) =>
  value === null || value === undefined
    ? ""
    : String(value);

const nullableNumber = (value) =>
  value === "" ? null : Number(value);

const money = (value) =>
  `Rs. ${Number(value).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

function normalizeProduct(product) {
  return {
    name: product.name || "",
    sku: product.sku || "",
    description: product.description || "",
    shortDescription:
      product.shortDescription || "",
    brand: product.brand || "",
    category:
      product.category?._id ||
      product.category ||
      "",
    room: product.room || [],
    tags: (product.tags || []).join(", "),
    price: toInput(product.price),
    salePrice: toInput(product.salePrice),
    costPrice: toInput(product.costPrice),
    stock: toInput(product.stock),
    lowStockThreshold: toInput(
      product.lowStockThreshold
    ),
    images: (product.images || []).map(
      (image) => ({
        url: image.url,
        altText: image.altText || "",
        isPrimary: image.isPrimary,
        publicId: image.publicId || "",
      })
    ),
    material: product.material || "",
    color: product.color || "",
    dimensions: {
      width: toInput(product.dimensions?.width),
      height: toInput(product.dimensions?.height),
      depth: toInput(product.dimensions?.depth),
      unit: product.dimensions?.unit || "cm",
    },
    weight: toInput(product.weight),
    assemblyRequired:
      Boolean(product.assemblyRequired),
    warranty: product.warranty || "",
    careInstructions:
      product.careInstructions || "",
    isActive: Boolean(product.isActive),
    isFeatured: Boolean(product.isFeatured),
  };
}

function Section({
  icon: Icon,
  title,
  description,
  children,
}) {
  return (
    <section className="rounded-2xl border border-[#E2E7E2] bg-white p-5 sm:p-6">
      <div className="mb-6 flex items-start gap-3">
        <div className="rounded-xl bg-[#E8EEE5] p-3 text-[#1F483A]">
          <Icon size={20} />
        </div>

        <div>
          <h2 className="font-semibold text-[#1D392F]">
            {title}
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            {description}
          </p>
        </div>
      </div>

      {children}
    </section>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  error,
  type = "text",
  placeholder = "",
  required = false,
  multiline = false,
  options,
  min,
  max,
  step,
  maxLength,
}) {
  const props = {
    id: `product-${name}`,
    name,
    value,
    onChange,
    placeholder,
    required,
    maxLength,
    "aria-invalid": Boolean(error),
    "aria-describedby": error
      ? `error-${name}`
      : undefined,
    className: `${inputClass} ${
      error ? "border-red-400" : ""
    }`,
  };

  return (
    <div>
      <label
        htmlFor={`product-${name}`}
        className="mb-2 block text-sm font-medium text-gray-700"
      >
        {label}

        {required && (
          <span className="ml-1 text-red-500">
            *
          </span>
        )}
      </label>

      {options ? (
        <select {...props}>
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
            >
              {option.label}
            </option>
          ))}
        </select>
      ) : multiline ? (
        <textarea
          {...props}
          rows={4}
          className={`${props.className} resize-y`}
        />
      ) : (
        <input
          {...props}
          type={type}
          min={min}
          max={max}
          step={step}
        />
      )}

      {error && (
        <p
          id={`error-${name}`}
          className="mt-1.5 text-xs text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}

function Toggle({
  label,
  description,
  checked,
  onChange,
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-gray-800">
          {label}
        </p>

        <p className="mt-1 text-xs leading-relaxed text-gray-500">
          {description}
        </p>
      </div>

      <input
        type="checkbox"
        checked={checked}
        onChange={(event) =>
          onChange(event.target.checked)
        }
        className="h-5 w-5 shrink-0 accent-[#1F483A]"
      />
    </label>
  );
}

function ProductImages({
  images,
  onChange,
  error,
  managed,
}) {
  const [url, setUrl] = useState("");

  function addImage() {
    if (images.length >= 8) {
      toast.error("Maximum eight images allowed.");
      return;
    }

    try {
      const parsed = new URL(url.trim());

      if (
        !["http:", "https:"].includes(
          parsed.protocol
        ) ||
        parsed.username ||
        parsed.password ||
        url.trim().length > 2048
      ) {
        throw new Error();
      }
    } catch {
      toast.error("Enter a valid HTTP or HTTPS URL.");
      return;
    }

    if (
      images.some(
        (image) => image.url === url.trim()
      )
    ) {
      toast.error("This image already exists.");
      return;
    }

    onChange([
      ...images,
      {
        url: url.trim(),
        altText: "",
        isPrimary: images.length === 0,
      },
    ]);

    setUrl("");
  }

  function removeImage(index) {
    const next = images.filter(
      (_, i) => i !== index
    );

    if (
      next.length &&
      !next.some((image) => image.isPrimary)
    ) {
      next[0] = {
        ...next[0],
        isPrimary: true,
      };
    }

    onChange(next);
  }

  return (
    <div className="space-y-4">
      {managed ? (
        <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
          Managed images must be edited using
          the image management functionality
          in Stage 6.3.
        </p>
      ) : (
        <div className="flex gap-2">
          <input
            type="url"
            aria-label="Image URL"
            value={url}
            onChange={(event) =>
              setUrl(event.target.value)
            }
            placeholder="https://..."
            className={inputClass}
          />

          <button
            type="button"
            onClick={addImage}
            disabled={images.length >= 8}
            className="rounded-xl bg-[#1F483A] px-4 text-white disabled:opacity-40"
            aria-label="Add image"
          >
            <Plus size={19} />
          </button>
        </div>
      )}

      {images.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-[#DCE2DC] p-8 text-center">
          <ImagePlus
            size={32}
            className="mx-auto mb-3 text-[#547E6B]"
          />

          <p className="text-sm text-gray-500">
            Add product image URLs.
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Cloudinary uploads will be added
            in Stage 6.3.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {images.map((image, index) => (
            <div
              key={image.url}
              className="overflow-hidden rounded-xl border border-gray-200"
            >
              <img
                src={image.url}
                alt={
                  image.altText ||
                  `Product image ${index + 1}`
                }
                className="aspect-square w-full bg-gray-100 object-cover"
              />

              {!managed && (
                <div className="space-y-2 p-2">
                  <input
                    value={image.altText}
                    maxLength={150}
                    aria-label={`Image ${index + 1} alternative text`}
                    placeholder="Alt text"
                    onChange={(event) =>
                      onChange(
                        images.map((item, i) =>
                          i === index
                            ? {
                                ...item,
                                altText:
                                  event.target.value,
                              }
                            : item
                        )
                      )
                    }
                    className="w-full rounded-md border border-gray-200 p-2 text-xs"
                  />

                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      title="Set primary image"
                      aria-label="Set primary image"
                      onClick={() =>
                        onChange(
                          images.map((item, i) => ({
                            ...item,
                            isPrimary: i === index,
                          }))
                        )
                      }
                      className={
                        image.isPrimary
                          ? "text-amber-500"
                          : "text-gray-400"
                      }
                    >
                      <Star
                        size={18}
                        fill={
                          image.isPrimary
                            ? "currentColor"
                            : "none"
                        }
                      />
                    </button>

                    <button
                      type="button"
                      title="Remove image"
                      aria-label="Remove image"
                      onClick={() =>
                        removeImage(index)
                      }
                      className="text-red-500"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-gray-500">
        {images.length}/8 images
      </p>

      {error && (
        <p className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

function validateForm(form) {
  const errors = {};

  if (form.name.trim().length < 2) {
    errors.name =
      "Enter a valid product name.";
  }

  if (
    !/^[A-Za-z0-9][A-Za-z0-9_-]{2,49}$/.test(
      form.sku.trim()
    )
  ) {
    errors.sku = "Enter a valid SKU.";
  }

  if (!form.category) {
    errors.category = "Select a category.";
  }

  if (form.description.trim().length < 10) {
    errors.description =
      "Enter at least 10 characters.";
  }

  const price = Number(form.price);
  const salePrice = Number(form.salePrice);

  if (
    form.price === "" ||
    !Number.isFinite(price) ||
    price <= 0
  ) {
    errors.price = "Enter a positive price.";
  }

  if (
    form.salePrice !== "" &&
    (
      !Number.isFinite(salePrice) ||
      salePrice <= 0 ||
      salePrice >= price
    )
  ) {
    errors.salePrice =
      "Sale price must be lower than the original price.";
  }

  if (
    form.costPrice !== "" &&
    (
      !Number.isFinite(Number(form.costPrice)) ||
      Number(form.costPrice) < 0
    )
  ) {
    errors.costPrice = "Invalid cost price.";
  }

  for (const key of [
    "stock",
    "lowStockThreshold",
  ]) {
    if (
      form[key] === "" ||
      !Number.isInteger(Number(form[key])) ||
      Number(form[key]) < 0
    ) {
      errors[key] =
        "Enter a non-negative whole number.";
    }
  }

  return errors;
}

function createPayload(form, managedImages) {
  const payload = {
    ...form,

    name: form.name.trim(),
    sku: form.sku.trim().toUpperCase(),
    description: form.description.trim(),
    shortDescription:
      form.shortDescription.trim(),

    tags: [
      ...new Set(
        form.tags
          .split(",")
          .map((tag) =>
            tag.trim().toLowerCase()
          )
          .filter(Boolean)
      ),
    ],

    price: Number(form.price),
    salePrice: nullableNumber(form.salePrice),
    costPrice: nullableNumber(form.costPrice),
    stock: Number(form.stock),

    lowStockThreshold: Number(
      form.lowStockThreshold
    ),

    weight: nullableNumber(form.weight),

    dimensions: {
      width: nullableNumber(
        form.dimensions.width
      ),
      height: nullableNumber(
        form.dimensions.height
      ),
      depth: nullableNumber(
        form.dimensions.depth
      ),
      unit: form.dimensions.unit,
    },

    images: form.images.map((image) => ({
      url: image.url,
      altText: image.altText,
      isPrimary: image.isPrimary,
    })),
  };

  if (managedImages) {
    delete payload.images;
  }

  return payload;
}

export default function AdminProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const isEdit = Boolean(id);

  const [form, setForm] = useState(initialForm);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [retry, setRetry] = useState(0);

  const submittingRef = useRef(false);

  const managedImages = form.images.some(
    (image) => image.publicId
  );

  useEffect(() => {
    let active = true;

    async function loadForm() {
      setLoading(true);
      setLoadError("");
      setSaveError("");
      setErrors({});

      try {
        const [categoryData, productData] =
          await Promise.all([
            getProductCategories(),
            isEdit
              ? getProduct(id)
              : Promise.resolve(null),
          ]);

        if (!active) return;

        setCategories(categoryData);

        setForm(
          productData
            ? normalizeProduct(productData.product)
            : structuredClone(initialForm)
        );
      } catch (error) {
        if (active) {
          setLoadError(
            error.response?.data?.message ||
              error.message ||
              "Unable to load product form."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadForm();

    return () => {
      active = false;
    };
  }, [id, isEdit, retry]);

  function updateField(name, value) {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: undefined,
    }));

    setSaveError("");
  }

  function handleChange(event) {
    const { name, value } = event.target;

    updateField(name, value);
  }

  function handleDimensionChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      dimensions: {
        ...previous.dimensions,
        [name]: value,
      },
    }));
  }

  function toggleRoom(value) {
    setForm((previous) => ({
      ...previous,
      room: previous.room.includes(value)
        ? previous.room.filter(
            (room) => room !== value
          )
        : [...previous.room, value],
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (submittingRef.current) return;

    const validationErrors =
      validateForm(form);

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length) {
      toast.error(
        "Please correct the highlighted fields."
      );
      return;
    }

    submittingRef.current = true;

    setSaving(true);
    setSaveError("");

    try {
      const payload = createPayload(
        form,
        managedImages
      );

      const response = isEdit
        ? await updateProduct(id, payload)
        : await createProduct(payload);

      toast.success(
        response.message ||
          "Product saved successfully."
      );

      navigate("/admin/products", {
        replace: true,
      });
    } catch (error) {
      const data = error.response?.data;

      const fieldErrors = {};

      for (const item of data?.errors || []) {
        fieldErrors[
          item.field || item.path
        ] = item.message;
      }

      setErrors(fieldErrors);

      setSaveError(
        data?.message ||
          "Unable to save product."
      );

      toast.error(
        data?.message ||
          "Unable to save product."
      );
    } finally {
      submittingRef.current = false;
      setSaving(false);
    }
  }

  const fieldProps = (name) => ({
    name,
    value: form[name],
    onChange: handleChange,
    error: errors[name],
  });

  const effectivePrice =
    form.salePrice !== ""
      ? Number(form.salePrice)
      : Number(form.price);

  const discount =
    Number(form.price) > 0 &&
    form.salePrice !== "" &&
    Number(form.salePrice) < Number(form.price)
      ? (
          (
            (Number(form.price) -
              Number(form.salePrice)) /
            Number(form.price)
          ) * 100
        ).toFixed(1)
      : 0;

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-3 text-[#547E6B]">
        <LoaderCircle
          className="animate-spin"
          size={24}
        />
        Loading product form...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="rounded-2xl border bg-white p-10 text-center">
        <AlertTriangle className="mx-auto mb-4 text-red-500" />

        <p className="text-red-600">
          {loadError}
        </p>

        <button
          onClick={() =>
            setRetry((value) => value + 1)
          }
          className="mt-5 rounded-xl bg-[#1F483A] px-5 py-2 text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/admin/products"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#547E6B]"
      >
        <ArrowLeft size={17} />
        Back to Products
      </Link>

      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#547E6B]">
          Catalogue Management
        </p>

        <h1 className="mt-2 text-3xl font-semibold text-[#1D392F]">
          {isEdit
            ? "Edit Product"
            : "Add New Product"}
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          {isEdit
            ? "Update product details, pricing and inventory."
            : "Create a new product for your furniture catalogue."}
        </p>
      </div>

      {categories.length === 0 && (
        <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
          Create a category before adding products.{" "}
          <Link
            to="/admin/categories"
            className="font-semibold underline"
          >
            Manage Categories
          </Link>
        </div>
      )}

      {saveError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <p>{saveError}</p>

          {Object.entries(errors)
            .filter(([, message]) => message)
            .map(([field, message]) => (
              <p key={field} className="mt-1">
                {field}: {message}
              </p>
            ))}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <fieldset
          disabled={saving}
          className="min-w-0 space-y-6"
        >
          <div className="grid gap-6 xl:grid-cols-3">
            <div className="min-w-0 space-y-6 xl:col-span-2">
              <Section
                icon={Package}
                title="Basic Information"
                description="Enter the product identity and description."
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    label="Product Name"
                    {...fieldProps("name")}
                    required
                    maxLength={150}
                    placeholder="Oslo Fabric Sofa"
                  />

                  <Field
                    label="SKU"
                    {...fieldProps("sku")}
                    required
                    maxLength={50}
                    placeholder="VEL-SOF-001"
                  />

                  <Field
                    label="Category"
                    {...fieldProps("category")}
                    required
                    options={[
                      {
                        value: "",
                        label: "Select Category",
                      },
                      ...categories.map(
                        (category) => ({
                          value: category._id,
                          label:
                            category.name +
                            (
                              category.isActive
                                ? ""
                                : " (Inactive)"
                            ),
                        })
                      ),
                    ]}
                  />

                  <Field
                    label="Brand"
                    {...fieldProps("brand")}
                    maxLength={100}
                  />

                  <div className="sm:col-span-2">
                    <Field
                      label="Short Description"
                      {...fieldProps(
                        "shortDescription"
                      )}
                      maxLength={300}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <Field
                      label="Product Description"
                      {...fieldProps("description")}
                      multiline
                      required
                      maxLength={5000}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <Field
                      label="Tags"
                      {...fieldProps("tags")}
                      placeholder="sofa, fabric, modern"
                    />

                    <p className="mt-2 text-xs text-gray-500">
                      Separate tags using commas.
                    </p>
                  </div>

                  <div className="sm:col-span-2">
                    <p className="mb-3 text-sm font-medium text-gray-700">
                      Suitable Rooms
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {rooms.map((room) => (
                        <button
                          key={room.value}
                          type="button"
                          aria-pressed={form.room.includes(
                            room.value
                          )}
                          onClick={() =>
                            toggleRoom(room.value)
                          }
                          className={`rounded-full border px-4 py-2 text-sm transition ${
                            form.room.includes(
                              room.value
                            )
                              ? "border-[#1F483A] bg-[#1F483A] text-white"
                              : "border-gray-200 text-gray-600 hover:border-[#547E6B]"
                          }`}
                        >
                          {room.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </Section>

              <Section
                icon={Wallet}
                title="Pricing"
                description="Configure selling prices and internal costs."
              >
                <div className="grid gap-5 sm:grid-cols-3">
                  <Field
                    label="Price (LKR)"
                    {...fieldProps("price")}
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                  />

                  <Field
                    label="Sale Price (LKR)"
                    {...fieldProps("salePrice")}
                    type="number"
                    min="0.01"
                    step="0.01"
                  />

                  <Field
                    label="Cost Price (LKR)"
                    {...fieldProps("costPrice")}
                    type="number"
                    min="0"
                    step="0.01"
                  />
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#E8EEE5] p-4">
                  <div>
                    <p className="text-xs text-[#547E6B]">
                      Effective Selling Price
                    </p>

                    <p className="mt-1 text-xl font-semibold text-[#1D392F]">
                      {money(effectivePrice || 0)}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-[#547E6B]">
                      Discount
                    </p>

                    <p className="mt-1 font-semibold text-[#1F483A]">
                      {discount}%
                    </p>
                  </div>
                </div>
              </Section>

              <Section
                icon={Boxes}
                title="Inventory"
                description="Manage product availability."
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    label="Available Stock"
                    {...fieldProps("stock")}
                    type="number"
                    min="0"
                    step="1"
                    required
                  />

                  <Field
                    label="Low-stock Threshold"
                    {...fieldProps(
                      "lowStockThreshold"
                    )}
                    type="number"
                    min="0"
                    step="1"
                    required
                  />
                </div>
              </Section>

              <Section
                icon={Ruler}
                title="Furniture Specifications"
                description="Provide detailed product specifications."
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    label="Material"
                    {...fieldProps("material")}
                    maxLength={200}
                  />

                  <Field
                    label="Colour"
                    {...fieldProps("color")}
                    maxLength={100}
                  />

                  <Field
                    label="Weight (kg)"
                    {...fieldProps("weight")}
                    type="number"
                    min="0.01"
                    step="0.01"
                  />

                  <Field
                    label="Warranty"
                    {...fieldProps("warranty")}
                    maxLength={300}
                    placeholder="2 years"
                  />

                  <div className="grid gap-3 sm:col-span-2 sm:grid-cols-4">
                    {[
                      "width",
                      "height",
                      "depth",
                    ].map((dimension) => (
                      <Field
                        key={dimension}
                        label={
                          dimension[0].toUpperCase() +
                          dimension.slice(1)
                        }
                        name={dimension}
                        value={
                          form.dimensions[dimension]
                        }
                        onChange={
                          handleDimensionChange
                        }
                        type="number"
                        min="0.01"
                        step="0.01"
                        error={
                          errors[
                            `dimensions.${dimension}`
                          ]
                        }
                      />
                    ))}

                    <Field
                      label="Unit"
                      name="unit"
                      value={form.dimensions.unit}
                      onChange={
                        handleDimensionChange
                      }
                      options={[
                        {
                          value: "cm",
                          label: "cm",
                        },
                        {
                          value: "mm",
                          label: "mm",
                        },
                        {
                          value: "in",
                          label: "in",
                        },
                      ]}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <Toggle
                      label="Assembly Required"
                      description="Customer assembly is required."
                      checked={form.assemblyRequired}
                      onChange={(value) =>
                        updateField(
                          "assemblyRequired",
                          value
                        )
                      }
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <Field
                      label="Care Instructions"
                      {...fieldProps(
                        "careInstructions"
                      )}
                      multiline
                      maxLength={2000}
                    />
                  </div>
                </div>
              </Section>
            </div>

            <div className="min-w-0 space-y-6">
              <Section
                icon={Settings2}
                title="Product Status"
                description="Control product visibility."
              >
                <div className="space-y-5">
                  <Toggle
                    label="Active Product"
                    description="Publish this product in the customer catalogue."
                    checked={form.isActive}
                    onChange={(value) =>
                      updateField(
                        "isActive",
                        value
                      )
                    }
                  />

                  <div className="border-t border-gray-100" />

                  <Toggle
                    label="Featured Product"
                    description="Include this product in featured collections."
                    checked={form.isFeatured}
                    onChange={(value) =>
                      updateField(
                        "isFeatured",
                        value
                      )
                    }
                  />
                </div>
              </Section>

              <Section
                icon={ImagePlus}
                title="Product Images"
                description="Manage the product gallery."
              >
                <ProductImages
                  images={form.images}
                  managed={managedImages}
                  onChange={(images) =>
                    updateField("images", images)
                  }
                  error={errors.images}
                />
              </Section>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 rounded-2xl border border-[#E2E7E2] bg-white p-5">
            <Link
              to="/admin/products"
              className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={
                saving ||
                categories.length === 0
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#1F483A] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#16392D] disabled:opacity-50"
            >
              {saving ? (
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
              ) : (
                <Save size={18} />
              )}

              {saving
                ? "Saving..."
                : isEdit
                  ? "Save Changes"
                  : "Create Product"}
            </button>
          </div>
        </fieldset>
      </form>
    </div>
  );
}
