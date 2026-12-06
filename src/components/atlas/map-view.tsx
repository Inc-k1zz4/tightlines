import { useEffect, useState } from "react";
import type { ComponentType } from "react";
import type { FlyTo } from "./map-canvas";
import type { Water } from "@/data/types";

type Bounds = { west: number; south: number; east: number; north: number };

export type AtlasMapProps = {
  waters: Water[];
  partyStatuses: Record<string, "live" | "upcoming">;
  selectedId: string | null;
  basemap: "chart" | "hills";
  flyTo: FlyTo | null;
  onSelect: (id: string) => void;
  onBounds: (bounds: Bounds) => void;
  onCentre: (centre: { lat: number; lng: number }) => void;
};

export function AtlasMap(props: AtlasMapProps) {
  const [Canvas, setCanvas] = useState<ComponentType<AtlasMapProps> | null>(null);

  useEffect(() => {
    let live = true;
    import("./map-canvas").then((mod) => {
      if (live) setCanvas(() => mod.MapCanvas);
    });
    return () => {
      live = false;
    };
  }, []);

  if (!Canvas) {
    return (
      <div className="grid h-full place-items-center bg-[#d7ddd4] text-sm text-muted-foreground">
        Loading the chart…
      </div>
    );
  }

  return <Canvas {...props} />;
}
