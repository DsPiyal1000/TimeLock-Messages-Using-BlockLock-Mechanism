async function main() {
  const CONTRACT_ADDRESS = "0x516a970291fB8620820a1ebC8B6D60b278B17f34";
  const MESSAGE_ID = 0;

  console.log("🔓 Requesting decryption...\\n");

  const [user] = await hre.ethers.getSigners();
  const contract = await hre.ethers.getContractAt("GiftMessage", CONTRACT_ADDRESS);

  const message = await contract.getMessage(MESSAGE_ID);

  // Check if ready
  const canDecrypt = await contract.canDecrypt(MESSAGE_ID);
  if (!canDecrypt) {
    console.log("❌ Message not ready to decrypt yet");
    return;
  }

  // Request decryption
  const callbackGasLimit = 200000;
  const paymentAmount = hre.ethers.parseEther("0.001");

  console.log("Sending decryption request...");
  const tx = await contract.requestDecryption(
    MESSAGE_ID,
    callbackGasLimit,
    message.encryptedMessage,
    { value: paymentAmount }
  );

  console.log("Transaction hash:", tx.hash);
  await tx.wait();

  console.log("\\n✅ Decryption requested!");
  console.log("⏱️  Callback will arrive in 10-30 seconds");
  console.log("💡 Run checkMessage.js to see the decrypted message");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
