import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";

const baseURL = "http://127.0.0.1:3000";
const outDir = "artifacts/c1-visual-qa";
const server = spawn("npm", ["run", "start", "--", "--hostname", "127.0.0.1", "--port", "3000"], { stdio: "ignore" });
let browser;
const report = { viewports: [], checks: [], screenshots: [], errors: [] };
const routes = [
  ["C1-01-home", "/account"],
  ["C1-02-trips", "/account/trips"],
  ["C1-03-create-trip", "/account/trips/new"],
  ["C1-06-favorites", "/account/favorites"],
  ["C1-07-reviews", "/account/reviews"],
  ["C1-08-notifications", "/account/notifications"],
  ["C1-09-profile", "/account/profile"],
  ["C1-10-settings", "/account/settings"],
  ["C1-11-security", "/account/security"],
];
async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try { const response = await fetch(baseURL); if (response.ok) return; } catch {}
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error("Next.js server did not become ready");
}
async function capture(page, name, viewport) {
  const layout = await page.evaluate(() => ({ viewportWidth: window.innerWidth, documentWidth: document.documentElement.scrollWidth, bodyWidth: document.body.scrollWidth, viewportHeight: window.innerHeight, documentHeight: document.documentElement.scrollHeight }));
  const overflow = layout.documentWidth > layout.viewportWidth || layout.bodyWidth > layout.viewportWidth;
  report.checks.push({ viewport, name, horizontalOverflow: overflow, ...layout });
  if (overflow) throw new Error(viewport + "/" + name + ": horizontal overflow " + layout.documentWidth + "px > " + layout.viewportWidth + "px");
  const file = outDir + "/" + viewport + "/" + name + ".png";
  await page.screenshot({ path: file, fullPage: true, animations: "disabled" });
  report.screenshots.push(file);
}
try {
  await mkdir(outDir + "/desktop", { recursive: true });
  await mkdir(outDir + "/mobile", { recursive: true });
  await waitForServer();
  browser = await chromium.launch({ headless: true });
  for (const viewport of [{ name: "desktop", width: 1440, height: 900 }, { name: "tablet-landscape", width: 1024, height: 900 }, { name: "tablet-portrait", width: 768, height: 1024 }, { name: "mobile", width: 390, height: 844 }]) {
    report.viewports.push(viewport);
    const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.on("pageerror", (error) => report.errors.push(viewport.name + ": " + error.message));
    await page.goto(baseURL + "/account", { waitUntil: "networkidle" });
    const sideCount = await page.locator(".rt-c1-sidebar nav a").count();
    const bottomCount = await page.locator(".rt-c1-bottom-nav a").count();
    report.checks.push({ viewport: viewport.name, desktopNavigationLinks: sideCount, mobileNavigationLinks: bottomCount });
    if (viewport.name === "desktop" && sideCount !== 8) throw new Error("Expected 8 desktop navigation links, found " + sideCount);
    if (viewport.name === "mobile" && bottomCount !== 4) throw new Error("Expected 4 mobile navigation links, found " + bottomCount);
    await capture(page, "C1-01-home", viewport.name);
    await page.goto(baseURL + "/account/trips", { waitUntil: "networkidle" });
    await capture(page, "C1-02-trips", viewport.name);
    await page.goto(baseURL + "/account/trips/new", { waitUntil: "networkidle" });
    await capture(page, "C1-03-create-trip", viewport.name);
    await page.getByLabel("Название поездки").fill("QA " + viewport.name + " trip");
    await page.getByRole("button", { name: "Создать в демо-сессии" }).click();
    await page.waitForURL(/\/account\/trips\/[^/]+$/);
    const detailUrl = page.url();
    await capture(page, "C1-04-trip-details", viewport.name);
    await page.getByRole("link", { name: "Редактировать маршрут" }).click();
    await page.waitForURL(/\/edit$/);
    const activeTripNav = await page.locator(".rt-c1-bottom-nav:visible a.is-active, .rt-c1-sidebar:visible nav a.is-active").count();
    if (activeTripNav !== 1) throw new Error(viewport.name + ": trip editor does not retain active navigation");
    await page.getByLabel("Поиск по названию и описанию").fill("zz-no-such-demo-place-zz");
    if (!(await page.getByText("По вашему запросу ничего не найдено.").isVisible())) throw new Error(viewport.name + ": route catalog search did not filter results");
    await page.getByLabel("Поиск по названию и описанию").fill("");
    await page.getByRole("button", { name: /Добавить в День 1/ }).click();
    if (await page.locator(".rt-c1-day").first().locator(".rt-c1-route-item").count() !== 1) throw new Error(viewport.name + ": adding a catalog item to day 1 failed");
    await page.getByRole("button", { name: "＋ Добавить день" }).click();
    if (await page.locator(".rt-c1-day").count() !== 2) throw new Error(viewport.name + ": adding a second trip day failed");
    await page.getByRole("button", { name: "День 2 →" }).click();
    if (await page.locator(".rt-c1-day").nth(1).locator(".rt-c1-route-item").count() !== 1) throw new Error(viewport.name + ": moving a route item to day 2 failed");
    await page.getByLabel("Добавить в день").selectOption("2");
    const nextPlace = await page.getByLabel("Объект каталога").locator("option:not([disabled])").evaluateAll((options) => options.map((option) => ({ value: option.value, label: option.textContent || "" })).filter((option) => option.value)[0]);
    if (!nextPlace) throw new Error(viewport.name + ": no second catalog item available for ordering test");
    await page.getByLabel("Объект каталога").selectOption(nextPlace.value);
    await page.getByRole("button", { name: "＋ Добавить в День 2" }).click();
    await page.getByRole("button", { name: "Переместить выше: " + nextPlace.label }).click();
    const secondDayItems = page.locator(".rt-c1-day").nth(1).locator(".rt-c1-route-item");
    const firstRouteItem = await secondDayItems.first().innerText();
    if (!firstRouteItem.includes(nextPlace.label)) throw new Error(viewport.name + ": reordering route items failed");
    await page.getByRole("button", { name: "Удалить остановку: " + nextPlace.label }).click();
    if (await secondDayItems.count() !== 1) throw new Error(viewport.name + ": deleting a route stop did not leave exactly one item in day 2");
    if ((await secondDayItems.first().innerText()).includes(nextPlace.label)) throw new Error(viewport.name + ": deleted route stop is still visible");
    report.checks.push({ viewport: viewport.name, check: "trip-route-stop-delete", passed: true });
    await capture(page, "C1-05-route-editor", viewport.name);
    if (viewport.name === "mobile") {
      const detailsLink = page.getByRole("link", { name: "← К деталям поездки" });
      await detailsLink.scrollIntoViewIfNeeded();
      const visibility = await page.evaluate(() => {
        const link = [...document.querySelectorAll(".rt-c1-main a")].find((element) => element.textContent?.includes("К деталям поездки"));
        const nav = document.querySelector(".rt-c1-bottom-nav");
        if (!link || !nav) return null;
        const linkRect = link.getBoundingClientRect();
        const navRect = nav.getBoundingClientRect();
        return { linkTop: linkRect.top, linkBottom: linkRect.bottom, navTop: navRect.top, navVisible: navRect.height > 0 && navRect.top < window.innerHeight };
      });
      if (!visibility || !visibility.navVisible || visibility.linkBottom > visibility.navTop) {
        throw new Error("mobile: trip details link is obscured by the fixed bottom navigation: " + JSON.stringify(visibility));
      }
      report.checks.push({ viewport: viewport.name, check: "trip-details-link-visible-above-bottom-nav", passed: true, ...visibility });
    }
    for (const item of routes.slice(3)) {
      await page.goto(baseURL + item[1], { waitUntil: "networkidle" });
      if (item[0] === "C1-06-favorites") {
        await page.getByRole("button", { name: "Добавить в избранное" }).click();
        if (await page.locator(".rt-c1-card-grid article").count() !== 1) throw new Error(viewport.name + ": adding a favorite failed");
      }
      if (item[0] === "C1-08-notifications") {
        const markAllButton = page.getByRole("button", { name: "Прочитать всё" });
        if (await markAllButton.count()) await markAllButton.click();
        if (!(await page.getByText("Непрочитанных: 0").isVisible())) throw new Error(viewport.name + ": mark-all notifications action failed");
      }
      if (item[0] === "C1-10-settings") {
        const toggle = page.getByRole("switch").first();
        const before = await toggle.getAttribute("aria-checked");
        await toggle.click();
        const after = await toggle.getAttribute("aria-checked");
        if (before === after) throw new Error(viewport.name + ": settings toggle did not change state");
      }
      if (item[0] === "C1-11-security") {
        await page.getByRole("button", { name: "Показать сценарий удаления" }).click();
        await page.getByRole("textbox", { name: "Подтверждение" }).fill("УДАЛИТЬ");
        await page.getByRole("button", { name: "Подтвердить демо" }).click();
        if (!(await page.getByText(/Демо-сценарий подтверждён/).isVisible())) throw new Error(viewport.name + ": demo deletion confirmation did not appear");
      }
      await capture(page, item[0], viewport.name);
    }
    const unknownRouteResponse = await page.goto(baseURL + "/account/unknown-section", { waitUntil: "networkidle" });
    const unknownRouteStatus = unknownRouteResponse ? unknownRouteResponse.status() : 0;
    report.checks.push({ viewport: viewport.name, route: "/account/unknown-section", expectedStatus: 404, actualStatus: unknownRouteStatus });
    if (unknownRouteStatus !== 404) throw new Error(viewport.name + ": unknown account route returned " + unknownRouteStatus + " instead of 404");
    const malformedTripResponse = await page.goto(baseURL + "/account/trips/demo/edit/extra", { waitUntil: "networkidle" });
    const malformedTripStatus = malformedTripResponse ? malformedTripResponse.status() : 0;
    report.checks.push({ viewport: viewport.name, route: "/account/trips/demo/edit/extra", expectedStatus: 404, actualStatus: malformedTripStatus });
    if (malformedTripStatus !== 404) throw new Error(viewport.name + ": malformed trip route returned " + malformedTripStatus + " instead of 404");
    const routeSmoke = [
      ["/", false],
      ["/catalog", false],
      ["/map", false],
      ["/place/demo-place-001", false],
      ["/account", true],
      ["/partner", false],
    ];
    for (const [route, hasAccountShell] of routeSmoke) {
      const response = await page.goto(baseURL + route, { waitUntil: "networkidle" });
      const status = response ? response.status() : 0;
      const shellCount = await page.locator(".rt-c1").count();
      report.checks.push({ viewport: viewport.name, route, expectedStatus: 200, actualStatus: status, expectedAccountShell: hasAccountShell, actualAccountShell: shellCount === 1 });
      if (status !== 200) throw new Error(viewport.name + ": direct route " + route + " returned " + status);
      if ((shellCount === 1) !== hasAccountShell) throw new Error(viewport.name + ": unexpected account shell presence on " + route);
      const reload = await page.reload({ waitUntil: "networkidle" });
      if (!reload || reload.status() !== 200) throw new Error(viewport.name + ": reload failed for " + route);
    }
    await page.goto(baseURL + "/catalog", { waitUntil: "networkidle" });
    await page.locator('a[href="/account"]').click();
    await page.waitForURL(baseURL + "/account");
    if (await page.locator(".rt-c1").count() !== 1) throw new Error(viewport.name + ": client navigation did not mount the tourist shell");
    await page.goBack({ waitUntil: "networkidle" });
    await page.waitForURL(baseURL + "/catalog");
    if (await page.locator(".rt-c1").count() !== 0) throw new Error(viewport.name + ": account CSS scope leaked into the public route after SPA back navigation");
    await page.goForward({ waitUntil: "networkidle" });
    await page.waitForURL(baseURL + "/account");
    if (await page.locator(".rt-c1").count() !== 1) throw new Error(viewport.name + ": SPA forward navigation did not restore the tourist shell");
    report.checks.push({ viewport: viewport.name, check: "account-public-spa-style-scope", passed: true });
    if (report.errors.length) throw new Error("Browser page errors: " + report.errors.join("; "));
    await context.close();
  }
} catch (error) {
  report.errors.push(error && error.stack ? error.stack : String(error));
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  server.kill("SIGTERM");
  await writeFile(outDir + "/report.json", JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
}