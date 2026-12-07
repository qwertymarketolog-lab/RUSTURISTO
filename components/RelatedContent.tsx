import Link from "next/link";

export interface RelatedItem {
  kind: "article" | "event";
  title: string;
  summary: string;
  href?: string;
}

export function RelatedContent({ items }: { items: RelatedItem[] }) {
  return <section className="card-surface p-5"><h2 className="text-lg font-semibold text-ural-900">Связанные материалы</h2>{items.length ? <ul className="mt-3 space-y-3">{items.map((item, index) => <li key={item.kind + item.title + index}><span className="text-xs uppercase text-copper-700">{item.kind === "article" ? "Публикация" : "Событие"}</span><p className="font-medium text-ural-900">{item.href ? <Link href={item.href}>{item.title}</Link> : item.title}</p><p className="text-sm text-ural-600">{item.summary}</p></li>)}</ul> : <p className="mt-2 text-sm text-ural-600">Связанных материалов нет.</p>}</section>;
}