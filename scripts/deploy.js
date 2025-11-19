async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);

  const ScribbleArena = await ethers.getContractFactory("ScribbleArena");
  const arena = await ScribbleArena.deploy();

  await arena.waitForDeployment();

  console.log("ScribbleArena deployed to:", await arena.getAddress());
  console.log("Verifying on Alfajores...");
  // Add verification logic here if needed
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
