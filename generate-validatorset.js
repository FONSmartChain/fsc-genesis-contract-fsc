const program = require("commander");
const fs = require("fs");
const nunjucks = require("nunjucks");


program.version("0.0.1");
program.option(
    "-t, --template <template>",
    "validatorSet template file",
    "./contracts/FSCValidatorSet.template"
);

program.option(
    "-o, --output <output-file>",
    "FSCValidatorSet.sol",
    "./contracts/FSCValidatorSet.sol"
)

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

program.option("--mock <mock>",
    "if use mock",
    false);

program.parse(process.argv);

const validators = require("./validators")
let initValidatorSetBytes = program.initValidatorSetBytes;
if (initValidatorSetBytes == ""){
  initValidatorSetBytes = validators.validatorSetBytes.slice(2);
}
const data = {
  initValidatorSetBytes: initValidatorSetBytes,
  initBurnRatio: program.initBurnRatio,
  mock: program.mock,
};

const templateString = fs.readFileSync(program.template).toString();
const resultString = nunjucks.renderString(templateString, data);
fs.writeFileSync(program.output, resultString);
console.log("FSCValidatorSet file updated.");
