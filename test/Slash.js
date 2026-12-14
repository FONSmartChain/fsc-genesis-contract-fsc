const SlashIndicator = artifacts.require("SlashIndicator");
const FSCValidatorSet = artifacts.require("FSCValidatorSet");
const Web3 = require('web3');
const truffleAssert = require('truffle-assertions');
const web3 = new Web3(new Web3.providers.HttpProvider('http://127.0.0.1:8545'));

contract('SlashIndicator', (accounts) => {
  it('slash success', async () => {
    const slashInstance = await SlashIndicator.deployed();
    const validatorInstance = await FSCValidatorSet.deployed();

    const accountOne = accounts[0];

    let validatorAccounts = await validatorInstance.getMiningValidators.call();
    let validatorAccount = validatorAccounts[0];

    for (let i =1; i<10; i++){
      await slashInstance.slash(validatorAccount, { from: accountOne });
      let res= (await slashInstance.getSlashIndicator.call(validatorAccount));
      let count =res[1].toNumber();
      assert.equal(count, i, "slash num is not correct");
    }
  });

  it('slash from no system account', async () => {
    const slashInstance = await SlashIndicator.deployed();
    const validatorInstance = await FSCValidatorSet.deployed();

    const nonSystemAccount = accounts[1];
    let validatorAccounts = await validatorInstance.getMiningValidators.call();
    let validatorAccount = validatorAccounts[0];
    // first slash
    try{
      await slashInstance.slash(validatorAccount, { from: nonSystemAccount });
      assert.fail();
    }catch (error) {
      assert.ok(error.toString().includes("the message sender must be the block producer"), "slash from no system account should not be ok");
    }
  });
});

contract('SlashIndicator: isOperator works', (accounts) => {
  it('isOperator works', async () => {
    const slashInstance = await SlashIndicator.deployed();
    const validatorInstance = await FSCValidatorSet.deployed();

    const accountOne = accounts[0];
    let validatorAccounts = await validatorInstance.getMiningValidators.call();
    let validatorAccount = validatorAccounts[0];

    // slash afterward
    for (let i =1; i<10; i++){
      await slashInstance.slash(validatorAccount, { from: accountOne });
      let res= (await slashInstance.getSlashIndicator.call(validatorAccount));
      let count =res[1].toNumber();
      assert.equal(count, i, "slash num is not correct for validator");
    }
  });
});


contract('SlashIndicator: catch emit event', (accounts) => {
  it('catch emit event', async () => {
      const slashInstance = await SlashIndicator.deployed();
      const validatorInstance = await FSCValidatorSet.deployed();
  
      const accountOne = accounts[0];
      let validatorAccounts = await validatorInstance.getMiningValidators.call();
      let validatorAccount = validatorAccounts[0];
      for (let i =1; i<50; i++){
        let tx = await slashInstance.slash(validatorAccount, { from: accountOne });
        truffleAssert.eventEmitted(tx, "validatorSlashed",(ev) => {
          return ev.validator === validatorAccount;
        });
      }
    });
});
