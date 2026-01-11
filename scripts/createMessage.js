const { Blocklock, encodeCiphertextToSolidity } = require("blocklock-js");
const { ethers } = require("ethers");

async function main() {
  const CONTRACT_ADDRESS = "0x516a970291fB8620820a1ebC8B6D60b278B17f34";
  
  console.log("📝 Creating a time-locked message...\\n");

  const [sender] = await hre.ethers.getSigners();
  console.log("Sender:", sender.address);

  const contract = await hre.ethers.getContractAt("GiftMessage", CONTRACT_ADDRESS);

  // Get current block
  const currentBlock = await hre.ethers.provider.getBlockNumber();
  console.log("Current block:", currentBlock);

  // Set reveal block (100 blocks in the future = ~3 minutes on Base)
  const revealBlock = currentBlock + 100;
  console.log("Reveal block:", revealBlock);

  // The message to encrypt
  const messageText = "Hello from the past! 🎉";
  console.log("Message:", messageText);

  // Encrypt the message
  const provider = new ethers.JsonRpcProvider(process.env.BASE_SEPOLIA_RPC_URL);
  const blocklock = Blocklock.createFromChainId(provider, 84532); // Base Sepolia chain ID

  const encoded = ethers.AbiCoder.defaultAbiCoder().encode(["string"], [messageText]);
  const encrypted = blocklock.encrypt(ethers.getBytes(encoded), BigInt(revealBlock));

  const solidityCiphertext = encodeCiphertextToSolidity(encrypted);

  const formattedCiphertext = {
    u: {
      x: [BigInt(solidityCiphertext.u.x[0]), BigInt(solidityCiphertext.u.x[1])],
      y: [BigInt(solidityCiphertext.u.y[0]), BigInt(solidityCiphertext.u.y[1])],
    },
    v: solidityCiphertext.v,
    w: solidityCiphertext.w,
  };

  // Create message on-chain
  const recipient = sender.address; // Sending to yourself for testing
  
  console.log("\\nSending transaction...");
  const tx = await contract.createMessage(recipient, formattedCiphertext, revealBlock);
  
  console.log("Transaction hash:", tx.hash);
  const receipt = await tx.wait();
  
  console.log("\\n✅ Message created!");
  console.log("Block:", receipt.blockNumber);
  console.log("\\n⏳ Message will unlock at block:", revealBlock);
  console.log("💡 Wait ~3 minutes, then run the decrypt script");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
