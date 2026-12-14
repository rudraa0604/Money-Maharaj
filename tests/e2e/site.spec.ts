import { test, expect } from "@playwright/test";
import { createHmac } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const SERVICE_SLUGS = [
  "share-market",
  "mutual-funds",
  "gold-silver",
  "health-insurance",
  "life-insurance",
  "general-insurance",
  "csc-services",
  "sahara-refund",
] as const;

const PUBLIC_PATHS = [
  "",
  "/services",
  ...SERVICE_SLUGS.map((s) => `/services/${s}`),
  "/about",
  "/contact",
  "/privacy",
  "/terms",
  "/disclaimer",
] as const;

const WIDTHS = [360, 390, 768, 1280] as const;

test.describe("Money Maharaj Full Website Audit", () => {
  test("opens root / directly in English with no prefix, shows Bull intro, and loads all 30 public pages without errors", async ({
    page,
  }) => {
    test.setTimeout(90000);
    const rootRes = await page.goto("/");
    expect(rootRes?.status()).toBe(200);
    expect(new URL(page.url()).pathname).toBe("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(
      page.getByRole("button", { name: "Enter Site" })
    ).toBeVisible();
    await expect(
      page.locator("header").getByRole("button", { name: /Enquiry Form/i })
    ).toHaveCount(0);

    for (const locale of ["en", "hi"] as const) {
      for (const p of PUBLIC_PATHS) {
        const consoleErrors: string[] = [];
        const pageErrors: string[] = [];
        const failedRequests: string[] = [];

        const onConsole = (msg: { type: () => string; text: () => string }) => {
          if (msg.type() === "error") consoleErrors.push(msg.text());
        };
        const onPageErr = (err: Error) => pageErrors.push(err.message);
        const onResponse = (res: { status: () => number; url: () => string }) => {
          if (res.status() >= 400) {
            failedRequests.push(`${res.status()} ${res.url()}`);
          }
        };

        page.on("console", onConsole);
        page.on("pageerror", onPageErr);
        page.on("response", onResponse);

        const targetUrl =
          locale === "en" ? (p === "" ? "/" : p) : `/hi${p}`;
        const response = await page.goto(targetUrl, {
          waitUntil: "domcontentloaded",
        });
        expect(response?.status(), `HTTP status for ${targetUrl}`).toBe(200);
        expect(response?.headers()["x-frame-options"]).toBe("DENY");
        expect(response?.headers()["content-security-policy"]).toContain("nonce-");

        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await expect(page.locator("footer")).toContainText(
          "Mutual fund investments are subject to market risks"
        );
        await expect(page.locator("html")).toHaveAttribute("lang", locale);

        await page.waitForTimeout(120);

        page.off("console", onConsole);
        page.off("pageerror", onPageErr);
        page.off("response", onResponse);

        expect(consoleErrors, `Console errors on ${targetUrl}`).toEqual([]);
        expect(pageErrors, `Page errors on ${targetUrl}`).toEqual([]);
        expect(failedRequests, `Failed requests on ${targetUrl}`).toEqual([]);
      }
    }
  });

  test("switches language, remembers locale in localStorage, toggles FAQ, and opens mobile menu", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/hi");

    await expect(page.locator("html")).toHaveAttribute(
      "data-theme",
      "dark-fintech"
    );
    const introBtn = page.getByRole("button", { name: /आगे बढ़ें|Enter Site/i });
    if (await introBtn.isVisible({ timeout: 1000 }).catch(() => false)) {
      await introBtn.click();
    }

    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "समझदारी से निवेश"
    );
    const heroBadge = page
      .locator("main")
      .getByText("सैदपुर, गाज़ीपुर", { exact: false })
      .first();
    await expect(heroBadge).toBeVisible();
    const badgeColor = await heroBadge.evaluate(
      (el) => window.getComputedStyle(el).color
    );
    expect(badgeColor).not.toBe("rgba(0, 0, 0, 0)");

    await expect
      .poll(() => page.evaluate(() => window.localStorage.getItem("mm_locale")))
      .toBe("hi");

    await page.getByRole("button", { name: "EN", exact: true }).click();
    await page.waitForURL((url) => url.pathname === "/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Smart Investment. Better Future."
    );
    await expect
      .poll(() => page.evaluate(() => window.localStorage.getItem("mm_locale")))
      .toBe("en");

    await page
      .getByRole("navigation", { name: "Mobile" })
      .getByRole("link", { name: "Contact" })
      .click();
    await page.waitForURL((url) => url.pathname === "/contact");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Contact Us"
    );
    await expect(
      page
        .getByRole("navigation", { name: "Mobile" })
        .getByRole("link", { name: "Contact" })
    ).toHaveAttribute("aria-current", "page");

    await page.goto("/");
    const secondFaqBtn = page.getByRole("button", {
      name: /Do you promise or guarantee returns/i,
    });
    await expect(secondFaqBtn).toHaveAttribute("aria-expanded", "false");
    await secondFaqBtn.click();
    await expect(secondFaqBtn).toHaveAttribute("aria-expanded", "true");
  });

  test("submits Enquiry Form modal, shows 24h confirmation popup, and checks Contact WhatsApp + SEO", async ({
    page,
    request,
  }) => {
    test.setTimeout(60000);

    // Open service page and trigger Enquiry Form (wait for hydration)
    await page.goto("/services/mutual-funds");
    await page
      .locator("main")
      .getByRole("button", { name: "Enquiry Form" })
      .first()
      .click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("#enq-service")).toHaveValue("mutual-funds");

    await dialog.locator("#enq-type").selectOption("farmer");
    await dialog.locator("#enq-name").fill("Ramesh Verma");
    await dialog.locator("#enq-phone").fill("9876543210");
    await dialog.locator("#enq-city").fill("Saidpur");
    await dialog.locator("#enq-district").fill("Ghazipur");
    await dialog.locator("#enq-state").fill("Uttar Pradesh");
    await dialog.locator("#enq-time").selectOption("morning");
    await dialog.locator("#enq-note").fill("Interested in SIP steps");
    await dialog.locator('input[type="checkbox"]').check();
    await dialog.getByRole("button", { name: "Submit Enquiry" }).click();

    await expect(dialog).toContainText("within 24 hours");
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(dialog).toBeHidden();

    const dbFile = path.join(process.cwd(), ".local-data", "db.json");
    expect(existsSync(dbFile)).toBe(true);
    const dbContent = readFileSync(dbFile, "utf8");
    expect(dbContent).toContain("Ramesh Verma");
    expect(dbContent).toContain("Ghazipur");

    // Footer should NOT contain email ID (email lives on Contact page)
    await page.goto("/hi", { waitUntil: "domcontentloaded" });
    await expect(page.locator("footer")).not.toContainText(
      "rudrapratapchaurasiya86@gmail.com"
    );

    // Check Contact page retains WhatsApp number, direct link, channel link & map link
    await page.goto("/contact", { waitUntil: "domcontentloaded" });
    await expect(page.locator("main")).toContainText("+91 75708 94518");
    await expect(page.locator("main")).toContainText(
      "rudrapratapchaurasiya86@gmail.com"
    );
    const waLink = page.locator('a[href^="https://wa.me/917570894518?text="]');
    await expect(waLink).toBeVisible();
    const channelLinks = page.locator(
      'a[href="https://whatsapp.com/channel/0029VbD2aImDeON7Frh4bb3H"]'
    );
    expect(await channelLinks.count()).toBeGreaterThanOrEqual(2);
    await expect(channelLinks.first()).toBeVisible();
    const mapLink = page.locator(
      'a[href="https://maps.app.goo.gl/ZvAvF7m3Kt49GWFb6"]'
    );
    await expect(mapLink).toBeVisible();

    // Check /api/track writes to local DB
    const trackRes = await request.post("/api/track", {
      headers: {
        "Content-Type": "application/json",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0.0.0",
      },
      data: {
        type: "page_view",
        path: "/en/services/mutual-funds",
        locale: "en",
      },
    });
    expect(trackRes.status()).toBe(200);

    // Check SEO endpoints & assets
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    expect(await sitemap.text()).toContain("/hi/services/sahara-refund");

    const robots = await request.get("/robots.txt");
    expect(robots.status()).toBe(200);
    expect(await robots.text()).toContain("Disallow: /admin");

    const og = await request.get("/opengraph-image");
    expect(og.status()).toBe(200);

    const logo = await request.get("/logo.png");
    expect(logo.status()).toBe(200);

    const heroDarkImg = await request.get("/hero-growth-dark.webp");
    expect(heroDarkImg.status()).toBe(200);

    const bullVideo = await request.get("/bull-intro.mp4");
    expect(bullVideo.status()).toBe(200);

    for (const imgName of [
      "share-market-v2.webp",
      "mutual-funds-v2.webp",
      "gold-silver.webp",
      "health-insurance.webp",
      "life-insurance-v3.webp",
      "general-insurance-v2.webp",
      "csc-services-v2.webp",
      "sahara-refund-v2.webp",
    ]) {
      const imgRes = await request.get(`/services/${imgName}`);
      expect(imgRes.status(), `Service image /services/${imgName}`).toBe(200);
    }

    // Cookie consent banner + alternating service showcase What/Why Q&A check
    await page.goto("/");
    const skipEn = page.getByRole("button", { name: /आगे बढ़ें|Enter Site/i });
    if (await skipEn.isVisible({ timeout: 1000 }).catch(() => false)) {
      await skipEn.click();
    }
    const shareRow = page.locator("#service-share-market");
    await expect(
      page.locator("main").getByText("We'll Contact You Within 24 Hours", { exact: false }).first()
    ).toBeVisible();
    await shareRow.scrollIntoViewIfNeeded();
    await expect(shareRow).toContainText("What is the Share Market?");
    await expect(shareRow).toContainText("Why understand the Share Market?");
    await expect(
      shareRow.getByRole("button", { name: "Enquiry Form" })
    ).toBeVisible();

    const saharaRow = page.locator("#service-sahara-refund");
    await saharaRow.scrollIntoViewIfNeeded();
    await expect(saharaRow).toContainText("What is Sahara Refund Help?");
    await expect(saharaRow).toContainText("The government claim is free.");

    const acceptBtn = page.getByRole("button", { name: "Got it" });
    await expect(acceptBtn).toBeVisible();
    await acceptBtn.click();
    await expect(acceptBtn).toBeHidden();

    const notFound = await page.goto("/hi/nonexistent-page-xyz");
    expect(notFound?.status()).toBe(404);
    await expect(page.getByText("404")).toBeVisible();
  });

  test("checks responsive layout with zero horizontal overflow at 360, 390, 768, 1280", async ({
    page,
  }) => {
    test.setTimeout(60000);
    const checkRoutes = [
      "/hi",
      "/hi/services",
      "/hi/services/sahara-refund",
      "/contact",
    ];
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 800 });
      for (const route of checkRoutes) {
        await page.goto(route, { waitUntil: "domcontentloaded" });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        expect(
          overflow,
          `Horizontal overflow on ${route} at ${width}px`
        ).toBe(false);
      }
    }
  });

  test("enforces admin authentication, noindex headers, and paused WhatsApp webhook", async ({
    page,
    request,
  }) => {
    await page.goto("/");
    const skipIntroBtn = page.getByRole("button", {
      name: /आगे बढ़ें|Enter Site/i,
    });
    if (await skipIntroBtn.isVisible({ timeout: 1000 }).catch(() => false)) {
      await skipIntroBtn.click();
    }
    const adminFooterLink = page.locator("footer").getByRole("link", {
      name: "Admin Login",
    });
    await expect(adminFooterLink).toBeVisible();
    await expect(adminFooterLink).toHaveAttribute("href", "/admin");

    await page.goto("/admin");
    await page.waitForURL("**/admin/login");
    await expect(
      page.getByRole("heading", { name: /Money Maharaj Admin/i })
    ).toBeVisible();

    const exportRes = await request.get("/api/admin/export");
    expect(exportRes.status()).toBe(401);
    expect(exportRes.headers()["x-robots-tag"]).toContain("noindex");

    const body = JSON.stringify({
      object: "whatsapp_business_account",
      entry: [],
    });
    const fakeSig = `sha256=${createHmac("sha256", "wrong-secret").update(body).digest("hex")}`;
    const badWebhook = await request.post("/api/whatsapp/webhook", {
      headers: {
        "Content-Type": "application/json",
        "X-Hub-Signature-256": fakeSig,
      },
      data: body,
    });
    expect(badWebhook.status()).toBe(410);
  });
});
