import { createFileRoute } from "@tanstack/react-router";

function coord(value: string, max: number) {
  if (!/^\d{1,7}$/.test(value)) return null;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0 || n > max) return null;
  return n;
}

function upstream(style: string, z: number, x: number, y: number) {
  if (style === "chart") {
    return `https://basemaps.cartocdn.com/rastertiles/voyager/${z}/${x}/${y}.png`;
  }
  if (style === "hills") {
    return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/${z}/${y}/${x}`;
  }
  return null;
}

export const Route = createFileRoute("/api/map/$style/$z/$x/$y")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const z = coord(params.z, 16);
        if (z == null) return new Response("Bad tile", { status: 400 });
        const limit = 2 ** z - 1;
        const x = coord(params.x, limit);
        const y = coord(params.y, limit);
        const url = x != null && y != null ? upstream(params.style, z, x, y) : null;
        if (!url) return new Response("Bad tile", { status: 400 });

        try {
          const res = await fetch(url, {
            headers: { Accept: "image/png,image/jpeg,image/*", "User-Agent": "Tightlines/1.0" },
            signal: AbortSignal.timeout(8000),
          });
          if (!res.ok || !res.body) return new Response("Tile unavailable", { status: 502 });
          const type = res.headers.get("content-type") || "image/png";
          if (!type.startsWith("image/")) return new Response("Tile unavailable", { status: 502 });
          return new Response(res.body, {
            headers: {
              "Content-Type": type,
              "Cache-Control": "public, max-age=604800",
            },
          });
        } catch {
          return new Response("Tile unavailable", { status: 502 });
        }
      },
    },
  },
});
