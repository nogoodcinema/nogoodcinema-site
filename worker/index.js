import {
  CONFIRMATION_PATH,
  handleConsultingConfirmation,
} from "./consulting-confirmation.js";

const APP_SHELL_PATHS = new Set(["/app", "/app/", "/app/index.html"]);

function redirectToToolkit(url) {
  const redirectUrl = new URL(url);
  redirectUrl.pathname = "/app/";
  return Response.redirect(redirectUrl, 308);
}

async function serveToolkitShell(request, env) {
  const url = new URL(request.url);

  // The toolkit bundle uses relative ./assets paths, so the document URL must
  // stay at /app/. drop-trailing-slash would otherwise send /app/ to /app.
  if (url.pathname === "/app") {
    return redirectToToolkit(url);
  }

  const assetUrl = new URL(url);
  assetUrl.pathname = "/app";
  return env.ASSETS.fetch(
    new Request(assetUrl, {
      method: request.method,
      headers: request.headers,
      redirect: "manual",
    }),
  );
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === CONFIRMATION_PATH) {
      return handleConsultingConfirmation(request, env);
    }

    if (APP_SHELL_PATHS.has(url.pathname)) {
      return serveToolkitShell(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};
