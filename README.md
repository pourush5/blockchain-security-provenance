# TrustChain — Blockchain-Based Supply Chain Provenance System

> **Topic 5 — Digital Transformation Project (Indian Context)**  
> Track high-value Indian products (**CDSCO-regulated Pharmaceuticals** & **GI-Tagged Agricultural Produce**) from origin to consumer to fight counterfeiting, enforce cold-chain accountability, and enable instant consumer QR verification.

---

## 1. Problem & Indian Context

Counterfeit medicines and adulterated Geographical Indication (GI) produce pose major public health and economic risks across India's multi-tier supply chains:

- **Pharmaceuticals:** Fragmented distribution from manufacturing hubs (Hyderabad Genome Valley, Baddi HP) through C&F agents, stockists, and retail pharmacies creates blind spots for spurious drugs and cold-chain breaches.
- **GI-Tagged & Organic Agri:** High-value Indian products like **Darjeeling First Flush Tea** and **Kashmiri Pampore Saffron** face origin spoofing and blending.

**TrustChain** provides a single, tamper-proof blockchain ledger shared across all partners, paired with an instant **no-app-required QR code verification portal** for Indian consumers.

---

## 2. System Architecture (Simple 4-Layer View)

```mermaid
flowchart LR
    P["1. Producer / FPO\n(Hyderabad / Darjeeling / Pampore)"] -->|registerBatch| SC["TrustChainProvenance.sol\n(Solidity Smart Contract)"]
    I["2. Inspector / Lab\n(CDSCO / FSSAI / NABL)"] -->|QualityChecked / flagBatch| SC
    D["3. Distributor\n(Cold-Chain C&F Hub)"] -->|InTransit + IoT Temp| SC
    R["4. Retailer\n(Pharmacy / Store)"] -->|AtRetailer / Sold| SC
    SC -->|verifyBatch & History| UI["React DApp + QR Code\n(Consumer & B2B Portal)"]
```

### Smart Contract Roles & Stages (`contracts/TrustChainProvenance.sol`)

| Role | Authorised Action | Stage Logged |
| :--- | :--- | :--- |
| **Producer** (Manufacturer / FPO) | Register batch + MRP (₹) + origin | `Created` |
| **Inspector** (CDSCO / FSSAI Lab) | Certify quality or trigger recall | `QualityChecked` / `Flagged` |
| **Distributor** (C&F / Logistics) | Log transit & cold-chain metrics | `InTransit` |
| **Retailer** (Pharmacy / Store) | Confirm store receipt & final sale | `AtRetailer` / `Sold` |
| **Consumer** (Public) | Scan QR / Batch ID (read-only) | Instant Authentic / Fake / Recall verdict |

---

## 3. Repository Structure

```text
├── contracts/
│   └── TrustChainProvenance.sol         # Solidity smart contract (RBAC + lifecycle + QR verify)
├── data/
│   └── indian_supply_chain_events.json  # Self-built Indian pharma & GI agri event dataset
├── scripts/
│   └── deploy-and-seed.js               # Deploys contract, assigns roles, seeds dataset, exports ABI
├── test/
│   └── TrustChainProvenance.test.js     # Hardhat unit tests (RBAC, lifecycle, recalls, fakes)
├── frontend/                            # React + Vite DApp (QR Verify, Partner Portal, Ledger, B2B Value)
│   └── src/
│       ├── components/
│       │   ├── ConsumerVerify.jsx
│       │   ├── PartnerPortal.jsx
│       │   ├── LedgerExplorer.jsx
│       │   └── ValueAndArchitecture.jsx
│       └── utils/blockchain.js
├── docs/
│   └── B2B_VALUE_PROPOSITION.md         # Partner-by-partner Indian B2B value analysis
└── hardhat.config.js
```

---

## 4. Quick Start (Run Locally in 3 Terminals)

### Prerequisites
- **Node.js** v20+ and **npm**
- *(Optional)* **MetaMask** browser extension (the DApp also includes a 1-click **Demo Mode** connected directly to the local Hardhat accounts for effortless live presentations)

### Step 1: Install Dependencies
```bash
# Root (Hardhat & Smart Contract tests)
npm install

# Frontend (React + Vite + Ethers.js + QR)
cd frontend
npm install
cd ..
```

### Step 2: Run Smart Contract Tests
```bash
npm test
```

### Step 3: Start Local Blockchain & Seed Indian Dataset
Open **Terminal 1** (keep running):
```bash
npm run node
```

Open **Terminal 2** (compile, deploy, assign Indian roles, and seed sample batches):
```bash
npm run deploy:local
```

### Step 4: Start the DApp Web UI
Open **Terminal 3**:
```bash
cd frontend
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 5. Pre-Seeded Indian Demo Dataset

The deployment script automatically seeds 4 realistic batches from `data/indian_supply_chain_events.json`:

1. **`IND-PHARMA-2026-001`** — *Glargine Insulin Pen (100 IU/mL)* from Genome Valley, Hyderabad → CDL Lab → Bhiwandi Cold-Chain → Pune Pharmacy (**Authentic, At Retailer**).
2. **`IND-GI-TEA-2026-042`** — *Darjeeling First Flush Orthodox Tea (250g)* from Makaibari Estate, Kurseong → FSSAI Lab → Okhla Hub → Bengaluru (**Authentic, Sold to Consumer**).
3. **`IND-GI-SAFFRON-2026-108`** — *Kashmiri Mongra Saffron GI-Grade (5g)* from Pampore, J&K → IIKSTC Lab (**Authentic, Lab Certified**).
4. **`IND-PHARMA-2026-999`** — *Azithromycin 500mg Strip* from Baddi, HP (**Recalled / Flagged** due to 39.4°C transit heat spike).
5. Try **`FAKE-QR-909`** in the Consumer QR Verify tab to demonstrate the **Counterfeit Alert**!

---

## 6. Using MetaMask (Optional)
1. Add a custom network in MetaMask:
   - **Network Name:** Hardhat Local
   - **RPC URL:** `http://127.0.0.1:8545`
   - **Chain ID:** `31337`
   - **Currency Symbol:** `ETH`
2. Import any Hardhat Account private key printed by `npm run node`:
   - Account `#0`: Regulator Admin
   - Account `#1`: Producer
   - Account `#2`: Inspector (CDSCO / FSSAI)
   - Account `#3`: Distributor
   - Account `#4`: Retailer
3. Switch the header dropdown from **Demo Mode** to **MetaMask Wallet**.

---

## 7. Deliverables Checklist (Project Topic #5)
- [x] **Smart contracts for key events:** `contracts/TrustChainProvenance.sol` + Hardhat tests
- [x] **Self-built event dataset:** `data/indian_supply_chain_events.json`
- [x] **DApp web UI:** React + Vite + Ethers.js (`frontend/`)
- [x] **QR verification for consumers:** Dynamic QR generation, URL deep-linking (`/?batch=...`), and counterfeit/recall detection
- [x] **Value proposition for B2B partners:** `docs/B2B_VALUE_PROPOSITION.md` + interactive tab in DApp
