import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildConfirmationEmail,
  escapeHtml,
  handleConsultingConfirmation,
} from "./consulting-confirmation.js";

const VALID_FIELDS = {
  name: "Alex Nguyen",
  email: "alex@example.com",
  location: "Regional Victoria, Australia",
  room_length: "6.0m",
  room_width: "4.0m",
  room_height: "2.4m",
  setup: "Denon AVR, 5.1 speakers, planning a projector.",
  budget: "A$5,000 – A$15,000",
  goal: "Movie night without annoying the neighbours.",
  submission_id: "sub_test_123456",
};

function formBody(overrides = {}) {
  const data = new URLSearchParams({ ...VALID_FIELDS, ...overrides });
  return data.toString();
}

function makeRequest({
  origin = "https://nogoodcinema.com",
  method = "POST",
  body = formBody(),
  headers = {},
} = {}) {
  return new Request("https://nogoodcinema.com/api/consulting-confirmation", {
    method,
    headers: {
      Origin: origin,
      "Content-Type": "application/x-www-form-urlencoded",
      "CF-Connecting-IP": "203.0.113.10",
      ...headers,
    },
    body: method === "POST" ? body : undefined,
  });
}

function mockResend(handler) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, init });
    return handler ? handler(url, init) : new Response(JSON.stringify({ id: "email_123" }), { status: 200 });
  };
  return { calls, fetchImpl };
}

describe("consulting confirmation handler", () => {
  it("rejects requests that are not from the site origins", async () => {
    const { calls, fetchImpl } = mockResend();
    const response = await handleConsultingConfirmation(
      makeRequest({ origin: "https://evil.example" }),
      { RESEND_API_KEY: "re_test" },
      { fetchImpl, cache: null },
    );

    assert.equal(response.status, 403);
    assert.equal(calls.length, 0);
  });

  it("accepts www and apex origins", async () => {
    for (const origin of ["https://nogoodcinema.com", "https://www.nogoodcinema.com"]) {
      const { calls, fetchImpl } = mockResend();
      const response = await handleConsultingConfirmation(
        makeRequest({ origin }),
        { RESEND_API_KEY: "re_test" },
        { fetchImpl, cache: null },
      );
      assert.equal(response.status, 200);
      assert.equal(calls.length, 1);
    }
  });

  it("does not send mail when the honeypot is filled", async () => {
    const { calls, fetchImpl } = mockResend();
    const response = await handleConsultingConfirmation(
      makeRequest({ body: formBody({ _honey: "https://spam.example" }) }),
      { RESEND_API_KEY: "re_test" },
      { fetchImpl, cache: null },
    );
    const payload = await response.json();

    assert.equal(response.status, 200);
    assert.equal(payload.ok, true);
    assert.equal(calls.length, 0);
  });

  it("rejects multiple recipient addresses", async () => {
    const { calls, fetchImpl } = mockResend();
    const response = await handleConsultingConfirmation(
      makeRequest({ body: formBody({ email: "alex@example.com,other@example.com" }) }),
      { RESEND_API_KEY: "re_test" },
      { fetchImpl, cache: null },
    );

    assert.equal(response.status, 400);
    assert.equal(calls.length, 0);
  });

  it("rejects oversized fields", async () => {
    const { calls, fetchImpl } = mockResend();
    const response = await handleConsultingConfirmation(
      makeRequest({ body: formBody({ name: "A".repeat(121) }) }),
      { RESEND_API_KEY: "re_test" },
      { fetchImpl, cache: null },
    );

    assert.equal(response.status, 400);
    assert.equal(calls.length, 0);
  });

  it("still succeeds when the Resend secret is missing", async () => {
    const { calls, fetchImpl } = mockResend();
    const response = await handleConsultingConfirmation(
      makeRequest(),
      {},
      { fetchImpl, cache: null },
    );
    const payload = await response.json();

    assert.equal(response.status, 200);
    assert.equal(payload.ok, true);
    assert.equal(payload.emailed, false);
    assert.equal(calls.length, 0);
  });

  it("still succeeds when Resend fails", async () => {
    const { calls, fetchImpl } = mockResend(
      async () => new Response("nope", { status: 500 }),
    );
    const response = await handleConsultingConfirmation(
      makeRequest(),
      { RESEND_API_KEY: "re_test" },
      { fetchImpl, cache: null },
    );
    const payload = await response.json();

    assert.equal(response.status, 200);
    assert.equal(payload.ok, true);
    assert.equal(payload.emailed, false);
    assert.equal(calls.length, 1);
  });

  it("sends a branded confirmation with escaped answers and an idempotency key", async () => {
    const { calls, fetchImpl } = mockResend();
    const response = await handleConsultingConfirmation(
      makeRequest({
        body: formBody({
          name: `Alex <script>alert("xss")</script>`,
          extra_field: "should-be-ignored",
        }),
      }),
      { RESEND_API_KEY: "re_test_key" },
      { fetchImpl, cache: null },
    );
    const payload = await response.json();

    assert.equal(response.status, 200);
    assert.equal(payload.emailed, true);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, "https://api.resend.com/emails");
    assert.equal(calls[0].init.headers.Authorization, "Bearer re_test_key");
    assert.equal(calls[0].init.headers["Idempotency-Key"], "consulting-confirm/sub_test_123456");

    const body = JSON.parse(calls[0].init.body);
    assert.equal(body.from, "No, Good Cinema <sales@nogoodcinema.com>");
    assert.deepEqual(body.to, ["alex@example.com"]);
    assert.equal(body.reply_to, "sales@nogoodcinema.com");
    assert.match(body.html, /Alex &lt;script&gt;alert\(&quot;xss&quot;\)&lt;\/script&gt;/);
    assert.doesNotMatch(body.html, /<script>alert/);
    assert.match(body.html, /We'll get back to you/);
    assert.match(body.html, /Regards,<br \/>Ash<br \/>No, Good Cinema/);
    assert.match(body.text, /Alex <script>alert\("xss"\)<\/script>/);
    assert.match(body.text, /Regards,\nAsh\nNo, Good Cinema/);
    assert.equal(body.to.length, 1);
    assert.equal(body.cc, undefined);
    assert.equal(body.bcc, undefined);
  });

  it("rate limits repeated requests from the same address", async () => {
    const store = new Map();
    const cache = {
      async match(request) {
        const value = store.get(request.url);
        return value ? new Response(value) : undefined;
      },
      async put(request, response) {
        store.set(request.url, await response.text());
      },
    };
    const { fetchImpl } = mockResend();

    let lastStatus = 200;
    for (let i = 0; i < 6; i += 1) {
      const response = await handleConsultingConfirmation(
        makeRequest(),
        { RESEND_API_KEY: "re_test" },
        { fetchImpl, cache },
      );
      lastStatus = response.status;
    }

    assert.equal(lastStatus, 429);
  });
});

describe("confirmation email rendering", () => {
  it("escapes HTML in every answer", () => {
    const email = buildConfirmationEmail({
      ...VALID_FIELDS,
      setup: `<img src=x onerror=alert(1)>`,
    });

    assert.equal(escapeHtml(`<b>"x"</b>`), "&lt;b&gt;&quot;x&quot;&lt;/b&gt;");
    assert.match(email.html, /&lt;img src=x onerror=alert\(1\)&gt;/);
    assert.doesNotMatch(email.html, /<img src=x/);
  });

  it("signs off with Regards, Ash above the No, Good Cinema signature", () => {
    const email = buildConfirmationEmail(VALID_FIELDS);

    assert.match(
      email.html,
      /Regards,<br \/>Ash<br \/>No, Good Cinema<br \/>Regional Australian home theatre<br \/><a href="mailto:sales@nogoodcinema.com"/,
    );
    assert.match(
      email.text,
      /Regards,\nAsh\nNo, Good Cinema\nsales@nogoodcinema.com$/,
    );
  });
});
