import type { NextConfig } from "next";

const OPENMAIC_URL = (process.env.OPENMAIC_URL || "http://127.0.0.1:3001").trim().replace(/\/+$/, "");

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/ai-classroom",
        destination: `${OPENMAIC_URL}/`,
      },
      {
        source: "/ai-classroom/:path*",
        destination: `${OPENMAIC_URL}/:path*`,
      },
      {
        source: "/maic-assets/:path*",
        destination: `${OPENMAIC_URL}/maic-assets/:path*`,
      },
      {
        source: "/classroom",
        destination: `${OPENMAIC_URL}/classroom`,
      },
      {
        source: "/classroom/:path*",
        destination: `${OPENMAIC_URL}/classroom/:path*`,
      },
      {
        source: "/workspace",
        destination: `${OPENMAIC_URL}/workspace`,
      },
      {
        source: "/workspace/:path*",
        destination: `${OPENMAIC_URL}/workspace/:path*`,
      },
      {
        source: "/workbench",
        destination: `${OPENMAIC_URL}/workbench`,
      },
      {
        source: "/workbench/:path*",
        destination: `${OPENMAIC_URL}/workbench/:path*`,
      },
      {
        source: "/pbl-v3",
        destination: `${OPENMAIC_URL}/pbl-v3`,
      },
      {
        source: "/pbl-v3/:path*",
        destination: `${OPENMAIC_URL}/pbl-v3/:path*`,
      },
      {
        source: "/project-workspace",
        destination: `${OPENMAIC_URL}/project-workspace`,
      },
      {
        source: "/project-workspace/:path*",
        destination: `${OPENMAIC_URL}/project-workspace/:path*`,
      },
      {
        source: "/generation-preview",
        destination: `${OPENMAIC_URL}/generation-preview`,
      },
      {
        source: "/generation-preview/:path*",
        destination: `${OPENMAIC_URL}/generation-preview/:path*`,
      },
      {
        source: "/auth/:path*",
        destination: `${OPENMAIC_URL}/auth/:path*`,
      },
      {
        source: "/vendor/:path*",
        destination: `${OPENMAIC_URL}/vendor/:path*`,
      },
      {
        source: "/avatars/:path*",
        destination: `${OPENMAIC_URL}/avatars/:path*`,
      },
      {
        source: "/logos/:path*",
        destination: `${OPENMAIC_URL}/logos/:path*`,
      },
      {
        source: "/code-editor/:path*",
        destination: `${OPENMAIC_URL}/code-editor/:path*`,
      },
      {
        source: "/guide-course",
        destination: `${OPENMAIC_URL}/guide-course`,
      },
      {
        source: "/guide-course/:path*",
        destination: `${OPENMAIC_URL}/guide-course/:path*`,
      },
      {
        source: "/openmaic-mark.png",
        destination: `${OPENMAIC_URL}/openmaic-mark.png`,
      },
      {
        source: "/logo-horizontal.png",
        destination: `${OPENMAIC_URL}/logo-horizontal.png`,
      },
      {
        source: "/openmaic-share-logo.png",
        destination: `${OPENMAIC_URL}/openmaic-share-logo.png`,
      },
      {
        source: "/comfyui-workflow.json",
        destination: `${OPENMAIC_URL}/comfyui-workflow.json`,
      },
      {
        source: "/api/:path((?!auth$|auth/|book$|book/|apply$|apply/|contact$|contact/|tutors$|tutors/|quizzes$|quizzes/|admin$|admin/|generation-runs$|generate-classroom$).*)",
        destination: `${OPENMAIC_URL}/api/:path`,
      },
    ];
  },
};

export default nextConfig;
