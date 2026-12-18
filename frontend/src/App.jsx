import { useEffect, useRef, useState } from "react";
import AppRoutes from "@/routes/AppRoutes";
import { loadCart, saveCart } from "@/services/cartStorage";

export default function App() {
  const [selectedProducts, setSelectedProducts] = useState(loadCart);
  const current = useRef(selectedProducts);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => { setStorageError(!saveCart(selectedProducts)); }, [selectedProducts]);

  function update(items) {
    current.current = items;
    setSelectedProducts(items);
  }
  function handleAddProduct(product, quantity) {
    if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 1000000) return false;
    const existing = current.current.find(item => item.id === product.id);
    if ((existing?.quantity || 0) + quantity > 1000000) return false;
    if (!existing && current.current.length >= 1000) return false;
    update(existing
      ? current.current.map(item => item.id === product.id
        ? { ...item, name: product.name, price: Number(product.price), quantity: item.quantity + quantity } : item)
      : [...current.current, { id: product.id, name: product.name, price: Number(product.price), quantity }]);
    return true;
  }
  function handleChangeQuantity(id, quantity) {
    if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 1000000) return;
    update(current.current.map(item => item.id === id ? { ...item, quantity } : item));
  }
  return <AppRoutes cart={{
    selectedProducts, storageError,
    onAdd: handleAddProduct,
    onQuantityChange: handleChangeQuantity,
    onRemove: id => update(current.current.filter(item => item.id !== id)),
    onClear: () => update([]),
  }} />;
}
