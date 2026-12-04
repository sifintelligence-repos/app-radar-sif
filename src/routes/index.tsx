import { createFileRoute } from "@tanstack/react-router";
import { RadarApp } from "@/components/radar/app";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return <RadarApp />;
}
