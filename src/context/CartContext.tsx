import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { type Product } from "@/data/products";
import { products } from "@/data/products";

export interface CartItem {
  product: Product;
  quantity: number;
  size?: string;
  subSize?: string;
  color?: string;
  unitPrice?: number | null;
  image?: string;
}

interface AddItemOptions {
  size?: string;
  subSize?: string;
  color?: string;
  unitPrice?: number | null;
  image?: string;
}

interface CartContextType {
  items: CartItem[];
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  addItem: (product: Product, quantity?: number, options?: AddItemOptions) => void;
  removeItem: (productId: string, size?: string, subSize?: string, color?: string) => void;
  updateQuantity: (productId: string, quantity: number, size?: string, subSize?: string, color?: string) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  salesCount: number;
  incrementSales: (amount?: number) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const HARD_SALES_BASE = 30;

const computeHardcodedSalesCount = () => {
  let articlesSum = 0;
  for (let i = 0; i < products.length; i += 1) {
    const product = products[i];
    articlesSum += product?.variants?.length ?? 0;
  }
  return HARD_SALES_BASE + articlesSum;
};

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [salesCount] = useState<number>(() => computeHardcodedSalesCount());

  const addItem = useCallback((product: Product, quantity = 1, options: AddItemOptions = {}) => {
    const { size, subSize, color, unitPrice, image } = options;
    setItems((prev) => {
      const existing = prev.find(
        (item) =>
          item.product.id === product.id &&
          item.size === size &&
          item.subSize === subSize &&
          item.color === color
      );
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id &&
          item.size === size &&
          item.subSize === subSize &&
          item.color === color
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity, size, subSize, color, unitPrice, image }];
    });
  }, []);

  const removeItem = useCallback((productId: string, size?: string, subSize?: string, color?: string) => {
    setItems((prev) =>
      prev.filter(
        (item) =>
          !(item.product.id === productId && item.size === size && item.subSize === subSize && item.color === color)
      )
    );
  }, []);

  const updateQuantity = useCallback(
    (productId: string, quantity: number, size?: string, subSize?: string, color?: string) => {
    if (quantity <= 0) {
      setItems((prev) =>
        prev.filter(
          (item) =>
            !(item.product.id === productId && item.size === size && item.subSize === subSize && item.color === color)
        )
      );
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.product.id === productId && item.size === size && item.subSize === subSize && item.color === color
          ? { ...item, quantity }
          : item
      )
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const incrementSales = useCallback((_amount: number = 1) => {
    // Hardcodeado: no cambia al recargar ni depende de memoria/localStorage.
  }, []);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce(
    (sum, item) => sum + ((item.unitPrice ?? item.product.price ?? 0) * item.quantity),
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        setIsOpen,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
        salesCount,
        incrementSales,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
};
