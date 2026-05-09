import * as Sentry from "@sentry/nextjs";

let initialized = false;

export function initSentry() {
  if (initialized || !process.env.SENTRY_DSN) return;
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV ?? "development",
    tracesSampleRate: 0.1
  });
  initialized = true;
}

export function captureError(err: unknown, context?: Record<string, unknown>) {
  if (!process.env.SENTRY_DSN) {
    console.error("[ERROR]", err, context ?? "");
    return;
  }
  Sentry.withScope((scope) => {
    if (context) scope.setExtras(context);
    Sentry.captureException(err);
  });
}

export function captureMessage(msg: string, level: Sentry.SeverityLevel = "info") {
  if (!process.env.SENTRY_DSN) {
    console.log(`[${level.toUpperCase()}] ${msg}`);
    return;
  }
  Sentry.captureMessage(msg, level);
}
