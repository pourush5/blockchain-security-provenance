# B2B Value Proposition & System Design (Indian Context)

## 1. Problem Statement in India
High-value Indian supply chains face three structural trust gaps:
1. **Spurious & Substandard Pharmaceuticals (CDSCO Challenge):** Complex multi-tier distribution (Plant → C&F Agent → Super Stockist → Sub-Stockist → Retail Pharmacy) makes it difficult to verify origin or detect diverted/counterfeit strips.
2. **Geographical Indication (GI) & Organic Produce Misuse:** Premium Indian origin goods such as **Darjeeling Tea** and **Kashmiri Pampore Saffron** suffer from blending and fake origin labeling, eroding farmer FPO margins and export trust.
3. **Cold-Chain Blind Spots & Slow Recalls:** Vaccines, insulin, and biologics require unbroken 2°C–8°C storage. When an excursion occurs, siloed ERPs delay batch-level recalls across pharmacies.

---

## 2. Value Proposition for Each B2B Partner

| Stakeholder | Current Pain Point | How TrustChain Solves It | Measurable Business Impact |
| :--- | :--- | :--- | :--- |
| **Manufacturer / Farmer FPO** | Brand erosion, fake lookalikes, GI dilution | Mints an immutable digital batch passport at origin with unique QR code | Protects brand trust & unlocks export price premiums |
| **Quality Lab / Regulator (CDSCO, FSSAI, NABL)** | Paper test reports & slow manual recall notices | Signs on-chain `QualityChecked` or triggers instant `flagBatch()` recall | Recall propagation drops from weeks to **seconds** |
| **C&F Agent & Cold-Chain Logistics** | Custody disputes when temperature spikes occur | Logs timestamped `InTransit` handover + IoT temp/humidity metrics | Clear liability boundaries & faster invoice settlement |
| **Pharmacy / Jan Aushadhi / Retailer** | Risk of unknowingly stocking counterfeit or recalled stock | Pre-acceptance scan checks supplier role & live recall status | Zero liability from selling flagged batches |
| **Indian Consumer / Patient** | No simple way to verify medicine or spice authenticity | Scans pack QR in browser (no app install needed) for instant verdict | Protects patient safety & confirms printed MRP (₹) |

---

## 3. Why Blockchain (vs. Centralised Database)?
- **No Single Owner:** In India, a manufacturer, a third-party NABL lab, a C&F distributor, and a retail pharmacy do not share one central ERP. A smart contract acts as a neutral, shared ledger.
- **Role-Based Cryptographic Enforcement:** `TrustChainProvenance.sol` enforces that a retailer cannot forge a CDSCO lab test, and a distributor cannot backdate manufacturing.
- **Append-Only Audit Trail:** Historical checkpoints cannot be silently altered or deleted during regulatory audits.
