import React, { useState } from "react";

const API_BASE_URL = "http://localhost:8000";

export default function PredictionForm() {
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const handleFileChange = (e) => {
    const nextFile = e.target.files?.[0] ?? null;
    setFile(nextFile);
    setResult(null);
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("Please upload a pole dataset file first.");
      return;
    }

    setSubmitting(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`${API_BASE_URL}/predict-dataset`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`API responded with ${response.status}`);
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError("Unable to get predictions from the dataset. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="panel panel-form">
      <div className="panel-header">
        <h2>Batch predict from pole dataset</h2>
        <span className="panel-meta">
          Upload a CSV / dataset of poles to score them with the model.
        </span>
      </div>

      <form className="prediction-form" onSubmit={handleSubmit}>
        <div className="file-upload">
          <label htmlFor="dataset-input" className="file-dropzone">
            <input
              id="dataset-input"
              type="file"
              accept=".csv, .xlsx, .xls, text/csv"
              onChange={handleFileChange}
            />
            <div className="file-dropzone-inner">
              <div className="file-dropzone-icon">📁</div>
              <div className="file-dropzone-text">
                <span className="file-dropzone-title">
                  {file ? file.name : "Drop your pole dataset here"}
                </span>
                <span className="file-dropzone-subtitle">
                  Supported formats: CSV, Excel. Include columns like Pole_ID,
                  latitude, longitude, and attributes used by the model.
                </span>
              </div>
            </div>
          </label>
        </div>

        <button
          type="submit"
          className="primary-button"
          disabled={submitting || !file}
        >
          {submitting ? "Scoring dataset…" : "Run batch prediction"}
        </button>
      </form>

      <div className="panel-footer">
        {error && <div className="status-error">{error}</div>}
        {result && (
          <div className="prediction-result">
            {result.total_rows !== undefined && (
              <div className="prediction-row">
                <span>Rows processed</span>
                <span>{result.total_rows}</span>
              </div>
            )}
            {result.scored_rows !== undefined && (
              <div className="prediction-row">
                <span>Rows scored</span>
                <span>{result.scored_rows}</span>
              </div>
            )}
            {result.high_risk_count !== undefined && (
              <div className="prediction-row">
                <span>High‑risk poles</span>
                <span>{result.high_risk_count}</span>
              </div>
            )}
            {result.output_path && (
              <div className="prediction-row">
                <span>Scored file</span>
                <span className="prediction-link">
                  {result.output_path}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
