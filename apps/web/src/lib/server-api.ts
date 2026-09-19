const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api/v1";

type ApiEnvelope<T> = {
  success: boolean;
  data?: T;
  error?: { message?: string };
};

async function serverGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    next: { revalidate: 120 },
  });
  let json: Partial<ApiEnvelope<T>> = {};
  try {
    json = (await res.json()) as ApiEnvelope<T>;
  } catch {
    /* non-JSON */
  }
  if (!res.ok || json.success === false || json.data === undefined) {
    throw new Error(json.error?.message ?? `API ${res.status} for ${path}`);
  }
  return json.data;
}

export type CitySeo = {
  id: number;
  name: string;
  slug: string;
  launchStatus: string;
  center: { lat: number; lng: number };
  province: string;
  counts?: {
    universities: number;
    areas: number;
    hostels: number;
  };
};

export type CityListItem = Omit<CitySeo, "counts">;

export type UniversityItem = {
  id: number;
  name: string;
  slug: string;
  coordinates: { lat: number; lng: number } | null;
};

export type AreaItem = { id: number; name: string; slug: string };

export type HostelListItem = {
  id: number;
  name: string;
  address: string;
  pricePerBed: number;
  availableBeds: number;
  rating: number;
  totalReviews: number;
  genderPolicy: string;
  isVerified: boolean;
  citySlug: string;
  image: string | null;
  coordinates: { lat: number; lng: number };
};

export const serverApi = {
  cities: (opts?: { includePlanned?: boolean; launchStatus?: string }) => {
    const params = new URLSearchParams();
    if (opts?.includePlanned) params.set("includePlanned", "true");
    if (opts?.launchStatus) params.set("launchStatus", opts.launchStatus);
    const qs = params.toString();
    return serverGet<CityListItem[]>(`/locations/cities${qs ? `?${qs}` : ""}`);
  },
  city: (slug: string) => serverGet<CitySeo>(`/locations/cities/${slug}`),
  universities: (slug: string) =>
    serverGet<UniversityItem[]>(`/locations/cities/${slug}/universities`),
  areas: (slug: string) => serverGet<AreaItem[]>(`/locations/cities/${slug}/areas`),
  hostels: (citySlug: string, limit = 12) => {
    const params = new URLSearchParams({
      citySlug,
      sort: "rating",
      limit: String(limit),
    });
    return serverGet<HostelListItem[]>(`/hostels?${params}`);
  },
};
