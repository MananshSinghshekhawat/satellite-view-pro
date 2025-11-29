import { Plus, Minus, Compass, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import L from 'leaflet';

interface MapControlsProps {
  map: L.Map | null;
}

const MapControls = ({ map }: MapControlsProps) => {
  const handleZoomIn = () => {
    map?.zoomIn();
  };

  const handleZoomOut = () => {
    map?.zoomOut();
  };

  const handleResetBearing = () => {
    // In a real implementation with bearing control
    map?.setView(map.getCenter(), map.getZoom(), { animate: true });
  };

  return (
    <>
      {/* Zoom Controls - Right Side */}
      <div className="absolute right-4 bottom-24 z-[1000] flex flex-col gap-2">
        <Button
          size="icon"
          variant="outline"
          onClick={handleZoomIn}
          className="bg-white hover:bg-muted shadow-lg border-border w-10 h-10"
          aria-label="Zoom in"
        >
          <Plus className="h-4 w-4" />
        </Button>
        
        <Button
          size="icon"
          variant="outline"
          onClick={handleZoomOut}
          className="bg-white hover:bg-muted shadow-lg border-border w-10 h-10"
          aria-label="Zoom out"
        >
          <Minus className="h-4 w-4" />
        </Button>
      </div>

      {/* Compass/Orientation Control - Top Right */}
      <div className="absolute right-4 top-4 z-[1000]">
        <Button
          size="icon"
          variant="outline"
          onClick={handleResetBearing}
          className="bg-white hover:bg-muted shadow-lg border-border w-12 h-12 rounded-full"
          aria-label="Reset orientation"
        >
          <Compass className="h-5 w-5 text-primary" />
        </Button>
      </div>

      {/* Chat/Help Button - Bottom Right */}
      <div className="absolute right-4 bottom-4 z-[1000]">
        <Button
          size="icon"
          className="bg-primary hover:bg-primary-hover shadow-lg w-12 h-12 rounded-full"
          aria-label="Help and support"
        >
          <MessageCircle className="h-5 w-5" />
        </Button>
      </div>
    </>
  );
};

export default MapControls;
