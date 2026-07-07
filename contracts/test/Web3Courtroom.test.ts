import { expect } from "chai";
import { ethers } from "hardhat";
import { loadFixture } from "@nomicfoundation/hardhat-toolbox/network-helpers";
import type { Web3Courtroom } from "../typechain-types";

// Enum mirrors (must match Web3Courtroom.sol)
const Status = { Open: 0n, AwaitingRuling: 1n, Resolved: 2n, Cancelled: 3n };
const Ruling = { None: 0n, PlaintiffWins: 1n, DefendantWins: 2n, Split: 3n, Dismissed: 4n };
const Category = { Service: 0, Contract: 1, Sale: 2, Freelance: 3, DigitalDelivery: 4, Other: 5 };

const hashOf = (text: string) => ethers.keccak256(ethers.toUtf8Bytes(text));
const ZERO_HASH = "0x" + "00".repeat(32);

describe("Web3Courtroom", () => {
  async function deployFixture() {
    const [owner, arbitrator, plaintiff, defendant, stranger] = await ethers.getSigners();

    const factory = await ethers.getContractFactory("Web3Courtroom", owner);
    const courtroom = (await factory.deploy(arbitrator.address)) as Web3Courtroom;

    return { courtroom, owner, arbitrator, plaintiff, defendant, stranger };
  }

  /** Fixture with one freshly created case (id = 1). */
  async function caseFixture() {
    const ctx = await deployFixture();
    await ctx.courtroom
      .connect(ctx.plaintiff)
      .createCase(
        "Undelivered freelance website",
        "I paid 1 ETH for a website that was never delivered.",
        ctx.defendant.address,
        Category.Freelance,
        ethers.parseEther("1"),
        ethers.ZeroAddress
      );
    return ctx;
  }

  describe("deployment", () => {
    it("stores owner and default arbitrator", async () => {
      const { courtroom, owner, arbitrator } = await loadFixture(deployFixture);
      expect(await courtroom.owner()).to.equal(owner.address);
      expect(await courtroom.defaultArbitrator()).to.equal(arbitrator.address);
    });

    it("rejects zero-address arbitrator", async () => {
      const factory = await ethers.getContractFactory("Web3Courtroom");
      await expect(factory.deploy(ethers.ZeroAddress)).to.be.revertedWithCustomError(
        factory,
        "InvalidArbitrator"
      );
    });
  });

  describe("createCase", () => {
    it("creates a case with correct fields and emits CaseCreated", async () => {
      const { courtroom, arbitrator, plaintiff, defendant } = await loadFixture(deployFixture);

      await expect(
        courtroom
          .connect(plaintiff)
          .createCase(
            "Undelivered freelance website",
            "I paid 1 ETH for a website that was never delivered.",
            defendant.address,
            Category.Freelance,
            ethers.parseEther("1"),
            ethers.ZeroAddress
          )
      )
        .to.emit(courtroom, "CaseCreated")
        .withArgs(
          1n,
          plaintiff.address,
          defendant.address,
          arbitrator.address,
          Category.Freelance,
          ethers.parseEther("1"),
          "Undelivered freelance website"
        );

      const c = await courtroom.getCase(1n);
      expect(c.plaintiff).to.equal(plaintiff.address);
      expect(c.defendant).to.equal(defendant.address);
      expect(c.arbitrator).to.equal(arbitrator.address);
      expect(c.status).to.equal(Status.Open);
      expect(c.ruling).to.equal(Ruling.None);
      expect(await courtroom.caseCount()).to.equal(1n);
    });

    it("indexes the case for both participants", async () => {
      const { courtroom, plaintiff, defendant } = await loadFixture(caseFixture);
      expect(await courtroom.getCasesByParticipant(plaintiff.address)).to.deep.equal([1n]);
      expect(await courtroom.getCasesByParticipant(defendant.address)).to.deep.equal([1n]);
    });

    it("supports a custom arbitrator per case", async () => {
      const { courtroom, plaintiff, defendant, stranger } = await loadFixture(deployFixture);
      await courtroom
        .connect(plaintiff)
        .createCase("t", "d", defendant.address, Category.Other, 0n, stranger.address);
      expect((await courtroom.getCase(1n)).arbitrator).to.equal(stranger.address);
    });

    it("rejects suing yourself or the zero address", async () => {
      const { courtroom, plaintiff } = await loadFixture(deployFixture);
      await expect(
        courtroom
          .connect(plaintiff)
          .createCase("t", "d", plaintiff.address, Category.Other, 0n, ethers.ZeroAddress)
      ).to.be.revertedWithCustomError(courtroom, "InvalidDefendant");
      await expect(
        courtroom
          .connect(plaintiff)
          .createCase("t", "d", ethers.ZeroAddress, Category.Other, 0n, ethers.ZeroAddress)
      ).to.be.revertedWithCustomError(courtroom, "InvalidDefendant");
    });

    it("rejects an arbitrator who is one of the parties", async () => {
      const { courtroom, plaintiff, defendant } = await loadFixture(deployFixture);
      await expect(
        courtroom
          .connect(plaintiff)
          .createCase("t", "d", defendant.address, Category.Other, 0n, defendant.address)
      ).to.be.revertedWithCustomError(courtroom, "InvalidArbitrator");
    });

    it("rejects an empty or oversized title", async () => {
      const { courtroom, plaintiff, defendant } = await loadFixture(deployFixture);
      await expect(
        courtroom
          .connect(plaintiff)
          .createCase("", "d", defendant.address, Category.Other, 0n, ethers.ZeroAddress)
      ).to.be.revertedWithCustomError(courtroom, "StringTooLong");
      await expect(
        courtroom
          .connect(plaintiff)
          .createCase("x".repeat(121), "d", defendant.address, Category.Other, 0n, ethers.ZeroAddress)
      ).to.be.revertedWithCustomError(courtroom, "StringTooLong");
    });
  });

  describe("submitArgument", () => {
    const text = "The deadline in clause 3 was missed by 45 days.";

    it("stores the hash and emits the full text", async () => {
      const { courtroom, plaintiff } = await loadFixture(caseFixture);

      await expect(courtroom.connect(plaintiff).submitArgument(1n, hashOf(text), text))
        .to.emit(courtroom, "ArgumentSubmitted")
        .withArgs(1n, plaintiff.address, hashOf(text), text);

      const args = await courtroom.getArguments(1n);
      expect(args).to.have.length(1);
      expect(args[0].author).to.equal(plaintiff.address);
      expect(args[0].contentHash).to.equal(hashOf(text));
    });

    it("allows the defendant to respond", async () => {
      const { courtroom, defendant } = await loadFixture(caseFixture);
      const reply = "The scope changed twice; delivery was renegotiated.";
      await courtroom.connect(defendant).submitArgument(1n, hashOf(reply), reply);
      expect((await courtroom.getArguments(1n))[0].author).to.equal(defendant.address);
    });

    it("rejects non-parties", async () => {
      const { courtroom, stranger } = await loadFixture(caseFixture);
      await expect(
        courtroom.connect(stranger).submitArgument(1n, hashOf(text), text)
      ).to.be.revertedWithCustomError(courtroom, "NotParty");
    });

    it("rejects a hash that does not match the content", async () => {
      const { courtroom, plaintiff } = await loadFixture(caseFixture);
      await expect(
        courtroom.connect(plaintiff).submitArgument(1n, hashOf("other"), text)
      ).to.be.revertedWith("hash/content mismatch");
    });

    it("rejects arguments after submissions close", async () => {
      const { courtroom, arbitrator, plaintiff } = await loadFixture(caseFixture);
      await courtroom.connect(arbitrator).recordAIOpinion(1n, hashOf("opinion"));
      await expect(
        courtroom.connect(plaintiff).submitArgument(1n, hashOf(text), text)
      ).to.be.revertedWithCustomError(courtroom, "InvalidStatus");
    });
  });

  describe("submitEvidence", () => {
    it("anchors evidence and emits EvidenceSubmitted", async () => {
      const { courtroom, plaintiff } = await loadFixture(caseFixture);
      const contentHash = hashOf("contract.pdf bytes");

      await expect(
        courtroom
          .connect(plaintiff)
          .submitEvidence(1n, "Signed contract", "PDF of the signed agreement", contentHash)
      )
        .to.emit(courtroom, "EvidenceSubmitted")
        .withArgs(1n, plaintiff.address, 0n, contentHash, "Signed contract", "PDF of the signed agreement");

      const evidence = await courtroom.getEvidence(1n);
      expect(evidence).to.have.length(1);
      expect(evidence[0].submittedBy).to.equal(plaintiff.address);
      expect(evidence[0].contentHash).to.equal(contentHash);
    });

    it("rejects an empty hash", async () => {
      const { courtroom, plaintiff } = await loadFixture(caseFixture);
      await expect(
        courtroom.connect(plaintiff).submitEvidence(1n, "x", "y", ZERO_HASH)
      ).to.be.revertedWithCustomError(courtroom, "EmptyHash");
    });

    it("rejects non-parties and closed cases", async () => {
      const { courtroom, arbitrator, plaintiff, stranger } = await loadFixture(caseFixture);
      await expect(
        courtroom.connect(stranger).submitEvidence(1n, "x", "y", hashOf("z"))
      ).to.be.revertedWithCustomError(courtroom, "NotParty");

      await courtroom.connect(arbitrator).recordAIOpinion(1n, hashOf("opinion"));
      await expect(
        courtroom.connect(plaintiff).submitEvidence(1n, "x", "y", hashOf("z"))
      ).to.be.revertedWithCustomError(courtroom, "InvalidStatus");
    });
  });

  describe("recordAIOpinion", () => {
    it("anchors the opinion hash and moves the case to AwaitingRuling", async () => {
      const { courtroom, arbitrator } = await loadFixture(caseFixture);
      const opinionHash = hashOf("structured AI opinion JSON");

      await expect(courtroom.connect(arbitrator).recordAIOpinion(1n, opinionHash))
        .to.emit(courtroom, "AIOpinionRecorded")
        .withArgs(1n, opinionHash);

      const c = await courtroom.getCase(1n);
      expect(c.aiOpinionHash).to.equal(opinionHash);
      expect(c.status).to.equal(Status.AwaitingRuling);
    });

    it("only the arbitrator may record it", async () => {
      const { courtroom, plaintiff } = await loadFixture(caseFixture);
      await expect(
        courtroom.connect(plaintiff).recordAIOpinion(1n, hashOf("x"))
      ).to.be.revertedWithCustomError(courtroom, "NotArbitrator");
    });

    it("cannot be recorded twice", async () => {
      const { courtroom, arbitrator } = await loadFixture(caseFixture);
      await courtroom.connect(arbitrator).recordAIOpinion(1n, hashOf("x"));
      await expect(
        courtroom.connect(arbitrator).recordAIOpinion(1n, hashOf("y"))
      ).to.be.revertedWithCustomError(courtroom, "InvalidStatus");
    });
  });

  describe("resolveCase", () => {
    it("records the ruling and closes the case", async () => {
      const { courtroom, arbitrator } = await loadFixture(caseFixture);
      await courtroom.connect(arbitrator).recordAIOpinion(1n, hashOf("opinion"));

      const decisionHash = hashOf("full decision document");
      await expect(
        courtroom
          .connect(arbitrator)
          .resolveCase(1n, Ruling.PlaintiffWins, "Delivery obligation was breached.", decisionHash)
      )
        .to.emit(courtroom, "CaseResolved")
        .withArgs(1n, arbitrator.address, Ruling.PlaintiffWins, decisionHash, "Delivery obligation was breached.");

      const c = await courtroom.getCase(1n);
      expect(c.status).to.equal(Status.Resolved);
      expect(c.ruling).to.equal(Ruling.PlaintiffWins);
      expect(c.decisionHash).to.equal(decisionHash);
      expect(c.decidedAt).to.be.greaterThan(0n);
    });

    it("may skip the AI step (resolve directly from Open)", async () => {
      const { courtroom, arbitrator } = await loadFixture(caseFixture);
      await courtroom.connect(arbitrator).resolveCase(1n, Ruling.Dismissed, "No merit.", hashOf("doc"));
      expect((await courtroom.getCase(1n)).status).to.equal(Status.Resolved);
    });

    it("only the arbitrator may resolve", async () => {
      const { courtroom, plaintiff } = await loadFixture(caseFixture);
      await expect(
        courtroom.connect(plaintiff).resolveCase(1n, Ruling.PlaintiffWins, "s", hashOf("doc"))
      ).to.be.revertedWithCustomError(courtroom, "NotArbitrator");
    });

    it("rejects Ruling.None and double resolution", async () => {
      const { courtroom, arbitrator } = await loadFixture(caseFixture);
      await expect(
        courtroom.connect(arbitrator).resolveCase(1n, Ruling.None, "s", hashOf("doc"))
      ).to.be.revertedWithCustomError(courtroom, "InvalidStatus");

      await courtroom.connect(arbitrator).resolveCase(1n, Ruling.Split, "s", hashOf("doc"));
      await expect(
        courtroom.connect(arbitrator).resolveCase(1n, Ruling.Split, "s", hashOf("doc"))
      ).to.be.revertedWithCustomError(courtroom, "InvalidStatus");
    });
  });

  describe("cancelCase", () => {
    it("lets the plaintiff withdraw before the defendant participates", async () => {
      const { courtroom, plaintiff } = await loadFixture(caseFixture);
      await expect(courtroom.connect(plaintiff).cancelCase(1n))
        .to.emit(courtroom, "CaseCancelled")
        .withArgs(1n, plaintiff.address);
      expect((await courtroom.getCase(1n)).status).to.equal(Status.Cancelled);
    });

    it("blocks cancellation after the defendant has participated", async () => {
      const { courtroom, plaintiff, defendant } = await loadFixture(caseFixture);
      const reply = "I contest this.";
      await courtroom.connect(defendant).submitArgument(1n, hashOf(reply), reply);
      await expect(courtroom.connect(plaintiff).cancelCase(1n)).to.be.revertedWith(
        "defendant already active"
      );
    });

    it("only the plaintiff may cancel", async () => {
      const { courtroom, defendant } = await loadFixture(caseFixture);
      await expect(courtroom.connect(defendant).cancelCase(1n)).to.be.revertedWith("only plaintiff");
    });
  });

  describe("admin", () => {
    it("owner can rotate the default arbitrator", async () => {
      const { courtroom, owner, arbitrator, stranger } = await loadFixture(deployFixture);
      await expect(courtroom.connect(owner).setDefaultArbitrator(stranger.address))
        .to.emit(courtroom, "DefaultArbitratorChanged")
        .withArgs(arbitrator.address, stranger.address);
      expect(await courtroom.defaultArbitrator()).to.equal(stranger.address);
    });

    it("non-owner cannot", async () => {
      const { courtroom, stranger } = await loadFixture(deployFixture);
      await expect(
        courtroom.connect(stranger).setDefaultArbitrator(stranger.address)
      ).to.be.revertedWithCustomError(courtroom, "NotOwner");
    });
  });

  describe("views", () => {
    it("reverts for unknown case ids", async () => {
      const { courtroom } = await loadFixture(deployFixture);
      await expect(courtroom.getCase(1n)).to.be.revertedWithCustomError(courtroom, "CaseNotFound");
      await expect(courtroom.getCase(0n)).to.be.revertedWithCustomError(courtroom, "CaseNotFound");
    });
  });
});
