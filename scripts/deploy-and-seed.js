const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

const Role = {
  None: 0,
  Producer: 1,
  Inspector: 2,
  Distributor: 3,
  Retailer: 4,
};

async function main() {
  const [admin, producer, inspector, distributor, retailer] =
    await hre.ethers.getSigners();

  console.log("Deploying TrustChainProvenance with Regulator Admin:", admin.address);

  const Factory = await hre.ethers.getContractFactory("TrustChainProvenance");
  const contract = await Factory.deploy();
  await contract.waitForDeployment();

  const contractAddress = await contract.getAddress();
  console.log("TrustChainProvenance deployed at:", contractAddress);

  // Assign standard Indian supply-chain roles to local Hardhat accounts
  const roleAssignments = [
    {
      signer: producer,
      role: Role.Producer,
      name: "BharatBio & GI Co-op (Producer)",
      label: "Producer (Manufacturer / FPO)",
    },
    {
      signer: inspector,
      role: Role.Inspector,
      name: "CDSCO / FSSAI NABL Quality Lab (Inspector)",
      label: "Inspector (Quality Lab)",
    },
    {
      signer: distributor,
      role: Role.Distributor,
      name: "Bhiwandi-Okhla Cold-Chain C&F (Distributor)",
      label: "Distributor (C&F / Logistics)",
    },
    {
      signer: retailer,
      role: Role.Retailer,
      name: "Jan Aushadhi & GI Retail Store (Retailer)",
      label: "Retailer (Pharmacy / Store)",
    },
  ];

  for (const item of roleAssignments) {
    const tx = await contract
      .connect(admin)
      .assignRole(item.signer.address, item.role, item.name);
    await tx.wait();
    console.log(`Assigned ${item.label}: ${item.signer.address}`);
  }

  // Load and seed the Indian supply chain dataset
  const datasetPath = path.join(
    __dirname,
    "..",
    "data",
    "indian_supply_chain_events.json"
  );
  const dataset = JSON.parse(fs.readFileSync(datasetPath, "utf8"));

  const roleToSigner = {
    Producer: producer,
    Inspector: inspector,
    Distributor: distributor,
    Retailer: retailer,
  };

  for (const batch of dataset.batches) {
    const txCreate = await contract
      .connect(producer)
      .registerBatch(
        batch.batchId,
        batch.productName,
        batch.category,
        batch.originLocation,
        batch.mrpInr,
        batch.mfgDate,
        batch.expiryDate,
        batch.initialNotes,
        batch.metric
      );
    await txCreate.wait();
    console.log(`Seeded batch: ${batch.batchId} (${batch.productName})`);

    for (const ev of batch.events || []) {
      const signer = roleToSigner[ev.role];
      const txEv = await contract
        .connect(signer)
        .recordEvent(batch.batchId, ev.stage, ev.location, ev.notes, ev.metric);
      await txEv.wait();
    }

    if (batch.flagReason) {
      const txFlag = await contract
        .connect(inspector)
        .flagBatch(batch.batchId, batch.flagReason);
      await txFlag.wait();
      console.log(`Flagged batch (recall demo): ${batch.batchId}`);
    }
  }

  // Export contract ABI, address, and demo account directory to React frontend
  const artifact = await hre.artifacts.readArtifact("TrustChainProvenance");
  const network = await hre.ethers.provider.getNetwork();

  const frontendContractsDir = path.join(
    __dirname,
    "..",
    "frontend",
    "src",
    "contracts"
  );
  fs.mkdirSync(frontendContractsDir, { recursive: true });

  const exportPayload = {
    contractName: "TrustChainProvenance",
    address: contractAddress,
    chainId: Number(network.chainId),
    deployedAt: new Date().toISOString(),
    demoActors: [
      {
        key: "admin",
        roleId: Role.Inspector,
        roleLabel: "Regulator Admin (CDSCO/FSSAI)",
        address: admin.address,
      },
      ...roleAssignments.map((item, idx) => ({
        key: ["producer", "inspector", "distributor", "retailer"][idx],
        roleId: item.role,
        roleLabel: item.label,
        displayName: item.name,
        address: item.signer.address,
      })),
    ],
    abi: artifact.abi,
  };

  const outFile = path.join(frontendContractsDir, "TrustChainProvenance.json");
  fs.writeFileSync(outFile, JSON.stringify(exportPayload, null, 2));
  console.log("Exported ABI & deployment metadata to:", outFile);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
