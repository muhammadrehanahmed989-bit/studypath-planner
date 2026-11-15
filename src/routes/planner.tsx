import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, EmptyState } from "@/components/app/ui-bits";
import { Hammer } from "lucide-react";

export const Route = createFileRoute("/planner")({
  head: () => ({ meta: [
    { title: "Planner · StudyPath" }, { name: "description", content: "StudyPath planner page." },
    { property: "og:title", content: "Planner · StudyPath" }, { property: "og:description", content: "StudyPath planner page." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: () => (
    <div><PageHeader title="Planner" />
      <EmptyState icon={Hammer} title="This section is still being built" description="It will be finished in the next step." /></div>
  ),
});
