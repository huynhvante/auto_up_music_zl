// getGroupId.js
// Liet ke cac group Zalo cua tai khoan de copy group ID vao sendMusic.js.

import { Zalo } from "zca-js";
import fs from "node:fs";

async function main() {
  if (!fs.existsSync("./credentials.json")) {
    console.error("Chua co credentials.json. Hay chay: npm run login truoc.");
    process.exit(1);
  }

  const credentials = JSON.parse(fs.readFileSync("./credentials.json", "utf-8"));

  const zalo = new Zalo();
  const api = await zalo.login(credentials);

  const groups = await api.getAllGroups();
  const groupIds = Object.keys(groups.gridVerMap || {});

  if (groupIds.length === 0) {
    console.log("Khong tim thay group nao trong tai khoan nay.");
    process.exit(0);
  }

  const groupInfo = await api.getGroupInfo(groupIds);
  const rows = groupIds.map((id) => {
    const info = groupInfo.gridInfoMap?.[id];

    return {
      name: info?.name || "(khong lay duoc ten)",
      id,
      members: info?.totalMember ?? "?",
    };
  });

  console.log("\nDanh sach group Zalo:\n");
  console.table(rows);
  console.log("Copy cot id cua group can gui nhac, roi dan vao GROUP_ID trong sendMusic.js.");
}

main().catch((err) => {
  console.error("Loi khi lay group ID:", err);
  process.exit(1);
});
