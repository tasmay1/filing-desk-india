import type { Instrumentation } from "next";
export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context,
) => {
  console.error(
    JSON.stringify({
      event: "request_failed",
      method: request.method,
      route: context.routePath,
      kind: context.routeType,
      digest:
        error instanceof Error && "digest" in error
          ? String(error.digest).slice(0, 48)
          : undefined,
      time: new Date().toISOString(),
    }),
  );
};
