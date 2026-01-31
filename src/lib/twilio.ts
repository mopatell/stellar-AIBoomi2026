import crypto from "crypto";

const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;

// Verify Twilio webhook signature
export function verifyTwilioSignature(
  url: string,
  params: Record<string, string>,
  signature: string | null
): boolean {
  if (!signature) return false;

  if (!TWILIO_AUTH_TOKEN) {
    console.warn("TWILIO_AUTH_TOKEN not set - skipping verification");
    return true; // Allow in development
  }

  // Build the signature base string
  // Sort params alphabetically and concatenate key + value
  const sortedParams = Object.keys(params)
    .sort()
    .reduce((acc, key) => acc + key + params[key], "");

  const signatureBase = url + sortedParams;

  // Create HMAC-SHA1 signature
  const hmac = crypto.createHmac("sha1", TWILIO_AUTH_TOKEN);
  const expectedSignature = hmac.update(signatureBase).digest("base64");

  try {
    return crypto.timingSafeEqual(
      Buffer.from(expectedSignature),
      Buffer.from(signature)
    );
  } catch {
    return false;
  }
}

// Check if sender is in allowlist
export function isAllowedSender(from: string): boolean {
  const allowlist = process.env.WHATSAPP_ALLOWLIST || "";

  if (!allowlist) {
    console.warn("WHATSAPP_ALLOWLIST not set - allowing all senders");
    return true; // Allow in development
  }

  // Parse allowlist (comma-separated phone numbers)
  const allowedNumbers = allowlist.split(",").map((n) => n.trim());

  // from is in format "whatsapp:+1234567890"
  const phoneNumber = from.replace("whatsapp:", "");

  return allowedNumbers.some(
    (allowed) => allowed === phoneNumber || allowed === from
  );
}

// Generate TwiML response
export function twimlResponse(message: string): string {
  // Escape XML special characters
  const escaped = message
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>${escaped}</Message>
</Response>`;
}

// Status emoji helpers
export function getStatusEmoji(status: string): string {
  switch (status) {
    case "completed":
      return "✅";
    case "in_progress":
      return "🔄";
    case "pending":
      return "⏳";
    case "failed":
      return "❌";
    case "idle":
      return "🟢";
    case "working":
      return "🔵";
    case "paused":
      return "⏸️";
    default:
      return "•";
  }
}
