import { useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage, formatWon } from "../../api";
import { useMenu } from "../../hooks";
import useAdminGuard from "./useAdminGuard";

function ManageMenu() {
  const { items, isLoading, mutate } = useMenu();
  const [error, setError] = useState(null);
  useAdminGuard(error);

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete ${item.name}?`)) return;
    try {
      await api.delete(`/menu/${item.id}`);
      mutate();
    } catch (err) {
      setError(err);
    }
  };

  return (
    <section aria-labelledby="manage-title">
      <div className="title-row">
        <h1 id="manage-title" className="page-title">
          Manage Menu
        </h1>
        <Link to="/admin/menu/new" className="btn-blue">
          Add Menu Items
        </Link>
      </div>
      {error && error.response?.status !== 401 && (
        <p className="status error" role="alert">
          {errorMessage(error)}
        </p>
      )}

      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Category</th>
              <th scope="col">Price</th>
              <th scope="col">Description</th>
              <th scope="col">Image</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={6}>Loading...</td>
              </tr>
            )}
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.category}</td>
                <td>{formatWon(item.price)}</td>
                <td>{item.description}</td>
                <td>
                  {item.imageUrl && (
                    <img src={item.imageUrl} alt={item.imageAlt} className="table-thumb" width="40" height="40" />
                  )}
                </td>
                <td className="actions">
                  <Link to={`/admin/menu/${item.id}`} className="action-read">
                    Read
                  </Link>
                  <Link to={`/admin/menu/${item.id}/edit`} className="action-edit">
                    Edit
                  </Link>
                  <button type="button" className="link-btn danger" onClick={() => handleDelete(item)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default ManageMenu;
