const web3 = require("web3")
const init_holders = [
  {
    address: "0xa019d289b1B8f9938fe23d5d070f3775eF39641a",
    balance: web3.utils.toBN("26000000000000000000000000").toString("hex")
  },
  {
    address: "0x0000000000000000000000000000000000001002",
    balance: web3.utils.toBN("100000000000000000000").toString("hex")
  }
];


exports = module.exports = init_holders
