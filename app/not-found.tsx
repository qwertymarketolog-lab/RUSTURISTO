import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-shell flex min-h-[60vh] flex-col items-center justify-center gap-4 py-10 text-center">
      <p className="text-4xl font-bold text-ural-200">404</p>
      <h1 className="text-xl font-semibold text-ural-900">Страница не найдена</h1>
      <p className="max-w-md text-sm text-ural-600">
        Возможно, карточка удалена из демонстрационного набора или ссылка указана неверно.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="flex min-h-11 items-center rounded-xl bg-ural-900 px-6 text-sm font-semibold text-white hover:bg-ural-800"
        >
          На главную
        </Link>
        <Link
          href="/catalog"
          className="flex min-h-11 items-center rounded-xl border border-ural-300 bg-white px-6 text-sm font-semibold text-ural-800 hover:border-copper-300 hover:text-copper-600"
        >
          Открыть каталог
        </Link>
      </div>
    </div>
  );
}
