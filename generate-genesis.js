const { spawn } = require("child_process")
const program = require("commander")
const nunjucks = require("nunjucks")
const fs = require("fs")
const web3 = require("web3")

const validators = require("./validators")
const init_holders = require("./init_holders")


program.option("--fscChainId <fscChainId>",
    "fscChainId",
    "0225");
program.option("-c, --chainid <chainid>", "chain id", "225")

program.option(
    "--initValidatorSetBytes <initValidatorSetBytes>",
    "initValidatorSetBytes",
    ""
)

program.option(
    "--initBurnRatio <initBurnRatio>",
    "initBurnRatio",
    "0"
)

require("./generate-system");
require("./generate-systemReward");
require("./generate-validatorset");
require("./generate-crosschain");
require("./generate-slash");

program.version("0.0.1")
program.option(
  "-o, --output <output-file>",
  "Genesis json file",
  "./genesis.json"
)
program.option(
  "-t, --template <template>",
  "Genesis template json",
  "./genesis-template.json"
)
program.parse(process.argv)

// compile contract
function compileContract(key, contractFile, contractName) {
  return new Promise((resolve, reject) => {
    let data = fs.readFileSync('./build/contracts/' + contractName + '.json')
    data = JSON.parse(data)
    data.key = key
    resolve(data)
  })
}

// compile files
Promise.all([
  compileContract(
    "validatorContract",
    "contracts/FSCValidatorSet.sol",
    "FSCValidatorSet"
  ),
  compileContract(
    "systemRewardContract",
    "contracts/SystemReward.sol",
    "SystemReward"
  ),
  compileContract(
      "slashContract",
      "contracts/SlashIndicator.sol",
      "SlashIndicator"
  ),
  compileContract(
      "crossChain",
      "contracts/CrossChain.sol",
      "CrossChain"
  ),
  compileContract(
      "vote",
      "contracts/Vote.sol",
      "Vote"
  ),
  compileContract(
      "multicall",
      "contracts/Multicall.sol",
      "Multicall"
  )
]).then(result => {

  const data = {
    chainId: program.chainid,
    initHolders: init_holders,
    extraData: web3.utils.bytesToHex(validators.extraValidatorBytes)
  }
  result.forEach(r => {
    data[r.key] = r.deployedBytecode.substr(2)
  })
  const templateString = fs.readFileSync(program.template).toString()
  const resultString = nunjucks.renderString(templateString, data)
  fs.writeFileSync(program.output, resultString)

})
