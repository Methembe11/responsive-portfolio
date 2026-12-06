import { Resend } from "resend";

function cleanText(value) {
  return String(value ?? "").replace(/<[^>]*>/g, "").trim();
}

function escapeHtml(value) {
  return cleanText(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { name, email, message } = req.body || {};
  if (typeof name !== "string" || typeof email !== "string" || typeof message !== "string") {
    return res.status(400).json({ error: "All fields are required" });
  }

  const safeName = cleanText(name).slice(0, 120);
  const safeEmail = cleanText(email).slice(0, 254).toLowerCase();
  const safeMessageText = cleanText(message).slice(0, 6000);

  if (!safeName || !safeEmail || !safeMessageText) {
    return res.status(400).json({ error: "All fields are required" });
  }
  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(safeEmail)) {
    return res.status(400).json({ error: "Please provide a valid email address" });
  }

  const safeNameHtml = escapeHtml(safeName);
  const safeEmailHtml = escapeHtml(safeEmail);
  const safeMessageHtml = escapeHtml(safeMessageText).replace(/\\n/g, "<br>");
  const recipientEmail = process.env.CONTACT_EMAIL || "methembemkhize89@gmail.com";

  try {
    if (!process.env.RESEND_API_KEY) {
      return res.status(503).json({ error: "The contact service is not configured yet. Please email me directly." });
    }

    const resend = new Resend(process.env.RESEND_API_KEY);
    const { data, error } = await resend.emails.send({
      from: "Portfolio Contact <onboarding@resend.dev>",
      to: recipientEmail,
      replyTo: safeEmail,
      subject: "New message from " + safeName.replace(/[\\r\\n]/g, " "),
      html: "<h2>New Contact Form Submission</h2>" +
        "<p><strong>Name:</strong> " + safeNameHtml + "</p>" +
        "<p><strong>Email:</strong> " + safeEmailHtml + "</p>" +
        "<p><strong>Message:</strong></p><p>" + safeMessageHtml + "</p>"
    });

    if (error) {
      console.error("Resend error:", error);
      return res.status(500).json({ error: "Failed to send message" });
    }

    return res.status(200).json({ success: true, id: data?.id });
  } catch (err) {
    console.error("Server error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
