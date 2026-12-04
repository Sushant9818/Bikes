import * as Sentry from "@sentry/nextjs";

export function initSentryClient() {
  if (typeof window !== "undefined") {
    Sentry.init({
      dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
      environment: process.env.NODE_ENV || "development",
      enabled: process.env.NODE_ENV === "production" || process.env.SENTRY_DEBUG === "true",
      tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,
      beforeSend(event) {
        // Filter out errors in development
        if (process.env.NODE_ENV === "development" && event.level === "error") {
          return null
        }
        return event
      },
    });
  }
}

export function captureException(error: Error, context?: Record<string, any>) {
  Sentry.captureException(error, {
    contexts: {
      error: context,
    },
  });
}

export function captureMessage(message: string, level: "info" | "warning" | "error" = "info") {
  Sentry.captureMessage(message, level);
}

export function setUserContext(userId: string, email?: string, username?: string) {
  Sentry.setUser({
    id: userId,
    email: email,
    username: username,
  });
}

export function addBreadcrumb(message: string, category?: string, level?: "debug" | "info" | "warning" | "error") {
  Sentry.addBreadcrumb({
    message,
    category,
    level,
  });
}
