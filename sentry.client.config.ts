import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: "https://608254685e9be6a005544c381bdeacdd@o4510869377187840.ingest.us.sentry.io/4510869378105344",

  // Performance
  tracesSampleRate: 1.0,

  // Session Replay
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,

  integrations: [
    Sentry.replayIntegration(),
    Sentry.browserTracingIntegration(),
    Sentry.feedbackIntegration({ colorScheme: "system" }),
  ],

  // Logs
  _experiments: {
    enableLogs: true,
  },

  debug: false,
});
