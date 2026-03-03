import React, { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";

const API_BASE_URL = "http://localhost:8000";

// Ensure default Leaflet marker icons render correctly in many bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

export default function MapComponent({ riskThreshold, onSummaryChange }) {
  const [poles, setPoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPoles() {
      try {
        setLoading(true);
        setError(null);

        const url = new URL("/poles", API_BASE_URL);
        url.searchParams.set("risk_threshold", riskThreshold.toString());
        url.searchParams.set("limit", "1000");

        const response = await fetch(url.toString(), {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`API responded with ${response.status}`);
        }

        const data = await response.json();
        const polesData = data || [];
        setPoles(polesData);

        if (onSummaryChange) {
          const total = polesData.length;
          const countsByLevel = polesData.reduce(
            (acc, pole) => {
              const level = pole.risk_level || "Unknown";
              acc[level] = (acc[level] || 0) + 1;
              return acc;
            },
            {}
          );

          onSummaryChange({
            total,
            countsByLevel,
          });
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("Unable to load poles. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    }

    loadPoles();

    return () => controller.abort();
  }, [riskThreshold]);

  const center = useMemo(() => [37.8, -96], []);

  return (
    <div className="map-wrapper">
      <MapContainer
        center={center}
        zoom={4}
        className="map-container"
        minZoom={3}
        maxZoom={18}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        {poles.map((pole) => (
          <Marker
            key={pole.Pole_ID}
            position={[pole.latitude, pole.longitude]}
          >
            <Popup>
              <div className="popup-content">
                <div className="popup-title">Pole {pole.Pole_ID}</div>
                <div className="popup-row">
                  <span>Risk score:</span>
                  <span>{pole.risk_score_80?.toFixed(3)}</span>
                </div>
                <div className="popup-row">
                  <span>Percentile:</span>
                  <span>
                    {(pole.risk_percentile_80 * 100).toFixed(1)}
                    <span>%</span>
                  </span>
                </div>
                <div className="popup-row">
                  <span>Risk level:</span>
                  <span className="badge">{pole.risk_level}</span>
                </div>
                <div className="popup-row subtle">
                  <span>Location:</span>
                  <span>
                    {pole.county}, {pole.state}
                  </span>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      <div className="map-status-bar">
        {loading && <span>Loading poles…</span>}
        {!loading && !!error && <span className="status-error">{error}</span>}
        {!loading && !error && (
          <span>
            Showing <strong>{poles.length}</strong> poles matching the current
            filter.
          </span>
        )}
      </div>
    </div>
  );
}