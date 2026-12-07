import { useState } from "react";
import { useCart } from "../context/CartContext";
import { formatWon } from "../api";

function MenuItemRow({ item }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addItem(item);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <li className="menu-row">
      {item.imageUrl && (
        <img src={item.imageUrl} alt={item.imageAlt} className="menu-thumb" width="56" height="56" loading="lazy" />
      )}
      <div className="menu-row-text">
        <span className="menu-row-name">{item.name}</span>
        {item.description && <span className="menu-row-desc">{item.description}</span>}
      </div>
      <span className="menu-row-price">{formatWon(item.price)}</span>
      <button type="button" className="btn-add" onClick={handleAdd} aria-label={`Add ${item.name} to cart`}>
        {added ? "Added" : "Add"}
      </button>
    </li>
  );
}

export default MenuItemRow;
