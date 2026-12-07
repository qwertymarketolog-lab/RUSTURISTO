"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useC1 } from "@/components/c1/C1Provider";

const navigation = [
  ["/account", "Главная", "⌂"],
  ["/account/trips", "Мои поездки", "↗"],
  ["/account/favorites", "Избранное", "♡"],
  ["/account/reviews", "Мои отзывы", "☆"],
  ["/account/notifications", "Уведомления", "♧"],
  ["/account/profile", "Мой профиль", "○"],
  ["/account/settings", "Настройки", "⚙"],
  ["/account/security", "Безопасность", "◇"],
];

export function C1Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { notifications } = useC1();
  const unread = notifications.filter((item) => !item.read).length;
  const date = new Date().toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="rt-c1">
      <header className="rt-c1-header">
        <Link href="/account" className="rt-c1-brand"><span className="rt-c1-logo">RT</span><span>RusTuristo <small>Кабинет туриста</small></span></Link>
        <div className="rt-c1-header-meta"><span>{date}</span><span className="rt-c1-weather">Погода не подключена</span><span className="rt-c1-region">Свердловская область</span><Link href="/account/notifications" className="rt-c1-notice" aria-label={"Уведомления, непрочитано: " + unread}>Уведомления <b>{unread}</b></Link></div>
      </header>
      <div className="rt-c1-frame">
        <aside className="rt-c1-sidebar" aria-label="Разделы кабинета">
          <p className="rt-c1-side-caption">ЛИЧНЫЙ КАБИНЕТ</p>
          <nav>{navigation.map(([href, label, icon]) => <Link key={href} href={href} className={"rt-c1-nav-link" + (pathname === href || (href !== "/account" && pathname.startsWith(href + "/")) ? " is-active" : "")}><span aria-hidden="true">{icon}</span><span>{label}</span>{href === "/account/notifications" && unread > 0 && <b>{unread}</b>}</Link>)}</nav>
          <div className="rt-c1-side-demo"><b>DEMO</b><p>Изменения существуют только в памяти текущей сессии.</p></div>
        </aside>
        <main className="rt-c1-main">{children}</main>
      </div>
      <nav className="rt-c1-bottom-nav" aria-label="Мобильная навигация">
        {navigation.filter((item) => ["/account", "/account/trips", "/account/favorites", "/account/profile"].includes(item[0])).map(([href, label, icon]) => <Link key={href} href={href} className={pathname === href || (href !== "/account" && pathname.startsWith(href + "/")) ? "is-active" : ""}><span aria-hidden="true">{icon}</span><small>{label}</small></Link>)}
      </nav>
    </div>
  );
}