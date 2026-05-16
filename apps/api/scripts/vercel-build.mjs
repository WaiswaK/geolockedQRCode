import { execSync } from "node:child_process";

function run(command) {
  console.log(`\n> ${command}`);
  execSync(command, { stdio: "inherit" });
}

run("npm run db:generate");
run("npm run db:deploy");
run("npm run build");
