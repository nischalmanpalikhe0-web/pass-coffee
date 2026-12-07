import { useState } from "react";
import useSWR from "swr";
import api, { errorMessage, fetcher, formatWon } from "../../api";
import QuantityControl from "../QuantityControl";
import useAdminGuard from "./useAdminGuard";

function Orders() {
  const { data: orders, error, isLoading, mutate } = useSWR("/orders", fetcher);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  useAdminGuard(error);

  const run = async (request) => {
    setBusy(true);
    setActionError("");
    try {
      await request();
      await mutate();
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const setQuantity = (orderId, itemId, quantity) =>
    run(() => api.patch(`/orders/${orderId}/items/${itemId}`, { quantity }));
  const toggleStatus = (order) =>
    run(() => api.patch(`/orders/${order.id}`, { status: order.status === "Pending" ? "Completed" : "Pending" }));
  const removeOrder = (order) => {
    if (window.confirm(`Delete order #${order.id}?`)) run(() => api.delete(`/orders/${order.id}`));
  };

  return (
    <section aria-labelledby="orders-title">
      <h1 id="orders-title" className="page-title">
        Orders
      </h1>
      {isLoading && <p className="status">Loading...</p>}
      {error && error.response?.status !== 401 && <p className="status error">Could not load orders.</p>}
      {actionError && <p className="status error" role="alert">{actionError}</p>}
      {orders && orders.length === 0 && <p className="status">No orders yet.</p>}

      <div className="orders">
        {orders?.map((order) => (
          <article key={order.id} className="order">
            <header className="order-head">
              <span className="order-id">Order #{order.id}</span>
              <span className={`badge ${order.status.toLowerCase()}`}>{order.status}</span>
              <time dateTime={order.createdAt}>{new Date(order.createdAt).toLocaleString()}</time>
            </header>
            <ul className="cart-list">
              {order.items.map((item) => (
                <li key={item.id} className="cart-row">
                  <div className="cart-line">
                    <span className="cart-name">{item.name}</span>
                    <span>{formatWon(item.price)}</span>
                  </div>
                  <QuantityControl
                    name={item.name}
                    quantity={item.quantity}
                    max={20}
                    disabled={busy}
                    onDecrease={() => setQuantity(order.id, item.id, item.quantity - 1)}
                    onIncrease={() => setQuantity(order.id, item.id, item.quantity + 1)}
                  />
                </li>
              ))}
            </ul>
            <p className="total">
              Total <strong>{formatWon(order.total)}</strong>
            </p>
            <div className="order-actions">
              <button type="button" className="btn-blue" disabled={busy} onClick={() => toggleStatus(order)}>
                Mark {order.status === "Pending" ? "Completed" : "Pending"}
              </button>
              <button type="button" className="link-btn danger" disabled={busy} onClick={() => removeOrder(order)}>
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Orders;
