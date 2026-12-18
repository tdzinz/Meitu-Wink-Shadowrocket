# Meitu VIP & Wink VIP cho Shadowrocket

Bản cập nhật theo **method 2026**, dùng cho các phiên bản app mới. Toàn bộ script nằm trong repo này.

## Module

**Meitu (VIP/SVIP)** — bản 2026-05-09

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/MeituVIP.module
```

**Wink (VIP)** — bản cập nhật 2026-07-21

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP.module
```

Link cài trực tiếp:

```
shadowrocket://install?module=https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/MeituVIP.module
shadowrocket://install?module=https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP.module
```

## Thay đổi so với bản cũ

- **v2.2 (2026-12-19)**: map đầy đủ các endpoint VIP của Meitu (`vip_show`, `prompt/query`, `new_sub_detail`, `vip_navigation`, `vip_info_by_group`, `user/info`, `center/user_info`, `info_by_entrance`, `users/show_current`, `user_rights`...) + thêm host `ai.xiuxiu.meitu.com` cho tính năng AI; hạn VIP giả lập **31/12/2030** (`1924991999`). Pattern mở rộng cho toàn bộ path trên `h5/api/ai.xiuxiu.meitu.com`.
- **v2.1 (2026-12-19)**: sửa lỗi script trả lại header gốc `Content-Length` / `Content-Encoding` khiến app báo lỗi mạng sau khi MITM (đã bỏ các header framing cũ, chỉ giữ header an toàn + `Cache-Control: no-store`); tăng version script `?v=2.1` để Shadowrocket tải bản mới.
- **Meitu**: chuyển sang schema mới `vip_info` / `vip_type: "svip"` của bản 2026. Pattern chỉ còn `h5/api.xiuxiu.meitu.com`, không còn bắt `api-sub.meitu.com`.
- **Wink**: chuyển sang schema `membership.gid`, `period_type`, `contract_status` của bản 2026; pattern mở rộng thành `api-sub.meitu.com/.*vip`.
- Cả hai script mới thêm header `Cache-Control: no-store` để hạn chế app cache trạng thái Premium.
- Vì Meitu không còn bắt `api-sub.meitu.com`, **Meitu và Wink có thể bật cùng lúc**, không còn xung đột endpoint như bản cũ.

> Nếu đã cài module bản cũ, hãy xoá module cũ và thêm lại bằng link trên để nhận pattern mới.

## Cách dùng

1. Thêm module bằng link trên và bật lên.
2. Bật **HTTPS Decryption**, tin cậy CA; đặt Global Routing = **Config**.
3. Tắt hẳn app rồi mở lại. Nếu chưa ăn: đăng xuất/đăng nhập lại hoặc xoá app/cài lại để bỏ cache cũ.

## Cấu trúc

```
MeituVIP.module          # pattern h5/api.xiuxiu.meitu.com
WinkVIP.module           # pattern api-sub.meitu.com/.*vip
scripts/meitu-vip.js     # schema vip_info (2026)
scripts/wink-vip.js      # schema Wink 2026
```

## Ghi công

- **Meitu**: script `Module/js/meitu.js` (2026-05-09) của **Nguyễn Ngọc Anh Tú (z3rokaze / K4Z3X0R)**; phương pháp cũ do `chxm, 小一` phát triển.
- **Wink**: script `Module/js/Wink.js` (cập nhật 2026-07-21) của **z3rokaze / K4Z3X0R**, dựa trên script gốc của **Hausd0rff** (2023), phát hành trước đây qua yqc007.
- **Đóng gói / cập nhật module**: `tdzinz`.
- Giữ dòng ghi công khi chia sẻ. Dùng cho mục đích cá nhân/học tập; tôn trọng điều khoản của Meitu/Wink và pháp luật.

## Lưu ý

- Chỉ mở khoá các tính năng mà response API quyết định; không đảm bảo AI xoá ảnh hay mọi tính năng phía server.
- Nếu app đã cache trạng thái VIP, tắt module có thể vẫn còn VIP đến khi app refresh/đăng nhập lại/xoá app.
- Script gốc có thể cần cập nhật khi app đổi version; đây là snapshot ngày 2026-12-18.
