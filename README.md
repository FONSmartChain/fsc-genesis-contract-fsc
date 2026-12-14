# FON Smart Chain (FSC) Genesis Contracts

[![Solidity](https://img.shields.io/badge/Solidity-0.6.4-363636.svg)](https://soliditylang.org/)
[![Chain ID](https://img.shields.io/badge/Chain%20ID-201022-2ea44f.svg)](https://fonscan.io)

Sources of the validator-election, slashing and reward contracts of **FON Smart Chain (`FSC`)**, together with the tooling that renders a genesis file from them.

- **Website**: [https://fonchain.io](https://fonchain.io)
- **Block Explorer**: [https://fonscan.io](https://fonscan.io)
- **Documentation**: [https://docs.fonscan.io](https://docs.fonscan.io)

---

## Contracts and Addresses

| Contract | Address | Role |
| :--- | :--- | :--- |
| `FSCValidatorSet` | `0x0000000000000000000000000000000000001000` | Validator set, block reward accounting, maintenance mode |
| `SlashIndicator` | `0x0000000000000000000000000000000000001001` | Missed-block accounting and slashing |
| `SystemReward` | `0x0000000000000000000000000000000000001002` | System reward pool |
| — | `0x0000000000000000000000000000000000001003` – `0x…1008` | Cross-chain modules of FSC Mainnet that are not in use; not part of this repository |
| `Vote` | `0x0000000000000000000000000000000000001009` | Node registration and stake voting |
| `Multicall` | `0x0000000000000000000000000000000000001010` | Batched read-only calls |
| `CrossChain` | `0x0000000000000000000000000000000000002000` | Package sequencing; called by `SlashIndicator` when a validator is removed for a felony |

`contracts/` holds the sources of `FSCValidatorSet`, `SlashIndicator`, `SystemReward`, `Vote`, `Multicall` and `CrossChain`. The six contracts at `0x…1003` – `0x…1008` exist in the genesis block of FSC Mainnet but have never been used there. Neither their sources nor their bytecode are part of this repository, and a genesis file rendered from it leaves these six addresses without code. On a network created from this repository, packages that `CrossChain.handlePackage` routes to one of these addresses therefore revert, and the `updateParam` functions, which only accept calls from `0x…1007`, cannot be called.

Also in this repository:

- `genesis.json` — a genesis file rendered from the sources in this repository with chain ID `201022`, for client v1.2.0 and later. It is **not** the genesis file of FSC Mainnet. The [client](https://github.com/FONSmartChain/FON) repository carries a copy of this file.
- `wfon/WFON.sol` — wrapped FON (`WFON`).
- `abi/` — ABI files generated from the sources in `contracts/`.

---

## Validator Election

The validator set of FSC is decided by `Vote` and `FSCValidatorSet`.

**`Vote` (`0x…1009`)**

| Function | What it does |
| :--- | :--- |
| `reg(name, url)` | Registers the caller as a node. Must be sent with exactly **9999 FON**. One node per address. |
| `unreg()` | Closes the caller's node, removes it from the ranking and returns the 9999 FON. |
| `update(name, url)` | Changes the node's name and URL. |
| `deposit(nodeId)` | Votes for a node with the FON sent along. The first vote puts the node into the ranking (100 ranked nodes at most). |
| `withdraw(nodeId, amount)` | Takes back part or all of the caller's vote at any time. A node whose total stake drops to zero leaves the ranking. |
| `activeNode()` | Returns the owners of the **top 20** nodes of the ranking, ordered by total stake. |
| `rankPage(start)`, `userPage(user, start)` | Paged views of the ranking and of a user's votes. |

**`FSCValidatorSet` (`0x…1000`)**

- `refreshValidators()` can be called by anyone and takes effect at most once every **3600 blocks**. It sets the validator set to the genesis node, whose address is written into the function, followed by the nodes returned by `Vote.activeNode()` — at most **21 validators**. The owner address of a node is used as its consensus address and as its fee address.
- `deposit(validator)` is called by the block producer in a system transaction with the block's fees. A share of `devRate / 10000` (1500 at genesis, at most 3000) is kept for the development account; the rest is credited to the validator.
- When the validator set is refreshed, the credited rewards are sent to the validators' fee addresses and the remaining balance of the contract is sent to the development account.
- `misdemeanor` / `felony` are called by `SlashIndicator` when a validator's missed-block counter reaches a multiple of 50 / reaches 150: its pending reward is shared out among the other validators, and on a felony it is also removed from the set until the next refresh.
- `enterMaintenance()` / `exitMaintenance()` let a validator step out of the rotation temporarily.

---

## Build and Relation to FSC Mainnet

All contracts are built with **solc 0.6.4**, optimizer enabled, 200 runs.

The system contracts of FSC Mainnet were deployed in its genesis block and are fixed there. This repository is maintained separately from that deployment: a few identifiers and the addresses listed below differ from it, so the code compiled from this repository is not byte-identical to the code on chain, and the files in `abi/` describe the sources here.

**Placeholder addresses.** The accounts named in this repository are placeholders for which no private key is known:

| Address | Used as |
| :--- | :--- |
| `0xa019d289b1B8f9938fe23d5d070f3775eF39641a` | Development account set in `FSCValidatorSet.init()`, owner set in `CrossChain.init()`, first initial holder in `init_holders.js` |
| `0xd5a2a2057E22C2Cf535C38f6d2DC4516Bc6801aD` | Genesis validator in `validators.js`, in `FSCValidatorSet.refreshValidators()` and in `Vote.reg()` |

A network created from `genesis.json` as it is cannot produce blocks, because nobody can sign for the genesis validator. Replace the placeholders with addresses you control before rendering a genesis file for a network of your own, in the `.template` files as well as in the `.sol` files.

---

## Development

Install the dependencies:

```shell
npm install
```

Versions the tests were last run with:

- Node: v18.16.0
- Truffle: v5.1.14
- Solc: 0.6.4
- Ganache-cli: v6.12.2

### Unit tests

Render the contracts in mock mode:

```shell
npm run generate-test
```

Start ganache:

```shell
ganache-cli --mnemonic 'clock radar mass judge dismiss just intact mind resemble fringe diary casino' --gasLimit 100000000 -e 10000 --allowUnlimitedContractSize
```

Run the tests:

```shell
truffle compile
truffle test
```

`npm run generate-test` overwrites several files in `contracts/` with their mock variants. Restore them with `git checkout contracts/` before committing or generating a genesis file.

### Generating a genesis file

`genesis.json` in this repository was rendered with the steps below from the files as they are in this repository. Its genesis hash differs from that of FSC Mainnet, so a node initialised with it does not join FSC Mainnet. Rendering it again on another machine gives yet another hash, because the compiler appends a fingerprint of the source files and their paths to each contract.

To render a genesis file for a private network:

1. Edit `init_holders.js` to set the initial FON holders, and replace the placeholder development account and owner described above.
2. Edit `validators.js` to set the initial validator set. `FSCValidatorSet.refreshValidators()` and `Vote.sol` also name the genesis validator directly; change it there too.
3. Render the contract sources. This first run stops with an error about a missing `build/` directory when the contracts have not been compiled yet; that is expected:

   ```shell
   node generate-genesis.js --chainid <chain id> --fscChainId <chain id in hex, without 0x> --initBurnRatio 1000
   ```

4. Compile the rendered sources:

   ```shell
   truffle compile
   ```

5. Run the command of step 3 again. The result is written to `genesis.json`.

`npm run generate-mainnet` is the command of step 3 with chain ID `201022`.

---

## License

Licensed under the [Apache License, Version 2.0](https://www.apache.org/licenses/LICENSE-2.0). See [`LICENCE`](./LICENCE).
