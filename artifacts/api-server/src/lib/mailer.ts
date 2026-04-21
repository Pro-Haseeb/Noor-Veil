import nodemailer, { type Transporter } from "nodemailer";
import { logger } from "./logger";

let cachedTransporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (cachedTransporter) return cachedTransporter;
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) {
    throw new Error("GMAIL_USER and GMAIL_APP_PASSWORD must be set");
  }
  cachedTransporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
  return cachedTransporter;
}

export interface OrderEmailPayload {
  id: string;
  name: string;
  email: string;
  product: string;
  quantity: number;
  address: string;
  createdAt: Date;
}

export async function sendNewOrderEmail(order: OrderEmailPayload): Promise<void> {
  const to = process.env.ADMIN_EMAIL_TO;
  const from = process.env.GMAIL_USER;
  if (!to || !from) {
    throw new Error("ADMIN_EMAIL_TO and GMAIL_USER must be set");
  }

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;">
      <h2 style="color:#111;">New order received</h2>
      <p style="color:#444;">A new order has just been placed.</p>
      <table style="width:100%;border-collapse:collapse;margin-top:16px;">
        <tbody>
          <tr><td style="padding:8px;border:1px solid #eee;"><strong>Order ID</strong></td><td style="padding:8px;border:1px solid #eee;">${order.id}</td></tr>
          <tr><td style="padding:8px;border:1px solid #eee;"><strong>Name</strong></td><td style="padding:8px;border:1px solid #eee;">${order.name}</td></tr>
          <tr><td style="padding:8px;border:1px solid #eee;"><strong>Email</strong></td><td style="padding:8px;border:1px solid #eee;">${order.email}</td></tr>
          <tr><td style="padding:8px;border:1px solid #eee;"><strong>Product</strong></td><td style="padding:8px;border:1px solid #eee;">${order.product}</td></tr>
          <tr><td style="padding:8px;border:1px solid #eee;"><strong>Quantity</strong></td><td style="padding:8px;border:1px solid #eee;">${order.quantity}</td></tr>
          <tr><td style="padding:8px;border:1px solid #eee;"><strong>Address</strong></td><td style="padding:8px;border:1px solid #eee;">${order.address}</td></tr>
          <tr><td style="padding:8px;border:1px solid #eee;"><strong>Placed at</strong></td><td style="padding:8px;border:1px solid #eee;">${order.createdAt.toISOString()}</td></tr>
        </tbody>
      </table>
    </div>
  `;

  try {
    await getTransporter().sendMail({
      from: `"Order Bot" <${from}>`,
      to,
      subject: `New order from ${order.name}`,
      html,
      text: `New order from ${order.name} (${order.email}): ${order.quantity} x ${order.product}. Ship to: ${order.address}`,
    });
    logger.info({ orderId: order.id }, "Order notification email sent");
  } catch (err) {
    logger.error({ err, orderId: order.id }, "Failed to send order email");
  }
}
