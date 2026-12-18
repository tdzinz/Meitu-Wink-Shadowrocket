# Meitu VIP & Wink VIP cho Shadowrocket

Bản cập nhật theo **method 2026**, dùng cho các phiên bản app mới. Toàn bộ script nằm trong repo này.

## Module

**Meitu (VIP/SVIP)** — v2.3, cập nhật 2026-12-19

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

- **v2.3 (2026-12-19)**: mở rộng MITM + pattern sang `*.xiuxiu.meitu.com`, `api-sub.meitu.com`, `api.posters.meitu.com` (giống module cộng đồng) để app nhận đúng trạng thái VIP từ `vip_info_by_group` và các API `center/user_rights*` trên host posters. Script giờ **chỉ sửa các endpoint đã biết**; mọi JSON khác (response AI, feed, ảnh, endpoint lạ...) được trả nguyên vẹn bằng `$done({})` thay vì chèn `vip_info` bừa như bản cũ. Nhánh AI chỉ thêm cờ quyền vào `data` khi `data` là object (không ghi đè mảng/chuỗi), và `vip_info_by_group` (endpoint dùng chung với Wink) được giữ nguyên nếu response đã mang schema Wink. Vẫn giả lập hạn VIP **31/12/2030** (`1924991999`).
- **v2.2 (2026-12-19)**: map đầy đủ các endpoint VIP của Meitu (`vip_show`, `prompt/query`, `new_sub_detail`, `vip_navigation`, `vip_info_by_group`, `user/info`, `center/user_info`, `info_by_entrance`, `users/show_current`, `user_rights`...) + thêm host `ai.xiuxiu.meitu.com` cho tính năng AI; hạn VIP giả lập **31/12/2030** (`1924991999`).
- **v2.1 (2026-12-19)**: sửa lỗi script trả lại header gốc `Content-Length` / `Content-Encoding` khiến app báo lỗi mạng sau khi MITM (đã bỏ các header framing cũ, chỉ giữ header an toàn + `Cache-Control: no-store`); tăng version script `?v=2.1` để Shadowrocket tải bản mới.
- **Meitu**: chuyển sang schema mới `vip_info` / `vip_type: "svip"` của bản 2026. Pattern chỉ còn `h5/api.xiuxiu.meitu.com`, không còn bắt `api-sub.meitu.com`.
- **Wink**: chuyển sang schema `membership.gid`, `period_type`, `contract_status` của bản 2026; pattern mở rộng thành `api-sub.meitu.com/.*vip`.
- Cả hai script mới thêm header `Cache-Control: no-store` để hạn chế app cache trạng thái Premium.
- Vì Meitu không còn bắt `api-sub.meitu.com` ở bản v2.1/v2.2, Meitu và Wink có thể bật cùng lúc. Từ v2.3 Meitu có bắt lại `api-sub.meitu.com` (cần cho `vip_info_by_group`), nhưng script giữ nguyên response nếu đã là schema Wink nên hai module vẫn bật cùng lúc được. Nếu vẫn thấy xung đột, hãy tắt module của app không dùng.

> Nếu đã cài module bản cũ, hãy xoá module cũ và thêm lại bằng link trên để nhận pattern/MITM mới (script có `?v=2.3` để tránh cache).

## Cách dùng

1. Xoá module bản cũ (nếu có), thêm module bằng link trên và bật lên.
2. Bật **HTTPS Decryption**, tin cậy CA; đặt Global Routing = **Config**.
3. Tắt hẳn app rồi mở lại. Nếu chưa ăn: đăng xuất/đăng nhập lại hoặc xoá app/cài lại để bỏ cache cũ.
4. Mở trang VIP trong app để app gọi lại `vip_info_by_group` và các API trạng thái tài khoản.

## Cấu trúc

```
MeituVIP.module          # pattern *.xiuxiu.meitu.com, api-sub.meitu.com, api.posters.meitu.com
WinkVIP.module           # pattern api-sub.meitu.com/.*vip
scripts/meitu-vip.js     # schema vip_info (2026) + chọn lọc endpoint, pass-through JSON lạ
scripts/wink-vip.js      # schema Wink 2026
```

## Nếu VIP vẫn báo "Dường như không có kết nối internet..."

Lỗi này thường xuất hiện khi app gọi API kiểm tra quyền/credit phía server và bị từ chối, hoặc khi một response bị script sửa sai cấu trúc. Từ v2.3 script không còn sửa response lạ, nên hãy thử theo thứ tự:

1. Xoá module Meitu cũ, thêm lại bằng raw link mới (MITM phải có đủ `*.xiuxiu.meitu.com`, `api-sub.meitu.com`, `api.posters.meitu.com`).
2. Tắt hẳn app → mở lại; nếu vẫn lỗi, đăng xuất/đăng nhập lại tài khoản Meitu hoặc xoá app cài lại để bỏ cache trạng thái VIP cũ.
3. Tạm tắt module Wink nếu đang bật cả hai, rồi thử lại.
4. Bật **Shadowrocket → Data → Log** (hoặc Log ghi lại request), thực hiện đúng thao tác bị lỗi rồi xem các dòng liên quan tới `meitu.com`: host/path nào trả về lỗi, response JSON ra sao. Gửi lại các dòng đó (không cần gửi dữ liệu tài khoản) để bổ sung đúng endpoint còn thiếu.
5. Thử tắt tạm script (chỉ giữ MITM) để phân biệt lỗi do script sửa response hay do server/pinning chặn MITM.

## Ghi công

- **Meitu**: script `Module/js/meitu.js` (2026-05-09) của **Nguyễn Ngọc Anh Tú (z3rokaze / K4Z3X0R)**; phương pháp cũ do `chxm, 小一` phát triển; field map endpoint tham khảo từ `chxm1023/Rewrite`, `zirawell/R-Store`, `Yu9191`/`BOBOLAOSHIV587/Rules`.
- **Wink**: script `Module/js/Wink.js` (cập nhật 2026-07-21) của **z3rokaze / K4Z3X0R**, dựa trên script gốc của **Hausd0rff** (2023), phát hành trước đây qua yqc007.
- **Đóng gói / cập nhật module**: `tdzinz`.
- Giữ dòng ghi công khi chia sẻ. Dùng cho mục đích cá nhân/học tập; tôn trọng điều khoản của Meitu/Wink và pháp luật.

## Lưu ý

- Chỉ mở khoá các tính năng mà response API quyết định; **không đảm bảo** các tính năng kiểm tra/tiêu credit phía server (ví dụ một số tính năng AI xoá ảnh, xuất chất lượng cao). Nhiều người dùng báo các tính năng AI của Meitu vẫn bị server từ chối dù đã có script (xem issue #378 của top.hookvip.pro).
- Nếu app đã cache trạng thái VIP, tắt module có thể vẫn còn VIP đến khi app refresh/đăng nhập lại/xoá app.
- Script có thể cần cập nhật khi app đổi version; đây là bản cập nhật ngày 2026-12-19 (v2.3), hạn VIP giả lập 31/12/2030.
