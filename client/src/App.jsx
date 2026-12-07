import { Navigate, Route, Routes } from "react-router-dom";
import Header from "./elements/Header";
import Footer from "./elements/Footer";
import Home from "./elements/Home";
import Menu from "./elements/Menu";
import Cart from "./elements/Cart";
import Contact from "./elements/Contact";
import Login from "./elements/Login";
import AdminLayout from "./elements/admin/AdminLayout";
import Orders from "./elements/admin/Orders";
import ManageMenu from "./elements/admin/ManageMenu";
import MenuForm from "./elements/admin/MenuForm";
import ReadItem from "./elements/admin/ReadItem";
import { useImages } from "./hooks";

function App() {
  const { siteImages } = useImages();
  const background = siteImages.background?.url;

  return (
    <div
      className="page"
      style={background ? { backgroundImage: `url(${background})` } : undefined}
    >
      <Header />
      <main className="content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="orders" replace />} />
            <Route path="login" element={<Login />} />
            <Route path="orders" element={<Orders />} />
            <Route path="menu" element={<ManageMenu />} />
            <Route path="menu/new" element={<MenuForm />} />
            <Route path="menu/:id" element={<ReadItem />} />
            <Route path="menu/:id/edit" element={<MenuForm />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
