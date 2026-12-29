import { chromium } from "playwright";

const base = process.env.BASE_URL ?? `http://127.0.0.1:${process.env.PORT ?? 5173}`;
const shot = process.env.SHOT;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
});
const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
const assert = (cond: boolean, message: string) => {
  if (!cond) throw new Error("AssertionError: " + message);
};
try {
  await page.goto(base);
  const add = (name: string) =>
    page.getByRole("button", { name: `Add to cart: ${name}` }).click();
  await add("Midnight duck");
  await add("Midnight duck");
  await add("Classic duck");
  await add("Flamingo duck");
  await add("Mint duck");
  const summary = page.locator(".summary");
  assert((await summary.innerText()).includes("$156.00"), "subtotal should be $156.00");
  const total = page.getByTestId("total");
  for (let i = 1; i <= 3; i++) {
    await page.locator("#coupon").fill("DUCK50");
    await page.getByRole("button", { name: "Apply" }).click();
    const text = await total.innerText();
    const discount = await page.locator(".discount").innerText();
    assert(text === "$106.00", `after DUCK50 application ${i} total should be $106.00 but was ${text}`);
    assert(discount.includes("-$50.00") && !discount.includes("-$100.00"), `after application ${i} discount should be -$50.00 but was ${discount.replace(/\s+/g, " ")}`);
  }
  if (shot) await page.screenshot({ path: shot });
  console.log("PASS: DUCK50 applies only once");
} catch (error) {
  if (shot) await page.screenshot({ path: shot });
  throw error;
} finally {
  await browser.close();
}
