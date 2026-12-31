import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import App from "./App.jsx";
import { AuthProvider } from "./features/auth/context/Authcontext.jsx";
import {
  CartProvider,
} from "./features/cart/context/CartContext";

import {
  WishlistProvider,
} from "./features/wishlist/context/WishlistContext";

import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
        <App />

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: "#FFFFFF",
              color: "#1D392F",
              border: "1px solid #DCDDD7",
              borderRadius: "10px",
              padding: "14px",
              fontSize: "14px",
            },
            success: {
              iconTheme: {
                primary: "#1F483A",
                secondary: "#FFFFFF",
              },
            },
          }}
        />
        </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);