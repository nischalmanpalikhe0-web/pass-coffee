import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import api, { errorMessage, formatWon } from "../api";
import QuantityControl from "./QuantityControl";

function Cart() {
  const { items, total, changeQuantity, clear, maxQuantity } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  const placeOrder = async () => {
    setSubmitting(true);
    setMessage(null);
    try {
      const { data } = await api.post("/orders", {
        items: items.map(({ id, quantity }) => ({ id, quantity })),
      });
      clear();
      setMessage({ type: "success", text: `Order #${data.id} placed! Total ${formatWon(data.total)}.` });
    } catch (error) {
      setMessage({ type: "error", text: errorMessage(error, "Could not place your order") });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="cart-title">
      <h1 id="cart-title" className="page-title">
        Items
      </h1>

      {items.length === 0 ? (
        <p className="status">
          Your cart is empty. <Link to="/menu">Browse the menu</Link>.
        </p>
      ) : (
        <>
          <ul className="cart-list">
            {items.map((item) => (
              <li key={item.id} className="cart-row">
                <div className="cart-line">
                  {item.imageUrl && (
                    <img src={item.imageUrl} alt={item.imageAlt} className="cart-thumb" width="40" height="40" />
                  )}
                  <span className="cart-name">{item.name}</span>
                  <span>{formatWon(item.price)}</span>
                </div>
                <QuantityControl
                  name={item.name}
                  quantity={item.quantity}
                  max={maxQuantity}
                  disabled={submitting}
                  onDecrease={() => changeQuantity(item.id, -1)}
                  onIncrease={() => changeQuantity(item.id, 1)}
                />
              </li>
            ))}
          </ul>
          <p className="total">
            Total <strong>{formatWon(total)}</strong>
          </p>
          <button type="button" className="btn-blue" onClick={placeOrder} disabled={submitting}>
            {submitting ? "Placing order..." : "Place Order"}
          </button>
        </>
      )}

      {message && (
        <p className={`status ${message.type}`} role="status">
          {message.text}
        </p>
      )}
    </section>
  );
}

export default Cart;
