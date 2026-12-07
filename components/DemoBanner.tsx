import { DEMO_BADGE_TEXT } from "@/lib/content";

export function DemoBanner() {
  return (
    <div className="border-b border-copper-200 bg-copper-50">
      <div className="container-shell flex flex-wrap items-center gap-2 py-2 text-xs font-medium text-copper-900">
        <span className="rounded bg-copper-200 px-2 py-1 font-bold">{DEMO_BADGE_TEXT}</span>
        <span>Все данные и действия в этой версии демонстрационные.</span>
      </div>
    </div>
  );
}