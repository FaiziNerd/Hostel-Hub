import { expect, test } from "@playwright/test";

test("city deep link selects the requested Discover scope", async ({ page }) => {
  await page.route("**/api/v1/locations/cities", (route) =>
    route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        data: [
          { id: 1, name: "Islamabad", slug: "islamabad", launchStatus: "beta", center: { lat: 33.68, lng: 73.04 } },
          { id: 2, name: "Rawalpindi", slug: "rawalpindi", launchStatus: "beta", center: { lat: 33.57, lng: 73.01 } },
          { id: 3, name: "Lahore", slug: "lahore", launchStatus: "beta", center: { lat: 31.52, lng: 74.36 } },
          { id: 4, name: "Karachi", slug: "karachi", launchStatus: "beta", center: { lat: 24.86, lng: 67.0 } },
        ],
      }),
    }),
  );
  await page.route("**/api/v1/locations/cities/*", (route) =>
    route.fulfill({ contentType: "application/json", body: JSON.stringify({ success: true, data: [] }) }),
  );
  await page.route("**/api/v1/hostels**", (route) =>
    route.fulfill({ contentType: "application/json", body: JSON.stringify({ success: true, data: [] }) }),
  );
  await page.goto("/discover?city=lahore&mode=city");
  await expect(page.getByRole("heading", { name: "Discover" })).toBeVisible();
  await expect(page.getByLabel("City")).toHaveValue("lahore");
});

test("core routes share Canopy navigation and usable page headings", async ({ page }) => {
  for (const [path, heading] of [
    ["/", "Find your place near campus."],
    ["/cities", "Find your city."],
    ["/owner", "List your hostel"],
    ["/privacy", "Browse without being tracked around."],
  ] as const) {
    await page.goto(path);
    await expect(page.getByLabel("Hostel Hub home")).toBeVisible();
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
  }
});

test("owner can open the responsive photo gallery manager", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("hh_auth", JSON.stringify({
      accessToken: "test-access",
      refreshToken: "test-refresh",
      owner: {
        id: 1,
        email: "owner@test.local",
        name: "Test Owner",
        phone: "+923001234567",
        role: "owner",
        isVerified: true,
      },
    }));
  });
  const success = (data: unknown) => ({
    contentType: "application/json",
    body: JSON.stringify({ success: true, data }),
  });
  await page.route("**/api/v1/locations/**", (route) => route.fulfill(success([])));
  await page.route("**/api/v1/owner/hostels/1", (route) => route.fulfill(success({
    id: 1,
    name: "Canopy Hostel",
    description: "",
    address: "F-8 Islamabad",
    phone: "+923001234567",
    whatsapp: "+923001234567",
    pricePerBed: 15000,
    totalBeds: 20,
    availableBeds: 4,
    genderPolicy: "mixed",
    checkInTime: "14:00",
    checkOutTime: "11:00",
    isVerified: true,
    isActive: true,
    coordinates: { lat: 33.7, lng: 73.05 },
    city: { id: 1, name: "Islamabad", slug: "islamabad" },
    areaId: null,
    amenityIds: [],
    universityIds: [],
    images: [],
  })));
  await page.route("**/api/v1/owner/hostels", (route) => route.fulfill(success([{
    id: 1,
    name: "Canopy Hostel",
    rating: 0,
    availableBeds: 4,
    isVerified: true,
    isActive: true,
    inquiries: 0,
    views: 0,
  }])));
  await page.goto("/owner");
  await page.getByRole("button", { name: "Edit" }).click();
  await expect(page.getByRole("heading", { name: "Photos" })).toBeVisible();
  await expect(page.getByLabel("Add photos")).toHaveAttribute("multiple", "");
});
