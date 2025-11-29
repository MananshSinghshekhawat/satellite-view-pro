import { create } from 'zustand';
import L from 'leaflet';

export interface AOIArea {
  id: string;
  type: string;
  geoJSON: any;
  layer: any;
  name?: string;
  createdAt?: string;
}

interface AOIStore {
  areas: AOIArea[];
  selectedAreaId: string | null;
  addArea: (area: AOIArea) => void;
  removeArea: (id: string) => void;
  selectArea: (id: string | null) => void;
  loadPersistedAreas: (map: L.Map, drawnItems: L.FeatureGroup) => void;
  clearAllAreas: () => void;
}

const STORAGE_KEY = 'aoi_areas';

export const useAOIStore = create<AOIStore>((set, get) => ({
  areas: [],
  selectedAreaId: null,

  addArea: (area) => {
    const newArea = {
      ...area,
      createdAt: new Date().toISOString(),
    };
    
    set((state) => ({
      areas: [...state.areas, newArea],
    }));

    // Persist to localStorage
    const areas = [...get().areas, newArea];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(areas));
  },

  removeArea: (id) => {
    set((state) => ({
      areas: state.areas.filter((a) => a.id !== id),
      selectedAreaId: state.selectedAreaId === id ? null : state.selectedAreaId,
    }));

    // Update localStorage
    const areas = get().areas.filter((a) => a.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(areas));
  },

  selectArea: (id) => {
    set({ selectedAreaId: id });
  },

  loadPersistedAreas: (map: L.Map, drawnItems: L.FeatureGroup) => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return;

      const areas: AOIArea[] = JSON.parse(stored);
      
      // Add layers to map
      areas.forEach((area) => {
        if (area.geoJSON) {
          const layer = L.geoJSON(area.geoJSON, {
            style: {
              color: '#f97316',
              fillColor: '#f97316',
              fillOpacity: 0.2,
              weight: 2,
            },
          });
          
          drawnItems.addLayer(layer as any);
        }
      });

      set({ areas });
    } catch (error) {
      console.error('Failed to load persisted areas:', error);
    }
  },

  clearAllAreas: () => {
    set({ areas: [], selectedAreaId: null });
    localStorage.removeItem(STORAGE_KEY);
  },
}));
