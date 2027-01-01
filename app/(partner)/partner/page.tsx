export default function PartnerHomePage() {
  return (
    <section aria-labelledby="partner-heading" className="mx-auto max-w-3xl space-y-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted">Демонстрационная зона</p>
      <h1 id="partner-heading" className="text-3xl font-bold tracking-tight text-foreground">
        Кабинет партнёра
      </h1>
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-foreground">Рабочее пространство подготовлено</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Здесь будет интерфейс управления предложениями и обращениями партнёра. Сейчас это
          только визуальный каркас: регистрация, права доступа, данные и API не подключены.
        </p>
      </div>
    </section>
  );
}
