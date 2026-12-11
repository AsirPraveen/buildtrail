import type { Metadata } from "next";
import ProjectView from "@/components/project/ProjectView";
import { demoCompany, demoProject } from "@/content/demo";

export const metadata: Metadata = {
  title: "Demo project",
  description: "A sample construction progress record: every stage from site clearing to finishes, with measurements, photos and clips.",
};

export default function DemoPage() {
  return <ProjectView project={demoProject} company={demoCompany} demo />;
}
