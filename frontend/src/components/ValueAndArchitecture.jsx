import React from "react";
import { Layers, Handshake, ShieldCheck, ArrowRight } from "lucide-react";

const PARTNER_VALUE = [
  {
    partner: "Manufacturer / Farmer FPO",
    painPoint: "Brand dilution from lookalike fakes & GI-tag misuse (e.g., fake Darjeeling tea)",
    blockchainValue:
      "Tamper-proof digital birth certificate per batch; protects brand equity & export credibility",
  },
  {
    partner: "Quality Lab / Regulator (CDSCO, FSSAI)",
    painPoint: "Slow paper-trail audits during spurious drug investigations or recalls",
    blockchainValue:
      "Real-time batch traceability & instant nationwide recall flag visible at every pharmacy",
  },
  {
    partner: "C&F Agent & Cold-Chain Logistics",
    painPoint: "Disputes over where temperature excursions or pilferage occurred",
    blockchainValue:
      "Shared, timestamped custody & IoT metric handover logs reduce settlement disputes",
  },
  {
    partner: "Pharmacy / Jan Aushadhi / Retailer",
    painPoint: "Risk of unwittingly stocking grey-market or diverted stock",
    blockchainValue:
      "1-click verification of supplier authenticity before accepting inventory",
  },
  {
    partner: "Indian Consumer / Patient",
    painPoint: "Cannot tell genuine medicines or GI spices from counterfeits",
    blockchainValue:
      "Zero-app-required QR scan shows full origin, MRP (₹), and lab certification in 2 seconds",
  },
];

export default function ValueAndArchitecture({ contractAddress }) {
  return (
    <div>
      <div className="card">
        <h2 className="card-title">
          <Layers size={20} color="#ea580c" /> Simple Architecture (Easy to Explain)
        </h2>
        <p className="card-subtitle">
          How TrustChain connects Indian manufacturers, regulators, distributors, and consumers
          on a single shared ledger
        </p>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "10px",
            background: "var(--surface-muted)",
            padding: "18px",
            borderRadius: "12px",
            border: "1px solid var(--border)",
          }}
        >
          {[
            { title: "1. Origin (Producer)", desc: "Pharma Plant / FPO mints Batch + QR" },
            { title: "2. Lab (CDSCO/FSSAI)", desc: "Signs Quality & Purity Certificate" },
            { title: "3. Transit (C&F)", desc: "Logs GPS / Cold-Chain Temp" },
            { title: "4. Store (Pharmacy)", desc: "Confirms Receipt & Sale" },
            { title: "5. Consumer QR Scan", desc: "Instant Authentic / Fake Verdict" },
          ].map((step, idx, arr) => (
            <React.Fragment key={step.title}>
              <div
                style={{
                  background: "#fff",
                  border: "1px solid var(--border)",
                  borderRadius: "10px",
                  padding: "12px 14px",
                  minWidth: "165px",
                  flex: "1 1 165px",
                }}
              >
                <div style={{ fontWeight: 700, fontSize: "0.88rem", color: "#0f2942" }}>
                  {step.title}
                </div>
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px" }}>
                  {step.desc}
                </div>
              </div>
              {idx < arr.length - 1 && (
                <ArrowRight size={18} color="#ea580c" style={{ flexShrink: 0 }} />
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="grid-3" style={{ marginTop: "16px" }}>
          <div className="timeline-card">
            <strong>Smart Contract Layer</strong>
            <div style={{ fontSize: "0.84rem", color: "var(--text-muted)", marginTop: "4px" }}>
              <code>TrustChainProvenance.sol</code> (Solidity 0.8.20) deployed at{" "}
              <span className="mono">{contractAddress}</span>. Enforces Role-Based Access
              Control (RBAC).
            </div>
          </div>
          <div className="timeline-card">
            <strong>Web3 Integration Layer</strong>
            <div style={{ fontSize: "0.84rem", color: "var(--text-muted)", marginTop: "4px" }}>
              React + Ethers.js v6 supporting both <strong>MetaMask</strong> and{" "}
              <strong>Local Hardhat RPC</strong> for frictionless demos.
            </div>
          </div>
          <div className="timeline-card">
            <strong>Consumer Trust Layer</strong>
            <div style={{ fontSize: "0.84rem", color: "var(--text-muted)", marginTop: "4px" }}>
              Dynamic QR codes link directly to <code>verifyBatch()</code> — catching cloned,
              unregistered, or recalled batches immediately.
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="card-title">
          <Handshake size={20} color="#059669" /> Value Proposition for Indian B2B Partners
        </h2>
        <p className="card-subtitle">
          Why multi-tier supply chain partners adopt a shared blockchain instead of siloed ERPs
        </p>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Supply Chain Partner</th>
                <th>Current Pain Point (India Context)</th>
                <th>Blockchain Value Delivered</th>
              </tr>
            </thead>
            <tbody>
              {PARTNER_VALUE.map((row) => (
                <tr key={row.partner}>
                  <td style={{ fontWeight: 700, color: "#0f2942" }}>{row.partner}</td>
                  <td>{row.painPoint}</td>
                  <td>
                    <span style={{ display: "inline-flex", gap: "6px", alignItems: "flex-start" }}>
                      <ShieldCheck size={16} color="#059669" style={{ flexShrink: 0, marginTop: "2px" }} />
                      <span>{row.blockchainValue}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
