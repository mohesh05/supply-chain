const fs = require("fs");
const Web3 = require("web3").default;

const web3 = new Web3("http://127.0.0.1:8545");

// Load deployment info
const { address, abi } = JSON.parse(fs.readFileSync("deployment.json", "utf8"));

async function interact() {
  try {
    const accounts = await web3.eth.getAccounts();
    console.log("Using account:", accounts[0]);

    const contract = new web3.eth.Contract(abi, address);

    // Read initial values
    const shipmentId = await contract.methods.shipmentId().call();
    const quantity = await contract.methods.quantity().call();
    const status = await contract.methods.status().call();

    console.log("Shipment ID:", shipmentId);
    console.log("Quantity:", quantity);
    console.log("Status:", status);

    // Update status
    await contract.methods.updateStatus("In Transit").send({ from: accounts[0], gas: 300000 });
    const newStatus = await contract.methods.status().call();
    console.log("Updated Status:", newStatus);
  } catch (err) {
    console.error("Error interacting with contract:", err);
  }
}

interact();
