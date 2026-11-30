import React, { useState } from "react";
import {
  Factory,
  ClipboardCheck,
  Truck,
  Store,
  AlertOctagon,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { getStageInfo, getWriteContract } from "../utils/blockchain";

export default function PartnerPortal({
  batches,
  signerMode,
  selectedDemoActor,
  onTxSuccess,
  onInspectBatch,
}) {
  const [statusMsg, setStatusMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  // Register batch form (Producer)
  const [newBatch, setNewBatch] = useState({
    batchId: "",
    productName: "",
    category: "Pharma",
    originLocation: "",
    mrpInr: "450",
    mfgDate: "2026-11-15",
    expiryDate: "2028-11-14",
    notes: "",
    metric: "",
  });

  // Record event form (Inspector / Distributor / Retailer)
  const [eventForm, setEventForm] = useState({
    batchId: batches[0]?.batchId || "",
    nextStage: "1",
    location: "",
    notes: "",
    metric: "",
  });

  // Flag batch form (Admin / Inspector)
  const [flagForm, setFlagForm] = useState({
    batchId: batches[0]?.batchId || "",
    reason: "",
  });

  const fillDemoBatch = () => {
    const suffix = Math.floor(100 + Math.random() * 900);
    setNewBatch({
      batchId: `IND-AYUR-2026-${suffix}`,
      productName: "Kottakkal Ashwagandha Arishtam (450ml)",
      category: "Ayurvedic",
      originLocation: "Kottakkal, Malappuram, Kerala",
      mrpInr: "320",
      mfgDate: "2026-11-20",
      expiryDate: "2029-11-19",
      notes: "GMP-certified herbal batch bottled at Arya Vaidya Sala",
      metric: "AYUSH-KL-442 | Moisture: 1.8%",
    });
  };

  const handleRegisterBatch = async (e) => {
    e.preventDefault();
    setBusy(true);
    setStatusMsg(null);
    try {
      const contract = await getWriteContract(signerMode, selectedDemoActor?.address);
      const tx = await contract.registerBatch(
        newBatch.batchId.trim(),
        newBatch.productName.trim(),
        newBatch.category,
        newBatch.originLocation.trim(),
        BigInt(newBatch.mrpInr || "0"),
        newBatch.mfgDate,
        newBatch.expiryDate,
        newBatch.notes.trim() || "Registered at origin facility",
        newBatch.metric.trim() || "Origin Verified"
      );
      const receipt = await tx.wait();
      setStatusMsg({
        type: "success",
        text: `Batch ${newBatch.batchId} registered on-chain! Tx: ${receipt.hash.slice(0, 18)}...`,
        batchId: newBatch.batchId.trim(),
      });
      await onTxSuccess();
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err?.reason || err?.shortMessage || err?.message || "Transaction failed",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleRecordEvent = async (e) => {
    e.preventDefault();
    setBusy(true);
    setStatusMsg(null);
    try {
      const contract = await getWriteContract(signerMode, selectedDemoActor?.address);
      const tx = await contract.recordEvent(
        eventForm.batchId,
        Number(eventForm.nextStage),
        eventForm.location.trim(),
        eventForm.notes.trim() || "Checkpoint verified",
        eventForm.metric.trim() || "Seal Intact"
      );
      const receipt = await tx.wait();
      setStatusMsg({
        type: "success",
        text: `Event logged for ${eventForm.batchId}! Tx: ${receipt.hash.slice(0, 18)}...`,
        batchId: eventForm.batchId,
      });
      await onTxSuccess();
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err?.reason || err?.shortMessage || err?.message || "Transaction failed",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleFlagBatch = async (e) => {
    e.preventDefault();
    setBusy(true);
    setStatusMsg(null);
    try {
      const contract = await getWriteContract(signerMode, selectedDemoActor?.address);
      const tx = await contract.flagBatch(flagForm.batchId, flagForm.reason.trim());
      const receipt = await tx.wait();
      setStatusMsg({
        type: "success",
        text: `Recall alert broadcast on-chain for ${flagForm.batchId}. Tx: ${receipt.hash.slice(0, 18)}...`,
        batchId: flagForm.batchId,
      });
      await onTxSuccess();
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err?.reason || err?.shortMessage || err?.message || "Transaction failed",
      });
    } finally {
      setBusy(false);
    }
  };

  const activeBatches = batches.filter((b) => !b.isFlagged && b.stage !== 4);

  return (
    <div>
      <div className="alert alert-info">
        <Factory size={20} style={{ flexShrink: 0, marginTop: "2px" }} />
        <div>
          <strong>B2B Supply Chain Workbench</strong> — Currently acting as:{" "}
          <strong>
            {signerMode === "demo"
              ? selectedDemoActor?.roleLabel
              : "Connected MetaMask Account"}
          </strong>
          . Smart contract RBAC enforces that only a <em>Producer</em> can mint batches, only
          an <em>Inspector</em> can certify lab quality, only a <em>Distributor</em> can log
          transit, and only a <em>Retailer</em> can confirm store receipt or consumer sale.
        </div>
      </div>

      {statusMsg && (
        <div
          className={`alert ${statusMsg.type === "success" ? "alert-success" : "alert-error"}`}
          style={{ justifyContent: "space-between", alignItems: "center" }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <CheckCircle2 size={18} />
            <span>{statusMsg.text}</span>
          </div>
          {statusMsg.batchId && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => onInspectBatch(statusMsg.batchId)}
            >
              View QR &amp; Trail
            </button>
          )}
        </div>
      )}

      <div className="grid-2">
        {/* Producer Form */}
        <div className="card">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <h3 className="card-title">
              <Factory size={18} color="#ea580c" /> 1. Register Origin Batch (Producer)
            </h3>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={fillDemoBatch}
            >
              <Sparkles size={13} /> Sample Indian Batch
            </button>
          </div>
          <p className="card-subtitle">
            Switch top role to <strong>Producer</strong> to mint a new batch on-chain.
          </p>

          <form onSubmit={handleRegisterBatch} style={{ display: "grid", gap: "12px" }}>
            <div className="form-grid">
              <div className="field">
                <label>Batch ID *</label>
                <input
                  required
                  value={newBatch.batchId}
                  onChange={(e) => setNewBatch({ ...newBatch, batchId: e.target.value })}
                  placeholder="IND-PHARMA-2026-205"
                />
              </div>
              <div className="field">
                <label>Category</label>
                <select
                  value={newBatch.category}
                  onChange={(e) => setNewBatch({ ...newBatch, category: e.target.value })}
                >
                  <option value="Pharma">Pharma (CDSCO)</option>
                  <option value="GI Agri">GI-Tagged Agri (FSSAI/GI)</option>
                  <option value="Ayurvedic">Ayurvedic (AYUSH)</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label>Product Name *</label>
              <input
                required
                value={newBatch.productName}
                onChange={(e) => setNewBatch({ ...newBatch, productName: e.target.value })}
                placeholder="e.g. Covaxin Vial / Darjeeling Tea 250g"
              />
            </div>

            <div className="form-grid">
              <div className="field">
                <label>Origin Location (India) *</label>
                <input
                  required
                  value={newBatch.originLocation}
                  onChange={(e) =>
                    setNewBatch({ ...newBatch, originLocation: e.target.value })
                  }
                  placeholder="e.g. Baddi, Himachal Pradesh"
                />
              </div>
              <div className="field">
                <label>MRP (INR ₹) *</label>
                <input
                  required
                  type="number"
                  min="1"
                  value={newBatch.mrpInr}
                  onChange={(e) => setNewBatch({ ...newBatch, mrpInr: e.target.value })}
                />
              </div>
            </div>

            <div className="form-grid">
              <div className="field">
                <label>Mfg Date</label>
                <input
                  type="date"
                  value={newBatch.mfgDate}
                  onChange={(e) => setNewBatch({ ...newBatch, mfgDate: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Expiry Date</label>
                <input
                  type="date"
                  value={newBatch.expiryDate}
                  onChange={(e) => setNewBatch({ ...newBatch, expiryDate: e.target.value })}
                />
              </div>
            </div>

            <div className="form-grid">
              <div className="field">
                <label>Origin Notes</label>
                <input
                  value={newBatch.notes}
                  onChange={(e) => setNewBatch({ ...newBatch, notes: e.target.value })}
                  placeholder="WHO-GMP / GI tag details"
                />
              </div>
              <div className="field">
                <label>Sensor / License Metric</label>
                <input
                  value={newBatch.metric}
                  onChange={(e) => setNewBatch({ ...newBatch, metric: e.target.value })}
                  placeholder="Temp: 4.0C | CDSCO-119"
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={busy}>
              Register Batch on Blockchain
            </button>
          </form>
        </div>

        {/* Custody Event + Flag Forms */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div className="card" style={{ marginBottom: 0 }}>
            <h3 className="card-title">
              <Truck size={18} color="#0f2942" /> 2. Log Custody / Quality Checkpoint
            </h3>
            <p className="card-subtitle">
              Switch top role to <strong>Inspector</strong>, <strong>Distributor</strong>, or{" "}
              <strong>Retailer</strong> to advance a batch.
            </p>

            <form onSubmit={handleRecordEvent} style={{ display: "grid", gap: "12px" }}>
              <div className="form-grid">
                <div className="field">
                  <label>Select Active Batch *</label>
                  <select
                    required
                    value={eventForm.batchId}
                    onChange={(e) => setEventForm({ ...eventForm, batchId: e.target.value })}
                  >
                    <option value="">-- Choose Batch --</option>
                    {activeBatches.map((b) => (
                      <option key={b.batchId} value={b.batchId}>
                        {b.batchId} ({getStageInfo(b.stage).label})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Checkpoint Stage *</label>
                  <select
                    value={eventForm.nextStage}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, nextStage: e.target.value })
                    }
                  >
                    <option value="1">1 · Lab / Quality Certified (Inspector)</option>
                    <option value="2">2 · In Transit / Cold-Chain (Distributor)</option>
                    <option value="3">3 · Received at Pharmacy / Store (Retailer)</option>
                    <option value="4">4 · Sold to Consumer (Retailer)</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label>Checkpoint Location *</label>
                <input
                  required
                  value={eventForm.location}
                  onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                  placeholder="e.g. Okhla Cold Hub, New Delhi / Apollo Pharmacy, Pune"
                />
              </div>

              <div className="form-grid">
                <div className="field">
                  <label>Inspection / Handover Notes</label>
                  <input
                    value={eventForm.notes}
                    onChange={(e) => setEventForm({ ...eventForm, notes: e.target.value })}
                    placeholder="Seal intact; cold chain maintained"
                  />
                </div>
                <div className="field">
                  <label>IoT / Lab Metric</label>
                  <input
                    value={eventForm.metric}
                    onChange={(e) => setEventForm({ ...eventForm, metric: e.target.value })}
                    placeholder="Temp: 4.3C | GST Inv #401"
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-saffron" disabled={busy}>
                <ClipboardCheck size={16} /> Record On-Chain Event
              </button>
            </form>
          </div>

          <div className="card" style={{ marginBottom: 0 }}>
            <h3 className="card-title">
              <AlertOctagon size={18} color="#dc2626" /> 3. Emergency Recall / Flag Batch
            </h3>
            <p className="card-subtitle">
              Only <strong>Regulator Admin</strong> or <strong>Inspector</strong> can trigger
              an immediate nationwide recall alert.
            </p>
            <form onSubmit={handleFlagBatch} style={{ display: "grid", gap: "12px" }}>
              <div className="field">
                <label>Batch to Recall *</label>
                <select
                  required
                  value={flagForm.batchId}
                  onChange={(e) => setFlagForm({ ...flagForm, batchId: e.target.value })}
                >
                  <option value="">-- Choose Batch --</option>
                  {batches
                    .filter((b) => !b.isFlagged)
                    .map((b) => (
                      <option key={b.batchId} value={b.batchId}>
                        {b.batchId} — {b.productName}
                      </option>
                    ))}
                </select>
              </div>
              <div className="field">
                <label>Recall Reason *</label>
                <input
                  required
                  value={flagForm.reason}
                  onChange={(e) => setFlagForm({ ...flagForm, reason: e.target.value })}
                  placeholder="e.g. Cold-chain breach > 8C or suspected packaging clone"
                />
              </div>
              <button type="submit" className="btn btn-danger" disabled={busy}>
                Flag &amp; Recall Batch
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
