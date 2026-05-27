import { loadStripe } from "@stripe/stripe-js";
import type { CartItem } from "@/context/CartContext";

const STRIPE_ENABLED = import.meta.env.VITE_STRIPE_ENABLED === "true";
const STRIPE_PUBLISHABLE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
const STRIPE_CHECKOUT_URL = import.meta.env.VITE_STRIPE_CHECKOUT_URL || "/api/stripe/checkout-session";

export const stripeConfig = {
  enabled: STRIPE_ENABLED,
  publishableKeyConfigured: Boolean(STRIPE_PUBLISHABLE_KEY),
  checkoutUrlConfigured: Boolean(STRIPE_CHECKOUT_URL),
};

const toCheckoutPayload = (items: CartItem[]) => ({
  items: items.map((item) => ({
    id: item.product.id,
    name: item.product.name,
    category: item.product.category,
    image: item.image || item.product.image,
    color: item.color || null,
    size: item.size || null,
    subSize: item.subSize || null,
    quantity: item.quantity,
    unitPrice: item.unitPrice ?? item.product.price,
  })),
  currency: "eur",
});

export const startStripeCheckout = async (items: CartItem[]) => {
  if (!STRIPE_ENABLED) {
    return { status: "disabled" as const };
  }

  if (!STRIPE_PUBLISHABLE_KEY || !STRIPE_CHECKOUT_URL) {
    throw new Error("Stripe is enabled but environment variables are incomplete.");
  }

  const stripe = await loadStripe(STRIPE_PUBLISHABLE_KEY);
  if (!stripe) {
    throw new Error("Stripe could not be initialized in browser.");
  }

  const response = await fetch(STRIPE_CHECKOUT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(toCheckoutPayload(items)),
  });

  if (!response.ok) {
    throw new Error("Stripe checkout session could not be created.");
  }

  const data = (await response.json()) as { sessionId?: string };
  if (!data.sessionId) {
    throw new Error("Stripe checkout response is missing sessionId.");
  }

  const result = await stripe.redirectToCheckout({ sessionId: data.sessionId });
  if (result.error) {
    throw new Error(result.error.message || "Stripe redirect failed.");
  }

  return { status: "redirected" as const };
};
