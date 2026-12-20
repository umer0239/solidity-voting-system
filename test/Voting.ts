
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { network } from "hardhat";

describe("Voting", async function () {
  const { viem } = await network.create();

  it("Should add a candidate successfully", async function () {
    const voting = await viem.deployContract("Voting");

    await voting.write.addCandidate(["Ahmed"]);

    assert.equal(await voting.read.candidateCount(), 1n);

    const candidate = await voting.read.getCandidate([1n]);

    assert.equal(candidate[1], "Ahmed");
    assert.equal(candidate[2], 0n);
  });

  it("Should allow a voter to vote", async function () {
    const voting = await viem.deployContract("Voting");

    const [, voter] = await viem.getWalletClients();

    await voting.write.addCandidate(["Ahmed"]);
    await voting.write.startVoting();

    await voting.write.vote([1n], {
      account: voter.account,
    });

    assert.equal(
      await voting.read.hasVoted([voter.account.address]),
      true
    );

    const candidate = await voting.read.getCandidate([1n]);

    assert.equal(candidate[2], 1n);
  });

  it("Should reject a second vote from the same wallet", async function () {
    const voting = await viem.deployContract("Voting");

    const [, voter] = await viem.getWalletClients();

    await voting.write.addCandidate(["Ahmed"]);
    await voting.write.startVoting();

    await voting.write.vote([1n], {
      account: voter.account,
    });

    await viem.assertions.revertWith(
      voting.write.vote([1n], {
        account: voter.account,
      }),
      "You have already voted"
    );
  });

  it("Should reject an invalid candidate ID", async function () {
    const voting = await viem.deployContract("Voting");

    await voting.write.startVoting();

    await viem.assertions.revertWith(
      voting.write.vote([1n]),
      "Invalid candidate ID"
    );
  });

  it("Should prevent non-admin from adding candidates", async function () {
    const voting = await viem.deployContract("Voting");

    const [, nonAdmin] = await viem.getWalletClients();

    await viem.assertions.revertWith(
      voting.write.addCandidate(["Ali"], {
        account: nonAdmin.account,
      }),
      "Only admin can add candidates"
    );
  });

  it("Should return all registered candidates", async function () {
    const voting = await viem.deployContract("Voting");

    await voting.write.addCandidate(["Ahmed"]);
    await voting.write.addCandidate(["Ali"]);
    await voting.write.addCandidate(["Mohammed"]);

    const candidates = await voting.read.getAllCandidates();

    assert.equal(candidates.length, 3);
    assert.equal(candidates[0].name, "Ahmed");
    assert.equal(candidates[1].name, "Ali");
    assert.equal(candidates[2].name, "Mohammed");
  });

  it("Should start voting successfully", async function () {
    const voting = await viem.deployContract("Voting");

    await voting.write.startVoting();

    assert.equal(await voting.read.votingOpen(), true);
  });

  it("Should end voting successfully", async function () {
    const voting = await viem.deployContract("Voting");

    await voting.write.startVoting();
    await voting.write.endVoting();

    assert.equal(await voting.read.votingOpen(), false);
  });

  it("Should reject voting when voting is closed", async function () {
    const voting = await viem.deployContract("Voting");

    await voting.write.addCandidate(["Ahmed"]);

    await viem.assertions.revertWith(
      voting.write.vote([1n]),
      "Voting is not open"
    );
  });
  it("Should return the candidate with the highest votes", async function () {
  const voting = await viem.deployContract("Voting");

  const [, voter1, voter2, voter3] = await viem.getWalletClients();

  await voting.write.addCandidate(["Ahmed"]);
  await voting.write.addCandidate(["Ali"]);
  await voting.write.addCandidate(["Mohammed"]);

  await voting.write.startVoting();

  // Ahmed gets 1 vote
  await voting.write.vote([1n], {
    account: voter1.account,
  });

  // Ali gets 2 votes
  await voting.write.vote([2n], {
    account: voter2.account,
  });

  await voting.write.vote([2n], {
    account: voter3.account,
  });

  const leader = await voting.read.getLeadingCandidate();

  assert.equal(leader[0], 2n);
  assert.equal(leader[1], "Ali");
  assert.equal(leader[2], 2n);
});
it("Should prevent adding candidates after voting starts", async function () {
  const voting = await viem.deployContract("Voting");

  await voting.write.addCandidate(["Ahmed"]);

  await voting.write.startVoting();

  await viem.assertions.revertWith(
    voting.write.addCandidate(["Ali"]),
    "Voting has already started"
  );

  assert.equal(await voting.read.candidateCount(), 1n);
});
it("Should emit CandidateAdded event when adding a candidate", async function () {
  const voting = await viem.deployContract("Voting");

  await viem.assertions.emit(
    voting.write.addCandidate(["Ahmed"]),
    voting,
    "CandidateAdded"
  );
});
it("Should emit VoteCast event when a voter votes", async function () {
  const voting = await viem.deployContract("Voting");

  const [, voter] = await viem.getWalletClients();

  await voting.write.addCandidate(["Ahmed"]);
  await voting.write.startVoting();

  await viem.assertions.emit(
    voting.write.vote([1n], {
      account: voter.account,
    }),
    voting,
    "VoteCast"
  );
});
});
