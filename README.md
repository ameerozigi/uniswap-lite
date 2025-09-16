# Uniswap Lite (Minimal AMM)
Learn-by-doing Uniswap-like DApp with TokenA, TokenB, and a constant-product pool.

## Install
npm install

## Local usage
npx hardhat node
npm run deploy:local
npx http-server frontend -p 8080

## Sepolia (optional)
Copy .env.example -> .env and fill keys, then:
npm run deploy:sepolia

## Frontend
Open http://localhost:8080, connect wallet, approve tokens, add liquidity, then swap.
