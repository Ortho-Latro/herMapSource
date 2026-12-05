import L from 'leaflet';
import { useEffect, useRef } from 'react';
import type { ServiceLocation } from '../../types';

interface SafetyMapProps {
  locations: ServiceLocation[];
  selectedId?: string | null;
  onSelectLocation?: (location: ServiceLocation) => void;
  heightClass?: string;
}

const CATEGORY_COLORS: Record<string, string> = {
  hospitals: '#dc2626',
  healthcare: '#059669',
  legal: '#2563eb',
  psychological: '#7546A5',
  'womens-org': '#542C78',
  emergency: '#d97706',
};

export function SafetyMap({
  locations,
  selectedId,
  onSelectLocation,
  heightClass = 'h-[420px]',
}: SafetyMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [9.0192, 38.7525], // Addis Ababa, Ethiopia
      zoom: 6,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();
    if (locations.length === 0) return;

    const bounds = L.latLngBounds([]);

    locations.forEach((loc) => {
      const color = CATEGORY_COLORS[loc.category.slug] || '#7546A5';
      const isSelected = loc.id === selectedId;

      const marker = L.circleMarker([loc.latitude, loc.longitude], {
        radius: isSelected ? 12 : 9,
        fillColor: color,
        color: '#ffffff',
        weight: isSelected ? 3 : 2,
        opacity: 1,
        fillOpacity: 0.92,
      });

      const popupHtml = `
        <div style="min-width:200px;font-family:Inter,sans-serif;">
          <div style="font-size:11px;font-weight:700;color:${color};text-transform:uppercase;margin-bottom:2px;">
            ${loc.category.nameEn}
          </div>
          <div style="font-size:13px;font-weight:700;color:#24202B;margin-bottom:4px;">
            ${loc.name}
          </div>
          <div style="font-size:12px;color:#4b5563;margin-bottom:4px;">
            ${loc.address} (${loc.city})
          </div>
          <div style="font-size:12px;color:#542C78;font-weight:600;">
            ${loc.phone}
          </div>
          ${loc.operatingHours ? `<div style="font-size:11px;color:#6b7280;margin-top:2px;">Hours: ${loc.operatingHours}</div>` : ''}
        </div>
      `;

      marker.bindPopup(popupHtml);
      marker.on('click', () => {
        onSelectLocation?.(loc);
      });
      marker.addTo(group);
      bounds.extend([loc.latitude, loc.longitude]);

      if (isSelected) {
        map.setView([loc.latitude, loc.longitude], 13, { animate: true });
        marker.openPopup();
      }
    });

    if (!selectedId && bounds.isValid()) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 12 });
    }
  }, [locations, selectedId, onSelectLocation]);

  return (
    <div
      ref={containerRef}
      className={`w-full ${heightClass} rounded-2xl border border-purple-200/80 shadow-card overflow-hidden bg-purple-50`}
    />
  );
}
