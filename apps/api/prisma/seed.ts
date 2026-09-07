import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const amenities = ["WiFi", "AC", "Kitchen", "Laundry", "Parking", "Security", "Mess", "Study Room"];
  for (const name of amenities) {
    await prisma.amenity.upsert({
      where: { name },
      update: {},
      create: { name, iconKey: name.toLowerCase().replace(/\s+/g, "-") },
    });
  }

  const provinces = [
    { name: "Islamabad Capital Territory", code: "ICT" },
    { name: "Punjab", code: "PB" },
    { name: "Sindh", code: "SD" },
    { name: "Khyber Pakhtunkhwa", code: "KP" },
    { name: "Balochistan", code: "BA" },
  ];

  for (const p of provinces) {
    await prisma.province.upsert({
      where: { code: p.code },
      update: { name: p.name },
      create: p,
    });
  }

  const ict = await prisma.province.findUniqueOrThrow({ where: { code: "ICT" } });
  const punjab = await prisma.province.findUniqueOrThrow({ where: { code: "PB" } });
  const sindh = await prisma.province.findUniqueOrThrow({ where: { code: "SD" } });

  const cities = [
    {
      slug: "islamabad",
      name: "Islamabad",
      provinceId: ict.id,
      centerLat: 33.6844,
      centerLng: 73.0479,
      launchStatus: "beta" as const,
    },
    {
      slug: "rawalpindi",
      name: "Rawalpindi",
      provinceId: punjab.id,
      centerLat: 33.5651,
      centerLng: 73.0169,
      launchStatus: "planned" as const,
    },
    {
      slug: "lahore",
      name: "Lahore",
      provinceId: punjab.id,
      centerLat: 31.5204,
      centerLng: 74.3587,
      launchStatus: "planned" as const,
    },
    {
      slug: "karachi",
      name: "Karachi",
      provinceId: sindh.id,
      centerLat: 24.8607,
      centerLng: 67.0011,
      launchStatus: "planned" as const,
    },
  ];

  for (const c of cities) {
    await prisma.city.upsert({
      where: { slug: c.slug },
      update: {
        name: c.name,
        centerLat: c.centerLat,
        centerLng: c.centerLng,
        launchStatus: c.launchStatus,
        provinceId: c.provinceId,
      },
      create: c,
    });
  }

  const islamabad = await prisma.city.findUniqueOrThrow({ where: { slug: "islamabad" } });

  const areas = [
    { name: "G-11", slug: "g-11" },
    { name: "G-10", slug: "g-10" },
    { name: "F-8", slug: "f-8" },
    { name: "I-8", slug: "i-8" },
    { name: "H-8", slug: "h-8" },
  ];
  for (const a of areas) {
    await prisma.area.upsert({
      where: { cityId_slug: { cityId: islamabad.id, slug: a.slug } },
      update: { name: a.name },
      create: { ...a, cityId: islamabad.id },
    });
  }

  const universities = [
    { name: "NUST", slug: "nust", latitude: 33.6425, longitude: 72.9928 },
    { name: "FAST-NUCES Islamabad", slug: "fast-islamabad", latitude: 33.6412, longitude: 72.9835 },
    { name: "Quaid-i-Azam University", slug: "qau", latitude: 33.7471, longitude: 73.1381 },
    { name: "Bahria University", slug: "bahria", latitude: 33.7145, longitude: 73.0405 },
    { name: "CUST", slug: "cust", latitude: 33.5645, longitude: 73.0685 },
  ];
  for (const u of universities) {
    await prisma.university.upsert({
      where: { cityId_slug: { cityId: islamabad.id, slug: u.slug } },
      update: { name: u.name, latitude: u.latitude, longitude: u.longitude },
      create: { ...u, cityId: islamabad.id },
    });
  }

  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@hostelhub.local";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "Admin123!ChangeMe";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.owner.upsert({
    where: { email: adminEmail.toLowerCase() },
    update: {
      role: "admin",
      passwordHash,
      isVerified: true,
      name: process.env.ADMIN_NAME ?? "Platform Admin",
    },
    create: {
      email: adminEmail.toLowerCase(),
      name: process.env.ADMIN_NAME ?? "Platform Admin",
      phone: "+923001112233",
      passwordHash,
      role: "admin",
      isVerified: true,
    },
  });

  const demoOwner = await prisma.owner.upsert({
    where: { email: "owner@demo.hostelhub.local" },
    update: {},
    create: {
      email: "owner@demo.hostelhub.local",
      name: "Demo Owner",
      phone: "+923001234567",
      passwordHash: await bcrypt.hash("DemoOwner123!", 12),
      role: "owner",
      isVerified: true,
    },
  });

  const wifi = await prisma.amenity.findUniqueOrThrow({ where: { name: "WiFi" } });
  const ac = await prisma.amenity.findUniqueOrThrow({ where: { name: "AC" } });
  const mess = await prisma.amenity.findUniqueOrThrow({ where: { name: "Mess" } });
  const g11 = await prisma.area.findUniqueOrThrow({
    where: { cityId_slug: { cityId: islamabad.id, slug: "g-11" } },
  });
  const nust = await prisma.university.findUniqueOrThrow({
    where: { cityId_slug: { cityId: islamabad.id, slug: "nust" } },
  });
  const fast = await prisma.university.findUniqueOrThrow({
    where: { cityId_slug: { cityId: islamabad.id, slug: "fast-islamabad" } },
  });

  const sampleHostels = [
    {
      name: "Green Valley Boys Hostel",
      address: "Street 12, G-11/2, Islamabad",
      latitude: 33.6682,
      longitude: 72.9991,
      pricePerBed: 12000,
      genderPolicy: "male" as const,
      areaId: g11.id,
      universityIds: [nust.id, fast.id],
    },
    {
      name: "Scholars Girls Residence",
      address: "Near FAST, H-11/4, Islamabad",
      latitude: 33.6455,
      longitude: 72.985,
      pricePerBed: 15000,
      genderPolicy: "female" as const,
      areaId: null,
      universityIds: [fast.id],
    },
    {
      name: "Capital Student Lodge",
      address: "I-8 Markaz, Islamabad",
      latitude: 33.6689,
      longitude: 73.0752,
      pricePerBed: 10000,
      genderPolicy: "mixed" as const,
      areaId: null,
      universityIds: [nust.id],
    },
  ];

  for (const sample of sampleHostels) {
    const existing = await prisma.hostel.findFirst({
      where: { name: sample.name, cityId: islamabad.id },
    });
    if (existing) continue;

    const hostel = await prisma.hostel.create({
      data: {
        ownerId: demoOwner.id,
        cityId: islamabad.id,
        areaId: sample.areaId,
        name: sample.name,
        description: `${sample.name} — affordable student housing near major campuses.`,
        address: sample.address,
        phone: "+923001234567",
        whatsapp: "+923001234567",
        latitude: sample.latitude,
        longitude: sample.longitude,
        pricePerBed: sample.pricePerBed,
        totalBeds: 40,
        availableBeds: 8,
        genderPolicy: sample.genderPolicy,
        isActive: true,
        isVerified: true,
        rating: 4.3,
        totalReviews: 5,
        amenities: {
          create: [{ amenityId: wifi.id }, { amenityId: ac.id }, { amenityId: mess.id }],
        },
        universities: {
          create: sample.universityIds.map((universityId) => ({ universityId })),
        },
        images: {
          create: [
            {
              imageUrl: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800",
              altText: sample.name,
              isPrimary: true,
              orderIndex: 0,
            },
          ],
        },
      },
    });
    console.log("Seeded hostel", hostel.name);
  }

  console.log("Seed complete. Admin:", admin.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
