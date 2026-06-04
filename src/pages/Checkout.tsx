import { useState } from "react";
import { ArrowLeft, ImageOff } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import emailjs from "@emailjs/browser";
import { useCart } from "@/context/CartContext";

const Checkout = () => {
  const { items, totalPrice, clearCart, salesCount, incrementSales, totalItems } = useCart();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [shippingMethod, setShippingMethod] = useState<"pickup" | "shipping">("pickup");
  const shippingCost = shippingMethod === "shipping" ? 5 : 0;
  const totalWithShipping = totalPrice + shippingCost;
  const emailjsServiceId = import.meta.env.VITE_EMAILJS_SERVICE_ID as string | undefined;
  const emailjsTemplateBuyer = import.meta.env.VITE_EMAILJS_TEMPLATE_ID_BUYER as string | undefined;
  const emailjsTemplateSeller = import.meta.env.VITE_EMAILJS_TEMPLATE_ID_SELLER as string | undefined;
  const emailjsPublicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY as string | undefined;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setIsSubmitting(true);
      const orderPayload = {
        items: items.map((item) => ({
          id: item.product.id,
          name: item.product.name,
          quantity: item.quantity,
          color: item.color || null,
          size: item.size || null,
          subSize: item.subSize || null,
          backLogo: item.backLogo || null,
          unitPrice: item.unitPrice ?? item.product.price ?? 0,
        })),
        buyer: {
          firstName,
          lastName,
          email,
          phone,
          address,
          postalCode,
          city,
        },
        totals: {
          subtotal: totalPrice,
          shipping: shippingCost,
          total: totalWithShipping,
        },
        shippingMethod,
      };

      if (!emailjsServiceId || !emailjsTemplateBuyer || !emailjsPublicKey) {
        throw new Error("EmailJS no configurado. Define las variables VITE_EMAILJS_*.");
      }

      const itemsText = orderPayload.items
        .map((item) => {
          const colorText = item.color ? ` · Color ${item.color}` : "";
          const sizeText = item.size ? ` · Talla ${item.size}` : "";
          const subSizeText = item.subSize ? ` ${item.subSize}` : "";
          const backLogoText = item.backLogo ? ` · Logo trasero ${item.backLogo}` : "";
          const lineTotal = (item.unitPrice * item.quantity).toFixed(2);
          return `${item.name}${colorText}${sizeText}${subSizeText}${backLogoText} x${item.quantity} = ${lineTotal} EUR`;
        })
        .join("\n");

      const itemsHtml = orderPayload.items
        .map((item) => {
          const colorText = item.color ? ` · Color ${item.color}` : "";
          const sizeText = item.size ? ` · Talla ${item.size}` : "";
          const subSizeText = item.subSize ? ` ${item.subSize}` : "";
          const backLogoText = item.backLogo ? ` · Logo trasero ${item.backLogo}` : "";
          const lineTotal = (item.unitPrice * item.quantity).toFixed(2);
          return `<tr>
  <td style="padding:8px 0;">${item.name}${colorText}${sizeText}${subSizeText}${backLogoText} x${item.quantity}</td>
  <td style="padding:8px 0; text-align:right;">${lineTotal} €</td>
</tr>`;
        })
        .join("");

      const orderId = `K${Date.now().toString().slice(-6)}`;
      const orderDate = new Date().toLocaleString("es-ES", {
        dateStyle: "short",
        timeStyle: "short",
      });
      const customerName = `${firstName} ${lastName}`.trim();
      const customerAddress = `${address}, ${postalCode} ${city}`.trim();
      const shippingMethodLabel = shippingMethod === "shipping" ? "Envío" : "Recogida";

      const templateParams = {
        store_name: "Kousai",
        customer_name: customerName,
        customer_email: email,
        customer_phone: phone,
        customer_address: customerAddress,
        shipping_method: shippingMethodLabel,
        order_id: orderId,
        order_items: itemsHtml,
        subtotal: totalPrice.toFixed(2),
        shipping: shippingCost.toFixed(2),
        total: totalWithShipping.toFixed(2),
        order_date: orderDate,
        payment_method: "Contacto por email / pago en mano",
      };

      // Email al comprador
      await emailjs.send(emailjsServiceId, emailjsTemplateBuyer, templateParams, emailjsPublicKey);

      // Email al vendedor (si hay template)
      if (emailjsTemplateSeller) {
        const sellerParams = {
          ...templateParams,
          to_email: import.meta.env.VITE_SELLER_EMAIL || "ventas@kousai.com",
        };
        await emailjs.send(emailjsServiceId, emailjsTemplateSeller, sellerParams, emailjsPublicKey);
      }

      // Venta en persona o envío coordinado por email.
      incrementSales(totalItems);
      clearCart();
      toast({
        title: "Pedido recibido",
        description:
          "Hemos registrado tu pedido. Nos pondremos en contacto a tu email para coordinar la entrega o recogida.",
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "No se pudo completar el pedido. Intenta de nuevo.";
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-28 pb-24 container mx-auto px-6 text-center">
          <h1 className="font-heading text-4xl text-foreground mb-4">Carrito vacio</h1>
          <p className="font-body text-muted-foreground mb-8">No tienes productos en tu carrito.</p>
          <Link to="/">
            <Button>Volver a la tienda</Button>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <section className="pt-28 pb-24">
        <div className="container mx-auto px-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-body text-sm text-muted-foreground hover:text-primary transition-colors mb-8"
          >
            <ArrowLeft size={16} /> Volver a la tienda
          </Link>

          <h1 className="font-heading text-4xl md:text-5xl text-foreground mb-12">Finalizar compra</h1>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="bg-card rounded-xl p-6 border border-border space-y-4">
                <h2 className="font-heading text-xl text-foreground">Datos de envio</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName" className="font-body">
                      Nombre
                    </Label>
                    <Input id="firstName" placeholder="Tu nombre" required value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                  </div>
                  <div>
                    <Label htmlFor="lastName" className="font-body">
                      Apellidos
                    </Label>
                    <Input id="lastName" placeholder="Tus apellidos" required value={lastName} onChange={(e) => setLastName(e.target.value)} />
                  </div>
                </div>
                <div>
                  <Label htmlFor="email" className="font-body">
                    Email
                  </Label>
                  <Input id="email" type="email" placeholder="tu@email.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="address" className="font-body">
                    Direccion
                  </Label>
                  <Input id="address" placeholder="Calle, numero, piso" required value={address} onChange={(e) => setAddress(e.target.value)} />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="postalCode" className="font-body">
                      C.P.
                    </Label>
                    <Input id="postalCode" placeholder="28001" required value={postalCode} onChange={(e) => setPostalCode(e.target.value)} />
                  </div>
                  <div className="col-span-2">
                    <Label htmlFor="city" className="font-body">
                      Ciudad
                    </Label>
                    <Input id="city" placeholder="Madrid" required value={city} onChange={(e) => setCity(e.target.value)} />
                  </div>
                </div>
                <div>
                  <Label htmlFor="phone" className="font-body">
                    Telefono
                  </Label>
                  <Input id="phone" type="tel" placeholder="+34 600 000 000" required value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
                <div className="pt-2 border-t border-border">
                  <p className="font-body text-sm text-foreground mb-3">Metodo de entrega</p>
                  <div className="space-y-2">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="shippingMethod"
                        value="pickup"
                        checked={shippingMethod === "pickup"}
                        onChange={() => setShippingMethod("pickup")}
                        className="mt-1"
                      />
                      <span className="font-body text-sm text-foreground">
                        Recogida en mano (gratis)
                        <span className="block text-xs text-muted-foreground">
                          Puedes pasar a recoger tu pedido cuando te vaya bien.
                        </span>
                      </span>
                    </label>
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="shippingMethod"
                        value="shipping"
                        checked={shippingMethod === "shipping"}
                        onChange={() => setShippingMethod("shipping")}
                        className="mt-1"
                      />
                      <span className="font-body text-sm text-foreground">
                        Envío (5 EUR)
                        <span className="block text-xs text-muted-foreground">Envío nacional con seguimiento.</span>
                      </span>
                    </label>
                  </div>
                  {shippingMethod === "shipping" && (
                    <p className="font-body text-sm text-primary mt-4">
                      Una vez realizado tu pedido nos pondremos en contacto a la dirección de email que proporciones para coordinar la entrega.
                    </p>
                  )
}
              </div>
              </div>

              <div className="bg-card rounded-xl p-6 border border-border space-y-4">
                <h2 className="font-heading text-xl text-foreground">Método de entrega seleccionado</h2>
                <p className="font-body text-sm text-muted-foreground">
                  Las ventas se gestionan en persona o por envío coordinado por email. El pago se realiza en mano al recoger.
                </p>
              </div>

              <Button type="submit" size="lg" className="w-full glow-primary text-lg" disabled={isSubmitting}>
                {isSubmitting ? "Procesando..." : `Confirmar pedido - ${totalWithShipping.toFixed(2)} EUR`}
              </Button>
            </form>

            <div>
              <div className="bg-card rounded-xl p-6 border border-border sticky top-28">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-heading text-xl text-foreground">Resumen del pedido</h2>
                  <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-gradient-to-r from-primary/15 via-accent/15 to-secondary/40 px-3 py-1 text-xs font-body font-semibold text-primary shadow-sm">
                    Ventas realizadas: {salesCount}
                  </span>
                </div>
                <div className="space-y-4">
                  {items.map((item) => (
                    <div
                      key={`${item.product.id}-${item.color ?? "nocolor"}-${item.size ?? "nosize"}`}
                      className="flex gap-4"
                    >
                      {item.image || item.product.image ? (
                        <img
                          src={item.image || item.product.image}
                          alt={item.product.name}
                          className="w-16 h-16 object-cover rounded-lg"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-lg bg-muted text-muted-foreground flex items-center justify-center">
                          <ImageOff size={16} />
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="font-body font-semibold text-sm text-foreground">{item.product.name}</p>
                        <p className="font-body text-xs text-muted-foreground">x{item.quantity}</p>
                        {item.color && <p className="font-body text-xs text-muted-foreground">Color: {item.color}</p>}
                        {item.size && item.subSize ? (
                          <p className="font-body text-xs text-muted-foreground">
                            Talla: {item.size} · {item.subSize}
                          </p>
                        ) : (
                          item.size && <p className="font-body text-xs text-muted-foreground">Talla: {item.size}</p>
                        )}
                        {item.backLogo && <p className="font-body text-xs text-muted-foreground">Logo trasero: {item.backLogo}</p>}
                      </div>
                      <p className="font-body font-bold text-foreground">
                        {item.unitPrice ?? item.product.price
                          ? `${((item.unitPrice ?? item.product.price ?? 0) * item.quantity).toFixed(2)} EUR`
                          : "-"}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="border-t border-border mt-6 pt-4 space-y-2">
                  <div className="flex justify-between font-body text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{totalPrice.toFixed(2)} EUR</span>
                  </div>
                  <div className="flex justify-between font-body text-sm">
                    <span className="text-muted-foreground">Envio</span>
                    <span className="text-accent font-semibold">
                      {shippingCost === 0 ? "Gratis" : `${shippingCost.toFixed(2)} EUR`}
                    </span>
                  </div>
                  <div className="flex justify-between font-body text-lg font-bold pt-2 border-t border-border">
                    <span>Total</span>
                    <span className="text-primary">{totalWithShipping.toFixed(2)} EUR</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default Checkout;



