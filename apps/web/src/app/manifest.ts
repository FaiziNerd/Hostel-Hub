import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Hostel Hub",
    short_name: "Hostel Hub",
    description: "Find student hostels in Pakistan",
    start_url: "/",
    display: "standalone",
    background_color: "#f0f6f2",
    theme_color: "#f0f6f2",
    lang: "en",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
