import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/atlas/shell";

export const Route = createFileRoute("/")({
  component: Shell,
});
