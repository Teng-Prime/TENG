import { NextRequest, NextResponse } from "next/server";

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  subject?: unknown;
  message?: unknown;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX_REQUESTS = 5;
const MAX_RATE_LIMIT_ENTRIES = 1000;

const rateLimitStore = new Map<string, RateLimitEntry>();

/** Remove angle brackets and ASCII control characters while preserving normal newlines. */
function sanitizeText(value: string): string {
  return value
    .replace(/[<>]/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
}

/** Escape HTML special characters for safe HTML email rendering. */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();

  // Prune expired entries occasionally to bound memory usage
  if (rateLimitStore.size > MAX_RATE_LIMIT_ENTRIES) {
    rateLimitStore.forEach((entry, key) => {
      if (entry.resetAt <= now) {
        rateLimitStore.delete(key);
      }
    });
  }

  const current = rateLimitStore.get(ip);
  if (!current || current.resetAt <= now) {
    rateLimitStore.set(ip, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (current.count >= RATE_LIMIT_MAX_REQUESTS) {
    const retryAfterSec = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
    return { allowed: false, retryAfterSec };
  }

  current.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const { allowed, retryAfterSec } = checkRateLimit(ip);

  if (!allowed) {
    return NextResponse.json(
      {
        ok: false,
        configured: true,
        message: "Too many messages sent recently. Please try again in a few minutes.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(retryAfterSec),
        },
      }
    );
  }

  let body: ContactPayload;
  try {
    body = (await req.json()) as ContactPayload;
  } catch {
    return NextResponse.json(
      {
        ok: false,
        configured: true,
        message: "Invalid JSON request body.",
      },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      {
        ok: false,
        configured: true,
        message: "Invalid request payload.",
      },
      { status: 400 }
    );
  }

  const name = typeof body.name === "string" ? sanitizeText(body.name) : "";
  const email = typeof body.email === "string" ? sanitizeText(body.email) : "";
  const subject = typeof body.subject === "string" ? sanitizeText(body.subject) : "";
  const message = typeof body.message === "string" ? sanitizeText(body.message) : "";

  const fieldErrors: Record<string, string> = {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  if (!name || name.length < 2) {
    fieldErrors.name = "Name must be at least 2 characters.";
  } else if (name.length > 100) {
    fieldErrors.name = "Name must be 100 characters or fewer.";
  }

  if (!email || !emailRegex.test(email)) {
    fieldErrors.email = "Please provide a valid email address.";
  } else if (email.length > 254) {
    fieldErrors.email = "Email address is too long.";
  }

  if (!subject || subject.length < 3) {
    fieldErrors.subject = "Subject must be at least 3 characters.";
  } else if (subject.length > 150) {
    fieldErrors.subject = "Subject must be 150 characters or fewer.";
  }

  if (!message || message.length < 10) {
    fieldErrors.message = "Message must be at least 10 characters.";
  } else if (message.length > 5000) {
    fieldErrors.message = "Message must be 5,000 characters or fewer.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return NextResponse.json(
      {
        ok: false,
        configured: true,
        message: "Please fix the highlighted form fields.",
        errors: fieldErrors,
      },
      { status: 400 }
    );
  }

  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL?.trim();

  if (resendApiKey) {
    const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || "ngylyteng@gmail.com";
    const fromEmail =
      process.env.CONTACT_FROM_EMAIL?.trim() || "TENG Portfolio <onboarding@resend.dev>";

    try {
      const resendResponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: email,
          subject: `[TENG Portfolio] ${subject}`,
          text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\n${message}`,
          html: `
            <div style="font-family: Inter, system-ui, sans-serif; line-height: 1.6; color: #0f172a;">
              <h2 style="margin-bottom: 12px;">New Portfolio Inquiry</h2>
              <p><strong>Name:</strong> ${escapeHtml(name)}</p>
              <p><strong>Email:</strong> ${escapeHtml(email)}</p>
              <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
              <hr style="margin: 16px 0; border: 0; border-top: 1px solid #e2e8f0;" />
              <p style="white-space: pre-wrap;">${escapeHtml(message)}</p>
            </div>
          `,
        }),
      });

      if (!resendResponse.ok) {
        return NextResponse.json(
          {
            ok: false,
            configured: true,
            message: "Upstream email provider rejected the delivery request. Please try again later.",
          },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        configured: true,
        message: "Message delivered successfully.",
      });
    } catch {
      return NextResponse.json(
        {
          ok: false,
          configured: true,
          message: "Failed to reach the email delivery service. Please try again later.",
        },
        { status: 502 }
      );
    }
  }

  if (webhookUrl && /^https?:\/\//i.test(webhookUrl)) {
    try {
      const webhookResponse = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          subject,
          message,
          source: "teng-portfolio",
          submittedAt: new Date().toISOString(),
        }),
      });

      if (!webhookResponse.ok) {
        return NextResponse.json(
          {
            ok: false,
            configured: true,
            message: "Contact webhook returned an error. Please try again later.",
          },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        configured: true,
        message: "Message delivered successfully.",
      });
    } catch {
      return NextResponse.json(
        {
          ok: false,
          configured: true,
          message: "Failed to reach the contact webhook. Please try again later.",
        },
        { status: 502 }
      );
    }
  }

  // Neither Resend nor webhook is configured — respond honestly without claiming delivery
  return NextResponse.json({
    ok: false,
    configured: false,
    message: "Email delivery service is not configured on this server yet.",
  });
}
