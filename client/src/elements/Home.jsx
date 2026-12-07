import { useState } from "react";
import { useCategories, useMenu } from "../hooks";
import MenuItemRow from "./MenuItemRow";

function Home() {
  const categories = useCategories();
  const { items, isLoading, error } = useMenu();
  const [active, setActive] = useState(null);

  const visible = active ? items.filter((item) => item.category === active) : [];

  return (
    <section aria-labelledby="our-menu">
      <h1 id="our-menu" className={`page-title ${active ? "" : "strong"}`}>
        Our Menu
      </h1>

      <div className="category-tabs" role="tablist" aria-label="Menu categories">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={active === category}
            className={`category-tab ${active === category ? "active" : ""}`}
            onClick={() => setActive(active === category ? null : category)}
          >
            {category}
          </button>
        ))}
      </div>

      {error && <p className="status error">Could not load the menu.</p>}
      {active && isLoading && <p className="status">Loading...</p>}
      {active && !isLoading && (
        <ul className="menu-list" role="tabpanel" aria-label={active}>
          {visible.length ? (
            visible.map((item) => <MenuItemRow key={item.id} item={item} />)
          ) : (
            <li className="status">No items in this category yet.</li>
          )}
        </ul>
      )}
    </section>
  );
}

export default Home;
