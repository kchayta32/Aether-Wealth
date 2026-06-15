import React from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { divIcon } from "leaflet";
import type { MapCountryInsight } from "../api";
import { Globe } from "lucide-react";
import "leaflet/dist/leaflet.css";

interface MapDashboardProps {
  mapData: MapCountryInsight[];
  selectedCountry: string;
  onSelectCountry: (country: string) => void;
  loading: boolean;
}

export const MapDashboard: React.FC<MapDashboardProps> = ({
  mapData,
  selectedCountry,
  onSelectCountry,
  loading
}) => {
  
  // Custom glowing leaflet marker representing sentiment, scaled if selected
  const getCustomMarkerIcon = (label: string, country: string) => {
    const cleanLabel = label.toLowerCase();
    const isSelected = country === selectedCountry;
    return divIcon({
      className: `sentiment-marker sentiment-marker-${cleanLabel} ${isSelected ? "sentiment-marker-selected" : ""}`,
      iconSize: isSelected ? [24, 24] : [20, 20],
      iconAnchor: isSelected ? [12, 12] : [10, 10],
      popupAnchor: [0, -10]
    });
  };

  return (
    <div className="glass-panel" style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div className="panel-header">
        <div className="panel-title">
          <Globe size={20} />
          <span>Geospatial Market Sentiment Map</span>
        </div>
        {loading && <div className="loading-spinner" style={{ width: "20px", height: "20px" }}></div>}
      </div>
      <div className="panel-content" style={{ flexGrow: 1, padding: "16px", display: "flex", flexDirection: "column" }}>
        <div className="info-alert">
          Click any pulsing node on the map to trigger **Sub-Agent 1 (News Sentiment Analysis)** and **Sub-Agent 2 (Market Predictor)** for that region. Node colors indicate bullish (green), bearish (red), or neutral (blue) sentiments.
        </div>
        
        <div className="map-container-wrapper" style={{ flexGrow: 1, minHeight: "380px" }}>
          <MapContainer 
            center={[20, 0]} 
            zoom={2} 
            scrollWheelZoom={true}
            style={{ width: "100%", height: "100%" }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
            
            {mapData.map((node) => (
              <Marker
                key={node.country}
                position={node.coordinates}
                icon={getCustomMarkerIcon(node.sentiment_label, node.country)}
                eventHandlers={{
                  click: () => onSelectCountry(node.country)
                }}
              >
                <Popup>
                  <div style={{ minWidth: "180px" }}>
                    <div className="popup-title">
                      <span>{node.country_name}</span>
                      <span className={`badge badge-${node.sentiment_label.toLowerCase()}`}>
                        {node.sentiment_label}
                      </span>
                    </div>
                    <div className="popup-details">
                      Average Sentiment: <strong>{node.average_sentiment > 0 ? "+" : ""}{node.average_sentiment}</strong><br/>
                      Index Ticker: <code>{node.country === "US" ? "^GSPC" : node.country === "UK" ? "^FTSE" : node.country === "Germany" ? "^GDAXI" : "Local Index"}</code>
                    </div>
                    <button 
                      className="popup-btn" 
                      onClick={() => onSelectCountry(node.country)}
                    >
                      Analyze Market Trend
                    </button>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
    </div>
  );
};
