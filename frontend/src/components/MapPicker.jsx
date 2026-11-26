import { CircleMarker, MapContainer, Polyline, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { useEffect } from 'react';

function MapClickHandler({ onMapClick }) {
  useMapEvents({ click: (event) => onMapClick(event.latlng) });
  return null;
}

function MapCenter({ point }) {
  const map = useMap();
  useEffect(() => {
    if (point) map.flyTo([point.lat, point.lng], Math.max(map.getZoom(), 12), { duration: 0.6 });
  }, [point?.lat, point?.lng, map]);
  return null;
}

export default function MapPicker({ pickup, drop, route = [], activeTarget = 'pickup', onMapClick }) {
  const centerPoint = activeTarget === 'drop' ? (drop || pickup) : (pickup || drop);
  const center = centerPoint ? [centerPoint.lat, centerPoint.lng] : [20.5937, 78.9629];
  const routePositions = route.map((point) => [point.lat, point.lng]);
  return (
    <div className="map-frame overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
      <MapContainer center={center} zoom={centerPoint ? 12 : 5} scrollWheelZoom className="h-[390px] w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapClickHandler onMapClick={onMapClick} />
        <MapCenter point={centerPoint} />
        {pickup && <CircleMarker center={[pickup.lat, pickup.lng]} radius={9} pathOptions={{ color: '#ffffff', weight: 3, fillColor: '#2563eb', fillOpacity: 1 }} />}
        {drop && <CircleMarker center={[drop.lat, drop.lng]} radius={9} pathOptions={{ color: '#ffffff', weight: 3, fillColor: '#f97316', fillOpacity: 1 }} />}
        {routePositions.length > 1 && <Polyline positions={routePositions} pathOptions={{ color: '#2563eb', weight: 5, opacity: 0.8 }} />}
      </MapContainer>
    </div>
  );
}
