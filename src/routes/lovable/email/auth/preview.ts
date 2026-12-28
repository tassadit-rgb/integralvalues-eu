import { createFileRoute } from "@tanstack/react-router";

// Legacy Lovable Auth mail endpoint is not part of Hostinger's forms workflow.
// Kept as a clear non-success response in this draft; legacy saved assessments
// must not be enabled without a separately verified authentication/email service.
export const Route = createFileRoute("/lovable/email/auth/preview")({
  server: { handlers: { POST: () => Response.json({error:"Legacy email service not configured"},{status:503}) } }
});
