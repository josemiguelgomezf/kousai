import dotenv from "dotenv";
import { createReadStream, existsSync } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "node:http";
import nodemailer from "nodemailer";

const runtimeDir = fileURLToPath(new URL(".", import.meta.url));
const envCandidates = [
  process.env.ENV_PATH,
  join(process.cwd(), ".env"),
  join(runtimeDir, ".env"),
  join(runtimeDir, "..", ".env"),
].filter(Boolean);

let loadedEnvPath = "";
for (const envPath of envCandidates) {
  if (existsSync(envPath)) {
    dotenv.config({ path: envPath });
    loadedEnvPath = envPath;
    break;
  }
}
if (loadedEnvPath) {
  console.log(`Loaded env from ${loadedEnvPath}`);
} else {
  console.warn("No .env file found. SMTP config may be missing.");
}
const distDir = normalize(runtimeDir);
const indexPath = join(distDir, "index.html");
const PORT = Number(process.env.PORT || 4173);
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || "";
const APP_BASE_URL = process.env.APP_BASE_URL || `http://localhost:${PORT}`;
const SMTP_HOST = process.env.SMTP_SERVER || "";
const SMTP_PORT = Number(process.env.SMTP_PORT || 465);
const SMTP_SECURE = String(process.env.SMTP_SECURE || "true").toLowerCase() === "true";
const SMTP_USER = process.env.SMTP_USER || "";
const SMTP_PASS = process.env.SMTP_PASS || "";
const SMTP_FROM =
  process.env.SMTP_FROM || `Kousai <${process.env.VITE_SELLER_EMAIL || "ventas@kousai.com"}>`;
const SELLER_EMAIL = process.env.SELLER_EMAIL || process.env.VITE_SELLER_EMAIL || "ventas@kousai.com";
const ORDER_EMAIL_TEMPLATE_HTML_BUYER = process.env.ORDER_EMAIL_TEMPLATE_HTML_BUYER || "";
const ORDER_EMAIL_TEMPLATE_HTML_SELLER = process.env.ORDER_EMAIL_TEMPLATE_HTML_SELLER || "";
const ORDER_SEQUENCE_START = Number(process.env.ORDER_SEQUENCE_START || 1);

let orderSequence = Number.isFinite(ORDER_SEQUENCE_START) ? ORDER_SEQUENCE_START - 1 : 0;
const nextOrderNumber = () => {
  orderSequence += 1;
  return orderSequence;
};

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

const sendJson = (res, statusCode, payload) => {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
};

const readJsonBody = async (req) =>
  new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1_000_000) {
        reject(new Error("Body too large"));
      }
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });

const assertEmailConfig = () => {
  if (!SMTP_HOST) {
    throw new Error("SMTP_SERVER is missing.");
  }
  if (!SMTP_PORT || Number.isNaN(SMTP_PORT)) {
    throw new Error("SMTP_PORT is missing or invalid.");
  }
  if (!SMTP_USER) {
    throw new Error("SMTP_USER is missing.");
  }
  if (!SMTP_PASS) {
    throw new Error("SMTP_PASS is missing.");
  }
  if (!SMTP_FROM) {
    throw new Error("SMTP_FROM is missing.");
  }
  if (!SELLER_EMAIL) {
    throw new Error("Seller email is missing.");
  }
};

const formatCurrency = (value) => Number(value || 0).toFixed(2);

const buildOrderEmailText = ({ items, buyer, totals, shippingMethod, orderNumber, recipient }) => {
  const itemsText = items
    .map((item) => {
      const lineTotal = Number(item.unitPrice || 0) * Number(item.quantity || 0);
      const sizeText = item.size ? ` · Talla ${item.size}` : "";
      return `- ${item.name}${sizeText} x${item.quantity} = ${lineTotal.toFixed(2)} EUR`;
    })
    .join("\n");

  const buyerData = [
    `Nombre: ${buyer.firstName} ${buyer.lastName}`.trim(),
    `Email: ${buyer.email}`,
    `Telefono: ${buyer.phone}`,
    `Direccion: ${buyer.address}, ${buyer.postalCode} ${buyer.city}`.trim(),
    `Metodo de entrega: ${shippingMethod === "shipping" ? "Envio" : "Recogida"}`,
  ].join("\n");

  const intro =
    recipient === "seller"
      ? `Pedido nº ${orderNumber}\nNuevo pedido recibido.`
      : "Gracias por comprar en Kousai!\n\n¡Gracias por tu pedido! Dentro de poco recibiras un email por parte de nuestro equipo para que puedas estrenar tu divertida prenda ;).";
  const orderLine = `Pedido nº ${orderNumber}`;

  return [
    intro,
    recipient === "buyer" ? orderLine : "",
    "",
    "Aqui tienes tu pedido:",
    "--------------------",
    itemsText,
    "",
    `Subtotal: ${formatCurrency(totals.subtotal)} EUR`,
    `Envio: ${formatCurrency(totals.shipping)} EUR`,
    `Total: ${formatCurrency(totals.total)} EUR`,
    "",
    "Datos del cliente",
    "-----------------",
    buyerData,
  ].join("\n");
};

const buildOrderEmailHtml = ({ items, buyer, totals, shippingMethod, orderNumber, recipient }) => {
  const itemRows = items
    .map((item) => {
      const lineTotal = Number(item.unitPrice || 0) * Number(item.quantity || 0);
      const sizeText = item.size ? ` · Talla ${item.size}` : "";
      return `<tr>
  <td style="padding:10px 0; border-bottom:1px solid #eee;">${item.name}${sizeText} x${item.quantity}</td>
  <td style="padding:10px 0; border-bottom:1px solid #eee; text-align:right;">${lineTotal.toFixed(2)} EUR</td>
</tr>`;
    })
    .join("");

  const templateHtml = recipient === "seller" ? ORDER_EMAIL_TEMPLATE_HTML_SELLER : ORDER_EMAIL_TEMPLATE_HTML_BUYER;
  if (templateHtml) {
    return templateHtml
      .replace(/{{items}}/g, itemRows)
      .replace(/{{subtotal}}/g, formatCurrency(totals.subtotal))
      .replace(/{{shipping}}/g, formatCurrency(totals.shipping))
      .replace(/{{total}}/g, formatCurrency(totals.total))
      .replace(/{{firstName}}/g, buyer.firstName || "")
      .replace(/{{lastName}}/g, buyer.lastName || "")
      .replace(/{{email}}/g, buyer.email || "")
      .replace(/{{phone}}/g, buyer.phone || "")
      .replace(/{{address}}/g, buyer.address || "")
      .replace(/{{postalCode}}/g, buyer.postalCode || "")
      .replace(/{{city}}/g, buyer.city || "")
      .replace(/{{shippingMethod}}/g, shippingMethod === "shipping" ? "Envio" : "Recogida")
      .replace(/{{orderNumber}}/g, String(orderNumber || ""));
  }

  const isSeller = recipient === "seller";
  const title = isSeller ? `Pedido nº ${orderNumber}` : "Gracias por comprar en Kousai!";
  const intro = isSeller
    ? "Nuevo pedido recibido."
    : "¡Gracias por tu pedido! Dentro de poco recibiras un email por parte de nuestro equipo para que puedas estrenar tu divertida prenda ;).";
  const orderBadge = isSeller
    ? ""
    : `<p style=\"margin:0 0 16px; font-size:13px; letter-spacing:0.08em; text-transform:uppercase; color:#9a5b2f;\">Pedido nº ${orderNumber}</p>`;

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
</head>
<body style="margin:0; padding:0; background:#f6f2ee; font-family: Arial, sans-serif; color:#1b1b1b;">
  <div style="max-width:640px; margin:24px auto; background:#ffffff; border-radius:16px; overflow:hidden; box-shadow:0 10px 30px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#f6d365,#fda085); padding:24px 28px;">
      <p style="margin:0; font-size:12px; letter-spacing:0.22em; text-transform:uppercase; color:#5a2d0c;">Kousai</p>
      <h1 style="margin:8px 0 0; font-size:24px; color:#5a2d0c;">${title}</h1>
    </div>
    <div style="padding:24px 28px;">
      <p style="margin:0 0 16px; font-size:15px; line-height:1.6;">${intro}</p>\n      ${orderBadge}
      <h2 style="margin:24px 0 12px; font-size:18px;">Aqui tienes tu pedido</h2>
      <table style="width:100%; border-collapse:collapse; font-size:14px;">
        ${itemRows}
      </table>
      <div style="margin-top:16px; font-size:14px;">
        <p style="margin:0;">Subtotal: <strong>${formatCurrency(totals.subtotal)} EUR</strong></p>
        <p style="margin:4px 0;">Envio: <strong>${formatCurrency(totals.shipping)} EUR</strong></p>
        <p style="margin:4px 0; font-size:16px;">Total: <strong>${formatCurrency(totals.total)} EUR</strong></p>
      </div>
      <div style="margin-top:24px; padding:16px; background:#fff6ee; border-radius:12px;">
        <h3 style="margin:0 0 8px; font-size:16px;">Datos del cliente</h3>
        <p style="margin:0; font-size:14px; line-height:1.6;">
          <strong>Nombre:</strong> ${buyer.firstName} ${buyer.lastName}<br/>
          <strong>Email:</strong> ${buyer.email}<br/>
          <strong>Telefono:</strong> ${buyer.phone}<br/>
          <strong>Direccion:</strong> ${buyer.address}, ${buyer.postalCode} ${buyer.city}<br/>
          <strong>Metodo de entrega:</strong> ${shippingMethod === "shipping" ? "Envio" : "Recogida"}
        </p>
      </div>
    </div>
  </div>
</body>
</html>`;
};

const sendOrderEmails = async ({ items, buyer, totals, shippingMethod, orderNumber }) => {
  assertEmailConfig();

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_SECURE,
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
  });

  const sellerSubject = `Pedido nº ${orderNumber}`;
  const buyerSubject = "Gracias por comprar en Kousai!";

  const sellerText = buildOrderEmailText({
    items,
    buyer,
    totals,
    shippingMethod,
    orderNumber,
    recipient: "seller",
  });
  const sellerHtml = buildOrderEmailHtml({
    items,
    buyer,
    totals,
    shippingMethod,
    orderNumber,
    recipient: "seller",
  });

  try {
    await transporter.sendMail({
      from: SMTP_FROM,
      to: SELLER_EMAIL,
      subject: sellerSubject,
      text: sellerText,
      html: sellerHtml,
    });

    if (buyer.email) {
      const buyerText = buildOrderEmailText({
        items,
        buyer,
        totals,
        shippingMethod,
        orderNumber,
        recipient: "buyer",
      });
      const buyerHtml = buildOrderEmailHtml({
        items,
        buyer,
        totals,
        shippingMethod,
        orderNumber,
        recipient: "buyer",
      });

      await transporter.sendMail({
        from: SMTP_FROM,
        to: buyer.email,
        subject: buyerSubject,
        text: buyerText,
        html: buyerHtml,
      });
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown SMTP error";
    console.error("SMTP send failed:", message);
    throw new Error(message);
  }
};

const createStripeSession = async ({ items, currency = "eur" }) => {
  if (!STRIPE_SECRET_KEY) {
    throw new Error("STRIPE_SECRET_KEY is missing.");
  }

  const validItems = Array.isArray(items)
    ? items.filter((item) => Number(item?.unitPrice) > 0 && Number(item?.quantity) > 0)
    : [];

  if (validItems.length === 0) {
    throw new Error("No payable items in cart.");
  }

  const params = new URLSearchParams();
  params.append("mode", "payment");
  params.append("success_url", `${APP_BASE_URL}/checkout?status=success`);
  params.append("cancel_url", `${APP_BASE_URL}/checkout?status=cancel`);
  params.append("billing_address_collection", "required");
  params.append("phone_number_collection[enabled]", "true");
  params.append("shipping_address_collection[allowed_countries][0]", "ES");
  params.append("shipping_address_collection[allowed_countries][1]", "PT");

  validItems.forEach((item, index) => {
    const amount = Math.round(Number(item.unitPrice) * 100);
    params.append(`line_items[${index}][quantity]`, String(item.quantity));
    params.append(`line_items[${index}][price_data][currency]`, currency);
    params.append(`line_items[${index}][price_data][unit_amount]`, String(amount));
    params.append(`line_items[${index}][price_data][product_data][name]`, item.name || "Producto Kousai");
    if (item.image) {
      params.append(
        `line_items[${index}][price_data][product_data][images][0]`,
        `${APP_BASE_URL}${item.image}`
      );
    }
    if (item.category) {
      params.append(
        `line_items[${index}][price_data][product_data][metadata][category]`,
        String(item.category)
      );
    }
  });

  const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${STRIPE_SECRET_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.message || "Stripe session creation failed.");
  }
  return data;
};

const serveFile = async (res, filePath) => {
  try {
    const fileStats = await stat(filePath);
    if (!fileStats.isFile()) return false;
    const extension = extname(filePath).toLowerCase();
    const contentType = contentTypes[extension] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": contentType });
    createReadStream(filePath).pipe(res);
    return true;
  } catch {
    return false;
  }
};

const server = createServer(async (req, res) => {
  const method = req.method || "GET";
  const requestUrl = new URL(req.url || "/", APP_BASE_URL);
  const pathname = decodeURIComponent(requestUrl.pathname);

  if (method === "GET" && pathname === "/api/health") {
    return sendJson(res, 200, { ok: true });
  }

  if (method === "POST" && pathname === "/api/stripe/checkout-session") {
    try {
      const body = await readJsonBody(req);
      const session = await createStripeSession(body);
      return sendJson(res, 200, { sessionId: session.id });
    } catch (error) {
      return sendJson(res, 400, {
        error: error instanceof Error ? error.message : "Stripe checkout session failed.",
      });
    }
  }

  if (method === "POST" && pathname === "/api/orders/confirm") {
    try {
      const body = await readJsonBody(req);
      const items = Array.isArray(body?.items) ? body.items : [];
      const buyer = body?.buyer || {};
      const totals = body?.totals || {};
      const shippingMethod = body?.shippingMethod === "shipping" ? "shipping" : "pickup";

      if (!items.length) {
        throw new Error("Order items are missing.");
      }
      if (!buyer?.email) {
        throw new Error("Buyer email is missing.");
      }
      if (!buyer?.firstName || !buyer?.lastName) {
        throw new Error("Buyer name is incomplete.");
      }

      const orderNumber = nextOrderNumber();
      await sendOrderEmails({ items, buyer, totals, shippingMethod, orderNumber });
      return sendJson(res, 200, { ok: true, orderNumber });
    } catch (error) {
      return sendJson(res, 400, {
        error: error instanceof Error ? error.message : "Order confirmation failed.",
      });
    }
  }
  const safePath = normalize(pathname).replace(/^(\.\.[/\\])+/, "");
  const filePath = join(distDir, safePath === "/" ? "index.html" : safePath);
  const served = await serveFile(res, filePath);
  if (served) return;

  if (existsSync(indexPath)) {
    const html = await readFile(indexPath);
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(html);
  }

  sendJson(res, 404, { error: "Not found" });
});

server.listen(PORT, () => {
  console.log(`Kousai server running on http://localhost:${PORT}`);
});



















