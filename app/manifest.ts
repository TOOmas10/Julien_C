import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.title,
    short_name: "Julien C",
    description:
      "DJ Julien C, spécialiste des soirées événementielles : mariages, anniversaires, soirées privées.",
    start_url: "/",
    display: "standalone",
    background_color: "#0a0a14",
    theme_color: "#3b2fb5",
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
