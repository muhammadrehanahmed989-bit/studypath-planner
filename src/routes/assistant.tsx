import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, EmptyState } from "@/components/app/ui-bits";
import { Hammer } from "lucide-react";

export const Route = createFileRoute("/assistant")({
  head: () => ({ meta: [
    { title: "Assistant · StudyPath" }, { name: "description", content: "StudyPath assistant page." },
    { property: "og:title", content: "Assistant · StudyPath" }, { property: "og:description", content: "StudyPath assistant page." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: () => (
    <div><PageHeader title="Assistant" />
      <EmptyState icon={Hammer} title="This section is still being built" description="It will be finished in the next step." /></div>
  ),
});
