import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
import 'leaflet-draw';
import { useAOIStore } from '@/store/aoiStore';

interface MapViewProps {
  onMapReady?: (map: L.Map) => void;
}

const MapView = ({ onMapReady }: MapViewProps) => {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const drawnItemsRef = useRef<L.FeatureGroup>(new L.FeatureGroup());
  const { addArea, loadPersistedAreas } = useAOIStore();

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Initialize map centered on NRW, Germany
    const map = L.map(mapContainerRef.current, {
      center: [51.4332, 7.6616], // Dortmund, NRW
      zoom: 13,
      zoomControl: false, // We'll add custom controls
      attributionControl: true,
    });

    mapRef.current = map;

    // Add WMS layer from NRW
    const wmsLayer = L.tileLayer.wms('https://www.wms.nrw.de/geobasis/wms_nw_dop', {
      layers: 'nw_dop_rgb',
      format: 'image/png',
      transparent: true,
      attribution: '&copy; <a href="https://www.bezreg-koeln.nrw.de/geobasis-nrw">Geobasis NRW</a>',
      maxZoom: 20,
    });

    wmsLayer.addTo(map);

    // Add drawn items layer
    const drawnItems = drawnItemsRef.current;
    map.addLayer(drawnItems);

    // Initialize drawing controls
    const drawControl = new L.Control.Draw({
      position: 'topright',
      draw: {
        polygon: {
          allowIntersection: false,
          showArea: true,
          shapeOptions: {
            color: '#f97316',
            fillColor: '#f97316',
            fillOpacity: 0.2,
            weight: 2,
          },
        },
        rectangle: {
          shapeOptions: {
            color: '#f97316',
            fillColor: '#f97316',
            fillOpacity: 0.2,
            weight: 2,
          },
        },
        circle: false,
        circlemarker: false,
        marker: {
          icon: L.icon({
            iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
            iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
            shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
          }),
        },
        polyline: {
          shapeOptions: {
            color: '#f97316',
            weight: 3,
          },
        },
      },
      edit: {
        featureGroup: drawnItems,
        remove: true,
      },
    });

    map.addControl(drawControl);

    // Handle drawing events
    map.on(L.Draw.Event.CREATED, (event: any) => {
      const layer = event.layer;
      const type = event.layerType;
      
      drawnItems.addLayer(layer);
      
      // Store the drawn area
      const geoJSON = layer.toGeoJSON();
      addArea({
        id: Date.now().toString(),
        type,
        geoJSON,
        layer: layer.toGeoJSON(),
      });
    });

    map.on(L.Draw.Event.DELETED, (event: any) => {
      const layers = event.layers;
      layers.eachLayer((layer: any) => {
        // Remove from store (simplified - in production would need proper ID tracking)
        console.log('Layer deleted:', layer);
      });
    });

    // Load persisted areas
    loadPersistedAreas(map, drawnItems);

    // Notify parent
    onMapReady?.(map);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainerRef} className="absolute inset-0 z-0" />
    </div>
  );
};

export default MapView;
