import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

const nextConfig: NextConfig = {
  // Keep openai as external so Sentry's OpenTelemetry instrumentation can patch it
  serverExternalPackages: ["openai"],
};

export default withSentryConfig(nextConfig, {
  // Suppress source map upload warnings in dev (no auth token needed for basic setup)
  silent: true,
});
