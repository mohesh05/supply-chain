// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract SupplyChain {

    struct ProductLog {
        string productId;
        string handlerRole;
        string handlerName;
        string location;
        string status;
        uint timestamp;
    }

    mapping(string => ProductLog[]) public productHistory;

    function addProductLog(
        string memory productId,
        string memory handlerRole,
        string memory handlerName,
        string memory location,
        string memory status
    ) public {

        productHistory[productId].push(
            ProductLog(
                productId,
                handlerRole,
                handlerName,
                location,
                status,
                block.timestamp
            )
        );
    }
}
