import assert from "node:assert/strict";
import { describe, it } from "node:test";
import worker from "./index.js";

function mockEnv(handler) {
  return {
    ASSETS: {
      fetch: handler,
    },
  };
}

describe("toolkit app routing", () => {
  it("redirects /app to /app/ so relative assets resolve", async () => {
    const response = await worker.fetch(
      new Request("https://nogoodcinema.com/app?from=tools"),
      mockEnv(async () => {
        throw new Error("assets should not be fetched for the slashless app path");
      }),
    );

    assert.equal(response.status, 308);
    assert.equal(response.headers.get("Location"), "https://nogoodcinema.com/app/?from=tools");
  });

  it("serves the toolkit HTML at /app/ without dropping the trailing slash", async () => {
    const response = await worker.fetch(
      new Request("https://nogoodcinema.com/app/"),
      mockEnv(async (request) => {
        const url = new URL(request.url);
        assert.equal(url.pathname, "/app");
        return new Response("<html>toolkit</html>", {
          headers: { "content-type": "text/html; charset=utf-8" },
        });
      }),
    );

    assert.equal(response.status, 200);
    assert.equal(await response.text(), "<html>toolkit</html>");
  });

  it("serves the toolkit HTML at /app/index.html", async () => {
    const response = await worker.fetch(
      new Request("https://nogoodcinema.com/app/index.html"),
      mockEnv(async (request) => {
        const url = new URL(request.url);
        assert.equal(url.pathname, "/app");
        return new Response("<html>toolkit</html>", {
          headers: { "content-type": "text/html; charset=utf-8" },
        });
      }),
    );

    assert.equal(response.status, 200);
    assert.equal(await response.text(), "<html>toolkit</html>");
  });
});
