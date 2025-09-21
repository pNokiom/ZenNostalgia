let provider;
let signer;
const connectBtn = document.getElementById("connectBtn");
const walletAddress = document.getElementById("walletAddress");
const startBtn = document.getElementById("startBtn");
const ZENCHAIN_TESTNET_CHAIN_ID = 8408;

connectBtn.addEventListener("click", async () => {
  if (connectBtn.innerText === "Connect Wallet") {
    await connectWallet();
  } else {
    disconnectWallet();
  }
});

async function connectWallet() {
  if (typeof window.ethereum === "undefined") {
    alert("No EVM wallet found! Please install MetaMask, Rabby, or another wallet.");
    return;
  }
  try {
    provider = new ethers.providers.Web3Provider(window.ethereum, "any");
    await provider.send("eth_requestAccounts", []);
    signer = provider.getSigner();
    const address = await signer.getAddress();

    const network = await provider.getNetwork();
    if (network.chainId !== ZENCHAIN_TESTNET_CHAIN_ID) {
      alert("Please switch to ZenChain Testnet (Chain ID: 8408)");
      disconnectWallet();
      return;
    }

    walletAddress.innerText = "Connected: " + address;
    connectBtn.innerText = "Disconnect";
  } catch (err) {
    console.error(err);
    alert("Connection failed: " + err.message);
  }
}

function disconnectWallet() {
  walletAddress.innerText = "";
  connectBtn.innerText = "Connect Wallet";
  provider = null;
  signer = null;
}

async function sendStartTransaction(amountZTC = 0.01) {
  if (!signer) {
    alert("Connect your wallet first!");
    return false;
  }
  try {
    const tx = {
      to: "0x0000000000000000000000000000000000000000",
      value: ethers.utils.parseUnits(amountZTC.toString(), 18)
    };
    const transactionResponse = await signer.sendTransaction(tx);
    await transactionResponse.wait();
    alert("Transaction confirmed! Hash: " + transactionResponse.hash);
    return true;
  } catch (error) {
    console.error(error);
    alert("Transaction failed: " + error.message);
    return false;
  }
}

startBtn.addEventListener("click", async () => {
  const ok = await sendStartTransaction(0.01);
  if (ok) {
    document.getElementById("gameCanvas").style.display = "block";
    startGame();
  }
});
