import { createFileRoute } from "@tanstack/react-router";
import { VillaShell } from "@/components/VillaShell";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return <VillaShell />;
}
