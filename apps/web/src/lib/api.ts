import {
  clearAuthSession,
  getAccessToken,
  getAuthSession,
  setAuthSession,
  type AuthOwner,
  type AuthSession,
} from "./auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api/v1";

/** Resolve relative `/uploads/...` paths against the API origin. */
export function mediaUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (/unsplash\.com|picsum\.photos|placehold\.co|loremflickr/i.test(url)) return null;
  if (/^https?:\/\//i.test(url)) return url;
  const origin = API_URL.replace(/\/api\/v1\/?$/, "");
  return `${origin}${url.startsWith("/") ? url : `/${url}`}`;
}

export type ApiSuccess<T> = {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
};

let refreshPromise: Promise<AuthSession> | null = null;

async function refreshSession(): Promise<AuthSession> {
  const session = getAuthSession();
  if (!session?.refreshToken) throw new Error("Not signed in");
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: session.refreshToken }),
      cache: "no-store",
    })
      .then(async (res) => {
        const json = (await res.json()) as {
          success?: boolean;
          data?: AuthSession;
          error?: { message?: string };
        };
        if (!res.ok || !json.data) {
          throw new Error(json.error?.message ?? "Session expired");
        }
        setAuthSession(json.data);
        return json.data;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

async function request<T>(
  path: string,
  init?: RequestInit & { auth?: boolean; retried?: boolean },
): Promise<T> {
  const headers: Record<string, string> = {
    ...(init?.headers as Record<string, string> | undefined),
  };

  const isFormData = typeof FormData !== "undefined" && init?.body instanceof FormData;
  if (!isFormData && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  if (init?.auth) {
    const token = getAccessToken();
    if (!token) throw new Error("Not signed in");
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  let json: {
    success?: boolean;
    data?: T;
    error?: { message?: string };
    message?: string;
  } = {};
  try {
    json = await res.json();
  } catch {
    /* non-JSON body */
  }

  if (!res.ok || json.success === false) {
    if (res.status === 401 && init?.auth && !init.retried) {
      try {
        const session = await refreshSession();
        return request<T>(path, { ...init, retried: true, headers: {
          ...(init.headers as Record<string, string> | undefined),
          Authorization: `Bearer ${session.accessToken}`,
        } });
      } catch {
        clearAuthSession();
      }
    }
    if (res.status === 429) {
      throw new Error("Too many requests — wait a moment and try again");
    }
    throw new Error(json?.error?.message ?? json?.message ?? "Request failed");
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
  isFeatured?: boolean;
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

export type OwnerHostel = {
  id: number;
  name: string;
  rating: number;
  availableBeds: number;
  isVerified: boolean;
  isActive: boolean;
  inquiries: number;
  views: number;
};

export type OwnerHostelDetail = {
  id: number;
  name: string;
  description: string | null;
  address: string;
  phone: string;
  whatsapp: string | null;
  pricePerBed: number;
  totalBeds: number;
  availableBeds: number;
  genderPolicy: string;
  checkInTime: string;
  checkOutTime: string;
  isVerified: boolean;
  isActive: boolean;
  coordinates: { lat: number; lng: number };
  city: { id: number; name: string; slug: string };
  areaId: number | null;
  amenityIds: number[];
  universityIds: number[];
  images: HostelImage[];
};

export type HostelImage = {
  id: number;
  url: string;
  altText: string | null;
  isPrimary: boolean;
  orderIndex: number;
};

export type AdminHostel = {
  id: number;
  name: string;
  address: string;
  phone: string;
  pricePerBed: number;
  genderPolicy: string;
  isVerified: boolean;
  isActive: boolean;
  isFeatured: boolean;
  city: { id: number; name: string; slug: string };
  owner: { id: number; name: string; phone: string; email: string };
  imageCount: number;
  reportCount: number;
  createdAt: string;
};

export type AdminReport = {
  id: number;
  reason: string;
  note: string | null;
  status: string;
  createdAt: string;
  hostel: { id: number; name: string; cityId: number; isActive: boolean };
};

export type AdminReview = {
  id: number;
  rating: number;
  comment: string | null;
  authorName: string;
  authorEmail: string;
  isApproved: boolean;
  createdAt: string;
  hostel: { id: number; name: string; cityId: number };
};

export type AdminModerator = {
  ownerId: number;
  name: string;
  email: string;
  cities: Array<{ id: number; name: string; slug: string }>;
};

export const api = {
  cities: (opts?: { includePlanned?: boolean }) => {
    const params = new URLSearchParams();
    if (opts?.includePlanned) params.set("includePlanned", "true");
    const qs = params.toString();
    return request<City[]>(`/locations/cities${qs ? `?${qs}` : ""}`);
  },
  universities: (citySlug: string) =>
    request<Array<{ id: number; name: string; slug: string }>>(
      `/locations/cities/${citySlug}/universities`,
    ),
  areas: (citySlug: string) =>
    request<Array<{ id: number; name: string; slug: string }>>(
      `/locations/cities/${citySlug}/areas`,
    ),
  amenities: () =>
    request<Array<{ id: number; name: string; iconKey: string | null }>>("/locations/amenities"),
  nearby: (params: URLSearchParams) => request<HostelCard[]>(`/hostels/nearby?${params}`),
  search: (params: URLSearchParams) => request<HostelCard[]>(`/hostels?${params}`),
  hostel: (id: number) =>
    request<HostelDetail>(`/hostels/${id}`, {
      headers: { "x-session-id": getSessionId() },
    }),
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
  review: (
    id: number,
    body: { rating: number; comment?: string; authorName: string; authorEmail: string },
  ) =>
    request<{ id: number; status: "pending" }>(`/hostels/${id}/reviews`, {
      method: "POST",
      body: JSON.stringify(body),
    }),

  register: (body: { email: string; password: string; name: string; phone: string }) =>
    request<AuthOwner>("/auth/owner/register", { method: "POST", body: JSON.stringify(body) }),

  login: async (body: { email: string; password: string }) => {
    const data = await request<AuthSession>("/auth/owner/login", {
      method: "POST",
      body: JSON.stringify(body),
    });
    setAuthSession(data);
    return data;
  },

  ownerHostels: () => request<OwnerHostel[]>("/owner/hostels", { auth: true }),

  ownerHostel: (id: number) => request<OwnerHostelDetail>(`/owner/hostels/${id}`, { auth: true }),

  createHostel: (body: Record<string, unknown>) =>
    request<{ id: number; name: string }>("/owner/hostels", {
      method: "POST",
      body: JSON.stringify(body),
      auth: true,
    }),

  updateHostel: (id: number, body: Record<string, unknown>) =>
    request<{ id: number; name: string }>(`/owner/hostels/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
      auth: true,
    }),

  uploadHostelImages: (id: number, files: File[], altText?: string) => {
    const form = new FormData();
    files.forEach((file) => form.append("images", file));
    if (altText) form.append("altText", altText);
    return request<HostelImage[]>(`/owner/hostels/${id}/images`, {
      method: "POST",
      body: form,
      auth: true,
    });
  },

  uploadHostelImage: async (id: number, file: File) => {
    const images = await api.uploadHostelImages(id, [file]);
    return images.find((image) => image.url.includes(file.name)) ?? images.at(-1)!;
  },

  hostelImages: (id: number) =>
    request<HostelImage[]>(`/owner/hostels/${id}/images`, { auth: true }),

  reorderHostelImages: (id: number, imageIds: number[]) =>
    request<HostelImage[]>(`/owner/hostels/${id}/images/reorder`, {
      method: "PATCH",
      body: JSON.stringify({ imageIds }),
      auth: true,
    }),

  setPrimaryHostelImage: (id: number, imageId: number) =>
    request<HostelImage[]>(`/owner/hostels/${id}/images/${imageId}/primary`, {
      method: "POST",
      body: JSON.stringify({}),
      auth: true,
    }),

  updateHostelImage: (id: number, imageId: number, altText: string | null) =>
    request<HostelImage[]>(`/owner/hostels/${id}/images/${imageId}`, {
      method: "PATCH",
      body: JSON.stringify({ altText }),
      auth: true,
    }),

  deleteHostelImage: (id: number, imageId: number) =>
    request<HostelImage[]>(`/owner/hostels/${id}/images/${imageId}`, {
      method: "DELETE",
      auth: true,
    }),

  adminHostels: (params?: URLSearchParams) =>
    request<AdminHostel[]>(`/admin/hostels${params ? `?${params}` : ""}`, { auth: true }),

  adminReports: () => request<AdminReport[]>("/admin/reports", { auth: true }),
  adminReviews: () => request<AdminReview[]>("/admin/reviews", { auth: true }),
  moderateReview: (id: number, isApproved: boolean) =>
    request<{ id: number; isApproved: boolean }>(`/admin/reviews/${id}/moderate`, {
      method: "POST",
      body: JSON.stringify({ isApproved }),
      auth: true,
    }),

  verifyHostel: (id: number, verified: boolean) =>
    request<{ id: number; isVerified: boolean }>(`/admin/hostels/${id}/verify`, {
      method: "POST",
      body: JSON.stringify({ verified }),
      auth: true,
    }),

  featureHostel: (id: number, featured: boolean) =>
    request<{ id: number; isFeatured: boolean }>(`/admin/hostels/${id}/feature`, {
      method: "POST",
      body: JSON.stringify({ featured }),
      auth: true,
    }),

  resolveReport: (id: number, status: "resolved" | "dismissed", unpublish?: boolean) =>
    request<{ id: number; status: string }>(`/admin/reports/${id}/resolve`, {
      method: "POST",
      body: JSON.stringify({ status, unpublish }),
      auth: true,
    }),

  adminModerators: () => request<AdminModerator[]>("/admin/moderators", { auth: true }),

  assignModerator: (ownerEmail: string, cityIds: number[]) =>
    request<{ id: number; name: string; email: string; cityIds: number[] }>("/admin/moderators", {
      method: "POST",
      body: JSON.stringify({ ownerEmail, cityIds }),
      auth: true,
    }),

  removeModerator: (ownerId: number) =>
    request<{ id: number; role: string }>(`/admin/moderators/${ownerId}`, {
      method: "DELETE",
      auth: true,
    }),
};

export function getSessionId() {
  if (typeof window === "undefined") return "server";
  const key = "hh_session";
  try {
    let id = localStorage.getItem(key);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(key, id);
    }
    return id;
  } catch {
    return "server";
  }
}
