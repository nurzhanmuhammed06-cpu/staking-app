"use client";

declare global {
  interface Window {
    ethereum?: any;
  }
}

import { useState } from "react";
import { ethers } from "ethers";

const TOKEN_ADDRESS = "0x5549b378ed5d2E89B5911351CB152D05f68672cf";
const STAKING_ADDRESS = "0xd25EfC63ed09eE9e34BC48a697639F58FA8a117c";

const TOKEN_ABI = [
  "function approve(address,uint256) external",
  "function balanceOf(address) view returns (uint256)"
];
const STAKING_ABI = [
  "function stake(uint256) external",
  "function unstake() external",
  "function stakedAmount(address) view returns (uint256)",
  "function getReward(address) view returns (uint256)"
];

export default function Home() {
  const [status, setStatus] = useState("");
  const [amount, setAmount] = useState("");

  async function getProvider() {
    await window.ethereum?.request({ method: "eth_requestAccounts" });
    const provider = new ethers.BrowserProvider(window.ethereum!);
    return provider.getSigner();
  }

  async function handleStake() {
    const signer = await getProvider();
    const token = new ethers.Contract(TOKEN_ADDRESS, TOKEN_ABI, signer);
    const staking = new ethers.Contract(STAKING_ADDRESS, STAKING_ABI, signer);
    const amt = ethers.parseEther(amount);
    setStatus("Approve...");
    await (await token.approve(STAKING_ADDRESS, amt)).wait();
    setStatus("Staking...");
    await (await staking.stake(amt)).wait();
    setStatus("Застейкано!");
  }

  async function handleUnstake() {
    const signer = await getProvider();
    const staking = new ethers.Contract(STAKING_ADDRESS, STAKING_ABI, signer);
    setStatus("Unstaking...");
    await (await staking.unstake()).wait();
    setStatus("Выведено + награда!");
  }

  return (
    <main style={{ padding: "2rem" }}>
      <h1>DeFi Staking</h1>
      <input
        placeholder="Кол-во токенов"
        value={amount}
        onChange={e => setAmount(e.target.value)}
      />
      <button onClick={handleStake}>Stake</button>
      <button onClick={handleUnstake}>Unstake</button>
      <p>{status}</p>
    </main>
  );
}