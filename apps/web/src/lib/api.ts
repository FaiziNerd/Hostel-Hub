const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api/v1";

export type ApiSuccess<T> = {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json?.error?.message ?? "Request failed");
  }
  return json.data as T;
}

export type City = {
  id: number;
  name: string;
  slug: string;
  launchStatus: string;
  center: { lat: number; lng: number };
};

export type HostelCard = {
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
  distanceKm?: number;
  amenityNames?: string[];
};

export type HostelDetail = Omit<HostelCard, "amenityNames" | "citySlug"> & {
  description: string | null;
  phone: string;
  whatsapp: string | null;
  pricing: { perBed: number; currency: string };
  capacity: { total: number; available: number };
  checkIn: string;
  checkOut: string;
  city: { id: number; name: string; slug: string };
  citySlug?: string;
  images: Array<{ url: string; alt: string | null; isPrimary: boolean }>;
  amenities: Array<{ id: number; name: string; icon: string | null }>;
  universities: Array<{ id: number; name: string; slug: string }>;
  reviews: Array<{ rating: number; comment: string | null; author: string; date: string }>;
  owner: { name: string; phone: string };
};

export const api = {
  cities: () => request<City[]>("/locations/cities"),
  universities: (citySlug: string) =>
    request<Array<{ id: number; name: string; slug: string }>>(
      `/locations/cities/${citySlug}/universities`,
    ),
  nearby: (params: URLSearchParams) => request<HostelCard[]>(`/hostels/nearby?${params}`),
  search: (params: URLSearchParams) => request<HostelCard[]>(`/hostels?${params}`),
  hostel: (id: number) => request<HostelDetail>(`/hostels/${id}`),
  inquiry: (id: number, body: { channel: string; sessionId: string }) =>
    request<{ id: number }>(`/hostels/${id}/inquiries`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  report: (id: number, body: { reason: string; note?: string; sessionId: string }) =>
    request<{ id: number }>(`/hostels/${id}/reports`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
};

export function getSessionId() {
  if (typeof window === "undefined") return "server";
  const key = "hh_session";
  let id = localStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(key, id);
  }
  return id;
}
