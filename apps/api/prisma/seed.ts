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
      launchStatus: "beta" as const,
    },
    {
      slug: "lahore",
      name: "Lahore",
      provinceId: punjab.id,
      centerLat: 31.5204,
      centerLng: 74.3587,
      launchStatus: "beta" as const,
    },
    {
      slug: "karachi",
      name: "Karachi",
      provinceId: sindh.id,
      centerLat: 24.8607,
      centerLng: 67.0011,
      launchStatus: "beta" as const,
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

  type AreaInput = { name: string; slug: string };
  type UniversityInput = { name: string; slug: string; latitude: number; longitude: number };

  async function seedCityReferenceData(
    city: { id: number },
    areas: AreaInput[],
    universities: UniversityInput[],
  ) {
    for (const a of areas) {
      await prisma.area.upsert({
        where: { cityId_slug: { cityId: city.id, slug: a.slug } },
        update: { name: a.name },
        create: { ...a, cityId: city.id },
      });
    }
    for (const u of universities) {
      await prisma.university.upsert({
        where: { cityId_slug: { cityId: city.id, slug: u.slug } },
        update: { name: u.name, latitude: u.latitude, longitude: u.longitude },
        create: { ...u, cityId: city.id },
      });
    }
  }

  await seedCityReferenceData(
    islamabad,
    [
      { name: "G-11", slug: "g-11" },
      { name: "G-10", slug: "g-10" },
      { name: "F-8", slug: "f-8" },
      { name: "I-8", slug: "i-8" },
      { name: "H-8", slug: "h-8" },
      { name: "H-9", slug: "h-9" },
      { name: "G-9", slug: "g-9" },
      { name: "F-10", slug: "f-10" },
    ],
    [
      { name: "NUST", slug: "nust", latitude: 33.6425, longitude: 72.9928 },
      { name: "FAST-NUCES Islamabad", slug: "fast-islamabad", latitude: 33.6412, longitude: 72.9835 },
      { name: "Quaid-i-Azam University", slug: "qau", latitude: 33.7471, longitude: 73.1381 },
      { name: "Bahria University", slug: "bahria", latitude: 33.7145, longitude: 73.0405 },
      { name: "CUST", slug: "cust", latitude: 33.5645, longitude: 73.0685 },
    ],
  );

  // ---- Lahore (planned) reference data ----

  const lahore = await prisma.city.findUniqueOrThrow({ where: { slug: "lahore" } });

  await seedCityReferenceData(
    lahore,
    [
      { name: "Gulberg III", slug: "gulberg-iii" },
      { name: "Cavalry Ground", slug: "cavalry" },
      { name: "Faisal Town", slug: "faisal-town" },
      { name: "Johar Town", slug: "johar-town" },
      { name: "Wapda Town", slug: "wapda-town" },
      { name: "Model Town", slug: "model-town" },
      { name: "Bedian Road", slug: "bedian-road" },
      { name: "Township", slug: "township" },
      { name: "Ferozepur Road", slug: "ferozepur-road" },
      { name: "Garden Town", slug: "garden-town" },
    ],
    [
      { name: "University of the Punjab", slug: "pu", latitude: 31.5007, longitude: 74.3534 },
      { name: "LUMS", slug: "lums", latitude: 31.4713, longitude: 74.409 },
      { name: "UET Lahore", slug: "uet-lahore", latitude: 31.5827, longitude: 74.3787 },
      { name: "COMSATS Lahore", slug: "comsats-lahore", latitude: 31.4567, longitude: 74.2568 },
      { name: "FAST-NUCES Lahore", slug: "fast-lahore", latitude: 31.4656, longitude: 74.2672 },
      { name: "GC University Lahore", slug: "gcu", latitude: 31.5637, longitude: 74.3083 },
      { name: "Kinnaird College", slug: "kinnaird", latitude: 31.5617, longitude: 74.3169 },
      { name: "University of Lahore", slug: "uol", latitude: 31.4493, longitude: 74.2427 },
    ],
  );

  // ---- Karachi (planned) reference data ----

  const karachi = await prisma.city.findUniqueOrThrow({ where: { slug: "karachi" } });

  await seedCityReferenceData(
    karachi,
    [
      { name: "Gulshan-e-Iqbal", slug: "gulshan-e-iqbal" },
      { name: "North Nazimabad", slug: "north-nazimabad" },
      { name: "Clifton", slug: "clifton" },
      { name: "PECHS", slug: "pechs" },
      { name: "Federal B. Area", slug: "federal-b-area" },
      { name: "Saddar", slug: "saddar" },
      { name: "Liaquatabad", slug: "liaquatabad" },
      { name: "University Road", slug: "university-road" },
      { name: "Malir Cantt", slug: "malir-cantt" },
      { name: "DHA Phase II", slug: "dha-phase-ii" },
    ],
    [
      { name: "University of Karachi", slug: "uok", latitude: 24.9289, longitude: 67.1127 },
      { name: "NED University", slug: "ned", latitude: 24.9082, longitude: 67.0944 },
      { name: "IBA Karachi", slug: "iba", latitude: 24.9482, longitude: 67.0439 },
      { name: "Aga Khan University", slug: "aku", latitude: 24.8986, longitude: 67.0836 },
      { name: "Habib University", slug: "habib", latitude: 24.828, longitude: 67.085 },
      { name: "FAST-NUCES Karachi", slug: "fast-karachi", latitude: 24.9061, longitude: 67.0586 },
      { name: "SZABIST", slug: "szabist", latitude: 24.803, longitude: 67.073 },
      { name: "Iqra University", slug: "iqra", latitude: 24.883, longitude: 67.051 },
    ],
  );

  // ---- Rawalpindi (planned) reference data ----

  const rawalpindi = await prisma.city.findUniqueOrThrow({ where: { slug: "rawalpindi" } });

  await seedCityReferenceData(
    rawalpindi,
    [
      { name: "Satellite Town", slug: "satellite-town" },
      { name: "Westridge", slug: "westridge" },
      { name: "Gulraiz", slug: "gulraiz" },
      { name: "Bahria Town Phase 4", slug: "bahria-town-ph4" },
      { name: "Chaklala Scheme III", slug: "chaklala-scheme-iii" },
      { name: "Airport Road", slug: "airport-road" },
      { name: "Peshawar Road", slug: "peshawar-road" },
      { name: "Saidpur Road", slug: "saidpur-road" },
      { name: "Committee Chowk", slug: "committee-chowk" },
      { name: "Kalam Road", slug: "kalam-road" },
    ],
    [
      { name: "COMSATS Rawalpindi", slug: "comsats-rawalpindi", latitude: 33.6122, longitude: 73.0125 },
      { name: "Fatima Jinnah Women University", slug: "fju", latitude: 33.6517, longitude: 73.077 },
      { name: "NUST EME College", slug: "nust-eme", latitude: 33.6086, longitude: 73.0396 },
      { name: "Foundation University", slug: "foundation", latitude: 33.564, longitude: 73.0435 },
      { name: "Air University", slug: "air-university", latitude: 33.4876, longitude: 73.0263 },
      { name: "PMAS Arid Agriculture University", slug: "arid", latitude: 33.5519, longitude: 73.0241 },
    ],
  );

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
  const areaBySlug = Object.fromEntries(
    await Promise.all(
      ["g-11", "g-10", "f-8", "i-8", "h-8", "h-9", "g-9", "f-10"].map(async (slug) => {
        const area = await prisma.area.findUniqueOrThrow({
          where: { cityId_slug: { cityId: islamabad.id, slug } },
        });
        return [slug, area] as const;
      }),
    ),
  );

  const uniBySlug = Object.fromEntries(
    await Promise.all(
      ["nust", "fast-islamabad", "qau", "bahria", "cust"].map(async (slug) => {
        const uni = await prisma.university.findUniqueOrThrow({
          where: { cityId_slug: { cityId: islamabad.id, slug } },
        });
        return [slug, uni] as const;
      }),
    ),
  );

  const sampleHostels = [
    {
      name: "Green Valley Boys Hostel",
      address: "Street 12, G-11/2, Islamabad",
      latitude: 33.6682,
      longitude: 72.9991,
      pricePerBed: 12000,
      genderPolicy: "male" as const,
      areaId: areaBySlug["g-11"].id,
      universityIds: [uniBySlug.nust.id, uniBySlug["fast-islamabad"].id],
    },
    {
      name: "Scholars Girls Residence",
      address: "Near FAST, H-11/4, Islamabad",
      latitude: 33.6455,
      longitude: 72.985,
      pricePerBed: 15000,
      genderPolicy: "female" as const,
      areaId: areaBySlug["h-9"].id,
      universityIds: [uniBySlug["fast-islamabad"].id],
    },
    {
      name: "Capital Student Lodge",
      address: "I-8 Markaz, Islamabad",
      latitude: 33.6689,
      longitude: 73.0752,
      pricePerBed: 10000,
      genderPolicy: "mixed" as const,
      areaId: areaBySlug["i-8"].id,
      universityIds: [uniBySlug.nust.id],
    },
    {
      name: "NUST Gate Boys Hostel",
      address: "Sector H-12 access road, Islamabad",
      latitude: 33.6438,
      longitude: 72.9955,
      pricePerBed: 13500,
      genderPolicy: "male" as const,
      areaId: areaBySlug["h-8"].id,
      universityIds: [uniBySlug.nust.id],
    },
    {
      name: "Olive Girls Hostel F-8",
      address: "Street 9, F-8/3, Islamabad",
      latitude: 33.7152,
      longitude: 73.0418,
      pricePerBed: 18000,
      genderPolicy: "female" as const,
      areaId: areaBySlug["f-8"].id,
      universityIds: [uniBySlug.bahria.id],
    },
    {
      name: "QAU Campus View Lodge",
      address: "Near Quaid-i-Azam University, Islamabad",
      latitude: 33.7462,
      longitude: 73.1355,
      pricePerBed: 11000,
      genderPolicy: "male" as const,
      areaId: null,
      universityIds: [uniBySlug.qau.id],
    },
    {
      name: "Bahria Heights Residence",
      address: "E-8 Naval Complex road, Islamabad",
      latitude: 33.7128,
      longitude: 73.0382,
      pricePerBed: 16000,
      genderPolicy: "mixed" as const,
      areaId: areaBySlug["f-10"].id,
      universityIds: [uniBySlug.bahria.id],
    },
    {
      name: "CUST Corner Hostel",
      address: "Near CUST, Zone V, Islamabad",
      latitude: 33.5668,
      longitude: 73.0712,
      pricePerBed: 9500,
      genderPolicy: "male" as const,
      areaId: null,
      universityIds: [uniBySlug.cust.id],
    },
    {
      name: "G-10 Scholars Inn",
      address: "Street 41, G-10/4, Islamabad",
      latitude: 33.6765,
      longitude: 73.0162,
      pricePerBed: 12500,
      genderPolicy: "female" as const,
      areaId: areaBySlug["g-10"].id,
      universityIds: [uniBySlug.nust.id, uniBySlug.bahria.id],
    },
    {
      name: "Blue Pine Boys Hostel",
      address: "Street 7, G-9/2, Islamabad",
      latitude: 33.6901,
      longitude: 73.0334,
      pricePerBed: 10500,
      genderPolicy: "male" as const,
      areaId: areaBySlug["g-9"].id,
      universityIds: [uniBySlug["fast-islamabad"].id],
    },
    {
      name: "Rosewood Girls Hostel",
      address: "Street 22, F-10/2, Islamabad",
      latitude: 33.7024,
      longitude: 73.0128,
      pricePerBed: 17000,
      genderPolicy: "female" as const,
      areaId: areaBySlug["f-10"].id,
      universityIds: [uniBySlug.qau.id, uniBySlug.bahria.id],
    },
    {
      name: "Twin Cities Mixed Hostel",
      address: "I-8/1, Islamabad",
      latitude: 33.6651,
      longitude: 73.0788,
      pricePerBed: 11500,
      genderPolicy: "mixed" as const,
      areaId: areaBySlug["i-8"].id,
      universityIds: [uniBySlug.cust.id, uniBySlug.nust.id],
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
        isFeatured: sample.name === "Green Valley Boys Hostel",
        rating: 4.3,
        totalReviews: 5,
        amenities: {
          create: [{ amenityId: wifi.id }, { amenityId: ac.id }, { amenityId: mess.id }],
        },
        universities: {
          create: sample.universityIds.map((universityId) => ({ universityId })),
        },
      },
    });
    console.log("Seeded hostel", hostel.name);
  }

  const lahoreHostels = [
    { name: "Johar Town Scholars Lodge", address: "Block C, Johar Town, Lahore", latitude: 31.4705, longitude: 74.2728, pricePerBed: 14000, genderPolicy: "male" as const },
    { name: "LUMS Gate Girls Hostel", address: "Near DHA Phase 5, Lahore", latitude: 31.4709, longitude: 74.4102, pricePerBed: 22000, genderPolicy: "female" as const, featured: true },
    { name: "PU Campus Boys Residence", address: "Canal Road, Lahore", latitude: 31.5018, longitude: 74.3488, pricePerBed: 11000, genderPolicy: "male" as const },
    { name: "Garden Town Mixed Hostel", address: "Garden Town, Lahore", latitude: 31.5048, longitude: 74.3266, pricePerBed: 13000, genderPolicy: "mixed" as const },
    { name: "FAST Lahore Student House", address: "Faisal Town, Lahore", latitude: 31.4668, longitude: 74.2688, pricePerBed: 12500, genderPolicy: "male" as const },
    { name: "Kinnaird Side Girls Lodge", address: "Jail Road, Lahore", latitude: 31.5522, longitude: 74.3255, pricePerBed: 17000, genderPolicy: "female" as const },
    { name: "UET Hostel Annex", address: "GT Road, Lahore", latitude: 31.5802, longitude: 74.3566, pricePerBed: 9500, genderPolicy: "male" as const },
    { name: "Model Town Quiet Residence", address: "Model Town Link Road, Lahore", latitude: 31.4833, longitude: 74.3222, pricePerBed: 15500, genderPolicy: "mixed" as const },
    { name: "Cavalry Ground Girls Hostel", address: "Cavalry Ground, Lahore", latitude: 31.5004, longitude: 74.3655, pricePerBed: 16500, genderPolicy: "female" as const },
    { name: "Township Campus Lodge", address: "Township, Lahore", latitude: 31.4511, longitude: 74.3208, pricePerBed: 10500, genderPolicy: "male" as const },
  ];
  const karachiHostels = [
    { name: "Gulshan University Lodge", address: "Gulshan-e-Iqbal Block 13, Karachi", latitude: 24.9188, longitude: 67.0912, pricePerBed: 16000, genderPolicy: "male" as const },
    { name: "NED Road Boys Hostel", address: "University Road, Karachi", latitude: 24.9104, longitude: 67.0877, pricePerBed: 12000, genderPolicy: "male" as const },
    { name: "Clifton Girls Residence", address: "Clifton Block 2, Karachi", latitude: 24.8133, longitude: 67.0222, pricePerBed: 24000, genderPolicy: "female" as const, featured: true },
    { name: "IBA City Mixed Hostel", address: "Garden East, Karachi", latitude: 24.8777, longitude: 67.0355, pricePerBed: 18000, genderPolicy: "mixed" as const },
    { name: "FAST Karachi Student House", address: "Shahrah-e-Faisal, Karachi", latitude: 24.8733, longitude: 67.0755, pricePerBed: 14500, genderPolicy: "male" as const },
    { name: "North Nazimabad Girls Lodge", address: "North Nazimabad Block H, Karachi", latitude: 24.9388, longitude: 67.0366, pricePerBed: 13500, genderPolicy: "female" as const },
    { name: "PECHS Compact Hostel", address: "PECHS Block 2, Karachi", latitude: 24.8739, longitude: 67.0558, pricePerBed: 17000, genderPolicy: "mixed" as const },
    { name: "Malir Cantt Study House", address: "Malir Cantt, Karachi", latitude: 24.9411, longitude: 67.1888, pricePerBed: 11000, genderPolicy: "male" as const },
    { name: "DHA Phase II Girls Hostel", address: "DHA Phase II, Karachi", latitude: 24.8211, longitude: 67.0488, pricePerBed: 25000, genderPolicy: "female" as const },
    { name: "Saddar Transit Student Lodge", address: "Saddar, Karachi", latitude: 24.8615, longitude: 67.0099, pricePerBed: 10000, genderPolicy: "male" as const },
  ];
  const rawalpindiHostels = [
    { name: "Satellite Town Boys Hostel", address: "Satellite Town, Rawalpindi", latitude: 33.6266, longitude: 73.0711, pricePerBed: 11000, genderPolicy: "male" as const },
    { name: "FJWU Girls Residence", address: "The Mall, Rawalpindi", latitude: 33.5988, longitude: 73.0477, pricePerBed: 14000, genderPolicy: "female" as const },
    { name: "Westridge Mixed Lodge", address: "Westridge, Rawalpindi", latitude: 33.5888, longitude: 73.0166, pricePerBed: 9500, genderPolicy: "mixed" as const },
    { name: "Chaklala Scheme Hostel", address: "Chaklala Scheme III, Rawalpindi", latitude: 33.5722, longitude: 73.0955, pricePerBed: 12000, genderPolicy: "male" as const },
    { name: "Airport Road Student House", address: "Airport Road, Rawalpindi", latitude: 33.5604, longitude: 73.1288, pricePerBed: 10500, genderPolicy: "mixed" as const },
    { name: "Committee Chowk Girls Lodge", address: "Committee Chowk, Rawalpindi", latitude: 33.6055, longitude: 73.0555, pricePerBed: 13000, genderPolicy: "female" as const },
  ];

  await seedCitySamples(lahore, demoOwner.id, [wifi.id, ac.id, mess.id], lahoreHostels);
  await seedCitySamples(karachi, demoOwner.id, [wifi.id, ac.id, mess.id], karachiHostels);
  await seedCitySamples(rawalpindi, demoOwner.id, [wifi.id, ac.id, mess.id], rawalpindiHostels);

  console.log("Seed complete. Admin:", admin.email);
}

async function seedCitySamples(
  city: { id: number; name: string },
  ownerId: number,
  amenityIds: number[],
  samples: Array<{
    name: string;
    address: string;
    latitude: number;
    longitude: number;
    pricePerBed: number;
    genderPolicy: "male" | "female" | "mixed";
    featured?: boolean;
  }>,
) {
  for (const sample of samples) {
    const existing = await prisma.hostel.findFirst({
      where: { name: sample.name, cityId: city.id },
    });
    if (existing) continue;
    await prisma.hostel.create({
      data: {
        ownerId,
        cityId: city.id,
        name: sample.name,
        description: `${sample.name} — student housing in ${city.name}.`,
        address: sample.address,
        phone: "+923001234567",
        whatsapp: "+923001234567",
        latitude: sample.latitude,
        longitude: sample.longitude,
        pricePerBed: sample.pricePerBed,
        totalBeds: 36,
        availableBeds: 6,
        genderPolicy: sample.genderPolicy,
        isActive: true,
        isVerified: true,
        isFeatured: Boolean(sample.featured),
        rating: 4.1,
        totalReviews: 3,
        amenities: { create: amenityIds.map((amenityId) => ({ amenityId })) },
      },
    });
    console.log("Seeded hostel", sample.name);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
