import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../app.js";
import { prisma } from "../infrastructure/prisma.js";
import { hashPassword } from "../modules/auth/auth.service.js";
import {
  deleteImage,
  reorderImages,
  setPrimary,
  uploadImages,
} from "../modules/hostels/hostel-images.service.js";
import { RedisCache } from "../infrastructure/cache/cache-port.js";

const run = process.env.RUN_INTEGRATION === "1";
const app = createApp();
const suffix = `${Date.now()}`;
const email = `integration-${suffix}@test.local`;
const adminEmail = `integration-admin-${suffix}@test.local`;
let ownerId = 0;
let adminId = 0;
let betaCityId = 0;
let adminToken = "";
let provinceId = 0;
let plannedCityId = 0;
let hostelId = 0;
let accessToken = "";
let refreshToken = "";

describe.skipIf(!run)("MVP database integration", () => {
  beforeAll(async () => {
    const province = await prisma.province.create({
      data: { name: `Test Province ${suffix}`, code: `T${suffix.slice(-6)}` },
    });
    provinceId = province.id;
    const [planned, beta] = await Promise.all([
      prisma.city.create({
        data: {
          provinceId: province.id,
          name: `Planned ${suffix}`,
          slug: `planned-${suffix}`,
          centerLat: 33.6,
          centerLng: 73,
          launchStatus: "planned",
        },
      }),
      prisma.city.create({
        data: {
          provinceId: province.id,
          name: `Beta ${suffix}`,
          slug: `beta-${suffix}`,
          centerLat: 33.7,
          centerLng: 73.1,
          launchStatus: "beta",
        },
      }),
    ]);
    plannedCityId = planned.id;
    betaCityId = beta.id;
    const owner = await prisma.owner.create({
      data: {
        email,
        name: "Integration Owner",
        phone: "+923001234567",
        passwordHash: await hashPassword("Integration123!"),
        role: "owner",
      },
    });
    ownerId = owner.id;
    const hostel = await prisma.hostel.create({
      data: {
        ownerId,
        cityId: beta.id,
        name: `Integration Hostel ${suffix}`,
        address: "Test sector Islamabad",
        phone: "+923001234567",
        whatsapp: "+923001234567",
        latitude: 33.7,
        longitude: 73.1,
        pricePerBed: 12000,
        totalBeds: 10,
        availableBeds: 2,
      },
    });
    hostelId = hostel.id;
    const login = await request(app).post("/api/v1/auth/owner/login").send({
      email,
      password: "Integration123!",
    });
    accessToken = login.body.data.accessToken;
    refreshToken = login.body.data.refreshToken;

    const admin = await prisma.owner.create({
      data: {
        email: adminEmail,
        name: "Integration Admin",
        phone: "+923001234568",
        passwordHash: await hashPassword("IntegrationAdmin123!"),
        role: "admin",
      },
    });
    adminId = admin.id;
    const adminLogin = await request(app).post("/api/v1/auth/owner/login").send({
      email: adminEmail,
      password: "IntegrationAdmin123!",
    });
    adminToken = adminLogin.body.data.accessToken;
  });

  afterAll(async () => {
    if (ownerId) await prisma.owner.delete({ where: { id: ownerId } });
    if (adminId) await prisma.owner.delete({ where: { id: adminId } });
    await prisma.city.deleteMany({ where: { slug: { in: [`planned-${suffix}`, `beta-${suffix}`] } } });
    if (provinceId) await prisma.province.delete({ where: { id: provinceId } });
  });

  it("rotates a valid refresh token", async () => {
    const response = await request(app).post("/api/v1/auth/refresh").send({ refreshToken });
    expect(response.status).toBe(200);
    expect(response.body.data.accessToken).toBeTypeOf("string");
    expect(response.body.data.refreshToken).toBeTypeOf("string");
  });

  it("blocks listing creation in a planned city", async () => {
    const response = await request(app)
      .post("/api/v1/owner/hostels")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        cityId: plannedCityId,
        name: "Blocked Hostel",
        address: "Planned city test address",
        phone: "03001234567",
        latitude: 33.6,
        longitude: 73,
        pricePerBed: 10000,
        totalBeds: 10,
        availableBeds: 2,
      });
    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe("CITY_NOT_ACTIVE");
  });

  it("holds a new review for moderation without moving the rating", async () => {
    const created = await request(app).post(`/api/v1/hostels/${hostelId}/reviews`).send({
      rating: 1,
      comment: "Pending until a moderator approves it.",
      authorName: "Test Student",
      authorEmail: "Student@Test.local",
    });
    expect(created.status).toBe(201);
    expect(created.body.data.status).toBe("pending");

    const detail = await request(app).get(`/api/v1/hostels/${hostelId}`);
    expect(detail.body.data.reviews).toHaveLength(0);
    expect(detail.body.data.rating).toBe(0);
    expect(detail.body.data.totalReviews).toBe(0);

    const stored = await prisma.review.findUniqueOrThrow({ where: { id: created.body.data.id } });
    expect(stored.isApproved).toBe(false);
    expect(stored.authorEmail).toBe("student@test.local");
  });

  it("publishes a review and updates the rating once a moderator approves it", async () => {
    const pending = await prisma.review.findFirstOrThrow({
      where: { hostelId, authorEmail: "student@test.local" },
    });
    const approved = await request(app)
      .post(`/api/v1/admin/reviews/${pending.id}/moderate`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ isApproved: true });
    expect(approved.status).toBe(200);

    const detail = await request(app).get(`/api/v1/hostels/${hostelId}`);
    expect(detail.body.data.reviews).toHaveLength(1);
    expect(detail.body.data.rating).toBe(1);
    expect(detail.body.data.totalReviews).toBe(1);
  });

  it("takes an owner listing from creation to admin verification in public search", async () => {
    const citySlug = `beta-${suffix}`;
    const created = await request(app)
      .post("/api/v1/owner/hostels")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        cityId: betaCityId,
        name: `Core Flow Hostel ${suffix}`,
        address: "Core flow test address",
        phone: "03001234567",
        latitude: 33.71,
        longitude: 73.11,
        pricePerBed: 14000,
        totalBeds: 12,
        availableBeds: 3,
      });
    expect(created.status).toBe(201);
    const newId = created.body.data.id as number;

    const findInSearch = async () => {
      const search = await request(app).get("/api/v1/hostels").query({ citySlug, limit: 50 });
      expect(search.status).toBe(200);
      return (search.body.data as Array<{ id: number; isVerified: boolean }>).find((h) => h.id === newId);
    };

    // docs/trust.md: unverified listings stay discoverable, labelled as unverified.
    expect((await findInSearch())?.isVerified).toBe(false);

    const verified = await request(app)
      .post(`/api/v1/admin/hostels/${newId}/verify`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ verified: true });
    expect(verified.status).toBe(200);
    expect(verified.body.data.isVerified).toBe(true);

    expect((await findInSearch())?.isVerified).toBe(true);
  });

  it("keeps gallery order, primary selection, and deletion consistent", async () => {
    const png = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
      "base64",
    );
    const file = (name: string): Express.Multer.File => ({
      fieldname: "images",
      originalname: name,
      encoding: "7bit",
      mimetype: "image/png",
      size: png.length,
      destination: "",
      filename: "",
      path: "",
      buffer: png,
      stream: undefined as never,
    });
    const actor = { ownerId, isAdmin: false };
    let images = await uploadImages(actor, hostelId, [file("one.png"), file("two.png")]);
    expect(images).toHaveLength(2);
    expect(images[0].isPrimary).toBe(true);
    images = await reorderImages(actor, hostelId, [images[1].id, images[0].id]);
    expect(images.map((image) => image.orderIndex)).toEqual([1, 0]);
    images = await setPrimary(actor, hostelId, images[1].id);
    expect(images[0].isPrimary).toBe(true);
    images = await deleteImage(actor, hostelId, images[0].id);
    expect(images).toHaveLength(1);
    expect(images[0].isPrimary).toBe(true);
    expect(images[0].orderIndex).toBe(0);
  });

  it("invalidates matching Redis cache prefixes", async () => {
    if (!process.env.REDIS_URL) return;
    const cache = new RedisCache(process.env.REDIS_URL);
    await cache.set("integration:city:1:a", "one", 60);
    await cache.set("integration:city:2:a", "two", 60);
    expect(await cache.get("integration:city:1:a")).toBe("one");
    expect(await cache.get("integration:city:2:a")).toBe("two");
    await cache.delPrefix("integration:city:1:");
    expect(await cache.get("integration:city:1:a")).toBeNull();
    expect(await cache.get("integration:city:2:a")).toBe("two");
    await cache.delPrefix("integration:");
    cache.disconnect();
  });

  // Keep last: it exhausts the per-IP review budget shared by this app instance.
  it("rate-limits review bursts from one address", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 6; i += 1) {
      const response = await request(app).post(`/api/v1/hostels/${hostelId}/reviews`).send({
        rating: 1,
        authorName: "Burst Bot",
        authorEmail: `burst-${i}-${suffix}@test.local`,
      });
      statuses.push(response.status);
    }
    expect(statuses).toContain(429);
    expect(statuses.filter((s) => s === 201).length).toBeLessThanOrEqual(5);
  });
});
