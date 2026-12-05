import { useState } from "react";
import AppRoutes from "@/routes/AppRoutes";

export default function App() {
  const [selectedProducts, setSelectedProducts] = useState([]);

  function handleAddProduct(product, quantity) {
    setSelectedProducts((items) => {
      const existing = items.find((item) => item.id === product.id);
      if (existing)
        return items.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item,
        );
      return [...items, { ...product, quantity }];
    });
  }

  function handleChangeQuantity(id, quantity) {
    if (!Number.isSafeInteger(quantity) || quantity < 1) return;
    setSelectedProducts((items) =>
      items.map((item) => (item.id === id ? { ...item, quantity } : item)),
    );
  }

  function handleRemoveProduct(id) {
    setSelectedProducts((items) => items.filter((item) => item.id !== id));
  }

  return (
    <AppRoutes
      cart={{
        selectedProducts,
        onAdd: handleAddProduct,
        onQuantityChange: handleChangeQuantity,
        onRemove: handleRemoveProduct,
        onClear: () => setSelectedProducts([]),
      }}
    />
  );
}
