import { ethers } from "ethers";
import contractMeta from "../contracts/TrustChainProvenance.json";

export const LOCAL_RPC_URL = "http://127.0.0.1:8545";

export const STAGES = [
  { id: 0, key: "Created", label: "Origin Registered", badgeClass: "badge-indigo" },
  { id: 1, key: "QualityChecked", label: "Lab / Quality Certified", badgeClass: "badge-saffron" },
  { id: 2, key: "InTransit", label: "In Transit (C&F / Cold-Chain)", badgeClass: "badge-indigo" },
  { id: 3, key: "AtRetailer", label: "At Pharmacy / Retail Store", badgeClass: "badge-green" },
  { id: 4, key: "Sold", label: "Sold to Consumer", badgeClass: "badge-green" },
  { id: 5, key: "Flagged", label: "Recalled / Flagged", badgeClass: "badge-red" },
];

export const ROLES = {
  0: "None",
  1: "Producer (Manufacturer / FPO)",
  2: "Inspector (CDSCO / FSSAI Lab)",
  3: "Distributor (C&F / Cold-Chain)",
  4: "Retailer (Pharmacy / Store)",
};

export function getContractMeta() {
  return contractMeta;
}

export function getStageInfo(stageIndex) {
  return STAGES[Number(stageIndex)] || STAGES[0];
}

export function shortenAddress(addr) {
  if (!addr) return "";
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export function formatTimestamp(unixSeconds) {
  const num = Number(unixSeconds);
  if (!num) return "-";
  return new Date(num * 1000).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export async function getReadContract(useMetaMask = false) {
  const provider =
    useMetaMask && typeof window !== "undefined" && window.ethereum
      ? new ethers.BrowserProvider(window.ethereum)
      : new ethers.JsonRpcProvider(LOCAL_RPC_URL);

  const [net, code] = await Promise.all([
    provider.getNetwork(),
    provider.getCode(contractMeta.address),
  ]);

  if (code === "0x") {
    throw new Error(
      `Smart contract not deployed at ${contractMeta.address} on Chain ${Number(
        net.chainId
      )}. Run "npm run deploy:local" (or switch MetaMask to Hardhat Local Chain 31337) and refresh.`
    );
  }

  return new ethers.Contract(contractMeta.address, contractMeta.abi, provider);
}

export async function getWriteContract(signerMode, selectedDemoAddress) {
  if (signerMode === "metamask") {
    if (typeof window === "undefined" || !window.ethereum) {
      throw new Error("MetaMask is not installed in this browser.");
    }
    const provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    const signer = await provider.getSigner();
    return new ethers.Contract(contractMeta.address, contractMeta.abi, signer);
  }

  const provider = new ethers.JsonRpcProvider(LOCAL_RPC_URL);
  const signer = await provider.getSigner(selectedDemoAddress);
  return new ethers.Contract(contractMeta.address, contractMeta.abi, signer);
}

export async function checkNodeStatus(signerMode = "demo") {
  try {
    if (signerMode === "metamask" && typeof window !== "undefined" && window.ethereum) {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const net = await provider.getNetwork();
      const code = await provider.getCode(contractMeta.address);
      return {
        connected: code !== "0x",
        chainId: Number(net.chainId),
        contractDeployed: code !== "0x",
      };
    }

    const provider = new ethers.JsonRpcProvider(LOCAL_RPC_URL);
    const net = await provider.getNetwork();
    const code = await provider.getCode(contractMeta.address);
    return {
      connected: true,
      chainId: Number(net.chainId),
      contractDeployed: code !== "0x",
    };
  } catch {
    return {
      connected: false,
      chainId: null,
      contractDeployed: false,
    };
  }
}

export async function fetchBatchFull(batchId, useMetaMask = false) {
  const contract = await getReadContract(useMetaMask);
  const v = await contract.verifyBatch(batchId);
  if (!v.exists) {
    return { exists: false, batchId };
  }

  const [batch, history] = await Promise.all([
    contract.getBatch(batchId),
    contract.getBatchHistory(batchId),
  ]);

  return {
    exists: true,
    batchId: batch.batchId,
    productName: batch.productName,
    category: batch.category,
    originLocation: batch.originLocation,
    mrpInr: Number(batch.mrpInr),
    mfgDate: batch.mfgDate,
    expiryDate: batch.expiryDate,
    currentOwner: batch.currentOwner,
    stage: Number(batch.stage),
    isFlagged: batch.isFlagged,
    flagReason: batch.flagReason,
    history: history.map((ev) => ({
      stage: Number(ev.stage),
      actor: ev.actor,
      actorName: ev.actorName,
      actorRole: Number(ev.actorRole),
      location: ev.location,
      notes: ev.notes,
      metric: ev.metric,
      timestamp: Number(ev.timestamp),
    })),
  };
}

export async function fetchAllBatches(useMetaMask = false) {
  const contract = await getReadContract(useMetaMask);
  const ids = await contract.getAllBatchIds();
  const list = await Promise.all(ids.map((id) => fetchBatchFull(id, useMetaMask)));
  return list.filter((b) => b.exists).reverse();
}
