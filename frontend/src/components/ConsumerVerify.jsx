import React, { useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  QrCode,
  Search,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  MapPin,
  Clock,
  IndianRupee,
  ScanLine,
} from "lucide-react";
import {
  fetchBatchFull,
  formatTimestamp,
  getStageInfo,
  ROLES,
  shortenAddress,
} from "../utils/blockchain";

const SAMPLE_CHIPS = [
  { id: "IND-PHARMA-2026-001", label: "Insulin Pen (Pharma)" },
  { id: "IND-GI-TEA-2026-042", label: "Darjeeling Tea (Sold)" },
  { id: "IND-GI-SAFFRON-2026-108", label: "Kashmiri Saffron (Lab OK)" },
  { id: "IND-PHARMA-2026-999", label: "Azithromycin (Recalled)", danger: true },
  { id: "FAKE-QR-909", label: "Unregistered QR (Counterfeit)", danger: true },
];

export default function ConsumerVerify({ initialBatchId, signerMode }) {
  const [queryId, setQueryId] = useState(initialBatchId || "IND-PHARMA-2026-001");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [scanPulse, setScanPulse] = useState(false);

  const runVerify = async (targetId) => {
    const cleanId = (targetId || "").trim();
    if (!cleanId) return;
    setLoading(true);
    setError("");
    try {
      const data = await fetchBatchFull(cleanId, signerMode === "metamask");
      setResult(data);
    } catch (err) {
      setError(
        err?.message ||
          "Could not reach blockchain node. Ensure Hardhat node is running and contract is deployed."
      );
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runVerify(queryId);
  }, [initialBatchId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    runVerify(queryId);
  };

  const handleSimulateScan = () => {
    setScanPulse(true);
    runVerify(queryId);
    setTimeout(() => setScanPulse(false), 700);
  };

  const qrUrl = `${window.location.origin}/?batch=${encodeURIComponent(
    queryId.trim() || "IND-PHARMA-2026-001"
  )}`;

  const renderVerdict = () => {
    if (!result) return null;

    if (!result.exists) {
      return (
        <div className="verdict-banner verdict-counterfeit">
          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <ShieldAlert size={34} />
            <div>
              <h3 style={{ margin: 0, fontSize: "1.1rem" }}>
                COUNTERFEIT ALERT - Batch Not Found on Blockchain
              </h3>
              <p style={{ margin: "4px 0 0", fontSize: "0.88rem" }}>
                Batch ID <strong className="mono">{result.batchId}</strong> has no verified origin
                record. Do not consume or accept this pack; report to CDSCO/FSSAI helpline.
              </p>
            </div>
          </div>
          <span className="badge badge-red">UNVERIFIED / FAKE</span>
        </div>
      );
    }

    if (result.isFlagged) {
      return (
        <div className="verdict-banner verdict-flagged">
          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <AlertTriangle size={34} />
            <div>
              <h3 style={{ margin: 0, fontSize: "1.1rem" }}>
                RECALL WARNING - Batch Flagged by Regulator
              </h3>
              <p style={{ margin: "4px 0 0", fontSize: "0.88rem" }}>
                <strong>Reason:</strong> {result.flagReason}
              </p>
            </div>
          </div>
          <span className="badge badge-red">RECALLED · DO NOT USE</span>
        </div>
      );
    }

    return (
      <div className="verdict-banner verdict-authentic">
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <CheckCircle2 size={34} />
          <div>
            <h3 style={{ margin: 0, fontSize: "1.1rem" }}>
              AUTHENTIC PRODUCT - Verified On-Chain Origin
            </h3>
            <p style={{ margin: "4px 0 0", fontSize: "0.88rem" }}>
              Tracked across <strong>{result.history.length}</strong> immutable supply-chain
              checkpoints from <strong>{result.originLocation}</strong>.
            </p>
          </div>
        </div>
        <span className="badge badge-green">GENUINE · TAMPER-PROOF</span>
      </div>
    );
  };

  return (
    <div>
      <div className="card">
        <h2 className="card-title">
          <QrCode size={20} color="#ea580c" /> Consumer QR Verification Portal
        </h2>
        <p className="card-subtitle">
          Scan the product QR code or enter a Batch ID to verify authenticity, MRP, and full
          origin-to-store custody history.
        </p>

        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" }}
        >
          <input
            type="text"
            value={queryId}
            onChange={(e) => setQueryId(e.target.value)}
            placeholder="Enter Batch ID (e.g. IND-PHARMA-2026-001)"
            style={{
              flex: "1 1 280px",
              padding: "11px 14px",
              borderRadius: "10px",
              border: "1px solid var(--border)",
              fontSize: "0.95rem",
            }}
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            <Search size={16} />
            {loading ? "Checking Ledger..." : "Verify Batch"}
          </button>
          <button
            type="button"
            className="btn btn-saffron"
            onClick={handleSimulateScan}
            disabled={loading}
          >
            <ScanLine size={16} />
            Simulate Phone QR Scan
          </button>
        </form>

        <div className="chip-row">
          {SAMPLE_CHIPS.map((chip) => (
            <button
              key={chip.id}
              type="button"
              className={`chip ${chip.danger ? "danger" : ""}`}
              onClick={() => {
                setQueryId(chip.id);
                runVerify(chip.id);
              }}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertTriangle size={18} />
          <div>{error}</div>
        </div>
      )}

      {renderVerdict()}

      {result && result.exists && (
        <div className="grid-2">
          <div className="card">
            <h3 className="card-title">Product Passport</h3>
            <p className="card-subtitle">
              Immutable batch metadata registered by the origin producer
            </p>

            <div style={{ display: "grid", gap: "10px", fontSize: "0.92rem" }}>
              <div>
                <strong>Product:</strong> {result.productName}
              </div>
              <div>
                <strong>Batch ID:</strong> <span className="mono">{result.batchId}</span>
              </div>
              <div>
                <strong>Category:</strong>{" "}
                <span className="badge badge-indigo">{result.category}</span>
              </div>
              <div>
                <strong>Origin:</strong> {result.originLocation}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <strong>Max Retail Price (MRP):</strong>
                <IndianRupee size={15} />
                <strong>{result.mrpInr}</strong> (Inclusive of all taxes)
              </div>
              <div>
                <strong>Mfg Date:</strong> {result.mfgDate} &nbsp;|&nbsp;{" "}
                <strong>Expiry:</strong> {result.expiryDate}
              </div>
              <div>
                <strong>Current Stage:</strong>{" "}
                <span className={`badge ${getStageInfo(result.stage).badgeClass}`}>
                  {getStageInfo(result.stage).label}
                </span>
              </div>
              <div>
                <strong>Latest Custodian:</strong>{" "}
                <span className="mono">{shortenAddress(result.currentOwner)}</span>
              </div>
            </div>

            <div className="qr-box" style={{ marginTop: "18px" }}>
              <div
                style={{
                  padding: "10px",
                  borderRadius: "10px",
                  border: scanPulse ? "3px solid #ea580c" : "1px solid #e2e8f0",
                  transition: "border 0.2s",
                }}
              >
                <QRCodeSVG value={qrUrl} size={132} includeMargin />
              </div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                <strong>Pack QR Code</strong> - encodes verification URL for{" "}
                <span className="mono">{result.batchId}</span>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="card-title">Origin-to-Consumer Provenance Trail</h3>
            <p className="card-subtitle">
              Every checkpoint is cryptographically signed by an authorised Indian supply-chain
              role
            </p>

            <div className="timeline">
              {result.history.map((ev, index) => {
                const st = getStageInfo(ev.stage);
                const dotClass =
                  ev.stage === 5 ? "flagged" : ev.stage === 4 ? "sold" : "";
                return (
                  <div className="timeline-item" key={`${ev.stage}-${index}`}>
                    <div className={`timeline-dot ${dotClass}`} />
                    <div className="timeline-card">
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "8px",
                          flexWrap: "wrap",
                          marginBottom: "6px",
                        }}
                      >
                        <span className={`badge ${st.badgeClass}`}>{st.label}</span>
                        <span
                          style={{
                            fontSize: "0.78rem",
                            color: "var(--text-muted)",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                          }}
                        >
                          <Clock size={12} /> {formatTimestamp(ev.timestamp)}
                        </span>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: "0.92rem" }}>
                        {ev.actorName}
                      </div>
                      <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                        Role: {ROLES[ev.actorRole] || "Actor"} ·{" "}
                        <span className="mono">{shortenAddress(ev.actor)}</span>
                      </div>
                      <div
                        style={{
                          marginTop: "6px",
                          fontSize: "0.86rem",
                          display: "flex",
                          alignItems: "center",
                          gap: "5px",
                        }}
                      >
                        <MapPin size={14} color="#ea580c" /> {ev.location}
                      </div>
                      <div style={{ marginTop: "4px", fontSize: "0.86rem" }}>
                        {ev.notes}
                      </div>
                      {ev.metric && (
                        <div
                          className="mono"
                          style={{
                            marginTop: "6px",
                            fontSize: "0.78rem",
                            color: "#0f2942",
                            background: "#e2e8f0",
                            display: "inline-block",
                            padding: "2px 8px",
                            borderRadius: "6px",
                          }}
                        >
                          {ev.metric}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
