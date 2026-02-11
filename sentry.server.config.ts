import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: "https://608254685e9be6a005544c381bdeacdd@o4510869377187840.ingest.us.sentry.io/4510869378105344",

  // Performance
  tracesSampleRate: 1.0,

  // Auto-instrument OpenAI SDK - captures token usage, model, prompts, completions
  integrations: [
    Sentry.openAIIntegration({
      recordInputs: true,
      recordOutputs: true,
    }),
  ],

  // Allow recording prompts/completions
  sendDefaultPii: true,

  // Logs
  _experiments: {
    enableLogs: true,
  },

  debug: false,
});
