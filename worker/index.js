import {
  CONFIRMATION_PATH,
  handleConsultingConfirmation,
} from "./consulting-confirmation.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === CONFIRMATION_PATH) {
      return handleConsultingConfirmation(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};
