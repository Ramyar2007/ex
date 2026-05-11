import { AnimatePresence } from "framer-motion";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { OrderProvider } from "./context/OrderContext";
import { PageFrame } from "./components/PageFrame";
import { VslPage } from "./pages/VslPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { UpsellPage } from "./pages/UpsellPage";
import { SuccessPage } from "./pages/SuccessPage";
import { MemberAreaPage } from "./pages/MemberAreaPage";

function FunnelRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Navigate to="/vsl" replace />} />
        <Route
          path="/vsl"
          element={
            <PageFrame>
              <VslPage />
            </PageFrame>
          }
        />
        <Route
          path="/checkout"
          element={
            <PageFrame compactHeader>
              <CheckoutPage />
            </PageFrame>
          }
        />
        <Route
          path="/upsell"
          element={
            <PageFrame compactHeader>
              <UpsellPage />
            </PageFrame>
          }
        />
        <Route
          path="/success"
          element={
            <PageFrame compactHeader>
              <SuccessPage />
            </PageFrame>
          }
        />
        <Route
          path="/member-area"
          element={
            <PageFrame compactHeader>
              <MemberAreaPage />
            </PageFrame>
          }
        />
        <Route path="*" element={<Navigate to="/vsl" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <OrderProvider>
      <BrowserRouter>
        <FunnelRoutes />
      </BrowserRouter>
    </OrderProvider>
  );
}
