import { useEffect, useMemo, useRef, useState } from "react";
import {
  AttributionControl,
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  ZoomControl,
} from "react-leaflet";
import L from "leaflet";
import Supercluster from "supercluster";
import type { Water } from "@/data/types";
import { previewPathPrefix } from "@/lib/preview-path-prefix";
import "leaflet/dist/leaflet.css";

export type FlyTo = { id: string; lat: number; lng: number; zoom: number; token: number };

type Bounds = { west: number; south: number; east: number; north: number };

type Props = {
  waters: Water[];
  partyStatuses: Record<string, "live" | "upcoming">;
  selectedId: string | null;
  basemap: "chart" | "hills";
  flyTo: FlyTo | null;
  onSelect: (id: string) => void;
  onBounds: (bounds: Bounds) => void;
  onCentre: (centre: { lat: number; lng: number }) => void;
};

function tileRoot() {
  if (typeof window === "undefined") return "/api/map";
  const prefix = previewPathPrefix(window.location.hostname, window.location.pathname) ?? "";
  return `${prefix}/api/map`;
}

function dot(kind: "known" | "plain" | "unnamed" | "on" | "party-live" | "party-upcoming") {
  return L.divIcon({
    className: "tl-icon",
    html: `<span class="tl-dot" data-k="${kind}"></span>`,
    iconSize: kind === "plain" ? [14, 14] : [18, 18],
    iconAnchor: kind === "plain" ? [7, 7] : [9, 9],
  });
}

type PointProps = { id: string; known: number; unnamed: number; partyStatus?: "live" | "upcoming"; cluster?: boolean; cluster_id?: number; point_count?: number };

export function MapCanvas({ waters, partyStatuses, selectedId, basemap, flyTo, onSelect, onBounds, onCentre }: Props) {
  const known = useMemo(() => dot("known"), []);
  const plain = useMemo(() => dot("plain"), []);
  const unnamed = useMemo(() => dot("unnamed"), []);
  const on = useMemo(() => dot("on"), []);

  return (
    <MapContainer
      center={[54.55, -3.8]}
      zoom={6}
      minZoom={5}
      maxZoom={16}
      className="h-full w-full"
      zoomControl={false}
      attributionControl={false}
    >
      <TileLayer
        key={basemap}
        url={`${tileRoot()}/${basemap}/{z}/{x}/{y}`}
        attribution={
          basemap === "chart"
            ? "&copy; OpenStreetMap &copy; CARTO"
            : "Tiles &copy; Esri"
        }
      />
      <ZoomControl position="topright" />
      <AttributionControl position="bottomright" prefix={false} />
      <Clusters
        waters={waters}
        partyStatuses={partyStatuses}
        selectedId={selectedId}
        flyTo={flyTo}
        onSelect={onSelect}
        onBounds={onBounds}
        onCentre={onCentre}
        known={known}
        plain={plain}
        unnamed={unnamed}
        on={on}
      />
    </MapContainer>
  );
}

function Clusters({
  waters,
  partyStatuses,
  selectedId,
  flyTo,
  onSelect,
  onBounds,
  onCentre,
  known,
  plain,
  unnamed,
  on,
}: Omit<Props, "basemap"> & { known: L.DivIcon; plain: L.DivIcon; unnamed: L.DivIcon; on: L.DivIcon }) {
  const map = useMap();
  const seenFly = useRef<number | null>(null);
  const clusterIcons = useRef(new Map<number, L.DivIcon>());

  const index = useMemo(() => {
    const group = new Supercluster<PointProps>({ radius: 56, maxZoom: 14, minPoints: 3 });
    group.load(
      waters.map((water) => ({
        type: "Feature" as const,
        properties: { id: water.id, known: water.dossier ? 1 : 0, unnamed: !water.name.trim() || /^unnamed(?:\s|$)/i.test(water.name) ? 1 : 0, partyStatus: partyStatuses[water.id] },
        geometry: { type: "Point" as const, coordinates: [water.lng, water.lat] as [number, number] },
      })),
    );
    return group;
  }, [waters, partyStatuses]);

  const [clusters, setClusters] = useState<ReturnType<typeof index.getClusters>>([]);

  useEffect(() => {
    const emit = () => {
      const box = map.getBounds();
      onBounds({
        west: box.getWest(),
        south: box.getSouth(),
        east: box.getEast(),
        north: box.getNorth(),
      });
      const centre = map.getCenter();
      onCentre({ lat: centre.lat, lng: centre.lng });
      setClusters(
        index.getClusters(
          [box.getWest(), box.getSouth(), box.getEast(), box.getNorth()],
          Math.round(map.getZoom()),
        ),
      );
    };
    emit();
    map.on("moveend", emit);
    return () => {
      map.off("moveend", emit);
    };
  }, [index, map, onBounds, onCentre]);

  useEffect(() => {
    if (!flyTo || seenFly.current === flyTo.token) return;
    seenFly.current = flyTo.token;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) map.setView([flyTo.lat, flyTo.lng], flyTo.zoom);
    else map.flyTo([flyTo.lat, flyTo.lng], flyTo.zoom, { duration: 0.55 });
  }, [flyTo, map]);

  const selected = waters.find((water) => water.id === selectedId);

  return (
    <>
      {clusters.map((feature) => {
        const [lng, lat] = feature.geometry.coordinates;
        const props = feature.properties as PointProps;
        if (props.cluster && props.cluster_id != null) {
          const count = props.point_count ?? 0;
          const id = props.cluster_id;
          let icon = clusterIcons.current.get(count);
          if (!icon) {
            icon = L.divIcon({
              className: "tl-icon",
              html: `<span class="tl-cluster">${count}</span>`,
              iconSize: [36, 36],
              iconAnchor: [18, 18],
            });
            clusterIcons.current.set(count, icon);
          }
          return (
            <Marker
              key={`c${id}`}
              position={[lat, lng]}
              icon={icon}
              eventHandlers={{
                click: () => {
                  const zoom = Math.min(index.getClusterExpansionZoom(id), 16);
                  map.setView([lat, lng], zoom);
                },
              }}
            />
          );
        }
        if (props.id === selectedId) return null;
        return (
          <Marker
            key={props.id}
            position={[lat, lng]}
            icon={props.partyStatus === "live" ? dot("party-live") : props.partyStatus === "upcoming" ? dot("party-upcoming") : props.unnamed ? unnamed : props.known ? known : plain}
            eventHandlers={{ click: () => onSelect(props.id) }}
          />
        );
      })}
      {selected ? (
        <Marker
          position={[selected.lat, selected.lng]}
          icon={on}
          zIndexOffset={1000}
          eventHandlers={{ click: () => onSelect(selected.id) }}
        />
      ) : null}
    </>
  );
}
