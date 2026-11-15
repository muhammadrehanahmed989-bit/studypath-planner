import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, EmptyState } from "@/components/app/ui-bits";
import { Hammer } from "lucide-react";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [
    { title: "Settings · StudyPath" }, { name: "description", content: "StudyPath settings page." },
    { property: "og:title", content: "Settings · StudyPath" }, { property: "og:description", content: "StudyPath settings page." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: () => (
    <div><PageHeader title="Settings" />
      <EmptyState icon={Hammer} title="This section is still being built" description="It will be finished in the next step." /></div>
  ),
});
