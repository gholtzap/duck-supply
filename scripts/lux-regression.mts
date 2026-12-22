import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = process.env.BASE_URL ?? `http://127.0.0.1:${process.env.PORT ?? 5173}`;
const shot = process.env.LUX_SHOT;

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
});
try {
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
  await page.goto(base);
  await page.getByRole("button", { name: "Add to cart: Classic duck" }).click();
  await page.locator("#coupon").fill("DUCK50");
  await page.getByRole("button", { name: "Apply" }).click();
  await page.getByTestId("total").waitFor();
  if (shot) await page.screenshot({ path: shot });

  const total = (await page.getByTestId("total").textContent())?.trim();
  assert.equal(total, "$0.00", "total for a $24 cart with DUCK50 must be $0.00, got " + total);

  await page.getByRole("button", { name: "Place order" }).click();
  const status = (await page.getByRole("status").textContent()) ?? "";
  assert.ok(!status.includes("-"), "order must not charge a negative amount: " + status);
  assert.match(status, /\$0\.00/);
  console.log("PASS: DUCK50 on a $24 cart totals $0.00 and charges $0.00");
} finally {
  await browser.close();
}
