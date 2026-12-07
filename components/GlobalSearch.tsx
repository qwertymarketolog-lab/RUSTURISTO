"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function GlobalSearch() {
  const [query, setQuery] = useState("");
  const router = useRouter();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(query.trim() ? "/catalog?q=" + encodeURIComponent(query.trim()) : "/catalog");
  }

  return (
    <form onSubmit={submit} role="search" className="flex flex-col gap-2 sm:flex-row">
      <label htmlFor="global-search" className="sr-only">Поиск по каталогу</label>
      <input id="global-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Найти место или идею для поездки" className="min-h-12 min-w-0 flex-1 rounded-xl border border-ural-200 bg-white px-4 text-sm text-ural-900 placeholder:text-ural-400" />
      <button className="min-h-12 rounded-xl bg-ural-800 px-6 text-sm font-semibold text-white hover:bg-ural-900" type="submit">Найти</button>
    </form>
  );
}