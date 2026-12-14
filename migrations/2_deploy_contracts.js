const SlashIndicator = artifacts.require("SlashIndicator");
const SystemReward = artifacts.require("SystemReward");
const FSCValidatorSet = artifacts.require("FSCValidatorSet");
const CrossChain = artifacts.require("CrossChain");

const TypesToBytes = artifacts.require("Seriality/TypesToBytes");
const CmnPkg = artifacts.require("Seriality/CmnPkg");
const RLPDecode = artifacts.require("rlp/RLPDecode");
const RLPEncode = artifacts.require("rlp/RLPEncode");
const BytesToTypes = artifacts.require("rlp/BytesToTypes");
const Memory = artifacts.require("Seriality/Memory");
const SafeMath = artifacts.require("lib/SafeMath");
const BytesLib = artifacts.require("solidity-bytes-utils/contracts/BytesLib");

const MockLightClient = artifacts.require("mock/MockLightClient");
const MockRelayerHub = artifacts.require("mock/MockRelayerHub");
const FSCValidatorSetTool = artifacts.require("tool/FSCValidatorSetTool");

// System contracts that are part of the genesis block but are not deployed by
// this migration. The contracts under test only store these addresses.
const TOKEN_HUB_ADDR = "0x0000000000000000000000000000000000001004";
const INCENTIVIZE_ADDR = "0x0000000000000000000000000000000000001005";
const GOV_HUB_ADDR = "0x0000000000000000000000000000000000001007";
const TOKEN_MANAGER_ADDR = "0x0000000000000000000000000000000000001008";

// Deploys the contracts rendered in mock mode (`npm run generate-test`).
module.exports = async function(deployer, network, accounts) {
  // libraries
  await deployer.deploy(TypesToBytes);
  await deployer.deploy(BytesToTypes);
  await deployer.deploy(Memory);
  await deployer.deploy(SafeMath);
  await deployer.deploy(BytesLib);
  await deployer.deploy(CmnPkg);
  await deployer.deploy(RLPDecode);
  await deployer.deploy(RLPEncode);

  // mocks and tools
  await deployer.deploy(MockLightClient);
  await deployer.deploy(MockRelayerHub);
  await deployer.deploy(FSCValidatorSetTool);

  const systemReward = await deployer.deploy(SystemReward);
  await systemReward.addOperator(accounts[0], {from: accounts[0]});
  await systemReward.addOperator(accounts[1], {from: accounts[0]});
  await systemReward.addOperator(accounts[2], {from: accounts[0]});

  deployer.link(Memory, CrossChain);
  deployer.link(BytesToTypes, CrossChain);
  const crossChain = await deployer.deploy(CrossChain);

  deployer.link(Memory, SlashIndicator);
  const slash = await deployer.deploy(SlashIndicator);
  await slash.init();

  deployer.link(TypesToBytes, FSCValidatorSet);
  deployer.link(BytesToTypes, FSCValidatorSet);
  deployer.link(Memory, FSCValidatorSet);
  deployer.link(BytesLib, FSCValidatorSet);
  deployer.link(CmnPkg, FSCValidatorSet);
  deployer.link(RLPDecode, FSCValidatorSet);
  const validatorSet = await deployer.deploy(FSCValidatorSet);
  await validatorSet.init();

  // updateContractAddr(validatorSet, slash, systemReward, lightClient, tokenHub,
  //                    incentivize, relayerHub, govHub, tokenManager, crossChain)
  const addrs = [
    validatorSet.address, slash.address, systemReward.address, MockLightClient.address, TOKEN_HUB_ADDR,
    INCENTIVIZE_ADDR, MockRelayerHub.address, GOV_HUB_ADDR, TOKEN_MANAGER_ADDR
  ];
  await slash.updateContractAddr(...addrs, crossChain.address);
  await validatorSet.updateContractAddr(...addrs, crossChain.address);
  await crossChain.updateContractAddr(...addrs, crossChain.address);
  await crossChain.init();
};
