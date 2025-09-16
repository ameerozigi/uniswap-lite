(async function() {
  const provider = new ethers.BrowserProvider(window.ethereum);
  let signer, pool, tokenA, tokenB;

  async function init() {
    const abi = JSON.parse(document.getElementById('poolABI').textContent);
    signer = await provider.getSigner();
    pool = new ethers.Contract(window.APP_CONFIG.POOL_ADDRESS, abi, signer);
    tokenA = new ethers.Contract(window.APP_CONFIG.TOKEN_A, [
      "function approve(address spender, uint256 value) public returns (bool)",
      "function allowance(address owner, address spender) public view returns (uint256)",
      "function decimals() view returns (uint8)"
    ], signer);
    tokenB = new ethers.Contract(window.APP_CONFIG.TOKEN_B, [
      "function approve(address spender, uint256 value) public returns (bool)",
      "function allowance(address owner, address spender) public view returns (uint256)",
      "function decimals() view returns (uint8)"
    ], signer);
    refreshReserves();
  }

  async function refreshReserves() {
    try {
      const [a, b] = await pool.getReserves();
      document.getElementById('reserves').textContent = `Reserves: A=${ethers.formatUnits(a, 18)} TKA, B=${ethers.formatUnits(b, 18)} TKB`;
    } catch {}
  }

  document.getElementById('connect').onclick = async () => {
    await provider.send('eth_requestAccounts', []);
    await init();
    alert('Wallet connected');
  };

  document.getElementById('approveA').onclick = async () => {
    const amt = document.getElementById('amtA').value || "0";
    const tx = await tokenA.approve(window.APP_CONFIG.POOL_ADDRESS, ethers.parseUnits(amt, 18));
    await tx.wait();
    alert('Approved Token A');
  };
  document.getElementById('approveB').onclick = async () => {
    const amt = document.getElementById('amtB').value || "0";
    const tx = await tokenB.approve(window.APP_CONFIG.POOL_ADDRESS, ethers.parseUnits(amt, 18));
    await tx.wait();
    alert('Approved Token B');
  };

  document.getElementById('add').onclick = async () => {
    const a = ethers.parseUnits(document.getElementById('amtA').value || "0", 18);
    const b = ethers.parseUnits(document.getElementById('amtB').value || "0", 18);
    const tx = await pool.addLiquidity(a, b);
    await tx.wait();
    await refreshReserves();
    alert('Liquidity added ✅');
  };

  document.getElementById('quoteAB').onclick = async () => {
    const amt = ethers.parseUnits(document.getElementById('swapAmt').value || "0", 18);
    try {
      const out = await pool.getAmountOutAtoB(amt);
      document.getElementById('quote').textContent = `Quote A→B: ${ethers.formatUnits(out, 18)} TKB`;
    } catch(e) {
      document.getElementById('quote').textContent = e.reason || e.message;
    }
  };
  document.getElementById('quoteBA').onclick = async () => {
    const amt = ethers.parseUnits(document.getElementById('swapAmt').value || "0", 18);
    try {
      const out = await pool.getAmountOutBtoA(amt);
      document.getElementById('quote').textContent = `Quote B→A: ${ethers.formatUnits(out, 18)} TKA`;
    } catch(e) {
      document.getElementById('quote').textContent = e.reason || e.message;
    }
  };

  document.getElementById('swapAB').onclick = async () => {
    const amt = ethers.parseUnits(document.getElementById('swapAmt').value || "0", 18);
    const exp = await pool.getAmountOutAtoB(amt);
    const minOut = exp - (exp / 100n);
    const tx1 = await tokenA.approve(window.APP_CONFIG.POOL_ADDRESS, amt);
    await tx1.wait();
    const tx = await pool.swapAforB(amt, minOut);
    await tx.wait();
    await refreshReserves();
    alert('Swapped A→B ✅');
  };
  document.getElementById('swapBA').onclick = async () => {
    const amt = ethers.parseUnits(document.getElementById('swapAmt').value || "0", 18);
    const exp = await pool.getAmountOutBtoA(amt);
    const minOut = exp - (exp / 100n);
    const tx1 = await tokenB.approve(window.APP_CONFIG.POOL_ADDRESS, amt);
    await tx1.wait();
    const tx = await pool.swapBforA(amt, minOut);
    await tx.wait();
    await refreshReserves();
    alert('Swapped B→A ✅');
  };
})();