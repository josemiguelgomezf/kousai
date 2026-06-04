import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { type Product } from "@/data/products";
import { products } from "@/data/products";

export interface CartItem {
  product: Product;
  quantity: number;
  size?: string;
  subSize?: string;
  color?: string;
  backLogo?: string;
  unitPrice?: number | null;
  image?: string;
}

interface AddItemOptions {
  size?: string;
  subSize?: string;
  color?: string;
  backLogo?: string;
  unitPrice?: number | null;
  image?: string;
}

interface CartContextType {
  items: CartItem[];
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  addItem: (product: Product, quantity?: number, options?: AddItemOptions) => void;
  removeItem: (productId: string, size?: string, subSize?: string, color?: string, backLogo?: string) => void;
  updateQuantity: (productId: string, quantity: number, size?: string, subSize?: string, color?: string, backLogo?: string) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  salesCount: number;
  incrementSales: (amount?: number) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const GOOGLE_SHEET_ID = "1D9U3fIdhTFLL1vWmqvSRfMSkTpL3e3jqIcg3X4x9FfE";
const GOOGLE_SHEET_NAME = "Sheet1";
const SHEET_COUNT_URL = `https://docs.google.com/spreadsheets/d/${GOOGLE_SHEET_ID}/gviz/tq?sheet=${encodeURIComponent(
  GOOGLE_SHEET_NAME
)}&tqx=out:json&headers=1`;

const HARD_SALES_BASE = 30;

const computeHardcodedSalesCount = () => {
  let articlesSum = 0;
  for (let i = 0; i < products.length; i += 1) {
    const product = products[i];
    articlesSum += product?.variants?.length ?? 0;
  }
  return HARD_SALES_BASE + articlesSum;
};

const parseSheetCount = (text: string) => {
  try {
    const json = JSON.parse(text.replace(/^[^\{]*/, ""));
    const value = json?.table?.rows?.[0]?.c?.[0]?.v;
    if (typeof value === "number") return value;
    const parsed = parseInt(String(value ?? ""), 10);
    return Number.isNaN(parsed) ? null : parsed;
  } catch {
    return null;
  }
};

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [salesCount, setSalesCount] = useState<number>(() => computeHardcodedSalesCount());

  const addItem = useCallback((product: Product, quantity = 1, options: AddItemOptions = {}) => {
    const { size, subSize, color, backLogo, unitPrice, image } = options;
    setItems((prev) => {
      const existing = prev.find(
        (item) =>
          item.product.id === product.id &&
          item.size === size &&
          item.subSize === subSize &&
          item.color === color &&
          item.backLogo === backLogo
      );
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id &&
          item.size === size &&
          item.subSize === subSize &&
          item.color === color &&
          item.backLogo === backLogo
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity, size, subSize, color, backLogo, unitPrice, image }];
    });
  }, []);

  const removeItem = useCallback(
    (productId: string, size?: string, subSize?: string, color?: string, backLogo?: string) => {
      setItems((prev) =>
        prev.filter(
          (item) =>
            !(item.product.id === productId && item.size === size && item.subSize === subSize && item.color === color && item.backLogo === backLogo)
        )
      );
    },
    []
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number, size?: string, subSize?: string, color?: string, backLogo?: string) => {
    if (quantity <= 0) {
      setItems((prev) =>
        prev.filter(
          (item) =>
            !(item.product.id === productId && item.size === size && item.subSize === subSize && item.color === color && item.backLogo === backLogo)
        )
      );
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.product.id === productId && item.size === size && item.subSize === subSize && item.color === color && item.backLogo === backLogo
          ? { ...item, quantity }
          : item
      )
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const incrementSales = useCallback((amount: number = 1) => {
    setSalesCount((current) => current + amount);
  }, []);

  useEffect(() => {
    const loadSheetSalesCount = async () => {
      try {
        const response = await fetch(SHEET_COUNT_URL);
        if (!response.ok) throw new Error(`Google Sheets error: ${response.status}`);
        const text = await response.text();
        const count = parseSheetCount(text);
        if (count !== null) {
          setSalesCount(count);
        }
      } catch (error) {
        console.warn("No se pudo leer el contador de pedidos desde Google Sheets:", error);
      }
    };

    loadSheetSalesCount();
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
