// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/// @title Minimal Constant-Product AMM (Uniswap v1-style, no fees)
contract LiquidityPool {
    IERC20 public immutable tokenA;
    IERC20 public immutable tokenB;

    uint256 public reserveA;
    uint256 public reserveB;

    event LiquidityAdded(address indexed provider, uint256 amountA, uint256 amountB);
    event Swap(address indexed trader, address indexed tokenIn, uint256 amountIn, address indexed tokenOut, uint256 amountOut);

    constructor(address _tokenA, address _tokenB) {
        require(_tokenA != address(0) && _tokenB != address(0), "Zero address");
        tokenA = IERC20(_tokenA);
        tokenB = IERC20(_tokenB);
    }

    function getReserves() external view returns (uint256, uint256) {
        return (reserveA, reserveB);
    }

    function getAmountOutAtoB(uint256 amountAIn) public view returns (uint256) {
        require(reserveA > 0 && reserveB > 0, "No liquidity");
        uint256 newA = reserveA + amountAIn;
        uint256 k = reserveA * reserveB;
        uint256 newB = k / newA;
        return reserveB - newB;
    }

    function getAmountOutBtoA(uint256 amountBIn) public view returns (uint256) {
        require(reserveA > 0 && reserveB > 0, "No liquidity");
        uint256 newB = reserveB + amountBIn;
        uint256 k = reserveA * reserveB;
        uint256 newA = k / newB;
        return reserveA - newA;
    }

    function addLiquidity(uint256 amountA, uint256 amountB) external {
        require(amountA > 0 && amountB > 0, "Amounts must be > 0");
        require(tokenA.transferFrom(msg.sender, address(this), amountA), "A transfer failed");
        require(tokenB.transferFrom(msg.sender, address(this), amountB), "B transfer failed");

        reserveA += amountA;
        reserveB += amountB;
        emit LiquidityAdded(msg.sender, amountA, amountB);
    }

    function swapAforB(uint256 amountAIn, uint256 minBOut) external {
        require(amountAIn > 0, "Invalid amount");
        uint256 amountBOut = getAmountOutAtoB(amountAIn);
        require(amountBOut >= minBOut, "Slippage");
        require(tokenA.transferFrom(msg.sender, address(this), amountAIn), "A transfer failed");
        require(amountBOut <= reserveB, "Insufficient B");
        reserveA += amountAIn;
        reserveB -= amountBOut;
        require(tokenB.transfer(msg.sender, amountBOut), "B transfer failed");
        emit Swap(msg.sender, address(tokenA), amountAIn, address(tokenB), amountBOut);
    }

    function swapBforA(uint256 amountBIn, uint256 minAOut) external {
        require(amountBIn > 0, "Invalid amount");
        uint256 amountAOut = getAmountOutBtoA(amountBIn);
        require(amountAOut >= minAOut, "Slippage");
        require(tokenB.transferFrom(msg.sender, address(this), amountBIn), "B transfer failed");
        require(amountAOut <= reserveA, "Insufficient A");
        reserveB += amountBIn;
        reserveA -= amountAOut;
        require(tokenA.transfer(msg.sender, amountAOut), "A transfer failed");
        emit Swap(msg.sender, address(tokenB), amountBIn, address(tokenA), amountAOut);
    }
}
