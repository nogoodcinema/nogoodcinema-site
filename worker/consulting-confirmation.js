import consulting from "../src/data/consulting.json" with { type: "json" };

export const CONFIRMATION_PATH = "/api/consulting-confirmation";
export const FROM_ADDRESS = "No, Good Cinema <sales@nogoodcinema.com>";
export const REPLY_TO = "sales@nogoodcinema.com";
export const ALLOWED_ORIGINS = new Set([
  "https://nogoodcinema.com",
  "https://www.nogoodcinema.com",
]);

export const QUESTIONNAIRE_FIELDS = [
  "name",
  "email",
  "location",
  "room_length",
  "room_width",
  "room_height",
  "setup",
  "budget",
  "goal",
];

export const FIELD_LIMITS = {
  name: 120,
  email: 254,
  location: 160,
  room_length: 40,
  room_width: 40,
  room_height: 40,
  setup: 4000,
  budget: 80,
  goal: 4000,
  submission_id: 80,
  _honey: 200,
};

const FIELD_LABELS = {
  name: "Name",
  email: "Email",
  location: "Location / Country",
  room_length: "Room length",
  room_width: "Room width",
  room_height: "Room height",
  setup: "Current / Planned Setup",
  budget: "Budget Band",
  goal: "Biggest Goal / Challenge",
};

const ALLOWED_BUDGETS = new Set(consulting.questionnaire.budgetBands);
const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
const SUBMISSION_ID_PATTERN = /^[A-Za-z0-9._-]{8,80}$/;
const MAX_BODY_BYTES = 32_768;
const RATE_LIMIT = 5;
const RATE_WINDOW_SECONDS = 60;

export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function isAllowedOrigin(origin) {
  return ALLOWED_ORIGINS.has(origin);
}

export function readRequestOrigin(request) {
  const origin = request.headers.get("Origin");
  if (origin) return origin;

  const referer = request.headers.get("Referer");
  if (!referer) return null;

  try {
    return new URL(referer).origin;
  } catch {
    return null;
  }
}

export function isSingleEmail(value) {
  if (typeof value !== "string") return false;
  const email = value.trim();
  if (!email || email.length > FIELD_LIMITS.email) return false;
  if (/[,;\s]/.test(email)) return false;
  return EMAIL_PATTERN.test(email);
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function clip(value, max) {
  return String(value ?? "").trim().slice(0, max + 1);
}

export function parseQuestionnaire(form) {
  const honey = clip(form.get("_honey"), FIELD_LIMITS._honey);
  if (honey) {
    return { honeypot: true };
  }

  const fields = {};
  for (const name of QUESTIONNAIRE_FIELDS) {
    const raw = form.get(name);
    if (typeof raw !== "string") {
      return { error: "missing_field", field: name };
    }
    const value = raw.trim();
    if (!value) {
      return { error: "missing_field", field: name };
    }
    if (value.length > FIELD_LIMITS[name]) {
      return { error: "field_too_long", field: name };
    }
    fields[name] = value;
  }

  if (!isSingleEmail(fields.email)) {
    return { error: "invalid_email" };
  }

  if (!ALLOWED_BUDGETS.has(fields.budget)) {
    return { error: "invalid_budget" };
  }

  const submissionIdRaw = form.get("submission_id");
  const submissionId =
    typeof submissionIdRaw === "string" ? submissionIdRaw.trim() : "";
  if (submissionId && !SUBMISSION_ID_PATTERN.test(submissionId)) {
    return { error: "invalid_submission_id" };
  }

  return { fields, submissionId };
}

export function buildIdempotencyKey(fields, submissionId) {
  if (submissionId) {
    return `consulting-confirm/${submissionId}`;
  }

  const material = QUESTIONNAIRE_FIELDS.map((name) => `${name}=${fields[name]}`).join("&");
  return `consulting-confirm/${hashString(material)}`;
}

function hashString(value) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export function buildConfirmationEmail(fields) {
  const safe = Object.fromEntries(
    QUESTIONNAIRE_FIELDS.map((name) => [name, escapeHtml(fields[name])]),
  );
  const firstName = fields.name.split(/\s+/)[0] || "there";
  const safeFirstName = escapeHtml(firstName);

  const rows = QUESTIONNAIRE_FIELDS.map((name) => {
    const value = safe[name].replaceAll("\n", "<br />");
    return `<tr>
      <th align="left" valign="top" style="padding:10px 12px;border-bottom:1px solid #eadfce;color:#5b4a3a;font-size:14px;width:38%;">${FIELD_LABELS[name]}</th>
      <td valign="top" style="padding:10px 12px;border-bottom:1px solid #eadfce;color:#1a1204;font-size:15px;">${value}</td>
    </tr>`;
  }).join("");

  const html = `<!doctype html>
<html lang="en-AU" dir="ltr">
  <head>
    <meta charset="utf-8" />
    <title>We've received your home theatre questionnaire</title>
  </head>
  <body style="margin:0;padding:0;background:#f6f1ea;">
    <div lang="en-AU" dir="ltr" style="font-family:Georgia,'Times New Roman',serif;background:#f6f1ea;padding:24px 12px;">
      <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #eadfce;border-radius:16px;overflow:hidden;">
        <div style="background:#1a1424;padding:22px 24px;">
          <p style="margin:0;color:#f59e0b;font-family:Arial,sans-serif;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;font-weight:700;">No, Good Cinema</p>
          <h1 style="margin:8px 0 0;color:#f6f1ea;font-size:28px;line-height:1.2;">We've got your questionnaire</h1>
        </div>
        <div style="padding:24px;font-family:Arial,Helvetica,sans-serif;color:#1a1204;line-height:1.55;">
          <p style="margin:0 0 14px;font-size:16px;">Hi ${safeFirstName},</p>
          <p style="margin:0 0 14px;font-size:16px;">Thanks for sending through the free home theatre questionnaire. The submission worked, and a copy of your answers is below.</p>
          <p style="margin:0 0 20px;font-size:16px;">We'll get back to you from this address. If you need to add anything, just reply to this email.</p>
          <h2 style="margin:0 0 10px;font-size:18px;color:#1a1424;">Your answers</h2>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;background:#fbf7f1;border:1px solid #eadfce;border-radius:12px;">
            ${rows}
          </table>
          <p style="margin:20px 0 0;font-size:14px;color:#5b4a3a;">Regards,<br />Ash<br />No, Good Cinema<br />Regional Australian home theatre<br /><a href="mailto:sales@nogoodcinema.com" style="color:#9a3412;">sales@nogoodcinema.com</a></p>
        </div>
      </div>
    </div>
  </body>
</html>`;

  const textLines = [
    `Hi ${firstName},`,
    "",
    "Thanks for sending through the free home theatre questionnaire. The submission worked, and a copy of your answers is below.",
    "",
    "We'll get back to you from this address. If you need to add anything, just reply to this email.",
    "",
    "Your answers",
    ...QUESTIONNAIRE_FIELDS.map((name) => `${FIELD_LABELS[name]}: ${fields[name]}`),
    "",
    "Regards,",
    "Ash",
    "No, Good Cinema",
    "sales@nogoodcinema.com",
  ];

  return {
    subject: "We've received your home theatre questionnaire",
    html,
    text: textLines.join("\n"),
  };
}

async function readForm(request) {
  const contentType = request.headers.get("Content-Type") || "";
  if (
    !contentType.includes("multipart/form-data") &&
    !contentType.includes("application/x-www-form-urlencoded")
  ) {
    return { error: "unsupported_media_type" };
  }

  const buffer = await request.arrayBuffer();
  if (buffer.byteLength > MAX_BODY_BYTES) {
    return { error: "payload_too_large" };
  }

  const copy = new Request(request.url, {
    method: "POST",
    headers: { "Content-Type": contentType },
    body: buffer,
  });

  try {
    return { form: await copy.formData() };
  } catch {
    return { error: "invalid_form" };
  }
}

async function enforceRateLimit(request, env, cache) {
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";

  if (env?.CONSULTING_RATE_LIMITER?.limit) {
    const { success } = await env.CONSULTING_RATE_LIMITER.limit({
      key: `consulting-confirm:${ip}`,
    });
    return Boolean(success);
  }

  if (!cache) return true;

  const windowStart = Math.floor(Date.now() / (RATE_WINDOW_SECONDS * 1000));
  const cacheKey = new Request(
    `https://nogoodcinema.com/__rate/consulting-confirm/${encodeURIComponent(ip)}/${windowStart}`,
  );
  const hit = await cache.match(cacheKey);
  const count = hit ? Number(await hit.text()) : 0;
  if (!Number.isFinite(count) || count >= RATE_LIMIT) {
    return false;
  }

  await cache.put(
    cacheKey,
    new Response(String(count + 1), {
      headers: { "Cache-Control": `max-age=${RATE_WINDOW_SECONDS}` },
    }),
  );
  return true;
}

export async function sendConfirmationEmail({ apiKey, fields, submissionId, fetchImpl }) {
  const email = buildConfirmationEmail(fields);
  const response = await fetchImpl("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": buildIdempotencyKey(fields, submissionId),
    },
    body: JSON.stringify({
      from: FROM_ADDRESS,
      to: [fields.email],
      reply_to: REPLY_TO,
      subject: email.subject,
      html: email.html,
      text: email.text,
    }),
  });

  return response;
}

export async function handleConsultingConfirmation(request, env = {}, deps = {}) {
  if (request.method !== "POST") {
    return jsonResponse({ ok: false, error: "method_not_allowed" }, 405);
  }

  const origin = readRequestOrigin(request);
  if (!isAllowedOrigin(origin)) {
    return jsonResponse({ ok: false, error: "forbidden_origin" }, 403);
  }

  const fetchImpl = deps.fetchImpl ?? fetch;
  const cache =
    deps.cache === undefined
      ? typeof caches !== "undefined"
        ? caches.default
        : null
      : deps.cache;

  const allowed = await enforceRateLimit(request, env, cache);
  if (!allowed) {
    return jsonResponse({ ok: false, error: "rate_limited" }, 429);
  }

  const parsedBody = await readForm(request);
  if (parsedBody.error === "payload_too_large") {
    return jsonResponse({ ok: false, error: parsedBody.error }, 413);
  }
  if (parsedBody.error) {
    return jsonResponse({ ok: false, error: parsedBody.error }, 400);
  }

  const parsed = parseQuestionnaire(parsedBody.form);
  if (parsed.honeypot) {
    return jsonResponse({ ok: true });
  }
  if (parsed.error) {
    return jsonResponse({ ok: false, error: parsed.error }, 400);
  }

  const apiKey = typeof env.RESEND_API_KEY === "string" ? env.RESEND_API_KEY.trim() : "";
  if (!apiKey) {
    return jsonResponse({ ok: true, emailed: false });
  }

  try {
    const response = await sendConfirmationEmail({
      apiKey,
      fields: parsed.fields,
      submissionId: parsed.submissionId,
      fetchImpl,
    });
    if (!response.ok) {
      return jsonResponse({ ok: true, emailed: false });
    }
  } catch {
    return jsonResponse({ ok: true, emailed: false });
  }

  return jsonResponse({ ok: true, emailed: true });
}
