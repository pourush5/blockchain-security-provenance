const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("TrustChainProvenance", function () {
  let contract;
  let admin, producer, inspector, distributor, retailer, outsider;

  const Role = {
    None: 0,
    Producer: 1,
    Inspector: 2,
    Distributor: 3,
    Retailer: 4,
  };

  const Stage = {
    Created: 0,
    QualityChecked: 1,
    InTransit: 2,
    AtRetailer: 3,
    Sold: 4,
    Flagged: 5,
  };

  beforeEach(async function () {
    [admin, producer, inspector, distributor, retailer, outsider] =
      await ethers.getSigners();

    const Factory = await ethers.getContractFactory("TrustChainProvenance");
    contract = await Factory.deploy();
    await contract.waitForDeployment();

    await contract.assignRole(producer.address, Role.Producer, "BharatBio Labs Hyderabad");
    await contract.assignRole(inspector.address, Role.Inspector, "CDSCO Lab Hyderabad");
    await contract.assignRole(distributor.address, Role.Distributor, "Bhiwandi Cold-Chain Hub");
    await contract.assignRole(retailer.address, Role.Retailer, "Jan Aushadhi Kendra Pune");
  });

  it("assigns roles properly and restricts assignRole to admin", async function () {
    const [role, name] = await contract.getActor(producer.address);
    expect(role).to.equal(Role.Producer);
    expect(name).to.equal("BharatBio Labs Hyderabad");

    await expect(
      contract.connect(outsider).assignRole(outsider.address, Role.Producer, "Fake Co")
    ).to.be.revertedWith("Only regulator admin allowed");
  });

  it("allows an authorised Producer to register a batch and prevents duplicates", async function () {
    await expect(
      contract.connect(producer).registerBatch(
        "IND-PHARMA-001",
        "Glargine Insulin",
        "Pharma",
        "Hyderabad, Telangana",
        640,
        "2026-10-01",
        "2028-09-30",
        "WHO-GMP batch packed",
        "Temp: 4.0C"
      )
    )
      .to.emit(contract, "BatchRegistered")
      .withArgs("IND-PHARMA-001", "IND-PHARMA-001", "Glargine Insulin", producer.address, 640);

    await expect(
      contract.connect(producer).registerBatch(
        "IND-PHARMA-001",
        "Duplicate",
        "Pharma",
        "Hyderabad",
        640,
        "2026-10-01",
        "2028-09-30",
        "Notes",
        "Metric"
      )
    ).to.be.revertedWith("Batch ID already exists");

    await expect(
      contract.connect(outsider).registerBatch(
        "IND-FAKE-001",
        "Fake Drug",
        "Pharma",
        "Unknown",
        100,
        "2026-10-01",
        "2028-09-30",
        "Notes",
        "Metric"
      )
    ).to.be.revertedWith("Only authorised Producer can register");
  });

  it("tracks full origin-to-consumer lifecycle and enforces role-based stages", async function () {
    await contract.connect(producer).registerBatch(
      "IND-TEA-001",
      "Darjeeling First Flush",
      "GI Agri",
      "Kurseong, West Bengal",
      1250,
      "2026-04-12",
      "2027-10-11",
      "GI Tag #001 harvest",
      "Moisture: 2.9%"
    );

    // Retailer cannot forge QualityChecked
    await expect(
      contract.connect(retailer).recordEvent(
        "IND-TEA-001",
        Stage.QualityChecked,
        "Fake Lab",
        "Forged test",
        "Pass"
      )
    ).to.be.revertedWith("Only Inspector can certify quality");

    // Inspector certifies
    await contract.connect(inspector).recordEvent(
      "IND-TEA-001",
      Stage.QualityChecked,
      "FSSAI Lab, Siliguri",
      "MRL 0.00 ppm verified",
      "FSSAI-OK"
    );

    // Distributor logs transit
    await contract.connect(distributor).recordEvent(
      "IND-TEA-001",
      Stage.InTransit,
      "Okhla Hub, New Delhi",
      "Sealed foil tins in transit",
      "Humidity: 35%"
    );

    // Retailer receives and sells
    await contract.connect(retailer).recordEvent(
      "IND-TEA-001",
      Stage.AtRetailer,
      "Indiranagar, Bengaluru",
      "Received at store",
      "Packs: 200"
    );

    await contract.connect(retailer).recordEvent(
      "IND-TEA-001",
      Stage.Sold,
      "Indiranagar, Bengaluru",
      "Purchased via UPI",
      "Tx Verified"
    );

    // Cannot log further events after Sold
    await expect(
      contract.connect(retailer).recordEvent(
        "IND-TEA-001",
        Stage.AtRetailer,
        "Elsewhere",
        "Replay attempt",
        "None"
      )
    ).to.be.revertedWith("Batch already sold to consumer");

    const history = await contract.getBatchHistory("IND-TEA-001");
    expect(history.length).to.equal(5);
    expect(history[0].stage).to.equal(Stage.Created);
    expect(history[4].stage).to.equal(Stage.Sold);

    const verification = await contract.verifyBatch("IND-TEA-001");
    expect(verification.exists).to.equal(true);
    expect(verification.isFlagged).to.equal(false);
    expect(verification.currentStage).to.equal(Stage.Sold);
    expect(verification.eventCount).to.equal(5);
  });

  it("supports flagging/recalling a batch and blocks subsequent updates", async function () {
    await contract.connect(producer).registerBatch(
      "IND-PHARMA-999",
      "Azithromycin 500mg",
      "Pharma",
      "Baddi, HP",
      119,
      "2026-09-10",
      "2028-09-09",
      "Packed at Unit-B",
      "Lot: HP-551"
    );

    await expect(
      contract.connect(inspector).flagBatch("IND-PHARMA-999", "Heat spike 39.4C")
    )
      .to.emit(contract, "BatchFlagged")
      .withArgs("IND-PHARMA-999", "IND-PHARMA-999", inspector.address, "Heat spike 39.4C");

    const verification = await contract.verifyBatch("IND-PHARMA-999");
    expect(verification.exists).to.equal(true);
    expect(verification.isFlagged).to.equal(true);
    expect(verification.currentStage).to.equal(Stage.Flagged);
    expect(verification.flagReason).to.equal("Heat spike 39.4C");

    await expect(
      contract.connect(retailer).recordEvent(
        "IND-PHARMA-999",
        Stage.AtRetailer,
        "Retail Store",
        "Trying to sell recalled batch",
        "None"
      )
    ).to.be.revertedWith("Batch is flagged/recalled");
  });

  it("identifies unknown/counterfeit batch IDs cleanly via verifyBatch", async function () {
    const verification = await contract.verifyBatch("FAKE-QR-12345");
    expect(verification.exists).to.equal(false);
    expect(verification.eventCount).to.equal(0);
  });
});
