import React from "react";
import { ShieldCheck, Wallet, Cpu } from "lucide-react";
import { shortenAddress } from "../utils/blockchain";

export default function Header({
  nodeStatus,
  signerMode,
  setSignerMode,
  selectedDemoKey,
  setSelectedDemoKey,
  demoActors,
  walletAddress,
  onConnectMetaMask,
}) {
  return (
    <header className="topbar">
      <div className="container topbar-inner">
        <div className="brand">
          <div className="brand-icon">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h1 className="brand-title">SatyaChain · सत्यचेन</h1>
            <p className="brand-subtitle">
              India Supply Chain Provenance (CDSCO Pharma &amp; GI-Tagged Agri)
            </p>
          </div>
        </div>

        <div className="header-controls">
          <div className="status-pill" title="Blockchain network connection">
            <span
              className={`status-dot ${
                nodeStatus.connected && nodeStatus.contractDeployed ? "online" : "offline"
              }`}
            />
            {nodeStatus.connected
              ? nodeStatus.contractDeployed
                ? `Chain ${nodeStatus.chainId} · Live`
                : `Chain ${nodeStatus.chainId} · Deploy Needed`
              : "Local Node Offline"}
          </div>

          <select
            value={signerMode}
            onChange={(e) => setSignerMode(e.target.value)}
            style={{
              padding: "6px 10px",
              borderRadius: "8px",
              border: "1px solid rgba(255,255,255,0.25)",
              background: "rgba(15, 41, 66, 0.9)",
              color: "#fff",
              fontSize: "0.8rem",
              fontWeight: 600,
            }}
          >
            <option value="demo">Demo Mode (Local Hardhat)</option>
            <option value="metamask">MetaMask Wallet</option>
          </select>

          {signerMode === "demo" ? (
            <select
              value={selectedDemoKey}
              onChange={(e) => setSelectedDemoKey(e.target.value)}
              style={{
                padding: "6px 10px",
                borderRadius: "8px",
                border: "1px solid rgba(255,255,255,0.25)",
                background: "#ea580c",
                color: "#fff",
                fontSize: "0.8rem",
                fontWeight: 600,
              }}
            >
              {demoActors.map((actor) => (
                <option key={actor.key} value={actor.key}>
                  {actor.roleLabel}
                </option>
              ))}
            </select>
          ) : (
            <button
              className="btn btn-saffron btn-sm"
              onClick={onConnectMetaMask}
              type="button"
            >
              <Wallet size={14} />
              {walletAddress ? shortenAddress(walletAddress) : "Connect MetaMask"}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
