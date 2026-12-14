# Changelog

## Genesis release

Sources of the validator-election, slashing and reward contracts of FON Smart Chain (chain ID `201022`), and the tooling that renders a genesis file from them.

- `contracts/` holds `FSCValidatorSet`, `SlashIndicator`, `SystemReward`, `Vote`, `Multicall` and `CrossChain`, built with solc 0.6.4 (optimizer, 200 runs).
- `abi/*.abi` are generated from those sources.
- `Vote` (`0x0000000000000000000000000000000000001009`) and `FSCValidatorSet.refreshValidators()` implement node registration, stake voting and the election of the validator set.
- The cross-chain modules at `0x…1003` – `0x…1008` are not in use on FSC Mainnet. They are not part of this repository: `genesis-template.json` and `genesis.json` leave these addresses without code.
- `genesis.json` is rendered from the sources in this repository. It is not the genesis file of FSC Mainnet, and the accounts it names are placeholders. See the README for how this repository relates to the contracts deployed on FSC Mainnet.
- The fork-block keys in the `config` section of `genesis.json` are named `altairBlock` and `vegaBlock`, as read by client v1.2.0 and later.
