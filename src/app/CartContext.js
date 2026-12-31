
"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect
} from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [isCartLoaded, setIsCartLoaded] = useState(false);

  // Load cart from localStorage on mount
  useEffect(() => {
    try {
      const storedCart = localStorage.getItem("cart");
      if (storedCart) {
        setCart(JSON.parse(storedCart));
      }
    } catch (error) {
      console.error("Error loading cart from localStorage:", error);
    } finally {
      setIsCartLoaded(true);
    }
  }, []);
  // save cart to localStorage whenever it changes
  useEffect(() => {
    if (isCartLoaded) {
      localStorage.setItem("cart", JSON.stringify(cart));
    }
  }, [cart, isCartLoaded]);


  //clear cart
  function clearCart() {
    setCart([]);
  }
  // Add product to cart
  function addToCart(product) {
    setCart((previousCart) => [
      ...previousCart,
      {
        ...product,
        quantity: 1,
      },
    ]);
  }

  // Remove product from cart
  function removeFromCart(index) {
    setCart((previousCart) =>
      previousCart.filter((_, i) => i !== index)
    );
  }

  // Increase quantity
  function increaseQuantity(index) {
    setCart((previousCart) =>
      previousCart.map((item, i) =>
        i === index
          ? {
              ...item,
              quantity: (item.quantity || 1) + 1,
            }
          : item
      )
    );
  }

  // Decrease quantity
  function decreaseQuantity(index) {
    setCart((previousCart) =>
      previousCart.map((item, i) =>
        i === index
          ? {
              ...item,
              quantity: Math.max(
                1,
                (item.quantity || 1) - 1
              ),
            }
          : item
      )
    );
  }

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
