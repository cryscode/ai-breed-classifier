import path from "node:path";

import { test, expect, type Page, type Route } from "@playwright/test";

const FIXTURES = path.join(__dirname, "fixtures");
const SHOTS = path.join(__dirname, "screenshots");

const DISCLAIMER =
  "This is general, educational information about breed tendencies — not veterinary advice.";

type Prediction = { breed: string; display_name: string; confidence: number };

function response(opts: {
  species?: "dog" | "cat";
  predictions: Prediction[];
  low_confidence?: boolean;
  is_purebred?: boolean;
  purebred_conf?: number;
  health?: unknown[];
}) {
  const top = opts.predictions[0];
  return {
    species: opts.species ?? "dog",
    predictions: opts.predictions,
    top_confidence: top.confidence,
    low_confidence: opts.low_confidence ?? false,
    purebred_estimate: {
      label: opts.is_purebred ? "Purebred" : "Likely Mixed Breed",
      is_purebred: opts.is_purebred ?? false,
      confidence: opts.purebred_conf ?? 0.99,
    },
    health: opts.health ?? [],
    disclaimer: DISCLAIMER,
  };
}

const CONFIDENT_DOG = response({
  predictions: [
    { breed: "golden_retriever", display_name: "Golden Retriever", confidence: 0.91 },
    { breed: "kuvasz", display_name: "Kuvasz", confidence: 0.05 },
    { breed: "labrador_retriever", display_name: "Labrador Retriever", confidence: 0.014 },
  ],
  is_purebred: true,
  purebred_conf: 0.99,
  health: [
    {
      breed: "golden_retriever",
      display_name: "Golden Retriever",
      conditions: ["Dental problems", "Eye issues", "Skin allergies"],
      screenings: [],
      care: [],
      breed_facts: {
        origin: "Scotland",
        size: "21-24 in tall",
        lifespan: "12-14 years",
        temperament: "Intelligent, energetic, playful, good-natured",
        coat: "Gold",
        eye_color: "Brown",
      },
      needs_review: false,
      disclaimer: DISCLAIMER,
    },
  ],
});

const LOW_CONFIDENCE_DOG = response({
  predictions: [
    { breed: "golden_retriever", display_name: "Golden Retriever", confidence: 0.22 },
    { breed: "kuvasz", display_name: "Kuvasz", confidence: 0.18 },
    { breed: "otterhound", display_name: "Otterhound", confidence: 0.11 },
  ],
  low_confidence: true,
  is_purebred: false,
  purebred_conf: 0.22,
  health: [],
});

const WILD_CANID_DOG = response({
  predictions: [
    { breed: "dingo", display_name: "Dingo", confidence: 0.98 },
    { breed: "shiba_inu", display_name: "Shiba Inu", confidence: 0.012 },
    { breed: "dhole", display_name: "Dhole", confidence: 0.004 },
  ],
  is_purebred: true,
  purebred_conf: 0.99,
  // Backend would still return a (needs_review) health entry; the UI must hide it.
  health: [
    {
      breed: "dingo",
      display_name: "Dingo",
      conditions: ["No breed-specific data available from the source dataset yet"],
      screenings: [],
      care: [],
      breed_facts: null,
      needs_review: true,
      disclaimer: DISCLAIMER,
    },
  ],
});

async function mockPredict(page: Page, body: unknown, delayMs = 0) {
  await page.route("**/api/predict", async (route: Route) => {
    if (delayMs) await new Promise((r) => setTimeout(r, delayMs));
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  });
}

async function gotoScanSelectAndUpload(
  page: Page,
  opts: { species: "dog" | "cat"; fixture: string },
) {
  await page.goto("/");
  await page.getByRole("link", { name: "Scan a photo" }).first().click();
  await page.waitForURL("**/scan");
  await page.getByRole("radio", { name: opts.species === "dog" ? "Dog" : "Cat" }).click();
  await page.locator('input[type="file"]').first().setInputFiles(path.join(FIXTURES, opts.fixture));
  await expect(page.getByAltText("Selected pet preview")).toBeVisible();
}

test("full happy-path scan flow: landing → results → history", async ({ page }) => {
  // 1. Landing
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("breed");
  await page.screenshot({ path: `${SHOTS}/01-landing.png`, fullPage: true });

  // 2. Scan page + species select + upload (real golden retriever photo)
  await page.getByRole("link", { name: "Scan a photo" }).first().click();
  await page.waitForURL("**/scan");
  await page.screenshot({ path: `${SHOTS}/02-scan-empty.png`, fullPage: true });

  await page.getByRole("radio", { name: "Dog" }).click();
  await expect(page.getByRole("radio", { name: "Dog" })).toHaveAttribute("aria-checked", "true");
  await page.screenshot({ path: `${SHOTS}/03-species-selected.png`, fullPage: true });

  await page
    .locator('input[type="file"]')
    .first()
    .setInputFiles(path.join(FIXTURES, "dog_golden.jpg"));
  await expect(page.getByAltText("Selected pet preview")).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/04-photo-selected.png`, fullPage: true });

  // 3. Loading state (delay the mock so the spinner is visible)
  await mockPredict(page, CONFIDENT_DOG, 1200);
  await page.getByRole("button", { name: "Identify breed" }).click();
  await expect(page.getByText("Sniffing out the breed…")).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/05-loading.png`, fullPage: true });

  // 4. Results — top-3 bars, purebred badge, health card + breed facts
  await expect(page.getByRole("heading", { name: "Golden Retriever" }).first()).toBeVisible();
  await expect(page.getByRole("progressbar")).toHaveCount(3);
  await expect(page.getByText("Purebred", { exact: false }).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Health information" })).toBeVisible();
  await expect(page.getByText("Scotland")).toBeVisible(); // breed fact from CSV
  await expect(page.getByText(/not veterinary advice/i).first()).toBeVisible();
  await expect(page.getByText("Saved to your history")).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/06-results.png`, fullPage: true });

  // 5. History shows the saved scan
  await page.goto("/history");
  await expect(page.getByRole("heading", { name: "Your scan history" })).toBeVisible();
  await expect(page.getByText("Golden Retriever").first()).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/07-history.png`, fullPage: true });
});

test("low-confidence path shows an uncertainty warning and no health card", async ({ page }) => {
  await gotoScanSelectAndUpload(page, { species: "dog", fixture: "notapet.jpg" });
  await mockPredict(page, LOW_CONFIDENCE_DOG);
  await page.getByRole("button", { name: "Identify breed" }).click();

  await expect(page.getByText("Results may be uncertain")).toBeVisible();
  await expect(page.getByRole("progressbar")).toHaveCount(3); // bars still shown
  await expect(page.getByRole("heading", { name: "Health information" })).toHaveCount(0);
  await page.screenshot({ path: `${SHOTS}/08-low-confidence.png`, fullPage: true });
});

test("wild-canid path shows a 'not a domestic breed' notice instead of a health card", async ({
  page,
}) => {
  await gotoScanSelectAndUpload(page, { species: "dog", fixture: "dingo.jpg" });
  await mockPredict(page, WILD_CANID_DOG);
  await page.getByRole("button", { name: "Identify breed" }).click();

  const notice = page.getByTestId("wild-canid-notice");
  await expect(notice).toBeVisible();
  await expect(notice).toContainText("Not a domestic breed");
  await expect(notice).toContainText("Dingo is a wild canid");
  await expect(page.getByRole("progressbar")).toHaveCount(3); // bars unchanged
  await expect(page.getByRole("heading", { name: "Health information" })).toHaveCount(0);
  await page.screenshot({ path: `${SHOTS}/09-wild-canid.png`, fullPage: true });
});
