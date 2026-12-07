import { C1Page } from "@/components/c1/C1Page";

interface AccountPageProps {
  params: { section?: string[] };
}

export default function AccountPage({ params }: AccountPageProps) {
  return <C1Page sections={params.section ?? []} />;
}