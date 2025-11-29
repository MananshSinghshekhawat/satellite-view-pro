import { useState } from 'react';
import AppSidebar from '@/components/layout/AppSidebar';
import AOIPanel from '@/components/aoi/AOIPanel';
import MapView from '@/components/map/MapView';
import MapControls from '@/components/map/MapControls';
import L from 'leaflet';

const Index = () => {
  const [map, setMap] = useState<L.Map | null>(null);

  const handleLocationSelect = (lat: number, lon: number) => {
    if (map) {
      map.setView([lat, lon], 14, { animate: true });
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden">
      {/* Left Sidebar */}
      <AppSidebar />

      {/* AOI Definition Panel */}
      <AOIPanel onLocationSelect={handleLocationSelect} />

      {/* Map View */}
      <main className="flex-1 relative">
        <MapView onMapReady={setMap} />
        <MapControls map={map} />
      </main>
    </div>
  );
};

export default Index;
