from web3 import Web3

GANACHE_URL = "http://127.0.0.1:7545"
CONTRACT_ADDRESS = "0x83FA9351cB81675Aa573377d5aFb0209F4bEE70c"

w3 = Web3(Web3.HTTPProvider(GANACHE_URL))

abi = [
    {
        "inputs": [
            {"internalType": "string", "name": "productId", "type": "string"},
            {"internalType": "string", "name": "handlerRole", "type": "string"},
            {"internalType": "string", "name": "handlerName", "type": "string"},
            {"internalType": "string", "name": "location", "type": "string"},
            {"internalType": "string", "name": "status", "type": "string"}
        ],
        "name": "addProductLog",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    }
]

contract = w3.eth.contract(address=CONTRACT_ADDRESS, abi=abi)
