import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AuthProvider from "@/context/AuthProvider";
import DashboardLayout from "@/layouts/DashboardLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import GuestRoute from "@/components/GuestRoute";
import { ROLES } from "@/constant/roles";
import Overview from "@/pages/Overview";
import Login from "@/pages/Login";
import Vendeurs from "@/pages/Vendeurs";
import Commandes from "@/pages/Commandes";
import { CARD } from "@/constant/styles";
import Categories from "@/pages/Categories";
import Produits from "@/pages/Produits";
import ProductForm from "@/pages/ProductForm";
import Livreurs from "@/pages/Livreurs";


const Soon = ({ title }) => (
  <div className={`${CARD} p-6`}>
    <h2 className="text-xl font-semibold">{title}</h2>
    <p className="mt-1 text-sm text-inactive">Bientôt disponible</p>
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<Login />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route index element={<Overview />} />
              <Route path="clients" element={<Soon title="Clients" />} />
              <Route path="admins" element={<Soon title="Admins" />} />
              <Route path="produits" element={<Produits />} />
              <Route path="commandes" element={<Commandes />} />
              <Route path="notifications" element={<Soon title="Notifications" />} />
              <Route path="messageries" element={<Soon title="Messageries" />} />
              <Route path="parametres" element={<Soon title="Paramètres" />} />

              {/* ROUTE ADMIN */}
              <Route element={<ProtectedRoute roles={[ROLES.ADMIN]} />}>
                <Route path="vendeurs" element={<Vendeurs />} />
                <Route path="categories" element={<Categories />} />
              </Route>

              {/* ROUTE VENDEUR */}
              <Route element={<ProtectedRoute roles={[ROLES.VENDOR]} />}>
                <Route path="produits/nouveau" element={<ProductForm />} />
                <Route path="produits/:id/modifier" element={<ProductForm />} />
                <Route path="livreurs" element={<Livreurs />} />
              </Route>

            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}