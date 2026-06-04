import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useCart } from "@/context/CartContext";

const CartDrawer = () => {
  const { items, isOpen, setIsOpen, removeItem, updateQuantity, totalItems, totalPrice } = useCart();
  const navigate = useNavigate();

  const SHIPPING_COST = 5;
  const shippingText = "Envio 5 EUR - 2-3 dias de preparacion // 3-5 dias de envio";

  const handleCheckout = () => {
    setIsOpen(false);
    navigate("/checkout");
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent className="flex h-full w-full sm:max-w-md flex-col overflow-hidden">
        <SheetHeader>
          <SheetTitle className="font-heading text-2xl flex items-center gap-2">
            <ShoppingBag size={24} /> Carrito ({totalItems})
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 text-muted-foreground">
            <ShoppingBag size={48} className="opacity-30" />
            <p className="font-body text-lg">Tu carrito esta vacio</p>
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Seguir comprando
            </Button>
          </div>
        ) : (
          <>
            <div
              className="flex-1 min-h-0 overflow-y-auto pr-2 space-y-4 py-4
              [scrollbar-width:thin] [scrollbar-color:hsl(var(--muted-foreground))_transparent]
              [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent
              [&::-webkit-scrollbar-thumb]:bg-muted-foreground/40 [&::-webkit-scrollbar-thumb]:rounded-full"
            >
              {items.map((item) => (
                <div
                  key={`${item.product.id}-${item.color ?? "nocolor"}-${item.size ?? "nosize"}-${item.subSize ?? "nosub"}`}
                  className="flex gap-4 p-3 rounded-lg bg-secondary/50"
                >
                  {item.image || item.product.image ? (
                    <img
                      src={item.image || item.product.image}
                      alt={item.product.name}
                      className="w-20 h-20 object-cover rounded-lg"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-lg bg-muted" />
                  )}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-body font-semibold text-sm text-foreground truncate">{item.product.name}</h4>
                    <p className="font-body text-xs text-muted-foreground">{item.product.category}</p>
                    {item.color && <p className="font-body text-xs text-muted-foreground">Color: {item.color}</p>}
                    {item.size && item.subSize ? (
                      <p className="font-body text-xs text-muted-foreground">
                        Talla: {item.size} · {item.subSize}
                      </p>
                    ) : (
                      item.size && <p className="font-body text-xs text-muted-foreground">Talla: {item.size}</p>
                    )}
                    {item.backLogo && (
                      <p className="font-body text-xs text-muted-foreground">Logo trasero: {item.backLogo}</p>
                    )}
                    {item.unitPrice ?? item.product.price ? (
                      <p className="font-body font-bold text-primary mt-1">
                        {(item.unitPrice ?? item.product.price ?? 0).toFixed(2)} EUR
                      </p>
                    ) : (
                      <p className="font-body text-xs text-muted-foreground italic mt-1">Sin precio</p>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() =>
                          updateQuantity(item.product.id, item.quantity - 1, item.size, item.subSize, item.color, item.backLogo)
                        }
                        className="w-7 h-7 rounded-full bg-muted flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="font-body font-semibold text-sm w-6 text-center">{item.quantity}</span>
                      <button
                        onClick={() =>
                          updateQuantity(item.product.id, item.quantity + 1, item.size, item.subSize, item.color, item.backLogo)
                        }
                        className="w-7 h-7 rounded-full bg-muted flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                      >
                        <Plus size={14} />
                      </button>
                      <button
                        onClick={() => removeItem(item.product.id, item.size, item.subSize, item.color, item.backLogo)}
                        className="ml-auto text-muted-foreground hover:text-destructive transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="w-full shrink-0 border-t border-border pt-4 space-y-3">
              <div className="w-full flex items-center justify-between gap-3 font-body text-sm">
                <span className="text-muted-foreground shrink-0">Subtotal</span>
                <span className="font-bold text-foreground whitespace-nowrap text-right">
                  {totalPrice.toFixed(2)} EUR
                </span>
              </div>

              <div className="rounded-lg bg-secondary/70 p-3 border border-border space-y-2">
                <div className="flex items-center justify-between gap-3 font-body text-xs">
                  <span className="text-muted-foreground">Envio</span>
                  <span className="font-semibold text-foreground">{SHIPPING_COST.toFixed(2)} EUR</span>
                </div>
                <p className="font-body text-xs text-primary">{shippingText}</p>
                <p className="font-body text-[11px] text-muted-foreground">Entrega en mano disponible en checkout.</p>
              </div>

              <Button onClick={handleCheckout} className="w-full glow-primary" size="lg">
                Finalizar compra
              </Button>
              <Button variant="outline" onClick={() => setIsOpen(false)} className="w-full">
                Seguir comprando
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default CartDrawer;
