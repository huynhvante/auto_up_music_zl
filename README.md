# Zalo Music Bot (Python) — Tự động gửi nhạc vào group mỗi ngày

Bot chạy trên **máy tính cá nhân**, chọn ngẫu nhiên 1-2 file nhạc trong thư mục `music/`
và gửi vào 1 group Zalo, dùng thư viện Python không chính thức
[**zlapi**](https://github.com/Its-VrxxDev/zlapi) (mô phỏng Zalo Web bằng tài khoản cá nhân).

> ⚠️ **Lưu ý quan trọng:**
> - zlapi là thư viện **không chính thức**, hoạt động bằng cách giả lập Zalo Web bằng
>   chính tài khoản của bạn → **vi phạm Điều khoản dịch vụ** của Zalo, có thể bị
>   khóa/hạn chế tài khoản. Khuyến nghị dùng 1 tài khoản Zalo phụ, không dùng tài khoản chính.
> - Thư viện này ít được cập nhật hơn bản Node.js (`zca-js`), tên hàm gửi file cục bộ
>   (`sendLocalFiles`) **có thể khác** tùy phiên bản — xem mục "Nếu gặp lỗi" bên dưới.
> - Bạn tự chịu trách nhiệm khi sử dụng.

## 1. Cài đặt

Yêu cầu: đã cài Python 3.8+.

```bash
cd zalo-music-bot-py
pip install -r requirements.txt
```

## 2. Bỏ nhạc vào thư mục `music/`

Copy các file `.mp3` / `.m4a` / `.wav` / `.flac` vào thư mục `music/`. Bot sẽ chọn
ngẫu nhiên 1-2 bài trong đó mỗi lần chạy.

## 3. Lấy IMEI + Cookies (thay cho đăng nhập QR)

zlapi cần đăng nhập bằng **số điện thoại + mật khẩu + IMEI + cookies phiên Zalo Web**:

1. Cài extension lấy IMEI & Cookies (link trong README gốc của zlapi trên GitHub:
   https://github.com/Its-VrxxDev/zlapi).
2. Vào https://chat.zalo.me, đăng nhập bằng tài khoản Zalo (khuyến nghị dùng tài khoản phụ).
3. Mở extension lên, bấm lấy IMEI & Cookies.
4. Copy `config.example.json` thành `config.json`:

```bash
cp config.example.json config.json
```

5. Mở `config.json`, điền:
   - `phone`: số điện thoại đăng nhập Zalo
   - `password`: mật khẩu tài khoản
   - `imei`: IMEI lấy từ extension
   - `cookies`: cookies lấy từ extension (dạng object/dict)

## 4. Lấy Group ID

```bash
python get_group_id.py
```

Gửi 1 tin nhắn bất kỳ vào group cần nhắm tới — Thread ID sẽ hiện ra trên terminal.
Copy ID đó vào `group_id` trong `config.json`. Nhấn `Ctrl+C` để dừng script sau khi lấy được ID.

## 5. Test gửi thử

```bash
python send_music.py
```

Nếu thấy `✅ Đã gửi xong vào group!` là thành công.

## 6. Nếu gặp lỗi khi gửi file (AttributeError)

Vì zlapi ít tài liệu hơn zca-js, tên hàm gửi file cục bộ có thể khác giữa các phiên bản.
Nếu `client.sendLocalFiles(...)` báo lỗi không tồn tại, thử các bước sau:

```bash
python -c "from zlapi import ZaloAPI; print([m for m in dir(ZaloAPI) if 'send' in m.lower()])"
```

Lệnh này in ra danh sách tất cả hàm có chữ "send" trong class `ZaloAPI` — tìm hàm có
tên gần giống (`sendLocalFile`, `sendLocalVoice`, `sendFiles`...) rồi sửa lại dòng gọi
hàm trong `send_music.py` cho khớp. Mình có thể giúp bạn sửa nếu bạn dán kết quả lệnh
trên vào đây.

## 7. Đặt lịch chạy tự động mỗi ngày (Windows)

1. Mở **Task Scheduler** → **Create Basic Task**.
2. Đặt tên: `ZaloMusicBot`.
3. Trigger: **Daily**, chọn giờ muốn gửi (VD 8:00 sáng).
4. Action: **Start a program**
   - Program/script: đường dẫn tới `python.exe` (VD `C:\Users\ban\AppData\Local\Programs\Python\Python311\python.exe`)
   - Add arguments: `send_music.py`
   - Start in: đường dẫn tới thư mục `zalo-music-bot-py`
5. Ở tab **Conditions**, bỏ chọn "Start the task only if the computer is on AC power"
   nếu dùng laptop chạy pin.

> Máy tính phải **đang bật** vào giờ hẹn thì tác vụ mới chạy. Nếu cần chạy 24/7 ổn định
> hơn, có thể cân nhắc chuyển sang Raspberry Pi bằng `cron` (xem mục 8).

## 8. Đặt lịch trên macOS/Linux (nếu cần)

```bash
crontab -e
# Chạy mỗi ngày lúc 8:00 sáng
0 8 * * * cd /duong/dan/toi/zalo-music-bot-py && /usr/bin/python3 send_music.py >> log.txt 2>&1
```

## Cấu trúc project

```
zalo-music-bot-py/
├── requirements.txt
├── config.example.json   # copy thanh config.json va dien thong tin
├── send_music.py           # script chinh: chon nhac + gui vao group
├── get_group_id.py         # script phu: lay Thread ID cua group
└── music/                   # bo file nhac .mp3/.m4a/.wav vao day
```
