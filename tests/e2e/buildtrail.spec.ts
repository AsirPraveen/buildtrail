import { expect, test } from "@playwright/test";
import { anon, DOCS, list, pinDocId, read, resetDb, seed, ts, type Json } from "./helpers";

// A small project as the admin would save it.
const project = (title: string, token: string, pin?: string): Record<string, Json> => ({
  linkToken: token,
  ...(pin ? { pin } : {}),
  title,
  client: "Test Client",
  location: "Test Nagar, Coimbatore",
  buildingType: "Independent house",
  updatedAt: ts(),
  createdAt: ts(),
  stages: [
    {
      id: "a1",
      name: "Footing",
      part: "footing",
      status: "done",
      plannedStart: "2026-06-01",
      plannedEnd: "2026-06-10",
      actualStart: "2026-06-01",
      actualEnd: "2026-06-12",
      measurements: [{ label: "Footing depth below GL", value: "1.65", unit: "m", key: "footingDepth" }],
      media: [],
      note: "Checked before the pour.",
    },
    { id: "a2", name: "Plinth beam", part: "plinth", status: "in-progress", measurements: [], media: [] },
    { id: "a3", name: "Roof slab", part: "slab", status: "upcoming", measurements: [], media: [] },
  ],
});

test.beforeEach(async () => {
  await resetDb();
});

test("home page, projects and the sample record", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Every stage on record");
  await expect(page.locator("#projects").getByText("Sample project")).toBeVisible();
  await page.getByRole("link", { name: "See our projects" }).click();
  await expect(page).toHaveURL(/\/portfolio\/$/);

  // "Track your build" opens a pasted link — including the sample record's.
  await page.getByRole("button", { name: "Track your build" }).click();
  await page.getByRole("dialog").getByRole("textbox").fill("https://buildtrail-1de2b.web.app/demo/");
  await page.getByRole("button", { name: "Open my project" }).click();
  await expect(page).toHaveURL(/\/demo\/$/);
  await page.goto("/demo/");
  await expect(page.getByRole("heading", { name: "G+1 Residence" })).toBeVisible();
  await expect(page.locator("[data-stage]")).toHaveCount(16);
  await expect(page.getByRole("group", { name: /Section drawing of G\+1 Residence/ })).toBeVisible();
});

test("tapping a part of the section drawing opens its stage", async ({ page }) => {
  // From the home page's sample drawing to that stage in the sample record.
  await page.goto("/");
  // (Click the brickwork: the middle of the walls is the window, which belongs to Finishes.)
  const walls = page.locator("#record").getByRole("button", { name: "Ground floor walls: open its stage" });
  const box = await walls.boundingBox();
  await walls.click({ position: { x: 6, y: (box?.height ?? 20) - 6 } });
  await expect(page).toHaveURL(/\/demo\/#stage-s8$/);
  await expect(page.locator("#stage-s8")).toBeInViewport();

  // Within the record: the footings jump to the Footing stage, and the strip follows.
  // (Click a pad: the middle of the footings is the ground between them.)
  const footings = page.getByRole("button", { name: "Footings: open its stage" });
  const fb = await footings.boundingBox();
  await footings.click({ position: { x: 12, y: (fb?.height ?? 20) - 8 } });
  await expect(page).toHaveURL(/#stage-s4$/);
  await expect(page.locator("#stage-s4")).toBeInViewport();
  await expect(page.locator('[data-chip="s4"]')).toHaveClass(/bg-ink/);

  // The button under the progress ring goes to the stage under way.
  await page.goto("/demo/");
  await page.getByRole("link", { name: /See what's happening now/ }).click();
  await expect(page.locator('[data-chip="s11"]')).toHaveClass(/bg-ink/);
});

test("a client link opens the project, live from the database", async ({ page }) => {
  await seed("projects/tok-plain-123", project("Kumar Residence", "tok-plain-123"));
  await page.goto("/p/?id=tok-plain-123");
  await expect(page.getByRole("heading", { name: "Kumar Residence" })).toBeVisible();
  await expect(page.getByText("2 days behind plan")).toBeVisible();
  await expect(page.getByText("1.65").first()).toBeVisible();
  // The drawing uses the recorded value.
  await expect(page.getByRole("group", { name: /footing 1\.65 m below ground/ })).toBeVisible();

  await page.goto("/p/?id=no-such-token");
  await expect(page.getByText("This project link isn't active")).toBeVisible();
});

test("a PIN-protected project asks for the PIN", async ({ page }) => {
  await seed(`projects/${pinDocId("tok-pin-456", "4821")}`, project("Private Villa", "tok-pin-456", "4821"));
  await page.goto("/p/?id=tok-pin-456&pin=1");
  await page.getByLabel("PIN").fill("1111");
  await page.getByRole("button", { name: "Open project" }).click();
  await expect(page.getByText("That PIN doesn't match")).toBeVisible();
  await page.getByLabel("PIN").fill("4821");
  await page.getByRole("button", { name: "Open project" }).click();
  await expect(page.getByRole("heading", { name: "Private Villa" })).toBeVisible();
  // The link alone (without the PIN) can't read it.
  expect(await anon("GET", "projects/tok-pin-456")).toBe(404);
});

test("security rules: visitors can't list or change projects", async () => {
  await seed("projects/tok-rules", project("Rules Test", "tok-rules"));
  expect(await anon("GET", "projects/tok-rules")).toBe(200);
  expect(await anon("GET", "projects")).toBe(403);
  expect(await anon("PATCH", "projects/tok-rules", { fields: { title: { stringValue: "Hacked" } } })).toBe(403);
  expect(await anon("DELETE", "projects/tok-rules")).toBe(403);
  expect(await anon("PATCH", "settings/company", { fields: { name: { stringValue: "Hacked" } } })).toBe(403);
  expect(await anon("POST", `${DOCS}:runQuery`, { structuredQuery: { from: [{ collectionId: "projects" }] } })).toBe(403);
});

test("admin: create a project, update a stage, add a PIN", async ({ page }) => {
  await page.goto("/admin/");
  await page.getByRole("button", { name: "Emulator: sign in as test admin" }).click();
  await expect(page.getByRole("heading", { name: "Projects" })).toBeVisible();
  await page.getByRole("button", { name: "+ New project" }).click();

  await expect(page.getByRole("tab", { name: /Stages/ })).toBeVisible();
  await page.getByRole("tab", { name: "Details" }).click();
  await page.getByLabel("Project name", { exact: true }).fill("Selvam House");
  await page.getByLabel("Client", { exact: true }).fill("Mr. Selvam");

  // Open the Footing stage, record a reading and mark it done.
  await page.getByRole("tab", { name: /Stages/ }).click();
  await page.getByRole("button", { name: /^04\s*Footing/ }).click();
  await page.getByLabel("Footing depth below GL value").fill("1.80");
  await page.getByRole("radio", { name: "Done", exact: true }).click();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("All changes saved")).toBeVisible();

  const [saved] = await list("projects");
  expect(saved.title).toBe("Selvam House");
  const stages = saved.stages as { name: string; status: string; actualEnd?: string; measurements: { label: string; value: string }[] }[];
  const footing = stages.find((s) => s.name === "Footing")!;
  expect(footing.status).toBe("done");
  expect(footing.actualEnd).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(footing.measurements.find((m) => m.label === "Footing depth below GL")?.value).toBe("1.80");

  // The client sees it straight away.
  const token = saved.linkToken as string;
  const client = await page.context().newPage();
  await client.goto(`/p/?id=${token}`);
  await expect(client.getByRole("heading", { name: "Selvam House" })).toBeVisible();
  await expect(client.getByText("1.80").first()).toBeVisible();

  // Adding a PIN moves the project: the plain link stops working.
  await page.getByRole("tab", { name: "Client link" }).click();
  await page.getByLabel("PIN (optional)").fill("2468");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("All changes saved")).toBeVisible();
  expect(await read(`projects/${token}`)).toBeNull();
  expect((await read(`projects/${pinDocId(token, "2468")}`))?.title).toBe("Selvam House");
  await expect(page).toHaveURL(new RegExp(pinDocId(token, "2468")));
});

test("portfolio: shows a sample until projects are published", async ({ page }) => {
  await page.goto("/portfolio/");
  await expect(page.getByText("Sample project", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: /Open the build record/ }).click();
  await expect(page).toHaveURL(/\/demo\/$/);
});

test("portfolio: the admin publishes a project without private details", async ({ page }) => {
  await seed("projects/tok-folio-789", {
    ...project("Lakshmi Nilayam", "tok-folio-789"),
    location: "12, Gandhi Street, Peelamedu, Coimbatore",
  });
  await page.goto("/admin/project/?id=tok-folio-789");
  await page.getByRole("button", { name: "Emulator: sign in as test admin" }).click();
  await expect(page.getByRole("tab", { name: /Stages/ })).toBeVisible();
  await page.getByRole("tab", { name: /Website/ }).click();
  await page.getByRole("switch", { name: /Show on the public portfolio/ }).click();
  // The place defaults to the area, not the street address.
  await expect(page.getByLabel("Place shown publicly")).toHaveValue("Peelamedu, Coimbatore");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("All changes saved")).toBeVisible();

  const [entry] = await list("portfolio");
  expect(entry.title).toBe("Lakshmi Nilayam");
  expect(entry.link).toBeNull();
  const json = JSON.stringify(entry);
  for (const secret of ["tok-folio-789", "Test Client", "Gandhi Street", "Checked before the pour"]) expect(json).not.toContain(secret);

  // Visitors can read the portfolio but not change it.
  expect(await anon("GET", "portfolio")).toBe(200);
  expect(await anon("PATCH", `portfolio/${entry.id}`, { fields: { title: { stringValue: "Hacked" } } })).toBe(403);

  const visitor = await page.context().browser()!.newPage();
  await visitor.goto("/portfolio/");
  await expect(visitor.getByRole("heading", { name: "Lakshmi Nilayam" })).toBeVisible();
  await expect(visitor.getByText("Sample project", { exact: true })).toHaveCount(0);
  await expect(visitor.getByRole("button", { name: "View photos from site" })).toBeVisible();

  // Opening the full record publishes the link; hiding the project withdraws the card.
  await page.getByRole("switch", { name: /Let visitors open the full/ }).click();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("All changes saved")).toBeVisible();
  expect((await list("portfolio"))[0].link).toBe("tok-folio-789");

  await page.getByRole("switch", { name: /Show on the public portfolio/ }).click();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("All changes saved")).toBeVisible();
  expect(await list("portfolio")).toHaveLength(0);
});
