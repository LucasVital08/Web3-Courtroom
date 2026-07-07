import { ethers, network } from "hardhat";
import * as fs from "fs";
import * as path from "path";

/**
 * Deploys Web3Courtroom and writes the address + chain id to
 * `deployments/<network>.json` so the frontend can pick it up.
 *
 * The default arbitrator is taken from the ARBITRATOR_ADDRESS env var and
 * falls back to the deployer (fine for local demos, NOT for real usage).
 */
async function main() {
  const [deployer] = await ethers.getSigners();
  const arbitrator = process.env.ARBITRATOR_ADDRESS ?? deployer.address;

  console.log(`Network:    ${network.name}`);
  console.log(`Deployer:   ${deployer.address}`);
  console.log(`Arbitrator: ${arbitrator}`);

  const factory = await ethers.getContractFactory("Web3Courtroom");
  const courtroom = await factory.deploy(arbitrator);
  await courtroom.waitForDeployment();

  const address = await courtroom.getAddress();
  const chainId = (await ethers.provider.getNetwork()).chainId;
  console.log(`\nWeb3Courtroom deployed at: ${address}`);

  const outDir = path.join(__dirname, "..", "deployments");
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, `${network.name}.json`);
  fs.writeFileSync(
    outFile,
    JSON.stringify(
      {
        contract: "Web3Courtroom",
        address,
        chainId: Number(chainId),
        arbitrator,
        deployer: deployer.address,
        deployedAt: new Date().toISOString(),
      },
      null,
      2
    )
  );
  console.log(`Deployment info written to ${outFile}`);
  console.log(
    `\nNext: set NEXT_PUBLIC_COURTROOM_ADDRESS=${address} in web/.env.local`
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
