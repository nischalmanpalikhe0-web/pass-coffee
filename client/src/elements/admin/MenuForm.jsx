import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import useSWR, { useSWRConfig } from "swr";
import api, { errorMessage, fetcher } from "../../api";
import { useCategories, useImages } from "../../hooks";
import useAdminGuard from "./useAdminGuard";

const emptyItem = { name: "", category: "Hot Coffee", price: "", description: "", image: "" };

function MenuFormFields({ initial, isEdit }) {
  const categories = useCategories();
  const { menuImages } = useImages();
  const navigate = useNavigate();
  const { mutate } = useSWRConfig();
  const [values, setValues] = useState(initial);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  useAdminGuard(error);

  const update = (field) => (event) => setValues((v) => ({ ...v, [field]: event.target.value }));
  const selectedImage = menuImages.find((image) => image.key === values.image);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    const payload = { ...values, price: Number(values.price) };
    try {
      if (isEdit) await api.put(`/menu/${initial.id}`, payload);
      else await api.post("/menu", payload);
      await mutate("/menu");
      navigate("/admin/menu");
    } catch (err) {
      setError(err);
      setSaving(false);
    }
  };

  return (
    <form className="item-form" onSubmit={handleSubmit}>
      <label htmlFor="name">Name</label>
      <input id="name" value={values.name} onChange={update("name")} maxLength={100} required />

      <label htmlFor="category">Category</label>
      <select id="category" value={values.category} onChange={update("category")}>
        {categories.map((category) => (
          <option key={category}>{category}</option>
        ))}
      </select>

      <label htmlFor="price">Price (₩)</label>
      <input id="price" type="number" min="0" step="100" value={values.price} onChange={update("price")} required />

      <label htmlFor="description">Description</label>
      <input id="description" value={values.description} onChange={update("description")} maxLength={255} />

      <label htmlFor="image">Image</label>
      <div className="image-picker">
        <select id="image" value={values.image} onChange={update("image")} required>
          <option value="" disabled>
            Select an image
          </option>
          {menuImages.map((image) => (
            <option key={image.key} value={image.key}>
              {image.key}
            </option>
          ))}
        </select>
        {selectedImage && (
          <img src={selectedImage.url} alt={selectedImage.alt} className="form-preview" width="72" height="72" />
        )}
      </div>

      {error && error.response?.status !== 401 && (
        <p className="status error" role="alert">
          {errorMessage(error)}
        </p>
      )}

      <div className="form-actions">
        <button type="submit" className="btn-blue" disabled={saving}>
          {saving ? "Saving..." : isEdit ? "Update" : "Submit"}
        </button>
        <Link to="/admin/menu">Cancel</Link>
      </div>
    </form>
  );
}

function MenuForm() {
  const { id } = useParams();
  const { data, error } = useSWR(id ? `/menu/${id}` : null, fetcher);

  return (
    <section aria-labelledby="form-title">
      <h1 id="form-title" className="page-title">
        {id ? "Edit Menu Item" : "Add Menu Item"}
      </h1>
      {error && <p className="status error">Menu item not found.</p>}
      {id && !data && !error && <p className="status">Loading...</p>}
      {(!id || data) && <MenuFormFields key={id || "new"} initial={data || emptyItem} isEdit={Boolean(id)} />}
    </section>
  );
}

export default MenuForm;
