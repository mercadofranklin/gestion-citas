import { test, expect } from "@playwright/test";
import { login, navigateTo } from "./helpers.js";
import { TEST_USERS } from "./helpers.js";

test("Debug: navigateTo vs page.goto for /psychology", async ({ page }) => {
  const user = TEST_USERS.aprendiz;
  await login(page, user.email, user.password);
  console.log("After login URL:", page.url());
  
  // Try page.goto with full URL
  console.log("--- Attempt 1: page.goto /psychology ---");
  await page.goto("/psychology");
  await page.waitForLoadState("networkidle");
  
  let rootHtml = await page.locator("#root").innerHTML();
  console.log("Root HTML length:", rootHtml.length);
  console.log("Root HTML:", rootHtml.substring(0, 500));
  
  // Check if it rendered
  let hasContent = rootHtml.length > 100;
  console.log("Has content:", hasContent);
  console.log("URL:", page.url());
  
  if (!hasContent) {
    // Try navigateTo
    console.log("--- Attempt 2: navigateTo /psychology ---");
    await navigateTo(page, "/psychology");
    rootHtml = await page.locator("#root").innerHTML();
    console.log("Root HTML length:", rootHtml.length);
    console.log("Root HTML:", rootHtml.substring(0, 500));
    console.log("URL:", page.url());
  }
  
  if (!hasContent) {
    // Try reloading after goto
    console.log("--- Attempt 3: reload ---");
    await page.reload();
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(5000);
    rootHtml = await page.locator("#root").innerHTML();
    console.log("Root HTML length:", rootHtml.length);
    console.log("Root HTML:", rootHtml.substring(0, 500));
    console.log("URL:", page.url());
  }
  
  // Check the actual visible text
  const visibleText = await page.locator("body").innerText();
  console.log("Visible text:", JSON.stringify(visibleText.substring(0, 500)));
});
