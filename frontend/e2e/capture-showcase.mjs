// Standalone screenshot capture (not a test). Verifies 375px mobile layout and
// captures the new illustrated states (empty history, needs_review health card).
// Run with the dev server up on :3000 (same-origin API base):
//   node e2e/capture-showcase.mjs
import { chromium } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FIX = path.join(__dirname, "fixtures");
const OUT = path.join(__dirname, "screenshots");
const BASE = "http://localhost:3000";
const DISC = "This is general, educational information about breed tendencies — not veterinary advice.";

const confidentDog = {
  species: "dog",
  predictions: [
    { breed: "golden_retriever", display_name: "Golden Retriever", confidence: 0.91 },
    { breed: "kuvasz", display_name: "Kuvasz", confidence: 0.05 },
    { breed: "labrador_retriever", display_name: "Labrador Retriever", confidence: 0.014 },
  ],
  top_confidence: 0.91,
  low_confidence: false,
  purebred_estimate: { label: "Purebred", is_purebred: true, confidence: 0.99 },
  health: [
    {
      breed: "golden_retriever", display_name: "Golden Retriever",
      conditions: ["Dental problems", "Eye issues", "Skin allergies"],
      screenings: [], care: [],
      breed_facts: { origin: "Scotland", size: "21-24 in tall", lifespan: "12-14 years", temperament: "Intelligent, energetic, playful, good-natured", coat: "Gold", eye_color: "Brown" },
      needs_review: false, disclaimer: DISC,
    },
  ],
  disclaimer: DISC,
};

const needsReviewDog = {
  species: "dog",
  predictions: [
    { breed: "collie", display_name: "Collie", confidence: 0.82 },
    { breed: "border_collie", display_name: "Border Collie", confidence: 0.09 },
    { breed: "shetland_sheepdog", display_name: "Shetland Sheepdog", confidence: 0.03 },
  ],
  top_confidence: 0.82,
  low_confidence: false,
  purebred_estimate: { label: "Purebred", is_purebred: true, confidence: 0.9 },
  health: [
    {
      breed: "collie", display_name: "Collie",
      conditions: ["No breed-specific data available from the source dataset yet"],
      screenings: [], care: [], breed_facts: null, needs_review: true, disclaimer: DISC,
    },
  ],
  disclaimer: DISC,
};

async function mock(page, body) {
  await page.route("**/api/predict", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) }),
  );
}

async function runScan(page, body) {
  await mock(page, body);
  await page.goto(`${BASE}/scan`);
  await page.getByRole("radio", { name: "Dog" }).click();
  await page.locator('input[type="file"]').first().setInputFiles(path.join(FIX, "dog_golden.jpg"));
  await page.getByRole("button", { name: "Identify breed" }).click();
  await page.getByRole("heading", { name: body.predictions[0].display_name }).first().waitFor();
  await page.waitForTimeout(1100); // let bar-grow animation settle
}

const browser = await chromium.launch();

// ---- Mobile 375px pass ----
const m = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2 });
const mp = await m.newPage();

await mp.goto(BASE);
await mp.waitForLoadState("networkidle");
await mp.screenshot({ path: `${OUT}/m1-landing-375.png`, fullPage: true });

await mp.goto(`${BASE}/scan`);
await mp.getByRole("radio", { name: "Dog" }).click();
await mp.locator('input[type="file"]').first().setInputFiles(path.join(FIX, "dog_golden.jpg"));
await mp.screenshot({ path: `${OUT}/m2-scan-375.png`, fullPage: true });

await runScan(mp, confidentDog);
await mp.screenshot({ path: `${OUT}/m3-results-375.png`, fullPage: true });
await m.close();

// ---- Desktop pass for new states ----
const d = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
const dp = await d.newPage();

// Empty history (clear IndexedDB first)
await dp.goto(`${BASE}/history`);
await dp.evaluate(() => new Promise((res) => {
  const r = indexedDB.deleteDatabase("ai-breed-classifier");
  r.onsuccess = r.onerror = r.onblocked = () => res();
}));
await dp.goto(`${BASE}/history`);
await dp.getByRole("heading", { name: "No scans yet" }).waitFor();
await dp.screenshot({ path: `${OUT}/10-empty-history.png`, fullPage: true });

// needs_review health card
await runScan(dp, needsReviewDog);
await dp.screenshot({ path: `${OUT}/11-needs-review.png`, fullPage: true });
await d.close();

await browser.close();
console.log("captured showcase screenshots");
