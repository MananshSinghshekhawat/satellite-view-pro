import { useState, useRef } from 'react';
import { Search, Upload, ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { geocodeLocation } from '@/lib/geocoding';

interface AOIPanelProps {
  onLocationSelect?: (lat: number, lon: number) => void;
}

const AOIPanel = ({ onLocationSelect }: AOIPanelProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      const result = await geocodeLocation(searchQuery);
      if (result) {
        onLocationSelect?.(result.lat, result.lon);
        toast({
          title: 'Location found',
          description: `Navigated to ${result.display_name}`,
        });
      } else {
        toast({
          title: 'Location not found',
          description: 'Please try a different search term.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Search failed',
        description: 'An error occurred while searching.',
        variant: 'destructive',
      });
    } finally {
      setIsSearching(false);
    }
  };

  const handleFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // In a real implementation, parse GeoJSON/Shapefile here
      toast({
        title: 'File selected',
        description: `${file.name} - File parsing would be implemented here`,
      });
    }
  };

  return (
    <div className="w-96 bg-panel border-r border-border flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-border">
        <Button
          variant="ghost"
          size="icon"
          className="mb-4 -ml-2 text-muted-foreground hover:text-foreground"
          aria-label="Go back"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        
        <h1 className="text-2xl font-semibold text-primary mb-2">
          Define Area of Interest
        </h1>
        
        <p className="text-sm text-foreground/80 leading-relaxed">
          Define the area(s) where you will apply your object count & detection model
        </p>
      </div>

      {/* Options Section */}
      <div className="p-6 flex-1">
        <h2 className="text-sm font-medium text-foreground mb-4">Options:</h2>
        
        {/* Search Input */}
        <form onSubmit={handleSearch} className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search for a city, town... or draw area on map"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              disabled={isSearching}
              className="pl-10 bg-white border-border focus:ring-primary text-sm h-12"
            />
          </div>
        </form>

        {/* Upload Button */}
        <Button
          variant="outline"
          onClick={handleFileUpload}
          className="w-full justify-start text-muted-foreground hover:text-foreground hover:bg-muted border-border h-12"
        >
          <Upload className="h-4 w-4 mr-2" />
          Uploading a shape file
        </Button>
        
        <input
          ref={fileInputRef}
          type="file"
          accept=".geojson,.json,.shp,.zip"
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Additional Info */}
        <div className="mt-6 p-4 bg-muted/30 rounded-lg">
          <p className="text-xs text-muted-foreground leading-relaxed">
            <strong className="text-foreground">Tip:</strong> Use the drawing tools on the map to manually define your area of interest, or search for a location to zoom to it.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AOIPanel;
