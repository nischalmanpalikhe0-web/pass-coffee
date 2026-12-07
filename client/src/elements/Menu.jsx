import { useCategories, useMenu } from "../hooks";
import MenuItemRow from "./MenuItemRow";

function Menu() {
  const categories = useCategories();
  const { items, isLoading, error } = useMenu();

  return (
    <section aria-labelledby="all-menu">
      <h1 id="all-menu" className="page-title">
        All Menu Items
      </h1>
      {error && <p className="status error">Could not load the menu.</p>}
      {isLoading && <p className="status">Loading...</p>}
      {categories.map((category) => {
        const group = items.filter((item) => item.category === category);
        if (!group.length) return null;
        return (
          <div key={category} className="menu-group">
            <h2 className="sr-only">{category}</h2>
            <ul className="menu-list">
              {group.map((item) => (
                <MenuItemRow key={item.id} item={item} />
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}

export default Menu;
