import { getRequest, setResponseHeader } from "@tanstack/react-start/server";
import { sameOrigin } from "./forms-policy.server";

export function guardFormsRequest() {
  setResponseHeader("Cache-Control", "private, no-store");
  const origin = process.env.IV_FORMS_ORIGIN;
  if (!origin || new URL(origin).origin !== origin ||
      (process.env.NODE_ENV === "production" && !origin.startsWith("https://"))) {
    throw new Error("Forms origin is not configured");
  }
  if (!sameOrigin(getRequest().headers, origin)) throw new Error("Forbidden");
}
