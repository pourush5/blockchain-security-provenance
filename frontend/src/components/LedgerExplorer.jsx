import React, { useState } from "react";
import { Database, QrCode, RefreshCw } from "lucide-react";
import { getStageInfo } from "../utils/blockchain";

export default function LedgerExplorer({ batches, onInspectBatch, onRefresh, loading }) {
  const [filter, setFilter] = useState("All");

  const filtered =
    filter === "All" ? batches : batches.filter((b) => b.category === filter);

  return (
    <div className="card">
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          marginBottom: "14px",
        }}
      >
        <div>
          <h2 className="card-title">
            <Database size={20} color="#0f2942" /> On-Chain Batch Ledger ({filtered.length})
          </h2>
          <p className="card-subtitle" style={{ marginBottom: 0 }}>
            Live view of every product batch stored on the TrustChainProvenance smart contract
          </p>
        </div>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {["All", "Pharma", "GI Agri", "Ayurvedic"].map((cat) => (
            <button
              key={cat}
              type="button"
              className={`btn btn-sm ${filter === cat ? "btn-primary" : "btn-outline"}`}
              onClick={() => setFilter(cat)}
            >
              {cat}
            </button>
          ))}
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={onRefresh}
            disabled={loading}
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Batch ID</th>
              <th>Product</th>
              <th>Category</th>
              <th>Origin</th>
              <th>MRP (₹)</th>
              <th>Current Stage</th>
              <th>Events</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                  No batches found on the ledger yet.
                </td>
              </tr>
            ) : (
              filtered.map((b) => {
                const st = getStageInfo(b.stage);
                return (
                  <tr key={b.batchId}>
                    <td className="mono" style={{ fontWeight: 700 }}>
                      {b.batchId}
                    </td>
                    <td>{b.productName}</td>
                    <td>
                      <span className="badge badge-indigo">{b.category}</span>
                    </td>
                    <td>{b.originLocation}</td>
                    <td>₹{b.mrpInr}</td>
                    <td>
                      <span className={`badge ${st.badgeClass}`}>{st.label}</span>
                    </td>
                    <td>{b.history.length}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-saffron btn-sm"
                        onClick={() => onInspectBatch(b.batchId)}
                      >
                        <QrCode size={14} /> Verify / QR
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
