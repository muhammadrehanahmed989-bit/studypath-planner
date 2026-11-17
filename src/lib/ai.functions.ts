import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/**
 * AI integration boundary (server-only).
 * The app does NOT ship with an AI provider. To enable plans, set a server secret named
 * STUDYPATH_AI_API_KEY and implement the provider call marked TODO below. Keys are only
 * read inside this handler and never reach the browser.
 */
export const studyPlanInput = z.object({
  subjects: z.array(z.string().min(1).max(80)).min(1).max(20),
  hoursPerWeek: z.number().min(1).max(80),
  goal: z.string().min(3).max(500),
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  notes: z.string().max(1000).optional(),
});
export type StudyPlanInput = z.infer<typeof studyPlanInput>;

export const getAiStatus = createServerFn({ method: "GET" }).handler(async () => ({
  configured: Boolean(process.env['STUDYPATH_AI_API_KEY']),
}));

export const requestStudyPlan = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => studyPlanInput.parse(i))
  .handler(async ({ data }) => {
    if (!process.env['STUDYPATH_AI_API_KEY']) {
      return { ok: false as const, reason: "not_configured" as const, message: "No AI provider is configured on the server." };
    }
    // TODO(provider): send `data` to your AI provider here and return its plan text.
    void data;
    return { ok: false as const, reason: "not_implemented" as const, message: "An API key is set, but no provider call has been implemented yet." };
  });
