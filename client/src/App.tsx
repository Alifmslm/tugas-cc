import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "@/components/base/toast/toast";
import { AppLayout, RequireRole } from "@/components/app/layout";
import { AuthProvider } from "@/context/auth";
import { CartProvider } from "@/context/cart";
import { LandingPage } from "@/pages/landing";
import { LoginPage, RegisterPage } from "@/pages/auth";
import { BuyerMenuPage } from "@/pages/buyer/menu";
import { BuyerOrdersPage } from "@/pages/buyer/orders";
import { AdminDashboardPage } from "@/pages/admin/dashboard";
import { AdminMenuPage } from "@/pages/admin/menu";
import { AdminOrdersPage } from "@/pages/admin/orders";

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<AppLayout />}>
              <Route index element={<LandingPage />} />
              <Route path="login" element={<LoginPage />} />
              <Route path="register" element={<RegisterPage />} />

              <Route element={<RequireRole role="buyer" />}>
                <Route path="menu" element={<BuyerMenuPage />} />
                <Route path="pesanan" element={<BuyerOrdersPage />} />
              </Route>

              <Route path="admin" element={<RequireRole role="admin" />}>
                <Route index element={<AdminDashboardPage />} />
                <Route path="menu" element={<AdminMenuPage />} />
                <Route path="pesanan" element={<AdminOrdersPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
        <Toaster position="bottom-end" />
      </CartProvider>
    </AuthProvider>
  );
}
