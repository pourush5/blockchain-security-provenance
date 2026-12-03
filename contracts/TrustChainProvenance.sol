// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title TrustChainProvenance
 * @notice Blockchain-Based Supply Chain Provenance System tailored for the Indian context
 *         (Pharmaceuticals under CDSCO norms & GI-Tagged Agri products under FSSAI/GI norms).
 * @dev Keeps an immutable origin-to-consumer event trail per product batch so consumers
 *      can verify authenticity via QR code and B2B partners share a single source of truth.
 */
contract TrustChainProvenance {
    enum Role {
        None,
        Producer,    // Pharma Manufacturer / Farmer Producer Organisation (FPO)
        Inspector,   // CDSCO / FSSAI / NABL Accredited Quality Lab
        Distributor, // C&F Agent / Cold-Chain Logistics
        Retailer     // Pharmacy / Jan Aushadhi Kendra / Authorised Retail Store
    }

    enum Stage {
        Created,        // 0: Manufactured / Harvested & Registered at Origin
        QualityChecked, // 1: Lab Tested & Regulatory Certified (CDSCO / FSSAI)
        InTransit,      // 2: Dispatched via Cold-Chain / C&F Distributor
        AtRetailer,     // 3: Received at Pharmacy / Authorised Store
        Sold,           // 4: Dispensed / Purchased by End Consumer
        Flagged         // 5: Recalled / Tampering or Quality Alert
    }

    struct ActorProfile {
        Role role;
        string name;
    }

    struct ProductBatch {
        string batchId;
        string productName;
        string category;       // e.g., "Pharma", "GI Agri", "Ayurvedic"
        string originLocation; // e.g., "Hyderabad, Telangana"
        uint256 mrpInr;        // Maximum Retail Price in INR
        string mfgDate;        // e.g., "2026-10-15"
        string expiryDate;     // e.g., "2028-10-14"
        address currentOwner;
        Stage stage;
        bool exists;
        bool isFlagged;
        string flagReason;
    }

    struct ProvenanceEvent {
        Stage stage;
        address actor;
        string actorName;
        Role actorRole;
        string location;
        string notes;
        string metric; // e.g., "Temp: 4.2C | Cert: CDSCO-8821"
        uint256 timestamp;
    }

    address public immutable admin;
    mapping(address => ActorProfile) private actors;
    mapping(string => ProductBatch) private batches;
    mapping(string => ProvenanceEvent[]) private batchHistory;
    string[] private allBatchIds;

    event RoleAssigned(address indexed account, Role role, string actorName);
    event BatchRegistered(
        string indexed batchIdIndexed,
        string batchId,
        string productName,
        address indexed producer,
        uint256 mrpInr
    );
    event ProvenanceLogged(
        string indexed batchIdIndexed,
        string batchId,
        Stage stage,
        address indexed actor,
        string location
    );
    event BatchFlagged(
        string indexed batchIdIndexed,
        string batchId,
        address indexed flaggedBy,
        string reason
    );

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only regulator admin allowed");
        _;
    }

    modifier batchMustExist(string calldata batchId) {
        require(batches[batchId].exists, "Batch ID not found on ledger");
        _;
    }

    constructor() {
        admin = msg.sender;
        actors[msg.sender] = ActorProfile({
            role: Role.Inspector,
            name: "Central Regulator Admin (CDSCO/FSSAI)"
        });
        emit RoleAssigned(msg.sender, Role.Inspector, "Central Regulator Admin (CDSCO/FSSAI)");
    }

    /**
     * @notice Assign a supply chain role and display name to an Ethereum address.
     */
    function assignRole(
        address account,
        Role role,
        string calldata actorName
    ) external onlyAdmin {
        require(account != address(0), "Invalid address");
        require(bytes(actorName).length > 0, "Actor name required");
        actors[account] = ActorProfile({role: role, name: actorName});
        emit RoleAssigned(account, role, actorName);
    }

    /**
     * @notice Register a new high-value Indian product batch at origin.
     *         Only an authorised Producer can mint a new batch.
     */
    function registerBatch(
        string calldata batchId,
        string calldata productName,
        string calldata category,
        string calldata originLocation,
        uint256 mrpInr,
        string calldata mfgDate,
        string calldata expiryDate,
        string calldata initialNotes,
        string calldata metric
    ) external {
        ActorProfile memory profile = actors[msg.sender];
        require(profile.role == Role.Producer, "Only authorised Producer can register");
        require(bytes(batchId).length > 0, "Batch ID required");
        require(bytes(productName).length > 0, "Product name required");
        require(!batches[batchId].exists, "Batch ID already exists");

        batches[batchId] = ProductBatch({
            batchId: batchId,
            productName: productName,
            category: category,
            originLocation: originLocation,
            mrpInr: mrpInr,
            mfgDate: mfgDate,
            expiryDate: expiryDate,
            currentOwner: msg.sender,
            stage: Stage.Created,
            exists: true,
            isFlagged: false,
            flagReason: ""
        });

        allBatchIds.push(batchId);

        batchHistory[batchId].push(
            ProvenanceEvent({
                stage: Stage.Created,
                actor: msg.sender,
                actorName: profile.name,
                actorRole: profile.role,
                location: originLocation,
                notes: initialNotes,
                metric: metric,
                timestamp: block.timestamp
            })
        );

        emit BatchRegistered(batchId, batchId, productName, msg.sender, mrpInr);
        emit ProvenanceLogged(batchId, batchId, Stage.Created, msg.sender, originLocation);
    }

    /**
     * @notice Record a verified custody or quality checkpoint event for an existing batch.
     *         Each role is restricted to the stages it is authorised to certify.
     */
    function recordEvent(
        string calldata batchId,
        Stage nextStage,
        string calldata location,
        string calldata notes,
        string calldata metric
    ) external batchMustExist(batchId) {
        ProductBatch storage batch = batches[batchId];
        require(!batch.isFlagged, "Batch is flagged/recalled");
        require(batch.stage != Stage.Sold, "Batch already sold to consumer");
        require(bytes(location).length > 0, "Location required");

        ActorProfile memory profile = actors[msg.sender];
        require(profile.role != Role.None, "Caller has no supply chain role");

        if (nextStage == Stage.QualityChecked) {
            require(profile.role == Role.Inspector, "Only Inspector can certify quality");
        } else if (nextStage == Stage.InTransit) {
            require(profile.role == Role.Distributor, "Only Distributor can log transit");
        } else if (nextStage == Stage.AtRetailer || nextStage == Stage.Sold) {
            require(profile.role == Role.Retailer, "Only Retailer can log store/sale");
        } else {
            revert("Invalid stage transition");
        }

        batch.stage = nextStage;
        batch.currentOwner = msg.sender;

        batchHistory[batchId].push(
            ProvenanceEvent({
                stage: nextStage,
                actor: msg.sender,
                actorName: profile.name,
                actorRole: profile.role,
                location: location,
                notes: notes,
                metric: metric,
                timestamp: block.timestamp
            })
        );

        emit ProvenanceLogged(batchId, batchId, nextStage, msg.sender, location);
    }

    /**
     * @notice Flag or recall a batch due to failed lab test, cold-chain breach, or tampering.
     */
    function flagBatch(
        string calldata batchId,
        string calldata reason
    ) external batchMustExist(batchId) {
        ActorProfile memory profile = actors[msg.sender];
        require(
            msg.sender == admin || profile.role == Role.Inspector,
            "Only Admin or Inspector can flag batch"
        );
        require(bytes(reason).length > 0, "Reason required");

        ProductBatch storage batch = batches[batchId];
        require(!batch.isFlagged, "Batch already flagged");

        batch.isFlagged = true;
        batch.stage = Stage.Flagged;
        batch.flagReason = reason;

        string memory actorDisplay = bytes(profile.name).length > 0
            ? profile.name
            : "Regulator Admin";

        batchHistory[batchId].push(
            ProvenanceEvent({
                stage: Stage.Flagged,
                actor: msg.sender,
                actorName: actorDisplay,
                actorRole: profile.role,
                location: "Regulatory Compliance Desk",
                notes: reason,
                metric: "STATUS: RECALLED",
                timestamp: block.timestamp
            })
        );

        emit BatchFlagged(batchId, batchId, msg.sender, reason);
    }

    /**
     * @notice Consumer QR verification endpoint: returns authenticity status & summary.
     */
    function verifyBatch(string calldata batchId)
        external
        view
        returns (
            bool exists,
            bool isFlagged,
            Stage currentStage,
            string memory productName,
            string memory originLocation,
            uint256 mrpInr,
            uint256 eventCount,
            string memory flagReason
        )
    {
        ProductBatch memory b = batches[batchId];
        return (
            b.exists,
            b.isFlagged,
            b.stage,
            b.productName,
            b.originLocation,
            b.mrpInr,
            batchHistory[batchId].length,
            b.flagReason
        );
    }

    function getBatch(string calldata batchId)
        external
        view
        batchMustExist(batchId)
        returns (ProductBatch memory)
    {
        return batches[batchId];
    }

    function getBatchHistory(string calldata batchId)
        external
        view
        batchMustExist(batchId)
        returns (ProvenanceEvent[] memory)
    {
        return batchHistory[batchId];
    }

    function getAllBatchIds() external view returns (string[] memory) {
        return allBatchIds;
    }

    function getActor(address account)
        external
        view
        returns (Role role, string memory name)
    {
        ActorProfile memory profile = actors[account];
        return (profile.role, profile.name);
    }
}
