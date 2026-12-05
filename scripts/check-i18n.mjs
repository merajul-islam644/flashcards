import { readFileSync } from "fs";
import { execSync } from "child_process";

const used = execSync('grep -rhoE \'t\\("[a-zA-Z.]+"\\)\' src/components | sed \'s/t("//;s/")//\' | sort -u', { encoding: "utf8" })
  .split("\n").filter(Boolean);
const dict = readFileSync("src/lib/i18n.ts", "utf8");
const missing = used.filter((k) => !dict.includes(`"${k}"`));
console.log("USED:", used.length);
console.log("MISSING:", missing.length ? missing.join(", ") : "none");
