import React, { useState } from "react";
import MapComponent from "../components/MapComponent";
import PredictionForm from "../components/PredictionForm";
import "../styles/Dashboard.css";

export default function Dashboard() {
  const [riskThreshold, setRiskThreshold] = useState(0.0);
  const [summary, setSummary] = useState({ total: 0, countsByLevel: {} });

  const handleThresholdChange = (e) => {
    setRiskThreshold(parseFloat(e.target.value));
  };

  return (
    <div className="dashboard-root">
      <header className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Pole Risk Intelligence</h1>
          <p className="dashboard-subtitle">
            Monitor and explore high‑risk poles across your network with a
            clean, geospatial view.
          </p>
        </div>
        <div className="dashboard-badge">· Operational</div>
      </header>

      <section className="dashboard-controls">
        <div className="control-group">
          <label htmlFor="risk-threshold" className="control-label">
            Risk percentile threshold
          </label>
          <div className="slider-row">
            <input
              id="risk-threshold"
              type="range"
              min="0.0"
              max="1.0"
              step="0.01"
              value={riskThreshold}
              onChange={handleThresholdChange}
              className="slider"
            />
            <span className="slider-value">
              {riskThreshold === 0
                ? "All poles"
                : `${(riskThreshold * 100).toFixed(0)}th percentile`}
            </span>
          </div>
          <p className="control-help">
            Increase the threshold to focus only on the highest‑risk poles.
          </p>
        </div>

        <div className="summary-cards">
          <div className="summary-card">
            <span className="summary-label">Current filter</span>
            <span className="summary-value">
              {riskThreshold === 0
                ? "No percentile filter (all poles)"
                : `≥ ${(riskThreshold * 100).toFixed(0)}th percentile`}
            </span>
          </div>
          <div className="summary-card">
            <span className="summary-label">Data source</span>
            <span className="summary-value">Pole Risk API</span>
          </div>
        </div>
      </section>

      <section className="dashboard-main">
        <div className="panel panel-map">
          <div className="panel-header">
            <h2>Risk map</h2>
            <span className="panel-meta">
              Zoom and click markers to inspect individual poles.
            </span>
          </div>
          <MapComponent
            riskThreshold={riskThreshold}
            onSummaryChange={setSummary}
          />
        </div>
        <aside className="panel panel-legend">
          <div className="panel-header">
            <h2>Legend & context</h2>
          </div>
          <ul className="legend-list">
            <li>
              <span className="legend-dot legend-high" />
              <div>
                <div className="legend-title">High risk</div>
                <div className="legend-text">
                  Poles in the top risk percentiles based on model outputs.
                </div>
              </div>
            </li>
            <li>
              <span className="legend-dot legend-medium" />
              <div>
                <div className="legend-title">Elevated</div>
                <div className="legend-text">
                  Assets that should be monitored for upcoming inspections.
                </div>
              </div>
            </li>
            <li>
              <span className="legend-dot legend-low" />
              <div>
                <div className="legend-title">Baseline</div>
                <div className="legend-text">
                  Lower‑risk poles, typically outside current filter settings.
                </div>
              </div>
            </li>
          </ul>
          <div className="panel-footer">
            Data and thresholds can be tuned as your risk models evolve.
          </div>
        </aside>
      </section>

      <section className="dashboard-main">
        <div className="panel panel-chart">
          <div className="panel-header">
            <h2>Risk level distribution</h2>
            <span className="panel-meta">
              Simple bar chart of poles by risk level for the current filter.
            </span>
          </div>
          <div className="chart-wrapper">
            {summary.total === 0 ? (
              <div className="chart-empty">
                No poles in the current view. Adjust the threshold above.
              </div>
            ) : (
              <div className="chart-bars">
                {Object.entries(summary.countsByLevel).map(
                  ([level, count]) => {
                    const widthPercent = (count / summary.total) * 100;
                    return (
                      <div key={level} className="chart-bar-row">
                        <span className="chart-bar-label">{level}</span>
                        <div className="chart-bar-track">
                          <div
                            className="chart-bar-fill"
                            style={{ width: `${widthPercent}%` }}
                          />
                        </div>
                        <span className="chart-bar-value">{count}</span>
                      </div>
                    );
                  }
                )}
              </div>
            )}
          </div>
        </div>

        <PredictionForm />
      </section>
    </div>
  );
}