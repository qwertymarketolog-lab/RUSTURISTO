import { notFound } from "next/navigation";
import { C1Page } from "@/components/c1/C1Page";

interface AccountPageProps {
  params: { section?: string[] };
}

const standaloneSections = new Set([
  "home",
  "favorites",
  "reviews",
  "notifications",
  "profile",
  "settings",
  "security",
]);

function isValidAccountPath(section: string[]) {
  if (section.length === 0) return true;
  if (section.length === 1) return standaloneSections.has(section[0]) || section[0] === "trips";
  if (section[0] !== "trips") return false;
  if (section.length === 2) return section[1] === "new" || section[1].length > 0;
  return section.length === 3 && section[1].length > 0 && section[2] === "edit";
}

export default function AccountPage({ params }: AccountPageProps) {
  const sections = params.section ?? [];
  if (!isValidAccountPath(sections)) notFound();
  return <C1Page sections={sections} />;
}
