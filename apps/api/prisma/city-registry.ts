export type CityConfig = {
  slug: string;
  name: string;
  provinceCode: "ICT" | "PB" | "SD" | "KP" | "BA";
  centerLat: number;
  centerLng: number;
  launchStatus: "planned" | "beta" | "live";
  twinCitySlug?: string;
  universities: Array<{
    name: string;
    slug: string;
    latitude: number;
    longitude: number;
  }>;
  areas: Array<{
    name: string;
    slug: string;
  }>;
};

export const CITY_REGISTRY: CityConfig[] = [
  {
    slug: "islamabad",
    name: "Islamabad",
    provinceCode: "ICT",
    centerLat: 33.6844,
    centerLng: 73.0479,
    launchStatus: "beta",
    twinCitySlug: "rawalpindi",
    universities: [
      { name: "NUST", slug: "nust", latitude: 33.6425, longitude: 72.9928 },
      { name: "FAST-NUCES Islamabad", slug: "fast-islamabad", latitude: 33.6412, longitude: 72.9835 },
      { name: "Quaid-i-Azam University", slug: "qau", latitude: 33.7471, longitude: 73.1381 },
      { name: "Bahria University", slug: "bahria", latitude: 33.7145, longitude: 73.0405 },
      { name: "CUST", slug: "cust", latitude: 33.5645, longitude: 73.0685 },
    ],
    areas: [
      { name: "G-11", slug: "g-11" },
      { name: "G-10", slug: "g-10" },
      { name: "F-8", slug: "f-8" },
      { name: "I-8", slug: "i-8" },
      { name: "H-8", slug: "h-8" },
      { name: "H-9", slug: "h-9" },
      { name: "G-9", slug: "g-9" },
      { name: "F-10", slug: "f-10" },
    ],
  },
  {
    slug: "rawalpindi",
    name: "Rawalpindi",
    provinceCode: "PB",
    centerLat: 33.5651,
    centerLng: 73.0169,
    launchStatus: "planned",
    twinCitySlug: "islamabad",
    universities: [
      { name: "Rawalpindi Medical University", slug: "rmu", latitude: 33.6062, longitude: 73.0653 },
      { name: "Fatima Jinnah Women University", slug: "fjwu", latitude: 33.5938, longitude: 73.0531 },
      { name: "Pir Mehr Ali Shah Arid Agriculture University", slug: "arid", latitude: 33.6468, longitude: 73.0805 },
      { name: "Foundation University - Rawalpindi Campus", slug: "fui-rawalpindi", latitude: 33.5855, longitude: 73.0901 },
      { name: "Army Medical College", slug: "amc", latitude: 33.5878, longitude: 73.0543 },
    ],
    areas: [
      { name: "Saddar", slug: "saddar" },
      { name: "Satellite Town", slug: "satellite-town" },
      { name: "Bahria Town Rawalpindi", slug: "bahria-town-rawalpindi" },
      { name: "Westridge", slug: "westridge" },
      { name: "Commercial Market", slug: "commercial-market" },
      { name: "Chaklala Scheme 3", slug: "chaklala-scheme-3" },
      { name: "Shamsabad", slug: "shamsabad" },
    ],
  },
  {
    slug: "lahore",
    name: "Lahore",
    provinceCode: "PB",
    centerLat: 31.5204,
    centerLng: 74.3587,
    launchStatus: "planned",
    universities: [
      { name: "LUMS", slug: "lums", latitude: 31.4705, longitude: 74.4101 },
      { name: "FAST-NUCES Lahore", slug: "fast-lahore", latitude: 31.4815, longitude: 74.303 },
      { name: "University of the Punjab (New Campus)", slug: "pu-new-campus", latitude: 31.5002, longitude: 74.3023 },
      { name: "UET Lahore", slug: "uet-lahore", latitude: 31.5797, longitude: 74.3563 },
      { name: "Information Technology University (ITU)", slug: "itu", latitude: 31.5164, longitude: 74.3436 },
      { name: "COMSATS University Lahore", slug: "comsats-lahore", latitude: 31.4015, longitude: 74.2144 },
      { name: "Kinnaird College for Women", slug: "kinnaird", latitude: 31.5369, longitude: 74.3458 },
      { name: "Forman Christian College (FCCU)", slug: "fccu", latitude: 31.5222, longitude: 74.3314 },
    ],
    areas: [
      { name: "DHA Lahore", slug: "dha-lahore" },
      { name: "Gulberg", slug: "gulberg" },
      { name: "Johar Town", slug: "johar-town" },
      { name: "Model Town", slug: "model-town" },
      { name: "Faisal Town", slug: "faisal-town" },
      { name: "Garden Town", slug: "garden-town" },
      { name: "Allama Iqbal Town", slug: "allama-iqbal-town" },
      { name: "Anarkali", slug: "anarkali" },
    ],
  },
  {
    slug: "karachi",
    name: "Karachi",
    provinceCode: "SD",
    centerLat: 24.8607,
    centerLng: 67.0011,
    launchStatus: "planned",
    universities: [
      { name: "University of Karachi", slug: "uok", latitude: 24.9419, longitude: 67.1145 },
      { name: "NED University of Engineering & Technology", slug: "ned", latitude: 24.9318, longitude: 67.1118 },
      { name: "Institute of Business Administration (IBA)", slug: "iba-karachi", latitude: 24.9406, longitude: 67.1147 },
      { name: "FAST-NUCES Karachi", slug: "fast-karachi", latitude: 24.8569, longitude: 67.2647 },
      { name: "Aga Khan University (AKU)", slug: "aku", latitude: 24.8918, longitude: 67.0744 },
      { name: "Dow University of Health Sciences", slug: "duhs", latitude: 24.8872, longitude: 67.0984 },
      { name: "Habib University", slug: "habib-university", latitude: 24.9048, longitude: 67.1382 },
      { name: "SZABIST Karachi", slug: "szabist-karachi", latitude: 24.8152, longitude: 67.0315 },
    ],
    areas: [
      { name: "Gulshan-e-Iqbal", slug: "gulshan-e-iqbal" },
      { name: "Gulistan-e-Johar", slug: "gulistan-e-johar" },
      { name: "DHA Karachi", slug: "dha-karachi" },
      { name: "Clifton", slug: "clifton" },
      { name: "North Nazimabad", slug: "north-nazimabad" },
      { name: "PECHS", slug: "pechs" },
      { name: "Malir Cantt", slug: "malir-cantt" },
      { name: "Saddar Karachi", slug: "saddar-karachi" },
    ],
  },
];
