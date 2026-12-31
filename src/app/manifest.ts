import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ASKME Ghana",
    short_name: "ASKME",
    description:
      "Peer-to-peer learning platform, practice quizzes, and AI Classroom for UMaT students.",
    start_url: "/",
    display: "standalone",
    background_color: "#0022CC",
    theme_color: "#0022CC",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
