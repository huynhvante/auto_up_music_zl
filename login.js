// login.js
// Chay 1 lan de dang nhap bang QR va luu session (cookie/imei/userAgent) ra credentials.json
// Sau nay sendMusic.js se doc lai file nay de khong phai quet QR moi lan.

import { Zalo } from "zca-js";
import fs from "node:fs";

const zalo = new Zalo();

console.log("Dang mo QR code, hay dung app Zalo tren dien thoai:");
console.log("Zalo app -> Cai dat -> Dang nhap bang QR -> quet ma hien ra.\n");

// loginQR se in/luu QR ra man hinh (thu vien mac dinh se log duong dan hoac hien ASCII QR)
const api = await zalo.loginQR();

// Sau khi dang nhap thanh cong, lay context de luu lai session
const context = api.getContext();

const credentials = {
  cookie: context.cookie,
  imei: context.imei,
  userAgent: context.userAgent,
};

fs.writeFileSync(
  "./credentials.json",
  JSON.stringify(credentials, null, 2),
  "utf-8"
);

console.log("\n✅ Dang nhap thanh cong! Da luu session vao credentials.json");
console.log("Tu gio ve sau chi can chay: npm run send");
process.exit(0);
