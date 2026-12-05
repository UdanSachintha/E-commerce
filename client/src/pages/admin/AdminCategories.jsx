
import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleMinus,
  Folder,
  FolderTree,
  Image as ImageIcon,
  Layers3,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  getAdminCategories,
  getAllAdminCategoryOptions,
  createCategory,
  updateCategory,
  updateCategoryStatus,
  deleteCategory,
} from "../../services/categoryApi";

// ==========================================
// CONSTANTS
// ==========================================

const EMPTY_SUMMARY = {
  totalCategories: 0,
  activeCategories: 0,
  inactiveCategories: 0,
  mainCategories: 0,
  subcategories: 0,
};

const EMPTY_PAGINATION = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

const inputClass =
  "w-full rounded-xl border border-[#DCE2DC] " +
  "bg-white px-3.5 py-3 text-sm text-[#263D32] " +
  "outline-none transition placeholder:text-gray-400 " +
  "focus:border-[#1F483A] focus:ring-2 " +
  "focus:ring-[#1F483A]/10 disabled:bg-gray-100";

const primaryButton =
  "inline-flex items-center justify-center gap-2 " +
  "rounded-xl bg-[#1F483A] px-4 py-3 text-sm " +
  "font-medium text-white transition " +
  "hover:bg-[#16392D] disabled:cursor-not-allowed " +
  "disabled:opacity-50";

const secondaryButton =
  "inline-flex items-center justify-center gap-2 " +
  "rounded-xl border border-[#DCE2DC] bg-white " +
  "px-4 py-3 text-sm font-medium text-[#1F483A] " +
  "transition hover:bg-[#F0F4F0] " +
  "disabled:cursor-not-allowed disabled:opacity-50";

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function getErrorMessage(error, fallback) {
  return error.response?.data?.message || fallback;
}

function getFieldErrors(error) {
  const errors = error.response?.data?.errors;

  if (!Array.isArray(errors)) {
    return {};
  }

  const result = {};

  for (const item of errors) {
    const field = item.field || item.path;

    if (field && !result[field]) {
      result[field] = item.message;
    }
  }

  return result;
}

function getParentId(category) {
  const parent = category?.parentCategory;

  if (!parent) {
    return "";
  }

  return typeof parent === "object"
    ? String(parent._id)
    : String(parent);
}

function createInitialForm(category) {
  return {
    name: category?.name || "",
    description: category?.description || "",
    parentCategory: getParentId(category),
    imageUrl: category?.image?.url || "",
    imageAltText: category?.image?.altText || "",
    displayOrder: String(category?.displayOrder ?? 0),
    isActive: category?.isActive ?? true,
  };
}

function isValidImageUrl(value) {
  try {
    const url = new URL(value);

    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
}

// Exclude the category being edited and all
// of its descendants from the parent dropdown.

function getAvailableParents(categories, editingId) {
  if (!editingId) {
    return categories;
  }

  const categoryMap = new Map(
    categories.map((category) => [
      String(category._id),
      category,
    ])
  );

  return categories.filter((candidate) => {
    let currentId = String(candidate._id);

    const visited = new Set();

    while (currentId) {
      if (
        currentId === String(editingId) ||
        visited.has(currentId)
      ) {
        return false;
      }

      visited.add(currentId);

      const current = categoryMap.get(currentId);

      if (!current) {
        return false;
      }

      currentId = getParentId(current);
    }

    return true;
  });
}

// ==========================================
// SUMMARY CARD
// ==========================================

function SummaryCard({
  label,
  value,
  icon: Icon,
  iconColor = "text-[#1F483A]",
  iconBackground = "bg-[#E8EEE5]",
}) {
  return (
    <div className="rounded-2xl border border-[#E2E7E2] bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-gray-500">
            {label}
          </p>

          <h3 className="mt-2 text-2xl font-semibold text-[#1D392F]">
            {value}
          </h3>
        </div>

        <div
          className={`rounded-xl p-2.5 ${iconBackground}`}
        >
          <Icon size={20} className={iconColor} />
        </div>
      </div>
    </div>
  );
}

// ==========================================
// CATEGORY IMAGE
// ==========================================

function CategoryImage({ image, name }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [image?.url]);

  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E2E7E2] bg-[#E8EEE5]">
      {image?.url && !failed ? (
        <img
          src={image.url}
          alt={image.altText || name}
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      ) : (
        <Layers3
          size={21}
          className="text-[#547E6B]"
        />
      )}
    </div>
  );
}

// ==========================================
// FORM FIELD
// ==========================================

function FormField({
  label,
  htmlFor,
  error,
  required = false,
  children,
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="mb-2 block text-sm font-medium text-[#263D32]"
      >
        {label}

        {required && (
          <span className="ml-1 text-red-500">*</span>
        )}
      </label>

      {children}

      {error && (
        <p className="mt-1.5 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

// ==========================================
// REUSABLE PAGE-LOCAL MODAL
// ==========================================

function Modal({
  title,
  description,
  icon: Icon,
  onClose,
  busy,
  children,
  maxWidth = "max-w-xl",
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }

      document.body.style.overflow = previousOverflow;

      if (
        previousFocus instanceof HTMLElement &&
        previousFocus.isConnected
      ) {
        previousFocus.focus();
      }
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="category-dialog-title"
      aria-describedby="category-dialog-description"
      onCancel={(event) => {
        event.preventDefault();

        if (!busy) {
          onClose();
        }
      }}
      className={`fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] ${maxWidth} overflow-y-auto rounded-2xl border border-[#E2E7E2] bg-white p-0 shadow-2xl backdrop:bg-black/45`}
    >
      <div className="flex items-start gap-3 border-b border-[#E2E7E2] p-5 sm:p-6">
        <div className="rounded-xl bg-[#E8EEE5] p-3 text-[#1F483A]">
          <Icon size={22} />
        </div>

        <div className="min-w-0 flex-1">
          <h2
            id="category-dialog-title"
            className="text-lg font-semibold text-[#1D392F]"
          >
            {title}
          </h2>

          <p
            id="category-dialog-description"
            className="mt-1 text-sm text-gray-500"
          >
            {description}
          </p>
        </div>

        <button
          type="button"
          aria-label="Close dialog"
          disabled={busy}
          onClick={onClose}
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
        >
          <X size={20} />
        </button>
      </div>

      {children}
    </dialog>
  );
}

// ==========================================
// ADD / EDIT CATEGORY MODAL
// ==========================================

function CategoryFormModal({
  category,
  onClose,
  onSaved,
}) {
  const isEditing = Boolean(category);

  const hasManagedImage = Boolean(
    category?.image?.publicId
  );

  const [form, setForm] = useState(
    () => createInitialForm(category)
  );

  const [parents, setParents] = useState([]);
  const [parentsLoading, setParentsLoading] =
    useState(true);

  const [parentsError, setParentsError] =
    useState("");

  const [retryCount, setRetryCount] = useState(0);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const submittingRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();

    const loadParents = async () => {
      setParentsLoading(true);
      setParentsError("");

      try {
        const categories =
          await getAllAdminCategoryOptions(
            controller.signal
          );

        if (!controller.signal.aborted) {
          setParents(
            getAvailableParents(
              categories,
              category?._id
            )
          );
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setParentsError(
            getErrorMessage(
              error,
              "Unable to load parent categories."
            )
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setParentsLoading(false);
        }
      }
    };

    loadParents();

    return () => controller.abort();
  }, [category?._id, retryCount]);

  const handleChange = (event) => {
    const { name, value, checked, type } =
      event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: undefined,
      ...(name === "imageUrl"
        ? { image: undefined, "image.url": undefined }
        : {}),
      ...(name === "imageAltText"
        ? { image: undefined, "image.altText": undefined }
        : {}),
    }));

    setFormError("");
  };

  const validateForm = () => {
    const nextErrors = {};

    const name = form.name.trim();

    if (name.length < 2 || name.length > 100) {
      nextErrors.name =
        "Category name must contain 2 to 100 characters.";
    }

    if (form.description.length > 1000) {
      nextErrors.description =
        "Description cannot exceed 1000 characters.";
    }

    const order = Number(form.displayOrder);

    if (
      !form.displayOrder.trim() ||
      !Number.isInteger(order) ||
      order < 0 ||
      order > 10000
    ) {
      nextErrors.displayOrder =
        "Enter an integer between 0 and 10000.";
    }

    if (
      form.parentCategory &&
      !parents.some(
        (parent) =>
          String(parent._id) === form.parentCategory
      )
    ) {
      nextErrors.parentCategory =
        "Please select a valid parent category.";
    }

    if (!hasManagedImage) {
      const imageUrl = form.imageUrl.trim();

      if (
        imageUrl &&
        (
          imageUrl.length > 2048 ||
          !isValidImageUrl(imageUrl)
        )
      ) {
        nextErrors.imageUrl =
          "Enter a valid HTTP or HTTPS image URL.";
      }

      if (form.imageAltText.length > 150) {
        nextErrors.imageAltText =
          "Alternative text cannot exceed 150 characters.";
      }

      if (!imageUrl && form.imageAltText.trim()) {
        nextErrors.imageUrl =
          "An image URL is required when alternative text is provided.";
      }
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      submittingRef.current ||
      parentsLoading ||
      parentsError
    ) {
      return;
    }

    if (!validateForm()) {
      toast.error("Please correct the form errors.");

      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      parentCategory: form.parentCategory || null,
      displayOrder: Number(form.displayOrder),
      isActive: form.isActive,
    };

    if (!hasManagedImage) {
      payload.image = form.imageUrl.trim()
        ? {
            url: form.imageUrl.trim(),
            altText: form.imageAltText.trim(),
          }
        : null;
    }

    submittingRef.current = true;

    setIsSaving(true);
    setFormError("");

    try {
      const response = isEditing
        ? await updateCategory(
            category._id,
            payload
          )
        : await createCategory(payload);

      toast.success(
        response.message ||
          "Category saved successfully."
      );

      onSaved();
    } catch (error) {
      setErrors(getFieldErrors(error));

      setFormError(
        getErrorMessage(
          error,
          "Unable to save the category."
        )
      );
    } finally {
      submittingRef.current = false;
      setIsSaving(false);
    }
  };

  return (
    <Modal
      title={isEditing ? "Edit Category" : "Add Category"}
      description={
        isEditing
          ? "Update your category information."
          : "Create a new category for your catalogue."
      }
      icon={isEditing ? Pencil : Layers3}
      busy={isSaving}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="space-y-5 p-5 sm:p-6">
          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <AlertCircle
                size={18}
                className="mt-0.5 shrink-0"
              />

              <span>{formError}</span>
            </div>
          )}

          {parentsError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3">
              <p className="text-sm text-red-700">
                {parentsError}
              </p>

              <button
                type="button"
                onClick={() =>
                  setRetryCount((value) => value + 1)
                }
                className="mt-2 text-sm font-medium text-red-700 underline"
              >
                Retry loading categories
              </button>
            </div>
          )}

          <fieldset
            disabled={isSaving}
            className="space-y-5"
          >
            <FormField
              label="Category Name"
              htmlFor="category-name"
              error={errors.name}
              required
            >
              <input
                id="category-name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Fabric Sofas"
                maxLength={100}
                required
                className={inputClass}
                aria-invalid={Boolean(errors.name)}
                autoFocus
              />
            </FormField>

            {isEditing && (
              <div className="rounded-xl bg-[#F5F7F4] p-3">
                <p className="text-xs font-medium text-gray-500">
                  Category Slug
                </p>

                <p className="mt-1 text-sm font-medium text-[#1F483A]">
                  {category.slug}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  The slug remains unchanged when you
                  rename the category.
                </p>
              </div>
            )}

            <FormField
              label="Parent Category"
              htmlFor="category-parent"
              error={errors.parentCategory}
            >
              <select
                id="category-parent"
                name="parentCategory"
                value={form.parentCategory}
                onChange={handleChange}
                disabled={
                  parentsLoading ||
                  Boolean(parentsError)
                }
                className={inputClass}
              >
                <option value="">
                  {parentsLoading
                    ? "Loading categories..."
                    : "None — Main Category"}
                </option>

                {parents.map((parent) => (
                  <option
                    key={parent._id}
                    value={parent._id}
                  >
                    {parent.name}
                    {!parent.isActive
                      ? " (Inactive)"
                      : ""}
                  </option>
                ))}
              </select>

              <p className="mt-1.5 text-xs text-gray-500">
                Select a parent to create a subcategory.
              </p>
            </FormField>

            <FormField
              label="Description"
              htmlFor="category-description"
              error={errors.description}
            >
              <textarea
                id="category-description"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe this category..."
                maxLength={1000}
                rows={4}
                className={`${inputClass} resize-y`}
              />

              <p className="mt-1 text-right text-xs text-gray-400">
                {form.description.length}/1000
              </p>
            </FormField>

            <div className="rounded-2xl border border-[#E2E7E2] p-4">
              <div className="mb-4 flex items-center gap-2">
                <ImageIcon
                  size={18}
                  className="text-[#1F483A]"
                />

                <h3 className="text-sm font-semibold text-[#1D392F]">
                  Category Image
                </h3>
              </div>

              <div className="space-y-4">
                <FormField
                  label="Image URL"
                  htmlFor="category-image"
                  error={
                    errors.imageUrl ||
                    errors.image ||
                    errors["image.url"]
                  }
                >
                  <input
                    id="category-image"
                    name="imageUrl"
                    type="url"
                    value={form.imageUrl}
                    onChange={handleChange}
                    disabled={hasManagedImage}
                    placeholder="https://example.com/image.jpg"
                    maxLength={2048}
                    className={inputClass}
                  />
                </FormField>

                <FormField
                  label="Alternative Text"
                  htmlFor="category-image-alt"
                  error={
                    errors.imageAltText ||
                    errors["image.altText"]
                  }
                >
                  <input
                    id="category-image-alt"
                    name="imageAltText"
                    value={form.imageAltText}
                    onChange={handleChange}
                    disabled={hasManagedImage}
                    placeholder="Describe the image"
                    maxLength={150}
                    className={inputClass}
                  />
                </FormField>

                {form.imageUrl &&
                  isValidImageUrl(form.imageUrl) && (
                    <div className="flex items-center gap-3 rounded-xl bg-[#F5F7F4] p-3">
                      <CategoryImage
                        image={{
                          url: form.imageUrl,
                          altText: form.imageAltText,
                        }}
                        name={form.name}
                      />

                      <span className="text-xs text-gray-500">
                        Image preview
                      </span>
                    </div>
                  )}

                <p className="text-xs leading-relaxed text-gray-500">
                  {hasManagedImage
                    ? "Managed images must be changed through the image management service."
                    : "Image URLs are supported now. File uploads will be added with Cloudinary in Stage 6.3."}
                </p>
              </div>
            </div>

            <FormField
              label="Display Order"
              htmlFor="category-order"
              error={errors.displayOrder}
              required
            >
              <input
                id="category-order"
                name="displayOrder"
                type="number"
                min="0"
                max="10000"
                step="1"
                value={form.displayOrder}
                onChange={handleChange}
                className={inputClass}
                required
              />

              <p className="mt-1.5 text-xs text-gray-500">
                Lower values appear first.
              </p>
            </FormField>

            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-[#E2E7E2] p-4">
              <div>
                <p className="text-sm font-medium text-[#1D392F]">
                  Active Category
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Available to customers when its
                  ancestors are also active.
                </p>
              </div>

              <input
                type="checkbox"
                name="isActive"
                checked={form.isActive}
                onChange={handleChange}
                className="h-5 w-5 shrink-0 accent-[#1F483A]"
              />
            </label>
          </fieldset>
        </div>

        <div className="flex flex-wrap justify-end gap-3 border-t border-[#E2E7E2] bg-[#FAFBFA] p-5 sm:p-6">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className={secondaryButton}
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              isSaving ||
              parentsLoading ||
              Boolean(parentsError)
            }
            className={primaryButton}
          >
            {isSaving ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <CheckCircle2 size={17} />
            )}

            {isSaving
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Create Category"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ==========================================
// DELETE CONFIRMATION MODAL
// ==========================================

function DeleteCategoryModal({
  category,
  onClose,
  onDeleted,
}) {
  const [isDeleting, setIsDeleting] =
    useState(false);

  const [error, setError] = useState("");

  const deletingRef = useRef(false);

  const handleDelete = async () => {
    if (deletingRef.current) {
      return;
    }

    deletingRef.current = true;

    setIsDeleting(true);
    setError("");

    try {
      const response = await deleteCategory(
        category._id
      );

      toast.success(
        response.message ||
          "Category deleted successfully."
      );

      onDeleted();
    } catch (error) {
      setError(
        getErrorMessage(
          error,
          "Unable to delete the category."
        )
      );
    } finally {
      deletingRef.current = false;
      setIsDeleting(false);
    }
  };

  return (
    <Modal
      title="Delete Category"
      description="This action cannot be undone."
      icon={AlertTriangle}
      busy={isDeleting}
      onClose={onClose}
      maxWidth="max-w-md"
    >
      <div className="space-y-4 p-6">
        <p className="text-sm leading-relaxed text-gray-600">
          Are you sure you want to permanently delete{" "}
          <strong className="text-[#1D392F]">
            {category.name}
          </strong>
          ?
        </p>

        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
          Categories containing subcategories cannot
          be deleted. Consider deactivating the
          category instead.
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <div className="flex justify-end gap-3">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onClose}
            className={secondaryButton}
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={isDeleting}
            onClick={handleDelete}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {isDeleting ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <Trash2 size={17} />
            )}

            {isDeleting
              ? "Deleting..."
              : "Delete Category"}
          </button>
        </div>
      </div>
    </Modal>
  );
}

// ==========================================
// CATEGORY TABLE
// ==========================================

function CategoryTable({
  categories,
  onEdit,
  onDelete,
  onToggleStatus,
  updatingId,
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left">
        <thead className="border-y border-[#E2E7E2] bg-[#F7F9F7]">
          <tr>
            {[
              "Category",
              "Parent Category",
              "Display Order",
              "Status",
              "Actions",
            ].map((heading) => (
              <th
                key={heading}
                scope="col"
                className="px-5 py-4 text-xs font-semibold text-gray-500"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-[#EDF0ED]">
          {categories.map((category) => (
            <tr
              key={category._id}
              className="transition hover:bg-[#FAFBFA]"
            >
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <CategoryImage
                    image={category.image}
                    name={category.name}
                  />

                  <div className="min-w-0">
                    <p className="max-w-[240px] break-words text-sm font-semibold text-[#1D392F]">
                      {category.name}
                    </p>

                    <p className="mt-1 max-w-[240px] break-all text-xs text-gray-400">
                      {category.slug}
                    </p>
                  </div>
                </div>
              </td>

              <td className="px-5 py-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  {category.parentCategory ? (
                    <>
                      <FolderTree
                        size={16}
                        className="shrink-0 text-[#547E6B]"
                      />

                      <span>
                        {category.parentCategory.name ||
                          "Parent category"}
                      </span>
                    </>
                  ) : (
                    <span className="rounded-lg bg-[#E8EEE5] px-2.5 py-1.5 text-xs font-medium text-[#1F483A]">
                      Main Category
                    </span>
                  )}
                </div>
              </td>

              <td className="px-5 py-4 text-sm text-gray-600">
                {category.displayOrder}
              </td>

              <td className="px-5 py-4">
                <button
                  type="button"
                  role="switch"
                  aria-checked={category.isActive}
                  aria-label={`Active status for ${category.name}`}
                  disabled={Boolean(updatingId)}
                  onClick={() =>
                    onToggleStatus(category)
                  }
                  className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition disabled:opacity-50 ${
                    category.isActive
                      ? "bg-green-50 text-green-700 hover:bg-green-100"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {updatingId === category._id ? (
                    <LoaderCircle
                      size={13}
                      className="animate-spin"
                    />
                  ) : (
                    <span
                      className={`h-2 w-2 rounded-full ${
                        category.isActive
                          ? "bg-green-500"
                          : "bg-gray-400"
                      }`}
                    />
                  )}

                  {category.isActive
                    ? "Active"
                    : "Inactive"}
                </button>
              </td>

              <td className="px-5 py-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    title="Edit category"
                    aria-label={`Edit ${category.name}`}
                    disabled={Boolean(updatingId)}
                    onClick={() => onEdit(category)}
                    className="rounded-lg p-2 text-[#547E6B] transition hover:bg-[#E8EEE5] disabled:opacity-50"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    type="button"
                    title="Delete category"
                    aria-label={`Delete ${category.name}`}
                    disabled={Boolean(updatingId)}
                    onClick={() => onDelete(category)}
                    className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ==========================================
// MAIN ADMIN CATEGORIES PAGE
// ==========================================

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);

  const [summary, setSummary] = useState(
    EMPTY_SUMMARY
  );

  const [pagination, setPagination] = useState(
    EMPTY_PAGINATION
  );

  const [searchInput, setSearchInput] =
    useState("");

  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    parent: "all",
    sort: "displayOrder",
    page: 1,
    limit: 10,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [formModal, setFormModal] = useState(null);
  const [deleteModal, setDeleteModal] =
    useState(null);

  const [updatingId, setUpdatingId] = useState(null);

  const updatingRef = useRef(false);

  // ========================================
  // DEBOUNCED SEARCH
  // ========================================

  useEffect(() => {
    const timeout = setTimeout(() => {
      setFilters((previous) => {
        const search = searchInput.trim();

        if (previous.search === search) {
          return previous;
        }

        return {
          ...previous,
          search,
          page: 1,
        };
      });
    }, 350);

    return () => clearTimeout(timeout);
  }, [searchInput]);

  // ========================================
  // LOAD CATEGORIES FROM BACKEND
  // ========================================

  useEffect(() => {
    const controller = new AbortController();

    const loadCategories = async () => {
      setIsLoading(true);
      setLoadError("");

      try {
        const response = await getAdminCategories(
          filters,
          controller.signal
        );

        if (controller.signal.aborted) {
          return;
        }

        const resultPagination = response.pagination;

        // Return to the last available page
        // if deletion makes the current page empty.

        const lastPage = Math.max(
          1,
          resultPagination.totalPages
        );

        if (filters.page > lastPage) {
          setFilters((previous) => ({
            ...previous,
            page: lastPage,
          }));

          return;
        }

        setCategories(response.categories);
        setSummary(response.summary);
        setPagination(resultPagination);
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoadError(
            getErrorMessage(
              error,
              "Unable to load categories. Please try again."
            )
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    loadCategories();

    return () => controller.abort();
  }, [filters, reloadKey]);

  // ========================================
  // FILTER HANDLERS
  // ========================================

  const handleFilterChange = (name, value) => {
    setFilters((previous) => ({
      ...previous,
      [name]: value,
      page: 1,
    }));
  };

  const resetFilters = () => {
    setSearchInput("");

    setFilters({
      search: "",
      status: "all",
      parent: "all",
      sort: "displayOrder",
      page: 1,
      limit: 10,
    });
  };

  const refreshCategories = () => {
    setReloadKey((previous) => previous + 1);
  };

  // ========================================
  // CATEGORY STATUS HANDLER
  // ========================================

  const handleToggleStatus = async (category) => {
    if (updatingRef.current) {
      return;
    }

    updatingRef.current = true;

    setUpdatingId(category._id);

    try {
      const response = await updateCategoryStatus(
        category._id,
        !category.isActive
      );

      toast.success(
        response.message ||
          "Category status updated."
      );

      refreshCategories();
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Unable to update category status."
        )
      );
    } finally {
      updatingRef.current = false;
      setUpdatingId(null);
    }
  };

  // ========================================
  // MODAL SUCCESS HANDLERS
  // ========================================

  const handleSaved = () => {
    setFormModal(null);
    refreshCategories();
  };

  const handleDeleted = () => {
    setDeleteModal(null);
    refreshCategories();
  };

  // ========================================
  // SUMMARY CARD CONFIGURATION
  // ========================================

  const summaryCards = [
    {
      label: "Total Categories",
      value: summary.totalCategories,
      icon: Layers3,
    },
    {
      label: "Active Categories",
      value: summary.activeCategories,
      icon: CheckCircle2,
      iconColor: "text-green-600",
      iconBackground: "bg-green-50",
    },
    {
      label: "Inactive Categories",
      value: summary.inactiveCategories,
      icon: CircleMinus,
      iconColor: "text-gray-500",
      iconBackground: "bg-gray-100",
    },
    {
      label: "Main Categories",
      value: summary.mainCategories,
      icon: Folder,
      iconColor: "text-amber-600",
      iconBackground: "bg-amber-50",
    },
    {
      label: "Subcategories",
      value: summary.subcategories,
      icon: FolderTree,
      iconColor: "text-blue-600",
      iconBackground: "bg-blue-50",
    },
  ];

  const firstRecord = pagination.total
    ? (pagination.page - 1) * pagination.limit + 1
    : 0;

  const lastRecord = Math.min(
    pagination.page * pagination.limit,
    pagination.total
  );

  // ========================================
  // PAGE UI
  // ========================================

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#547E6B]">
            Catalogue Management
          </p>

          <h1 className="mt-2 text-2xl font-semibold text-[#1D392F] sm:text-3xl">
            Categories
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Organize and manage your furniture
            categories and subcategories.
          </p>
        </div>

        <button
          type="button"
          disabled={Boolean(updatingId)}
          onClick={() =>
            setFormModal({ category: null })
          }
          className={primaryButton}
        >
          <Plus size={19} />

          Add Category
        </button>
      </div>

      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-5">
        {summaryCards.map((card) => (
          <SummaryCard
            key={card.label}
            {...card}
            value={
              isLoading || loadError
                ? "—"
                : card.value
            }
          />
        ))}
      </div>

      {/* CATEGORY MANAGEMENT PANEL */}

      <section className="overflow-hidden rounded-2xl border border-[#E2E7E2] bg-white shadow-sm">
        <div className="border-b border-[#E2E7E2] p-5">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-[#1D392F]">
                All Categories
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Manage your catalogue structure.
              </p>
            </div>

            <button
              type="button"
              title="Refresh categories"
              aria-label="Refresh categories"
              onClick={refreshCategories}
              disabled={isLoading || Boolean(updatingId)}
              className="rounded-xl border border-[#E2E7E2] p-2.5 text-[#1F483A] hover:bg-[#F0F4F0] disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={
                  isLoading ? "animate-spin" : ""
                }
              />
            </button>
          </div>

          {/* SEARCH AND FILTERS */}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_1fr_auto]">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="search"
                aria-label="Search categories"
                value={searchInput}
                maxLength={100}
                onChange={(event) =>
                  setSearchInput(event.target.value)
                }
                placeholder="Search categories..."
                className={`${inputClass} pl-10`}
              />
            </div>

            <select
              aria-label="Filter by status"
              value={filters.status}
              onChange={(event) =>
                handleFilterChange(
                  "status",
                  event.target.value
                )
              }
              className={inputClass}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            <select
              aria-label="Filter by category type"
              value={filters.parent}
              onChange={(event) =>
                handleFilterChange(
                  "parent",
                  event.target.value
                )
              }
              className={inputClass}
            >
              <option value="all">
                All Categories
              </option>

              <option value="root">
                Main Categories
              </option>

              <option value="subcategories">
                Subcategories
              </option>
            </select>

            <select
              aria-label="Sort categories"
              value={filters.sort}
              onChange={(event) =>
                handleFilterChange(
                  "sort",
                  event.target.value
                )
              }
              className={inputClass}
            >
              <option value="displayOrder">
                Display Order
              </option>

              <option value="nameAsc">
                Name A–Z
              </option>

              <option value="nameDesc">
                Name Z–A
              </option>

              <option value="newest">
                Newest First
              </option>

              <option value="oldest">
                Oldest First
              </option>
            </select>

            <button
              type="button"
              onClick={resetFilters}
              className={secondaryButton}
            >
              Reset
            </button>
          </div>
        </div>

        {/* LOADING STATE */}

        {isLoading ? (
          <div
            role="status"
            className="flex min-h-[300px] flex-col items-center justify-center gap-3 p-8"
          >
            <LoaderCircle
              size={32}
              className="animate-spin text-[#1F483A]"
            />

            <p className="text-sm text-gray-500">
              Loading categories...
            </p>
          </div>
        ) : loadError ? (
          /* ERROR STATE */

          <div
            role="alert"
            className="flex min-h-[300px] flex-col items-center justify-center gap-4 p-8 text-center"
          >
            <AlertCircle
              size={36}
              className="text-red-500"
            />

            <div>
              <h3 className="font-semibold text-[#1D392F]">
                Unable to load categories
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                {loadError}
              </p>
            </div>

            <button
              type="button"
              onClick={refreshCategories}
              className={secondaryButton}
            >
              <RefreshCw size={16} />

              Try Again
            </button>
          </div>
        ) : categories.length === 0 ? (
          /* EMPTY STATE */

          <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 p-8 text-center">
            <div className="rounded-2xl bg-[#E8EEE5] p-5">
              <Layers3
                size={34}
                className="text-[#547E6B]"
              />
            </div>

            <div>
              <h3 className="font-semibold text-[#1D392F]">
                No categories found
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                {summary.totalCategories === 0
                  ? "Create your first category to get started."
                  : "Try changing your search or filters."}
              </p>
            </div>

            {summary.totalCategories === 0 ? (
              <button
                type="button"
                onClick={() =>
                  setFormModal({ category: null })
                }
                className={primaryButton}
              >
                <Plus size={18} />

                Add Category
              </button>
            ) : (
              <button
                type="button"
                onClick={resetFilters}
                className={secondaryButton}
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          /* CATEGORY TABLE */

          <CategoryTable
            categories={categories}
            updatingId={updatingId}
            onToggleStatus={handleToggleStatus}
            onEdit={(category) =>
              setFormModal({ category })
            }
            onDelete={setDeleteModal}
          />
        )}

        {/* PAGINATION */}

        {!isLoading && !loadError && (
          <div className="flex flex-col gap-4 border-t border-[#E2E7E2] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-xs text-gray-500">
                Showing {firstRecord}–{lastRecord} of{" "}
                {pagination.total} categories
              </p>

              <select
                aria-label="Categories per page"
                value={filters.limit}
                onChange={(event) =>
                  handleFilterChange(
                    "limit",
                    Number(event.target.value)
                  )
                }
                className="rounded-lg border border-[#E2E7E2] bg-white px-2 py-2 text-xs text-gray-600 outline-none"
              >
                <option value={5}>5 / page</option>
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
                <option value={50}>50 / page</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous page"
                disabled={
                  !pagination.hasPreviousPage ||
                  Boolean(updatingId)
                }
                onClick={() =>
                  setFilters((previous) => ({
                    ...previous,
                    page: Math.max(
                      1,
                      previous.page - 1
                    ),
                  }))
                }
                className="rounded-lg border border-[#E2E7E2] p-2 text-[#1F483A] hover:bg-[#E8EEE5] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={18} />
              </button>

              <span className="px-2 text-xs font-medium text-gray-600">
                Page {pagination.page} of{" "}
                {Math.max(1, pagination.totalPages)}
              </span>

              <button
                type="button"
                aria-label="Next page"
                disabled={
                  !pagination.hasNextPage ||
                  Boolean(updatingId)
                }
                onClick={() =>
                  setFilters((previous) => ({
                    ...previous,
                    page: previous.page + 1,
                  }))
                }
                className="rounded-lg border border-[#E2E7E2] p-2 text-[#1F483A] hover:bg-[#E8EEE5] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* INFORMATION NOTE */}

      <div className="flex items-start gap-3 rounded-xl border border-[#DCE5DB] bg-[#EEF3EC] p-4">
        <AlertCircle
          size={19}
          className="mt-0.5 shrink-0 text-[#547E6B]"
        />

        <p className="text-xs leading-relaxed text-[#547E6B]">
          Deactivating a parent category also hides
          its descendants from the storefront without
          changing their individual activation settings.
        </p>
      </div>

      {/* ADD / EDIT CATEGORY MODAL */}

      {formModal && (
        <CategoryFormModal
          key={formModal.category?._id || "new"}
          category={formModal.category}
          onClose={() => setFormModal(null)}
          onSaved={handleSaved}
        />
      )}

      {/* DELETE CATEGORY MODAL */}

      {deleteModal && (
        <DeleteCategoryModal
          category={deleteModal}
          onClose={() => setDeleteModal(null)}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  );
}
