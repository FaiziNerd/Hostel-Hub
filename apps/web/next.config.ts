import type { NextConfig } from "next";

interface RemotePattern {
  protocol: "http" | "https";
  hostname: string;
  port?: string;
}

function buildRemotePatterns(): RemotePattern[] {
  const patterns: RemotePattern[] = [
    // Local dev API
    { protocol: "http", hostname: "localhost", port: "3001" },
    { protocol: "https", hostname: "localhost" },
  ];

  // API host (e.g. api.hostelhub.pk)
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (apiUrl) {
    try {
      const url = new URL(apiUrl);
      if (url.hostname !== "localhost") {
        patterns.push({
          protocol: url.protocol.replace(":", "") as "http" | "https",
          hostname: url.hostname,
          ...(url.port ? { port: url.port } : {}),
        });
      }
    } catch (error) {
      console.warn(`Warning: NEXT_PUBLIC_API_URL is an invalid URL: ${apiUrl}`);
    }
  }

  // CDN host for R2/S3 images (e.g. images.hostelhub.pk)
  const cdnHost = process.env.NEXT_PUBLIC_CDN_HOST;
  if (cdnHost) {
    patterns.push({ protocol: "https", hostname: cdnHost });
  }

  return patterns;
}

const nextConfig: NextConfig = {
  images: {
    remotePatterns: buildRemotePatterns(),
  },
};

export default nextConfig;

