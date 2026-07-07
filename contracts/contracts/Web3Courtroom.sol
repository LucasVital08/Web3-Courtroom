// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title Web3Courtroom
 * @author Web3 Courtroom (portfolio project)
 * @notice On-chain registry for digital dispute resolution: parties open a
 *         case, submit arguments and evidence (as content hashes), an AI
 *         opinion hash is anchored on-chain and an arbitrator records the
 *         final decision.
 *
 * @dev Design notes (gas & storage):
 *      - Files are NEVER stored on-chain. Evidence and arguments are anchored
 *        by their keccak256 content hash; the original content lives off-chain
 *        (user device, IPFS, S3...). Anyone can later re-hash the content and
 *        verify it against the on-chain record.
 *      - Human-readable strings kept in storage (title, evidence name, decision
 *        summary) are length-capped to bound gas costs.
 *      - Argument full text is emitted in the `ArgumentSubmitted` event only
 *        (event data is far cheaper than storage); storage keeps just the hash.
 *      - This is an educational/portfolio MVP, not a court of law. Decisions
 *        recorded here have no legal force.
 */
contract Web3Courtroom {
    // ---------------------------------------------------------------------
    // Types
    // ---------------------------------------------------------------------

    /// @notice Lifecycle of a case.
    /// @dev Open            -> parties may submit arguments/evidence
    ///      AwaitingRuling  -> submissions closed, AI opinion anchored, waiting for arbitrator
    ///      Resolved        -> final decision recorded, case closed
    ///      Cancelled       -> withdrawn by the plaintiff before any ruling
    enum Status {
        Open,
        AwaitingRuling,
        Resolved,
        Cancelled
    }

    /// @notice Outcome of an arbitrated case.
    enum Ruling {
        None,
        PlaintiffWins,
        DefendantWins,
        Split,
        Dismissed
    }

    /// @notice High-level category of the dispute.
    enum Category {
        Service,
        Contract,
        Sale,
        Freelance,
        DigitalDelivery,
        Other
    }

    struct Case {
        uint256 id;
        address plaintiff;
        address defendant;
        address arbitrator;
        string title;
        string description;
        Category category;
        uint256 amountInDispute; // in wei; 0 means "not informed"
        uint64 createdAt;
        Status status;
        bytes32 aiOpinionHash; // keccak256 of the structured AI opinion (0x0 if none)
        Ruling ruling;
        string decisionSummary;
        bytes32 decisionHash; // keccak256 of the full decision document
        uint64 decidedAt;
    }

    struct Evidence {
        address submittedBy;
        string name;
        bytes32 contentHash; // keccak256 of the file/content
        uint64 timestamp;
    }

    struct Argument {
        address author;
        bytes32 contentHash; // keccak256 of the argument text
        uint64 timestamp;
    }

    // ---------------------------------------------------------------------
    // Storage
    // ---------------------------------------------------------------------

    /// @notice Contract owner (can rotate the default arbitrator).
    address public owner;

    /// @notice Arbitrator used when a case is created without a custom one.
    address public defaultArbitrator;

    /// @notice Total number of cases ever created. Case ids are 1-based.
    uint256 public caseCount;

    mapping(uint256 => Case) private _cases;
    mapping(uint256 => Evidence[]) private _evidence;
    mapping(uint256 => Argument[]) private _arguments;

    /// @dev Every case id in which an address is plaintiff or defendant.
    mapping(address => uint256[]) private _casesByParticipant;

    uint256 private constant MAX_TITLE_LENGTH = 120;
    uint256 private constant MAX_DESCRIPTION_LENGTH = 2000;
    uint256 private constant MAX_EVIDENCE_NAME_LENGTH = 120;
    uint256 private constant MAX_SUMMARY_LENGTH = 1000;

    // ---------------------------------------------------------------------
    // Events
    // ---------------------------------------------------------------------

    event CaseCreated(
        uint256 indexed caseId,
        address indexed plaintiff,
        address indexed defendant,
        address arbitrator,
        Category category,
        uint256 amountInDispute,
        string title
    );

    /// @dev `content` (full argument text) is intentionally event-only: it is
    ///      retrievable from logs but never occupies contract storage.
    event ArgumentSubmitted(
        uint256 indexed caseId,
        address indexed author,
        bytes32 contentHash,
        string content
    );

    event EvidenceSubmitted(
        uint256 indexed caseId,
        address indexed submittedBy,
        uint256 evidenceIndex,
        bytes32 contentHash,
        string name,
        string description
    );

    event AIOpinionRecorded(uint256 indexed caseId, bytes32 opinionHash);

    event CaseResolved(
        uint256 indexed caseId,
        address indexed arbitrator,
        Ruling ruling,
        bytes32 decisionHash,
        string decisionSummary
    );

    event CaseCancelled(uint256 indexed caseId, address indexed by);

    event DefaultArbitratorChanged(address indexed previous, address indexed current);

    // ---------------------------------------------------------------------
    // Errors
    // ---------------------------------------------------------------------

    error NotOwner();
    error NotArbitrator();
    error NotParty();
    error CaseNotFound(uint256 caseId);
    error InvalidStatus(Status current);
    error InvalidDefendant();
    error InvalidArbitrator();
    error EmptyHash();
    error StringTooLong(string field);

    // ---------------------------------------------------------------------
    // Modifiers
    // ---------------------------------------------------------------------

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    modifier caseExists(uint256 caseId) {
        if (caseId == 0 || caseId > caseCount) revert CaseNotFound(caseId);
        _;
    }

    /// @dev Restricts to the plaintiff or the defendant of the case.
    modifier onlyParty(uint256 caseId) {
        Case storage c = _cases[caseId];
        if (msg.sender != c.plaintiff && msg.sender != c.defendant) revert NotParty();
        _;
    }

    modifier onlyArbitrator(uint256 caseId) {
        if (msg.sender != _cases[caseId].arbitrator) revert NotArbitrator();
        _;
    }

    modifier inStatus(uint256 caseId, Status expected) {
        Status current = _cases[caseId].status;
        if (current != expected) revert InvalidStatus(current);
        _;
    }

    // ---------------------------------------------------------------------
    // Constructor
    // ---------------------------------------------------------------------

    /// @param arbitrator Default arbitrator for cases created without a custom one.
    constructor(address arbitrator) {
        if (arbitrator == address(0)) revert InvalidArbitrator();
        owner = msg.sender;
        defaultArbitrator = arbitrator;
    }

    // ---------------------------------------------------------------------
    // Case lifecycle
    // ---------------------------------------------------------------------

    /**
     * @notice Opens a new dispute against `defendant`.
     * @param title            Short case title (<= 120 chars).
     * @param description      Statement of the dispute (<= 2000 chars).
     * @param defendant        The counterparty being disputed against.
     * @param category         Dispute category.
     * @param amountInDispute  Disputed amount in wei (0 = not informed).
     * @param customArbitrator Optional arbitrator; pass address(0) to use the default.
     * @return caseId The id of the newly created case (1-based).
     */
    function createCase(
        string calldata title,
        string calldata description,
        address defendant,
        Category category,
        uint256 amountInDispute,
        address customArbitrator
    ) external returns (uint256 caseId) {
        if (defendant == address(0) || defendant == msg.sender) revert InvalidDefendant();
        if (bytes(title).length == 0 || bytes(title).length > MAX_TITLE_LENGTH) {
            revert StringTooLong("title");
        }
        if (bytes(description).length > MAX_DESCRIPTION_LENGTH) {
            revert StringTooLong("description");
        }

        address arbitrator = customArbitrator == address(0) ? defaultArbitrator : customArbitrator;
        if (arbitrator == msg.sender || arbitrator == defendant) revert InvalidArbitrator();

        caseId = ++caseCount;

        Case storage c = _cases[caseId];
        c.id = caseId;
        c.plaintiff = msg.sender;
        c.defendant = defendant;
        c.arbitrator = arbitrator;
        c.title = title;
        c.description = description;
        c.category = category;
        c.amountInDispute = amountInDispute;
        c.createdAt = uint64(block.timestamp);
        c.status = Status.Open;

        _casesByParticipant[msg.sender].push(caseId);
        _casesByParticipant[defendant].push(caseId);

        emit CaseCreated(caseId, msg.sender, defendant, arbitrator, category, amountInDispute, title);
    }

    /**
     * @notice Submits an argument for a case. Only the parties may argue and
     *         only while the case is Open.
     * @dev The full text is emitted in the event; storage keeps only the hash,
     *      which is enough to later prove exactly what was said.
     * @param caseId      Target case.
     * @param contentHash keccak256 of `content` (computed client-side and
     *                    validated here to keep the invariant cheaply).
     * @param content     Argument text (event-only).
     */
    function submitArgument(
        uint256 caseId,
        bytes32 contentHash,
        string calldata content
    ) external caseExists(caseId) onlyParty(caseId) inStatus(caseId, Status.Open) {
        if (contentHash == bytes32(0)) revert EmptyHash();
        require(keccak256(bytes(content)) == contentHash, "hash/content mismatch");

        _arguments[caseId].push(
            Argument({author: msg.sender, contentHash: contentHash, timestamp: uint64(block.timestamp)})
        );

        emit ArgumentSubmitted(caseId, msg.sender, contentHash, content);
    }

    /**
     * @notice Anchors a piece of evidence by its content hash.
     * @param caseId      Target case.
     * @param name        Human-readable evidence name (<= 120 chars).
     * @param description Short description (event-only, not stored).
     * @param contentHash keccak256 of the evidence file/content.
     */
    function submitEvidence(
        uint256 caseId,
        string calldata name,
        string calldata description,
        bytes32 contentHash
    ) external caseExists(caseId) onlyParty(caseId) inStatus(caseId, Status.Open) {
        if (contentHash == bytes32(0)) revert EmptyHash();
        if (bytes(name).length == 0 || bytes(name).length > MAX_EVIDENCE_NAME_LENGTH) {
            revert StringTooLong("name");
        }

        _evidence[caseId].push(
            Evidence({
                submittedBy: msg.sender,
                name: name,
                contentHash: contentHash,
                timestamp: uint64(block.timestamp)
            })
        );

        emit EvidenceSubmitted(
            caseId,
            msg.sender,
            _evidence[caseId].length - 1,
            contentHash,
            name,
            description
        );
    }

    /**
     * @notice Anchors the hash of the AI-generated preliminary opinion and
     *         closes the submission phase (Open -> AwaitingRuling).
     * @dev Only the case arbitrator may do this: the opinion is an input to
     *      the ruling, so it is recorded by the neutral role.
     */
    function recordAIOpinion(
        uint256 caseId,
        bytes32 opinionHash
    ) external caseExists(caseId) onlyArbitrator(caseId) inStatus(caseId, Status.Open) {
        if (opinionHash == bytes32(0)) revert EmptyHash();

        Case storage c = _cases[caseId];
        c.aiOpinionHash = opinionHash;
        c.status = Status.AwaitingRuling;

        emit AIOpinionRecorded(caseId, opinionHash);
    }

    /**
     * @notice Records the final decision and closes the case.
     * @dev Allowed from Open (arbitrator may skip the AI step) or AwaitingRuling.
     * @param caseId          Target case.
     * @param ruling          Outcome (must not be Ruling.None).
     * @param decisionSummary Short human-readable justification (<= 1000 chars).
     * @param decisionHash    keccak256 of the full decision document.
     */
    function resolveCase(
        uint256 caseId,
        Ruling ruling,
        string calldata decisionSummary,
        bytes32 decisionHash
    ) external caseExists(caseId) onlyArbitrator(caseId) {
        Case storage c = _cases[caseId];
        if (c.status != Status.Open && c.status != Status.AwaitingRuling) {
            revert InvalidStatus(c.status);
        }
        if (ruling == Ruling.None) revert InvalidStatus(c.status);
        if (decisionHash == bytes32(0)) revert EmptyHash();
        if (bytes(decisionSummary).length > MAX_SUMMARY_LENGTH) {
            revert StringTooLong("decisionSummary");
        }

        c.ruling = ruling;
        c.decisionSummary = decisionSummary;
        c.decisionHash = decisionHash;
        c.decidedAt = uint64(block.timestamp);
        c.status = Status.Resolved;

        emit CaseResolved(caseId, msg.sender, ruling, decisionHash, decisionSummary);
    }

    /**
     * @notice Withdraws a case. Only the plaintiff, only while Open, and only
     *         before the defendant has participated (argued or filed evidence).
     */
    function cancelCase(uint256 caseId) external caseExists(caseId) inStatus(caseId, Status.Open) {
        Case storage c = _cases[caseId];
        require(msg.sender == c.plaintiff, "only plaintiff");
        require(!_defendantHasParticipated(caseId), "defendant already active");

        c.status = Status.Cancelled;
        emit CaseCancelled(caseId, msg.sender);
    }

    // ---------------------------------------------------------------------
    // Admin
    // ---------------------------------------------------------------------

    /// @notice Rotates the default arbitrator for future cases.
    function setDefaultArbitrator(address arbitrator) external onlyOwner {
        if (arbitrator == address(0)) revert InvalidArbitrator();
        emit DefaultArbitratorChanged(defaultArbitrator, arbitrator);
        defaultArbitrator = arbitrator;
    }

    // ---------------------------------------------------------------------
    // Views
    // ---------------------------------------------------------------------

    /// @notice Full case record.
    function getCase(uint256 caseId) external view caseExists(caseId) returns (Case memory) {
        return _cases[caseId];
    }

    /// @notice All anchored evidence for a case.
    function getEvidence(uint256 caseId) external view caseExists(caseId) returns (Evidence[] memory) {
        return _evidence[caseId];
    }

    /// @notice All argument records (hashes) for a case. Full text lives in
    ///         `ArgumentSubmitted` events.
    function getArguments(uint256 caseId) external view caseExists(caseId) returns (Argument[] memory) {
        return _arguments[caseId];
    }

    /// @notice Ids of every case where `participant` is plaintiff or defendant.
    function getCasesByParticipant(address participant) external view returns (uint256[] memory) {
        return _casesByParticipant[participant];
    }

    // ---------------------------------------------------------------------
    // Internal
    // ---------------------------------------------------------------------

    function _defendantHasParticipated(uint256 caseId) internal view returns (bool) {
        address defendant = _cases[caseId].defendant;

        Argument[] storage args = _arguments[caseId];
        for (uint256 i = 0; i < args.length; i++) {
            if (args[i].author == defendant) return true;
        }
        Evidence[] storage evs = _evidence[caseId];
        for (uint256 i = 0; i < evs.length; i++) {
            if (evs[i].submittedBy == defendant) return true;
        }
        return false;
    }
}
