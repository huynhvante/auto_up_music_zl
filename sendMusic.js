// sendMusic.js
// Chon ngau nhien 1-2 file nhac trong thu muc ./music va gui vao 1 group Zalo
// Chay bang: npm run send  (hoac dat lich chay tu dong moi ngay, xem README.md)

import { Zalo, ThreadType } from "zca-js";
import fs from "node:fs";
import path from "node:path";

// ====== CAU HINH ======
const MUSIC_DIR = "/home/hvt/code/tool/music";           // thu muc chua file nhac (mp3, m4a, wav...)
const GROUP_ID = "8559193508541669885"; // id cua group Zalo can gui toi
const NUM_SONGS = 2;                    // gui 1-2 bai (dat 1 hoac 2)
const AUDIO_EXT = [".mp3", ".m4a", ".wav", ".flac"];
const SEND_TIMEOUT_MS = 5 * 60 * 1000;
// ========================

function showProgress(percent, message) {
  const width = 30;
  const filled = Math.round((percent / 100) * width);
  const bar = "=".repeat(filled) + "-".repeat(width - filled);
  process.stdout.write(`\r[${bar}] ${String(percent).padStart(3)}% ${message}`);

  if (percent >= 100) {
    process.stdout.write("\n");
  }
}

function pickRandomSongs(dir, count) {
  const files = fs
    .readdirSync(dir)
    .filter((f) => AUDIO_EXT.includes(path.extname(f).toLowerCase()));

  if (files.length === 0) {
    throw new Error(`Khong tim thay file nhac nao trong thu muc ${dir}`);
  }

  // Xao ngau nhien (Fisher-Yates) roi lay so luong can
  const shuffled = [...files];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled.slice(0, Math.min(count, files.length));
}

function startListener(api) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error("Khong ket noi duoc listener Zalo sau 30 giay"));
    }, 30 * 1000);

    api.listener.once("connected", () => {
      clearTimeout(timeout);
      resolve();
    });

    api.listener.once("error", (err) => {
      clearTimeout(timeout);
      reject(err);
    });

    api.listener.start({ retryOnClose: true });
  });
}

function withTimeout(promise, ms, message) {
  let timeout;
  const timeoutPromise = new Promise((_, reject) => {
    timeout = setTimeout(() => reject(new Error(message)), ms);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timeout));
}

async function main() {
  showProgress(0, "Bat dau...");

  if (!fs.existsSync("./credentials.json")) {
    process.stdout.write("\n");
    console.error("❌ Chua co credentials.json. Hay chay: npm run login truoc.");
    process.exit(1);
  }

  showProgress(10, "Doc credentials.json...");
  const credentials = JSON.parse(fs.readFileSync("./credentials.json", "utf-8"));

  showProgress(25, "Dang dang nhap Zalo...");
  const zalo = new Zalo();
  const api = await zalo.login(credentials); // dang nhap lai bang session da luu

  showProgress(35, "Dang ket noi listener upload...");
  await startListener(api);

  showProgress(45, "Dang chon bai hat...");
  const songs = pickRandomSongs(MUSIC_DIR, NUM_SONGS);
  process.stdout.write("\n");
  console.log("🎵 Bai hat duoc chon hom nay:", songs);

  showProgress(60, "Kiem tra file nhac...");
  const filePaths = songs.map((f) => path.resolve(MUSIC_DIR, f));
  const totalSize = filePaths.reduce((sum, filePath) => sum + fs.statSync(filePath).size, 0);
  console.log(`Tong dung luong gui: ${(totalSize / 1024 / 1024).toFixed(2)} MB`);

  for (let i = 0; i < filePaths.length; i++) {
    const percent = 70 + Math.round((i / filePaths.length) * 25);
    showProgress(percent, `Dang gui file ${i + 1}/${filePaths.length}: ${songs[i]}`);

    await withTimeout(
      api.sendMessage(
        {
          msg: "",
          attachments: [filePaths[i]],
        },
        GROUP_ID,
        ThreadType.Group
      ),
      SEND_TIMEOUT_MS,
      `Gui file qua lau, co the upload bi treo: ${songs[i]}`
    );

    process.stdout.write("\n");
    console.log(`Da gui file: ${songs[i]}`);
  }

  showProgress(95, "Dang gui danh sach bai hat...");
  await api.sendMessage(
    `🎶 Nhac hom nay cho ca nha:\n${songs.map((s, i) => `${i + 1}. ${s}`).join("\n")}`,
    GROUP_ID,
    ThreadType.Group
  );

  showProgress(100, "Hoan tat!");
  console.log("✅ Da gui xong vao group!");
  process.exit(0);
}

main().catch((err) => {
  process.stdout.write("\n");
  console.error("❌ Loi khi gui nhac:", err);
  process.exit(1);
});
