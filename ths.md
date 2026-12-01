1.1 The Problem
Bitcoin [1] enables two strangers to exchange value without going through a bank. Ethereum [2]
goes further with the notion of programmable code. However, both of these systems have low
throughput, like ~7 TPS for Bitcoin and ~15 TPS for Ethereum. The traditional payment systems
have thousands of TPS [3]. Why is that? Well, it's because every node verifies every transaction.
This is important for security in the network, but it limits speed.
With layer 2 systems, the execution can be moved off-chain. You'll have a sequencer that will
batch transactions and compute the state commitment and post it to L1. And because on L1
they will validate the commitment, they don't need to check each transaction.
There are two common ways to do rollups. One is called ZK Rollup. You'll send a crypto proof
with the batch to L1. The proof can be verified instantly on L1. The second way is called
Optimistic Rollup. You'll just submit the state root and then you'll have a challenge window. If
nobody in that challenge window submits the challenge, then the batch is final.
Both of the designs you can have them in theory. You don't have many measured data on how
they behave in a failure case. But in this framework, ZK will have a shorter finality rule. For
optimistic, they will not be validating any proof at the time of submission.
1.2 Motivation
Distributed systems is one of the core topics in service, software, etc.
architecture. Van Steen and Tanenbaum [4] present the notion of blockchain as a
5
hybrid architecture of distributed systems and provide the description of fault tolerance.
They do not go deep into Layer 2 protocols and nor do they compare different
approaches of rollups in a failure scenario.
Thus we are taking an approach of studying the blockchain from systems perspective.
We have seen the descriptions of Layer 2 and the normal case performance of these.
But we are still missing a better understanding of how different families of rollups
(there are two families) work in a failure scenario (especially when we are testing
them together in the same conditions).

1.3 Research Gap
Most of the academic papers around Layer 2 protocols are around security proof,

normal case performance in throughput. We are seeing they can run at scale in
production deployments. But we are still missing the measurement of their failure
behaviour. The behaviour in case of sequencer crash, invalid state submission, chain
reorganisations for the different architectures, or a comparison of both under the
same conditions.
We see many comparisons around throughput under good load condition, latency
when the se
quencer is working. And the cost under not congested conditions. These are
the easier cases. But we see the case of sequencer outages and short chain
reorganizations happening in real life systems.
normal. We did not find any work published in this respect measuring ZK and Optimistic
behaviors side-by-side in these conditions with reproducible setup.



Chapter 2

Background: Layer 2 Scaling

Solutions

Blockchains are slow on purpose. This chapter explains why. It shows how ZK and Optimistic rollups deal with that problem in the code we built.

2.1 Blockchain Fundamentals

Bitcoin [1] lets people trade value without a bank. Ethereum [2] adds code you can program. Both have a cap on how much they can handle: around seven transactions per second for Bitcoin and around fifteen for Ethereum, while payment networks handle thousands [3]. Every node checks every transaction. That gives the network security, but it also limits throughput.

We treat a blockchain as a state machine [4]. We count on three properties: agreement on transaction order, finality of confirmed blocks and data availability for auditing. Layer 2 gets these properties from Layer 1 through the commitment posted on-chain.

2.2 The Layer 2 Execution Model

Layer 2 moves execution off the base chain [6]. A sequencer orders and runs transactions off-chain, then posts a state commitment to a Layer 1 contract. Layer 1 checks the commitment. It does not run each transaction again. This spreads the fixed cost of one Layer 1 submission across all transactions in the batch [7].

9

2. Background: Layer 2 Scaling Solutions

ZK submissions include a validity proof. Optimistic submissions include no proof. Rely on a fraud challenge that happens after the fact [7]. In this thesis, gas means EVM gas units from Hardhat receipts. We use it to compare the two local submissions. Hardhat has no market gas price, so we do not convert gas to ETH or dollars.

2.3 ZK Rollups

A ZK Rollup attaches a validity proof to each state commitment [7]. A prover generates a proof that the old state changes correctly to the new state [8]. The Layer 1 verifier can. Reject the batch from that proof alone, so it does not wait for a challenge [7]. Production systems use Groth16, PLONK and STARKs [8, 9, 10]. Our framework replaces the verifier with a mock.

Security. Safety comes from proof soundness [7]: a dishonest sequencer cannot produce a proof for a wrong transition. In this testbed, finality follows the proof plus five L1 blocks (Chapter 6); production parameters differ.

Constraints. Real proofs are expensive to generate. Pairing-based verification also costs more than a hash comparison [8]. Our mock proof uses a domain-separated keccak hash,. Its timing is not a production cost estimate. PLONK [9] and STARKs [10] reduce this overhead in ways.

Framework

instantiation.

Both

sequencers

call

l2_common.commitment.batch_merkle_root. It builds a keccak256 binary Merkle root over ABI-encoded (from,to,value) tuples. This is a batch commitment. It is not a post-execution state trie root. ZKVerifier.sol takes that root with a 32-byte proof and checks only that the proof is non-zero. There is no circuit and no pairing check. We keep the rule that a proof is required at submission. We do not claim real proving cost. The ZK batch size is 100 transactions and the polling interval is 5 seconds.

2.4 Optimistic Rollups

An Rollup posts a state root without a proof and opens a challenge window [11]. During that window, an observer can submit a fraud proof. Production deployments such as Optimism and Arbitrum use a seven-day window. We compress

10

2. Background: Layer 2 Scaling Solutions

it to ten L1 blocks so that experiments finish quickly. Hardhat mines on transactions, so the window has no fixed wall-clock length.

Production fraud proofs use a bisection protocol. It narrows the dispute to one instruction, which Layer 1 re-executes [11]. A batch becomes final when its window closes without a challenge. OptimisticVerifier.sol models four states: PENDING, SOFT_FINAL, HARD_FINAL. Challenged.

Security. Safety needs least one honest watcher. That watcher must challenge roots before the window closes [11]. The guarantee is economic: the sequencer can lose collateral [7].

Constraints. The challenge window delays withdrawals to Layer 1. A liquidity provider can offer an exit for a fee. Watchers need the full transaction data to rebuild state and EIP-4844 blobs reduce that data cost in deployments [12].

Framework instantiation. L2-optimistic/sequencer.py submits the batch commitment without proof generation. Both sequencers call l2_common.commitment.batch_merkle_root on ABI-encoded (from,to,value) tuples. The Optimistic batch size is 200 transactions and the polling interval is 8 seconds. Both sequencers cache the verifier handle after the load. If deployment is still pending, they retry on the batch. We trigger recovery scenarios from the harness. Read them from Prometheus on ports 9100 (ZK) and 9101 (Optimistic).

Both rollup families move execution off-chain and anchor security on Layer 1. The difference is the link between the two. ZK uses proof verification. Optimistic uses a delayed challenge window. This choice explains the finality rule and invalid-submission handling. Configuration explains the rest: batch thresholds drive crash loss and the larger commitment struct explains the small gas difference (Chapter 6). Table 2.1 compares the two designs. The gas row describes production systems; in our testbed both submissions are close. Optimistic is slightly higher because its commitment struct is larger (Chapter 6)Chapter 3

Work

The rollup literature covers formal security analysis and mainnet throughput under normal load. It rarely tests both architectures under the adverse conditions with the same instrumentation. This chapter reviews what exists, identifies where it stops and explains what this framework contributes.

3.1 Academic Research on Layer 2 Protocols

3.1.1 Systematisation of Knowledge

Thibault et al. Provide a systematisation of Layer 2 blockchain protocols [7]. Their taxonomy organises the design space into four families. Payment channels, exemplified by the Lightning Network and Raiden, enable off-chain transfers between fixed pairs of participants. Sidechains, including Plasma and various commit-chain designs, operate as -independent chains that periodically anchor their state to the parent chain. Rollups, encompassing both ZK and variants, post transaction data on-chain while moving execution off-chain. Hybrid approaches such as Validium and Volition blend on-chain and off-chain data availability to offer a trade-off between cost and security.

The systematisation provides a taxonomy and analyses security properties at a theoretical level. What it does not include is any measurement of how these systems behave under failure conditions. The absence of controlled experiments leaves open whether the theoretical security guarantees hold under failure conditions.

13

3. Related Work

3.1.2 ZK Rollup Research

Bünz et al. Introduced Bulletproofs, a proof system that generates zero knowledge range proofs without a trusted setup ceremony [13]. By eliminating that ceremony, Bulletproofs removed a barrier to deploying zero-knowledge schemes in decentralised settings. Subsequent work extended this toward SNARKs of verifying general computation, the foundation for ZK Rollups over arbitrary smart contract logic.

The zkSync documentation describes a ZK Rollup design focused on proof generation and EVM compatibility [14]. The Scroll project [15] describes an on-chain verifier based on a SNARK proof. The ZKVerifier contract in this thesis takes its pattern from these designs: a submission function that requires a proof and a finalisation check tied to block confirmation. We compress the confirmation delay to five blocks and replace the BN254 pairing check with a hash comparison, so the framework does not require hardware.

Neither of these bodies of work measures ZK Rollup behaviour when something breaks—no systematic data exists on finality under Layer 1 reorganisations or sequencer outages. That is the gap this thesis addresses.

3.1.3 Optimistic Rollup Research

Kalodner et al. Introduced Arbitrum, one of the Optimistic Rollups [11]. Their main contribution is the fault game: a multi-round dispute protocol that narrows disagreement to a single instruction, which the Layer 1 contract re-executes to settle the dispute. This avoids re-executing the batch on-chain.

The OptimisticVerifier contract in this thesis borrows two patterns from Arbitrum Nitro [16] and Optimism Bedrock [17]: the challenge window and the four-state commitment lifecycle (PENDING, SOFT_FINAL, HARD_FINAL, CHALLENGED). The difference is that our dispute resolution is simplified to an outcome—any challenge() call invalidates the root—rather than the full interactive bisection game. This preserves the property we care about for comparison (incorrect roots can be blocked before finality) without the implementation complexity that production systems require.

Kalodner et al. Discuss sequencer liveness,. The cost of failure recovery has not been measured in a controlled setting. That is one of the four gaps this thesis addresses.

3.2 Industry Implementations

The design of this framework drew directly from four production codebases.

Figure 3.1 shows the GitHub repositories examined; each contributed patterns that appear in the verifier contracts or sequencer logic described in Chapter 5.

Figure 3.1: Studied repositories

3.2.1 Arbitrum

Arbitrum is a deployed Optimistic Rollup on Ethereum mainnet [16]. It uses a seven-day challenge window and an interactive fraud proof mechanism based on the Arbitrum Virtual Machine. Optimism uses Cannon as its fault proof machine [18]. If the centralised sequencer goes offline, a decentralised validator set can take over transaction ordering.

This is directly relevant to the design in Chapter 5: the ten-block challenge window and the binary challenge outcome in OptimisticVerifier're simplified versions of the Arbitrum model. The simplification removes the -round bisec

3. Related Work tion game but keeps the property needed for comparison—an incorrect state root can be blocked before it becomes final.

In this section we discuss how the game keeps the property needed for comparison—an incorrect state root can be blocked before it becomes final.

3.2.2 Optimism

Optimism introduced the OP Stack, a framework that lets other teams deploy rollup chains sharing the same security model [19]. Its Bedrock upgrade defines a staged withdrawal lifecycle: pending, soft‑final while the challenge window is open and hard‑final once the window closes without a dispute or the withdrawal is explicitly finalised.

The OptimisticVerifier contract in this thesis takes this lifecycle model directly from Bedrock. The four states (PENDING, SOFT_FINAL, HARD_FINAL, CHALLENGED) let the dashboard and test suite observe transitions between stages. The four states make the finality rule visible in the contracts; the four states do not produce a wall‑clock latency measurement in Chapter 6.

3.2.3 ZkSync. Starknet

zkSync targets EVM compatibility with validity proofs [14]. StarkNet uses the Cairo language with a proof system [20, 21]. STARKs scale efficiently for computations and require no trusted setup, though they produce larger proof objects than SNARKs. Both projects have spent years optimising proof generation on hardware.

The ZKVerifier contract in this framework follows the confirmation model from zkSync Era (see Figure 3.1): a submit() function that requires a proof object and a finalisation check gated on block confirmation count. The proof generation step in the ZK sequencer simplifies the zkSync design by replacing BN254 elliptic‑curve pairings with a domain‑separated keccak proof, so the evaluation does not require specialist hardware. Neither zkSync nor StarkNet publishes data on sequencer downtime or failure recovery, which's one of the gaps this thesis addresses.

Both contracts borrow their submission and event patterns from the production systems. Both contracts use indexed events for off‑chain monitoring. Do not import an external access‑control library and neither submit() function has an owner check. 16

3. Related Work

Access control is outside the comparison, because both sequencers submit directly to the local Hardhat node.

3.3 Gap Analysis and Thesis Contribution

Reading across this literature, four areas come up repeatedly where empirical data is missing. The framework addresses all four directly.

Finality rule under testbed conditions.

The literature describes the finality properties of both rollup families,. The literature does not compare them under the same conditions. The framework records the submission block and the block at which each contract’s finality rule is satisfied. The result in Chapter 6 is a finality rule difference: the ZK path waits five L1 blocks after proof acceptance and the Optimistic path waits a ten‑block challenge window. No wall‑clock finality rule is measured in Hardhat. The production gap follows from assumed protocol parameters.

Loss set after RPC failure.

When the RPC connection drops during batch assembly, the sequencer loses the unconfirmed set. The controlled comparison records that loss set and checks Layer 1 state integrity; the comparison does not measure restart time. The results show that both sequencers preserve Layer 1 state while losing the pending set. The Optimistic path loses transactions because its larger batch threshold holds them longer.

Controlled comparison.

Existing benchmarks evaluate a rollup architecture in isolation, making comparison difficult because environmental conditions differ. Running both sequencers against the Layer 1 node simultaneously, with identical block timing and gas pricing, is the core design choice that makes the results in Chapter 6 directly comparable.

Reproducibility.

Existing performance data for Layer 2 systems comes from mainnet observations or proprietary benchmarks that others cannot replicate. This framework is open‑source. Deployable with one command. Another researcher can verify every number in Chapter 6. Run the same scenarios with different parameters.

3. Related Work

3.4 Where the Existing Literature Leaves Off

Existing work is either production systems optimised for execution or academic papers analysing theoretical properties. What is missing is a comparison of both approaches under the same conditions, with the same instrumentation, under adversarial scenarios. This framework addresses that gap. Chapter 4 describes the design choices that make a controlled comparison possible. Chapter 5 covers the code


Chapter 4

Framework. Architecture

This chapter walks through the testbed design. Both rollup types run against the Layer 1 node. So the environment is. The architecture is the only thing that differs. The framework logs the finality rule, L1 submission latency, the loss set after an RPC failure and the commitment and mock proof timings on their own. One Docker command starts the stack.

4.1 Design Requirements

Five requirements shaped the design:

Finality rule comparison. Both contracts store the submission block and the block where the finality rule is met. We report the rule and the shared L1 submission step. Hardhat gives no wall-clock finality measurement.

Failure observation. We drop the RPC connection while a batch is being put together. We record the pending transactions lost and the Layer 1 state integrity. We do not time a restart. Normal execution alone would leave the loss behaviour untested.

Shared Layer 1. Both rollups use one Hardhat node. Separate nodes or separate runs would let the environment, than the architecture, explain any difference.

Single-command deployment. The testbed starts with docker compose up--build. Reproducing the results should not need steps that differ between machines.

Instrumentation. Each sequencer exports throughput, batch counts, L1 submission latency and, for ZK, proof generation time. Prometheus stores them and

19

4. Framework Design and Architecture

Grafana displays them.

4.2 System Architecture

Four components work together to compare the two rollup types.

The first is an Ethereum node running Hardhat [5]. It hosts both verifier contracts. So network delay and block timing affect both rollups equally. Cannot favour one architecture.

The second is two sequencers, each a Python process in one Docker [22] container. They connect to the shared node, with ZK on port 5000 and Optimistic on port 5001. Separate processes mean one can crash while the other keeps running, so failures can be measured in isolation.

The third is a Flask [23] dashboard. It shows metrics from both sequencers and triggers the staged scenarios, including RPC loss.

The fourth is the metrics stack. Prometheus [24] scrapes both sequencers on ports 9100 and 9101 and Grafana [25] plots the time series for analysis.

Figure 4.1 shows how these pieces connect.

ZK sequencer

port 5000

Scenario driver

(Flask dashboard)

sequencer

port 5001

scrapes metrics

Prometheus

ports 9100 and 9101

Figure 4.1: Framework components

Shared Hardhat L1

ZKVerifier and

OptimisticVerifier

queries

Grafana

One Docker Compose [26] command starts every component. Table 4.1 lists what we measure and how.

20

4. Framework Design and Architecture

What We

Measure

Method

Unit

Finality rule

Record submission block and

rule-satisfaction block

L1 blocks

Transaction

counters

Record accepted transactions and

confirmed batches

Counts

Batching

Record batch size and timing

Tx per batch

Commitment and

mock proof

Time spent computing the batch

commitment and, for ZK, the

proof

Seconds (live

histograms);

milliseconds

(isolated timings)

L1 gas per

submission

Gas from Hardhat receipts (local

receipts only; not a mainnet figure)

Gas units

Commitment

parity

Check whether both paths derive

the same canonical batch

commitment

Binary

Table 4.1: Measurement dimensions

4.3 How Transactions Flow Through the

Framework

Figure 4.2 shows one run. The scenario posts a transaction to a sequencer, which adds it to the pending pool. When the threshold is reached the sequencer builds a batch. Both paths build the commitment. The ZK path also builds a proof. Layer 1 then applies the rule for that path. We record the submission block and the rule-satisfaction block. Hardhat gives no wall-clock finality time.

4.4 Why These Design Choices

We use a domain-separated keccak hash as a proof instead of a real zk SNARK. Real proofs need elliptic-curve pairings, are far slower and usually need hardware. The mock keeps repeated runs. Both sequencers still build the commitment and submit it to Layer 1, so the difference between requiring a proof and not requiring one remains. We do not extrapolate timings to production proving cost.

The ZK batch size is 100 transactions. The Optimistic batch size is 200. Bigger batches spread the fixed Layer 1 submission cost over transactions, as long as batch assembly stays fast. The ZK path adds a proof step, so it uses smaller batches and a shorter polling interval. The commitment takes a milliseconds per

21

4. Framework Design and Architecture

Scenario sends HTTP POST

Sequencer adds tx

to pending pool

Batch threshold

ZK: 100 tx / Opt: 200 tx

Both paths build the

keccak256 Merkle commitment

ZK path

add mock proof,

submit to L1

Verify proof + 5 blocks

then final

Optimistic path

submit commitment only

Open 10-block window

then final if unchallenged

Record submission block

and rule-satisfaction block

Figure 4.2: Transaction flow in the testbed

22

4. Framework Design and Architecture

The proof less (Chapter 6). Optimistic has no step, so it can use a larger batch and a longer interval. These are configuration choices, not a throughput optimum.

The Optimistic challenge window is compressed to 10 L1 blocks from the 7-day production value. Hardhat has no wall-clock block timer, so the window has no fixed length in minutes. A ten-block window keeps two things: invalid state can still be challenged before finality. Runs stay short.

Isolating each rollup on its Layer 1 node would add timing and block production differences that could skew the L1 submission results. One shared node removes that source of error.

4.5 Metrics We Export

Each sequencer exports metrics to Prometheus on its port: transaction count, batch count, throughput, L1 submission latency and proof generation time (ZK only). Latency and timing are stored as histograms so we can report percentiles. Table 4.2 maps each research question to its measurement and test artefact.

Question

What We Answer Supporting artefact

RQ1: Finality

Rule parameters and

L1 submission step

tests/integration/

test_dual_sequencer.py

RQ2: Recovery

Loss set and L1 state

integrity

tests/adversarial/

test_sequencer_crash.py

RQ3: Cost of

proof

commitment

and mock proof timings

tests/unit/

test_commitment.py

RQ4:

Reproducibility

Golden vector and

committed harness

measurement/

capture.py

Table 4.2: Research question mapping

4.5.1 Technology Stack

Table 4.3 lists the tools. Why we chose them. Each had to be source, easy to run locally and documented well enough for another researcher to replace it.

23

4. Framework Design and Architecture

Component

Layer 1 node

Technology

Hardhat [5]

Reason for choice

local blocks; no real

ETH needed; fast reset between

runs

Smart contracts

Solidity + ethers.js

Standard Ethereum toolchain;

compatible with Hardhat out of the

box

Sequencer processes Python 3 + web3.py

HTTP interface

Flask [23]

to iterate; logic is readable

without compiled-language

overhead

Lightweight; transaction submission

endpoint needs nothing heavier

Metrics export

Prometheus client

Metrics dashboard Grafana [25]

Each sequencer exposes counters

and histograms on a port

Standard time-series visualisation;

queries written in PromQL

Deployment

Docker Compose [26]

One command starts all services;

environment variables control every

parameter

Table 4.3: Technology stack

4.6 Configuration

Table 4.4 lists the parameters and their defaults. They are set in the Compose environment,. A different architectural choice needs an environment change and a stack restart, not a code change.

Parameter

Default

Purpose

ZK_BATCH_SIZE

100

Transactions per ZK batch

ZK_BATCH_INTERVAL

5

Seconds between ZK batch checks

ZK_GAS_LIMIT

200000

Gas limit for ZK submissions

(Hardhat estimate; not a

figure)

OPT_BATCH_SIZE

200

Transactions per Optimistic batch

OPT_BATCH_INTERVAL

OPT_GAS_LIMIT

8

250000

Seconds between Optimistic batch

checks

Gas limit for Optimistic submissions;

raised from 150000 after measuring

the Optimistic Commitment structs

storage cost

L1_RPC

http://localhost:

8545

Layer 1 RPC endpoint

Table 4.4: Framework parameters

These parameters live in docker-compose.yml. Researchers change the environment entry and leave the sequencer code alone. After changing a value, recreate the stack:

24

4. Framework Design and Architecture

# edit the parameter in docker-compose.yml, then:

docker compose up-d

This lets a researcher rerun the harness with another configuration and compare batch counts, commitment timings and gas receipts. On its own it gives no finality or throughput measurement.

4.7 What This Chapter Establishes

The framework gives both rollups the conditions: one Layer 1 node, one machine, one network. The choices in this chapter (batch sizes, the compressed challenge window and the keccak mock proof) trade cost for architectural faithfulness. We flag each one where it appears so the results can be read with the scope.

Two simplifications matter for the rest of the thesis. Transactions are not executed against a state tree. Both sequencers build a keccak256 Merkle batch commitment over ABI-encoded (from,to,value) tuples, not a post-execution state trie root. ZK proofs are also not checked cryptographically: the contract checks that a proof is present, not that it is correct. Both keep the properties the comparison needs. ZK still requires a proof at submission and Optimistic

There is still a need for a challenge period before things become final. Neither one covers the hardware and time cost of cryptography.

Chapter 5 walks through how each piece's put together: what the contracts hold, when the sequencers group things up and how the metrics layer logs timestamps.Chapter 5
Implementation Details
5.1 Overview
Chapter 4 set out the questions and the measurement plan. This chapter shows
what we built to answer them and which parts of production systems we left out.
Three parts had to work together:
1. The finality rules had to stay intact. The ZK contract takes a proof with
each submission and then waits five blocks. The Optimistic contract takes a
commitment without a proof and waits for a challenge window.
2. Both paths had to share one chain. The two sequencers talk to the same
Hardhat node at the same time. That way, differences in block timing cannot
explain the results.
3. Each step had to leave a record. We timestamp every state change and
store its outcome so we can check the logs later.
The code has three layers: Layer 1 contracts for finality, Layer 2 sequencers for
batching and submission, and Prometheus with Grafana for metrics. Where we left
something out, we say what we kept and how that affects the results.
5.2 Layer 1: Smart Contract Design
We based both contracts on patterns used in real rollups. ZKVerifier bor
rows the Groth16 verification shape from Scroll (Chapter 3, Section 3.2.3).
26
5. Implementation Details
OptimisticVerifier borrows the multi-state finality model from Optimism
Bedrock, also covered in Chapter 3.
5.2.1 Core Design Difference: Commitment Structures
The two designs store different data. In the ZK contract a commitment becomes
final after the proof is accepted and a confirmation delay passes. In the Optimistic
contract the commitment first enters a challenge period and becomes final only if
nobody disputes it. Table 5.1 lists the fields. The Optimistic struct uses nine storage
slots; the ZK struct uses six. That difference helps explain the higher per-submission
gas in Chapter 6.
Field
ZKVerifier
OptimisticVerifier
Batch
commitment
bytes32 stateRoot
bytes32 stateRoot
Inclusion block uint256 blockNumber
uint256 blockNumber
Proof data
bytes32 proofHash
—(not required)
Admission flag bool verified
—
Challenge data —
uint256
challengeDeadline,
bool challenged
Finality flag
—
bool finalized
Batch
metadata
uint256 batchSize,
uint256 timestamp
bytes32 batchHash,
uint256 batchSize,
uint256 timestamp,
uint256 l2BlockNumber
Submitter
—
address sequencer
Occupied storage slots: ZK 6, Optimistic 9 (two adjacent booleans pack)
Table 5.1: Commitment struct fields
The batchSize fields are ABI placeholders. We do not derive them from mea
sured transaction counts.
Both contracts name the batch field stateRoot. It holds a keccak256 binary
Merkle commitment over ABI-encoded (from,to,value) tuples. It is not a post
execution state trie root. In this thesis we call the value a batch commitment and
use “state root” only when talking about the general idea in related work.
5.2.2 ZKVerifier Contract
ZKVerifier anchors the ZK path on Layer 1. The sequencer sends a proof with
each commitment, and the contract keeps that commitment until the delay has
27
5. Implementation Details
passed. Two functions do the work:
1. submit(bytes32 stateRoot, bytes calldata proof) records the commit
ment and its proof. Verification is mocked: the function checks that a proof is
present but does not run the full BN254 pairing check of a production Groth16
verifier. Scroll [15] performs that check in production. We leave it out so the
tests stay quick.
2. isFinalized(uint256 id) returns true once the commitment has been
recorded for at least five more Layer 1 blocks. That gives us a block-based
delay before we treat the commitment as final.
Three choices are worth explaining:
Proof simplification: Full BN254 verification needs elliptic-curve pairings [8].
We keep the part that matters to the comparison: the sequencer must send a proof,
and there is no challenge window. The sequencer still builds a mock proof and the
contract still stores it. We only skip the pairing check.
Five-block delay: Five blocks keep each run short and still give us a block-based
delay. This is a rule of our testbed. We do not treat it as a guess about production
timing, and Chapter 6 treats the production delay as an assumption. We do not
simulate Layer 1 reorganisations.
State structure: Each batch gets a Commitment struct holding the commitment,
inclusion block, verification flag, proof hash, batch size, and timestamp. Every sub
mission emits an event, so the sequencer and dashboard can follow finality without
polling.
The contract is in l1/contracts/ZKVerifier.sol.
5.2.3 OptimisticVerifier Contract
OptimisticVerifier implements the challenge model used by Optimistic
rollups. We followed Optimism Bedrock [17] and Arbitrum Nitro [16]. It has four
functions:
1. submit(bytes32 stateRoot) records a commitment with no proof and opens
a challenge window. The deadline is the current block plus CHALLENGE_PERIOD
(10 blocks here).
28
5. Implementation Details
2. challenge(uint256 id) lets any observer dispute a commitment inside the
window. The contract records the challenge and marks the commitment in
valid. Production systems run an interactive dispute game. We use a simple
yes-or-no result.
3. finalize(uint256 id) marks a commitment finalized after its window
ends without a dispute.
4. isFinalized(uint256 id) returns true if the commitment was finalised or if
its window expired without a dispute. That covers both routes, so finality still
works if nobody calls finalize().
Challenge period: Our window is 10 Layer 1 blocks. Production systems use
7 days [11]. The shorter window keeps the experiments practical while leaving the
finality rule unchanged. Hardhat mines only when a transaction arrives, so the win
dow has no fixed wall-clock length and a scenario finishes in seconds.
Dispute resolution: A production fraud proof uses a bisection game and then
re-executes one VM step on chain. We record the dispute and invalidate the root
instead. That removes most of the complexity while keeping the rule we care about:
a bad root can be challenged before it becomes final.
Finality model: We use four states from Optimism Bedrock: PENDING,
SOFT_FINAL, HARD_FINAL, and CHALLENGED. The dashboard and tests can then tell
the stages apart. Chapter 6 uses those states: a commitment is soft-final while the
window is open and hard-final once it closes without a challenge or after an explicit
call to finalize().
The contract is in l1/contracts/OptimisticVerifier.sol.
5.3 Layer 2: Sequencer Processes
Both sequencers do the same job: keep a pool of pending transactions, build
batches on a timer, compute the commitment, and submit it to Layer 1. They use the
same helper to build the commitment from ABI-encoded (from,to,value) tuples,
so both paths produce the same value. The ZK sequencer also builds a domain
separated mock proof and sends it with the commitment. The Optimistic sequencer
sends only the commitment. Those two choices, along with the batch thresholds,
shape the rest of the implementation.
29
5. Implementation Details
5.3.1 Architectural Difference: Proof vs. No Proof
Each sequencer runs as its own Python process. Flask [23] handles HTTP re
quests and web3.py [27] talks to Layer 1. Table 5.2 compares the commitment step.
The gas numbers come from our local Hardhat node, so they are not mainnet esti
mates.
ZK Sequencer
Optimistic Sequencer
Commitment step
keccak256 Merkle
commitment + mock proof
same commitment, no
proof
Batch threshold
100 transactions
200 transactions
Polling interval
5 seconds
8 seconds
L1 gas per
submission
∼165,000 (Hardhat
measured)
∼171,000 (Hardhat
measured)
Contract loading
Both cache the handle once and retry on the next
batch if deployment was pending
L1 call
ZKVerifier.submit(root,
proof)
OptimisticVerifier.submit(root)
Table 5.2: Sequencer comparison
Why the settings differ: The Optimistic path does not build a proof, so we gave
it larger batches and a longer interval. A 200-transaction batch spreads the fixed
Layer 1 cost over more work than a 100-transaction batch. The 8-second poll also
suits that path, because finality comes from the challenge window rather than from
a quick submission.
The ZK path builds a mock proof, so we kept its batches smaller and its poll
shorter. The commitment takes a few milliseconds per batch (Section 6.4). Hardhat
mines only when a transaction arrives, so none of these numbers give a wall-clock
finality time. The two thresholds are there for the comparison; we did not measure
them as a throughput optimum.
Gas use follows the work done in the contract. We measured about 165,000 gas
for ZK and 171,000 for Optimistic per submission. The Optimistic struct uses nine
slots against six for ZK, which accounts for the higher receipt gas. Several fields are
zero on the first submission, so we do not turn that into a fixed SSTORE cost. The
paths also submit at different rates because their thresholds differ (100 against 200
transactions). We therefore give no total gas figure for several batches. Section 6.6
reports the per-submission numbers.
30
5. Implementation Details
5.3.2 Sequencer Implementation Structure
Both sequencers follow four steps:
1. add_tx(tx): accept a transaction over HTTP POST and append it to the
pending pool.
2. periodic_batch(): a background thread that wakes every N seconds and calls
_batch() when the pool has reached the threshold.
3. _batch(): build the commitment (and the mock proof for ZK), then submit to
Layer 1. Both sequencers call _init_contract() once and cache the handle as
self.contract. If deployment was not ready at startup, _batch() retries on
the next batch instead of dropping it, so neither path needs a fixed wall-clock
wait.
4. calculate_tps(): a background thread that updates the throughput gauge.
The Flask API exposes three endpoints:
• POST /tx: accept a transaction and return 202 Accepted at once.
• GET /metrics: return the current counts and throughput.
• GET /health: return liveness (Optimistic only).
Each sequencer exports Prometheus metrics on its own port (9100 for ZK, 9101
for Optimistic). The stack can then watch submission latency and proof generation
time.
What we left out: A production sequencer also executes transactions against
a state tree and updates storage. We skip that step. Our commitment is a determin
istic keccak256 Merkle value over ABI-encoded (from,to,value) tuples. It is not
a post-execution state trie root. This keeps the testbed light enough for ordinary
hardware and still leaves the main difference in place: ZK sends a mock proof with
every submission, Optimistic does not. Chapter 6 answers only the questions we
set in Chapter 4: finality rules, L1 submission latency, commitment and mock proof
timings, and crash loss. We make no claim about architectural throughput.
The code is in l2-zk/sequencer.py and l2-optimistic/sequencer.py.
31
5. Implementation Details
5.4 Web Dashboard and Metrics Infrastructure
The Flask [23] dashboard reads live metrics from both sequencers and exposes
endpoints for the test scripts. It runs on port 3000 and shows:
• Real-time status: transaction count, batch count, and throughput for each
sequencer, read from the two /metrics endpoints.
• Scenario buttons: controls that send the three load scenarios to each se
quencer’s /tx endpoint.
• Design-level comparison: a table of design properties. We label it in the
interface as illustrative, not as evidence.
Chapter 6 shows the dashboard during a run (Figure 6.1) and discusses its counts
beside the raw measurements.
Prometheus [24] scrapes both endpoints (ports 9100 and 9101) every five seconds.
Table 5.3 lists what we collect.
Metric
Type
Interpretation
l2_transactions_total
Counter
Cumulative count of accepted L2
transactions
l2_batches_total
l2_tps
l2_finality_time_seconds
Counter
Gauge
Histogram
l2_proof_generation_seconds Histogram
l2_pending_transactions
Gauge
Cumulative count of batches submitted
to L1
Rolling estimate of throughput (tx/sec)
L1 submission latency per batch (base
unit seconds), not protocol finality
Canonical commitment plus mock proof
time (base unit seconds), ZK sequencer
only
Current size of pending transaction pool
Table 5.3: Prometheus metrics
What the metrics mean: The L1 submission histogram measures the time from
sending a transaction to receiving the receipt. It does not measure protocol final
ity, but it supports the L1 submission part of RQ1. The proof histogram records
commitment and mock proof time together, in seconds. The pending gauge shows
how many transactions wait behind the threshold. We use these signals to check
the rules we implemented. We do not use them to compare throughput between the
architectures.
32
5. Implementation Details
Grafana [25] reads Prometheus and loads the saved dashboards when the Docker
Compose [26] stack starts. Chapter 6 shows the panels (Figures 6.2 and 6.3) alongside
the results.
5.5 Validation Through Automated Tests
We wrote 30 automated tests in three tiers. The sequencer, integration, and
adversarial tests replace web3 and the Prometheus client with mocks when they
import the code. The commitment tests call the pure helper. No tier needs a Hardhat
node or Docker, so CI can run the whole suite quickly.
5.5.1 Test Structure
Unit tests cover 19 cases: nine for the commitment helper and five for each
sequencer. Every sequencer test builds a fresh object, so metrics from one test can
not leak into the next. The commitment helper is checked against a golden vector,
repeated runs, different input orders, odd and empty batches, the ABI field order,
Merkle inclusion with a tampered leaf, and proof domain separation. The ZK tests
check that the threshold fires at exactly 100 transactions, that the commitment step
returns 32 bytes, and that the mock proof is non-empty. Two more tests check the
TPS calculation and an RPC failure that leaves the batch counter at zero. The
Optimistic tests repeat those checks at 200 transactions. They also confirm that
there is no proof step, that a finality timestamp is written, and that the metrics
endpoint returns the expected fields.
Integration tests cover seven cases. Both sequencer classes load in one process
under different module names to avoid clashes. We send 200 transactions to each
sequencer and check that this produces two ZK batches and one Optimistic batch.
Another test follows a transaction from submission to a mock Layer 1 receipt and
checks the counters. We also check that both paths build the same keccak256 Merkle
commitment while only ZK adds the mock proof. A 500-transaction run gives five
ZK batches, two Optimistic batches, and 100 transactions still pending. Finally,
both metrics endpoints expose the same core fields.
Adversarial tests cover four failures. One raises a RuntimeError when the
threshold fires and checks that a replacement sequencer starts clean. A second does
33
5. Implementation Details
the same for the Optimistic sequencer at its larger threshold. A third adds a 1.5
second delay inside _batch() to imitate a slow Layer 1 call and checks that the
counts stay right. A fourth makes the ZK mock reject a bad root and checks that
the Optimistic window reports the blocks left before finality.
Table 5.4 shows which questions each tier covers.
Tier
Tests Research Questions Covered
Unit —
commitment
9
RQ3 (canonical commitment), RQ4 (golden
vector)
Unit — ZK
sequencer
5
RQ1 (finality mechanism), RQ3 (mock proof)
Unit — Optimistic
sequencer
5
RQ1 (challenge period), RQ3 (no proof step)
Integration — dual
sequencer
7
RQ1, RQ3 (commitment parity), RQ4
Adversarial — crash
and recovery
4
RQ2 (loss and state integrity)
Table 5.4: Test tiers
GitHub Actions reports 30 passing Python tests on a clean checkout: nine com
mitment, five ZK, five Optimistic, seven integration, and four adversarial. Table 5.4
gives those counts in a readable form. The old console capture remains in the reposi
tory as ths/images/tests.png as a raw artefact; the table is the source we cite. The
sequencer, integration, and adversarial tiers mock web3 and the Prometheus client,
so they need no Docker stack. We also run seven Hardhat contract tests against the
real Solidity escrow.
5.5.2 Running the Tests
These tests need no Docker stack, Hardhat node, or Ethereum connection. The
sequencer tiers mock web3 and the Prometheus client, and the commitment tier
calls the helper directly. From the project root, install six small packages and run
pytest:
pip install-r requirements-test.txt
pytest tests/-v--tb=short
requirements-test.txt lists flask, flask-cors, pytest, pytest-mock,
eth-abi, and eth-utils. The first four support the tests and the HTTP layer;
the last two are needed by the commitment helper. We replace web3 and
34
5. Implementation Details
prometheus-client with MagicMock at import time, so they are not installed here.
The full requirements.txt is only for the live stack.
We also run the suite inside Docker to check the image. First rebuild it, then run
the tests:
docker compose build
docker compose--profile test run--rm test-runner
Build first, because test-runner uses the same image. If we skip the build,
Docker may run an older copy of the code. The test-runner service already includes
the pytest call, so we pass no extra arguments.
We can also run one tier at a time:
pytest tests/unit/
# 19 tests
pytest tests/integration/ # 7 tests
pytest tests/adversarial/ # 4 tests
We expect 30 passing Python tests, matching Table 5.4. GitHub Actions runs the
same suite on every commit (.github/workflows/ci.yml) plus the seven Hardhat
contract tests.
5.6 Extending the Framework
Adding a third sequencer type takes five steps. We do not have to edit the existing
sequencers or contracts.
1. Write a new sequencer class. Start from l2-zk/sequencer.py or
l2-optimistic/sequencer.py. We need three parts: an HTTP /tx endpoint that
appends to a pending list; a _batch() method that builds the commitment and calls
the new Layer 1 contract; and a Prometheus export on a new port (9102, 9103, ...).
The batch loop, Flask setup, and metric registration can be reused unchanged.
2. Deploy a new Solidity contract. It needs two functions: submit(bytes32
stateRoot, ...) for the sequencer, and isFinalized(uint256 id) for the tests.
The finality rule goes inside those functions: a proof check, a time lock, a validity
window, or a mix. Add it next to ZKVerifier and OptimisticVerifier in the
Hardhat deploy script at l1/scripts/deploy.js.
35
5. Implementation Details
3. Add a service to docker-compose.yml. Point it at the new sequencer
directory, expose its ports, and set L1_RPC=http://localhost:8545 so it joins the
shared Hardhat instance. Prometheus then needs the new target in its scrape config,
and Grafana needs panels for the new metric names.
4. Register the metrics port in config/prometheus.yml. Add a scrape tar
get such as- targets: [’hybrid-rollup:9102’] under a new job. The Grafana
panels are PromQL queries: duplicate a panel and change the metric prefix. If the
new sequencer keeps consistent names (e.g. hybrid_l2_batches_total), no Grafana
JSON changes are needed.
5. Add tests. New tests should mock the new contract. The existing tests only
cover the ZK and Optimistic classes, so tests/unit/test_zk_sequencer.py is a
useful template.
5.6.1 Example: A Wallet-Connected Withdrawal Client
The isFinalized() call is also used outside the tests. We built a small
WithdrawalEscrow contract and a static page (web3-demo/) to show it from a user’s
side. A wallet deposits ETH against a batch commitment. A claim function releases
the deposit once isFinalized() returns true for that commitment. We deploy the
escrow twice, once per verifier, and use ethers.js [28] to connect the wallet directly
to the Hardhat node. There is no backend.
A script (l1/scripts/demo_withdrawal_flow.js) walks through the flow. We
deposit 0.05 ETH into the ZK escrow and call isFinalized() straight away. It
already returns true, because the demo commitment had cleared its five-block win
dow before the deposit arrived. The same deposit in the Optimistic escrow returns
SOFT_FINAL with five blocks left. A claim reverts with Not finalized yet, then
succeeds after five more blocks close the ten-block window counted from that com
mitment’s submission. Both deposits come back in full. The only change in the
depositor’s balance is gas, which shows a round trip rather than a one-way transfer.
Figure 5.1 comes from a live MetaMask run.
The screenshot illustrates the rules from Chapter 6. It adds no measurements. In
that run the ZK panel reads “Finalized — claim available” with “Already claimed”
below it. The Optimistic panel still reads “Challenge window open — 5 block(s)
36
5. Implementation Details
Figure 5.1: Withdrawal demo
remaining” and its claim button is disabled. The MetaMask Activity tab lists the
signed transactions against both escrow addresses.
5.7 From Code to Measurement
This chapter turned the plan from Chapter 4 into code. The Layer 1 contracts
enforce each finality rule without the full cryptographic cost that would slow our
runs. The Layer 2 sequencers handle batching and submission, and take their settings
from environment variables, so a new configuration only needs a restart. The metrics
layer exports the counters and histograms behind the L1 submission check for RQ1,
the loss set for RQ2, and the commitment and mock proof timings for RQ3. The
test suite checks each part before we use the live Hardhat node.
Chapter 6 uses these components to collect results. It describes normal load, high
load, and adversarial runs, then sets out what we can and cannot conclude for each
architecture.
