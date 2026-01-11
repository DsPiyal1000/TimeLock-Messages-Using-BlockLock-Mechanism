async function main() {
  const CONTRACT_ADDRESS = "0x516a970291fB8620820a1ebC8B6D60b278B17f34";
  const MESSAGE_ID = 0; // First message

  const contract = await hre.ethers.getContractAt("GiftMessage", CONTRACT_ADDRESS);

  const message = await contract.getMessage(MESSAGE_ID);
  const currentBlock = await hre.ethers.provider.getBlockNumber();

  console.log("\\n📬 Message Status\\n");
  console.log("From:", message.sender);
  console.log("To:", message.recipient);
  console.log("Reveal Block:", message.revealBlock.toString());
  console.log("Current Block:", currentBlock);
  console.log("Revealed:", message.revealed);

  if (message.revealed) {
    console.log("\\n🎉 Message:", message.decryptedMessage);
  } else {
    const blocksRemaining = Number(message.revealBlock) - currentBlock;
    console.log("\\n⏳ Blocks remaining:", blocksRemaining);
    console.log("💡 Estimated time:", Math.floor(blocksRemaining * 2 / 60), "minutes");
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
