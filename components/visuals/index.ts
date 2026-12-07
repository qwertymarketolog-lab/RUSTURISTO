const tones: Record<string, string> = {
  industrial_tourism: "from-slate-700 to-slate-950",
  nature: "from-emerald-700 to-teal-950",
  culture: "from-indigo-700 to-slate-900",
  default: "from-ural-700 to-ural-950",
};

export function categoryTone(categoryId: string) {
  return { gradient: tones[categoryId] ?? tones.default };
}