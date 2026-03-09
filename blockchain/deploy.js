const fs = require("fs");
const solc = require("solc");
const Web3 = require("web3").default;

const web3 = new Web3("http://127.0.0.1:7545"); // Ganache GUI RPC

async function deploy() {
    try {
        const source = fs.readFileSync("Shipment.sol", "utf8");

        const input = {
            language: "Solidity",
            sources: {
                "Shipment.sol": { content: source }
            },
            settings: {
                evmVersion: "london", // ✅ IMPORTANT for Ganache
                outputSelection: {
                    "*": {
                        "*": ["abi", "evm.bytecode"]
                    }
                }
            }
        };

        const compiled = JSON.parse(solc.compile(JSON.stringify(input)));

        // 🔎 Show compiler errors if any
        if (compiled.errors) {
            compiled.errors.forEach(err => {
                console.error(err.formattedMessage);
            });
        }

        const contractFile =
            compiled.contracts["Shipment.sol"]["SupplyChain"];

        if (!contractFile) {
            throw new Error("Contract SupplyChain not found in compilation output");
        }

        const abi = contractFile.abi;
        const bytecode = contractFile.evm.bytecode.object;

        const accounts = await web3.eth.getAccounts();
        console.log("Using account:", accounts[0]);

        const contract = new web3.eth.Contract(abi);

        const deployed = await contract
            .deploy({ data: "0x" + bytecode })
            .send({
                from: accounts[0],
                gas: 5_000_000 // ✅ safer gas limit
            });

        console.log("✅ Contract deployed at:", deployed.options.address);

    } catch (err) {
        console.error("❌ Deployment failed:", err);
    }
}

deploy();
