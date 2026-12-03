import React, { useState, useEffect, useCallback } from "react";
import { QrCode, Factory, Database, Presentation, AlertTriangle } from "lucide-react";
import Header from "./components/Header";
import ConsumerVerify from "./components/ConsumerVerify";
import PartnerPortal from "./components/PartnerPortal";
import LedgerExplorer from "./components/LedgerExplorer";
import ValueAndArchitecture from "./components/ValueAndArchitecture";
import {
  checkNodeStatus,
  fetchAllBatches,
  getContractMeta,
} from "./utils/blockchain";

export default function App() {
  const meta = getContractMeta();
  const demoActors = meta.demoActors || [];

  const params = new URLSearchParams(window.location.search);
  const urlBatch = params.get("batch");

  const [activeTab, setActiveTab] = useState("verify");
  const [inspectBatchId, setInspectBatchId] = useState(
    urlBatch || "IND-PHARMA-2026-001"
  );
  const [signerMode, setSignerMode] = useState("demo");
  const [selectedDemoKey, setSelectedDemoKey] = useState("producer");
  const [walletAddress, setWalletAddress] = useState("");
  const [nodeStatus, setNodeStatus] = useState({
    connected: false,
    chainId: null,
    contractDeployed: false,
  });
  const [batches, setBatches] = useState([]);
  const [loadingBatches, setLoadingBatches] = useState(false);

  const selectedDemoActor =
    demoActors.find((a) => a.key === selectedDemoKey) || demoActors[0];

  const loadNetworkAndBatches = useCallback(async () => {
    setLoadingBatches(true);
    const status = await checkNodeStatus(signerMode);
    setNodeStatus(status);

    if (status.connected && status.contractDeployed) {
      try {
        const all = await fetchAllBatches(signerMode === "metamask");
        setBatches(all);
      } catch {
        setBatches([]);
      }
    }
    setLoadingBatches(false);
  }, [signerMode]);

  useEffect(() => {
    loadNetworkAndBatches();
  }, [loadNetworkAndBatches]);

  const handleConnectMetaMask = async () => {
    if (!window.ethereum) {
      alert("MetaMask is not installed. Use Demo Mode or install the MetaMask extension.");
      return;
    }
    try {
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      if (accounts?.[0]) {
        setWalletAddress(accounts[0]);
      }
      await loadNetworkAndBatches();
    } catch (err) {
      alert(err?.message || "MetaMask connection cancelled");
    }
  };

  const handleInspectBatch = (batchId) => {
    setInspectBatchId(batchId);
    setActiveTab("verify");
  };

  return (
    <div className="app-shell">
      <Header
        nodeStatus={nodeStatus}
        signerMode={signerMode}
        setSignerMode={setSignerMode}
        selectedDemoKey={selectedDemoKey}
        setSelectedDemoKey={setSelectedDemoKey}
        demoActors={demoActors}
        walletAddress={walletAddress}
        onConnectMetaMask={handleConnectMetaMask}
      />

      <nav className="nav-bar">
        <div className="container nav-tabs">
          <button
            type="button"
            className={`nav-tab ${activeTab === "verify" ? "active" : ""}`}
            onClick={() => setActiveTab("verify")}
          >
            <QrCode size={17} /> Consumer QR Verify
          </button>
          <button
            type="button"
            className={`nav-tab ${activeTab === "partner" ? "active" : ""}`}
            onClick={() => setActiveTab("partner")}
          >
            <Factory size={17} /> B2B Partner Portal
          </button>
          <button
            type="button"
            className={`nav-tab ${activeTab === "ledger" ? "active" : ""}`}
            onClick={() => setActiveTab("ledger")}
          >
            <Database size={17} /> Live Ledger ({batches.length})
          </button>
          <button
            type="button"
            className={`nav-tab ${activeTab === "value" ? "active" : ""}`}
            onClick={() => setActiveTab("value")}
          >
            <Presentation size={17} /> B2B Value &amp; Architecture
          </button>
        </div>
      </nav>

      <main className="main-content">
        <div className="container">
          {!nodeStatus.connected && (
            <div className="alert alert-warning">
              <AlertTriangle size={20} style={{ flexShrink: 0, marginTop: "2px" }} />
              <div>
                <strong>Local Blockchain Node Not Detected:</strong> Start Hardhat node in one
                terminal with <code>npm run node</code>, and deploy/seed the Indian dataset in
                another terminal with <code>npm run deploy:local</code>.
              </div>
            </div>
          )}

          {activeTab === "verify" && (
            <ConsumerVerify initialBatchId={inspectBatchId} signerMode={signerMode} />
          )}

          {activeTab === "partner" && (
            <PartnerPortal
              batches={batches}
              signerMode={signerMode}
              selectedDemoActor={selectedDemoActor}
              onTxSuccess={loadNetworkAndBatches}
              onInspectBatch={handleInspectBatch}
            />
          )}

          {activeTab === "ledger" && (
            <LedgerExplorer
              batches={batches}
              onInspectBatch={handleInspectBatch}
              onRefresh={loadNetworkAndBatches}
              loading={loadingBatches}
            />
          )}

          {activeTab === "value" && (
            <ValueAndArchitecture contractAddress={meta.address} />
          )}
        </div>
      </main>

      <footer className="footer">
        <div className="container">
          TrustChain Provenance PoC · Contract{" "}
          <span className="mono">{meta.address}</span> · Built for Digital Transformation
          Project (Indian Context)
        </div>
      </footer>
    </div>
  );
}
