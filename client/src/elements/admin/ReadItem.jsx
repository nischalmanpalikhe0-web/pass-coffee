import { Link, useParams } from "react-router-dom";
import useSWR from "swr";
import { fetcher, formatWon } from "../../api";

function ReadItem() {
  const { id } = useParams();
  const { data: item, error, isLoading } = useSWR(`/menu/${id}`, fetcher);

  return (
    <section aria-labelledby="read-title">
      <h1 id="read-title" className="page-title">
        Menu Item Details
      </h1>
      {isLoading && <p className="status">Loading...</p>}
      {error && <p className="status error">Menu item not found.</p>}
      {item && (
        <div className="detail">
          {item.imageUrl && (
            <img src={item.imageUrl} alt={item.imageAlt} className="detail-image" width="200" height="200" />
          )}
          <dl>
            <dt>ID</dt>
            <dd>{item.id}</dd>
            <dt>Name</dt>
            <dd>{item.name}</dd>
            <dt>Category</dt>
            <dd>{item.category}</dd>
            <dt>Price</dt>
            <dd>{formatWon(item.price)}</dd>
            <dt>Description</dt>
            <dd>{item.description || "-"}</dd>
            <dt>Image</dt>
            <dd>{item.image}</dd>
          </dl>
        </div>
      )}
      <div className="form-actions">
        <Link to="/admin/menu">Back</Link>
        {item && (
          <Link to={`/admin/menu/${item.id}/edit`} className="btn-blue">
            Edit
          </Link>
        )}
      </div>
    </section>
  );
}

export default ReadItem;
