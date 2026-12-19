# Meitu VIP & Wink VIP cho Shadowrocket

Bản cập nhật theo **method 2026**, dùng cho các phiên bản app mới. Toàn bộ script nằm trong repo này.

## Module

**Meitu (VIP/SVIP)** — v2.6, cập nhật 2026-12-19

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

- **v2.6 (2026-12-19)**: **sửa cổng quảng cáo khi Lưu/Xuất (AdFreeOnSave)**. Nguyên nhân: app đọc `VipConfigBean.free_rights_detail` từ `/v1/vip/prompt/query.json` và chặn Lưu/Xuất nếu có phần tử `free_type = 4` hoặc `5` (`XXVipUtil.p1()` → mở dialog xem quảng cáo). Script nay: (1) với mọi response trả `VipConfigBean` (`/vip/prompt/query.json`, `/prompt/free_share.json`, `/prompt/free_use.json`, `/prompt/free_ad_video.json`) sẽ xoá các mục `free_rights_detail` có `free_type` 4/5, giữ nguyên các free-rights khác và field lạ, đồng thời tắt `free_ad_status`/`refresh_vip_status` và xoá `need_popup_function_ids`; (2) `/vip/vip_show.json` luôn trả envelope thành công (`ret=0`, `error_code=0`, kể cả khi response gốc lỗi/thiếu `data`) với `is_valid_user=1`, `vip_type=101`, `vip_block_ad=1` để `XXVipUtil.B0()` trả `true`; (3) làm vô hiệu số lượt quảng cáo ở `/vip/rights/free_info.json` và lọc `free_type` 4/5 ở `/vip/func_free_use_popup.json`. Vẫn **không** MITM `api-sub.meitu.com`, vẫn giữ hạn VIP **31/12/2030** (`1924991999`).
- **v2.5 (2026-12-19)**: **thêm lại `api.posters.meitu.com` vào MITM + pattern** (vẫn **không** MITM `api-sub.meitu.com` để tránh TrustKit pinning). Lý do: khi bấm **Lưu**, app gọi các API quyền/tiêu quyền trên host posters (`/center/user_rights.json`, `/center/user_rights_consume.json`) — v2.4 bỏ host này nên response thật trả `consume_result: false` và app bắt đăng ký hoặc xoá hiệu ứng. Script xử lý thêm consume/rights kể cả khi `data` thiếu hoặc không phải object, xoá `code`/`success`/`message` lỗi; bổ sung handler cho các endpoint VIP/quota kiểu mới (`/v2/user/vip_info*`, `/v2/transaction/permission_check`, `/v2/function/user/check|consume`, `/v2/function/strategy/free`, `/v2/entrance/products_by_function`, `/subscribe/*`, `/user/rights_package`) và vẫn pass-through mọi endpoint lạ. Pattern mở rộng cho `h5/api.xiuxiu.meitu.com` + `api.posters.meitu.com` (bỏ qua feed/search/channel/home). Vẫn giả lập hạn VIP **31/12/2030** (`1924991999`).
- **v2.4 (2026-12-19)**: thu hẹp Meitu về đúng host `h5/api.xiuxiu.meitu.com` và pattern `(h5|api).xiuxiu.meitu.com/v\d/(h\d/vip|vip|user|users|center)/`. **Bỏ `api-sub.meitu.com`, `api.posters.meitu.com` và `ai.xiuxiu.meitu.com` khỏi MITM** vì Meitu/Wink dùng TrustKit pinning trên `api-sub` — MITM host này làm app báo *"Dường như không có kết nối internet"*. Script chỉ **merge** field VIP vào `data` hiện có, không thay `data`, không xoá `materials`/`prices`/`rights`/`pendant`/`banner`; thêm alias `vip/sub_detail.json` cho bản h5. Vẫn giả lập hạn VIP **31/12/2030** (`1924991999`).
- **v2.3 (2026-12-19)**: mở rộng MITM + pattern sang `*.xiuxiu.meitu.com`, `api-sub.meitu.com`, `api.posters.meitu.com` (giống module cộng đồng) để app nhận đúng trạng thái VIP từ `vip_info_by_group` và các API `center/user_rights*` trên host posters. Script giờ **chỉ sửa các endpoint đã biết**; mọi JSON khác (response AI, feed, ảnh, endpoint lạ...) được trả nguyên vẹn bằng `$done({})` thay vì chèn `vip_info` bừa như bản cũ. Nhánh AI chỉ thêm cờ quyền vào `data` khi `data` là object (không ghi đè mảng/chuỗi), và `vip_info_by_group` (endpoint dùng chung với Wink) được giữ nguyên nếu response đã mang schema Wink. Vẫn giả lập hạn VIP **31/12/2030** (`1924991999`).
- **v2.2 (2026-12-19)**: map đầy đủ các endpoint VIP của Meitu (`vip_show`, `prompt/query`, `new_sub_detail`, `vip_navigation`, `vip_info_by_group`, `user/info`, `center/user_info`, `info_by_entrance`, `users/show_current`, `user_rights`...) + thêm host `ai.xiuxiu.meitu.com` cho tính năng AI; hạn VIP giả lập **31/12/2030** (`1924991999`).
- **v2.1 (2026-12-19)**: sửa lỗi script trả lại header gốc `Content-Length` / `Content-Encoding` khiến app báo lỗi mạng sau khi MITM (đã bỏ các header framing cũ, chỉ giữ header an toàn + `Cache-Control: no-store`); tăng version script `?v=2.1` để Shadowrocket tải bản mới.
- **Meitu**: chuyển sang schema mới `vip_info` / `vip_type: "svip"` của bản 2026. Pattern chỉ còn `h5/api.xiuxiu.meitu.com`, không còn bắt `api-sub.meitu.com`.
- **Wink**: chuyển sang schema `membership.gid`, `period_type`, `contract_status` của bản 2026; pattern mở rộng thành `api-sub.meitu.com/.*vip`.
- Cả hai script mới thêm header `Cache-Control: no-store` để hạn chế app cache trạng thái Premium.
- Từ v2.4 Meitu **không còn bắt `api-sub.meitu.com`** nên không đụng tới Wink; nếu dùng Wink, bật module Wink riêng (`WinkVIP.module`) và tắt module Wink của nguồn khác để tránh trùng script/MITM.

> Nếu đã cài module bản cũ, hãy xoá module cũ và thêm lại bằng link trên để nhận pattern/MITM mới (script có `?v=2.6` để tránh cache).

## Cách dùng

1. Xoá module bản cũ (nếu có), thêm module bằng link trên và bật lên.
2. Bật **HTTPS Decryption**, tin cậy CA; đặt Global Routing = **Config**.
3. Tắt hẳn app rồi mở lại. Nếu chưa ăn: đăng xuất/đăng nhập lại hoặc xoá app/cài lại để bỏ cache cũ.
4. Mở trang VIP trong app để app gọi lại các API trạng thái tài khoản trên `h5/api.xiuxiu.meitu.com`.

## Cấu trúc

```
MeituVIP.module          # pattern ((h5|api).xiuxiu|api.posters).meitu.com, bỏ qua feed/search/channel/home
WinkVIP.module           # pattern api-sub.meitu.com/.*vip
scripts/meitu-vip.js     # VIP + rights/consume + quota + chặn quảng cáo Lưu/Xuất, pass-through JSON lạ
scripts/wink-vip.js      # schema Wink 2026
```

## Nếu chọn được hiệu ứng nhưng bấm Lưu bị bắt đăng ký / xoá hiệu ứng

Từ **v2.5**, module đã MITM lại `api.posters.meitu.com` để sửa `/center/user_rights_consume.json` (trả `consume_result: true`) và `/center/user_rights.json`. Hãy thử:

1. **Xoá module Meitu cũ** (kể cả v2.4), thêm lại bằng raw link mới. Kiểm tra `[MITM]` phải có đủ `h5.xiuxiu.meitu.com, api.xiuxiu.meitu.com, api.posters.meitu.com` và **không** có `api-sub.meitu.com`.
2. Tắt hẳn app → mở lại → chọn lại hiệu ứng → bấm Lưu.
3. Nếu vẫn bị bắt đăng ký: ghi lại log Shadowrocket đúng lúc bấm **Lưu** (lọc `meitu.com`, gửi host/path/status và response JSON của các request xuất hiện ngay lúc đó). Khả năng còn lại là app kiểm tra membership qua `api-sub.meitu.com/v2/user/vip_info_by_group.json` — host này bị TrustKit pinning nên không MITM trực tiếp được; cần log để xử lý bằng host backup hoặc endpoint khác.
4. Nếu bấm Lưu mà app báo *"Dường như không có kết nối internet"* trở lại: gửi log ngay, có thể `api.posters.meitu.com` cũng bị pinning trên máy/phiên bản app của bạn.

## Nếu bấm Lưu/Xuất vẫn hiện quảng cáo "xem video để lưu / tiếp tục"

Từ **v2.6**, script đã xử lý trực tiếp cổng chặn quảng cáo khi Lưu/Xuất:

- `/v1/vip/prompt/query.json` (và `/vip/prompt/free_share.json`, `/prompt/free_use.json`, `/prompt/free_ad_video.json`): xoá các mục `free_rights_detail` có `free_type` 4/5 (`AdFreeOnSave`), tắt `free_ad_status`/`refresh_vip_status`, xoá `need_popup_function_ids`.
- `/v1/vip/vip_show.json`: trả `ret=0`, `error_code=0`, `is_valid_user=1`, `vip_type=101`, `vip_block_ad=1` để app coi là VIP và bỏ qua kiểm tra quảng cáo.
- `/v1/vip/rights/free_info.json` và `/v1/vip/func_free_use_popup.json`: đưa số lượt xem quảng cáo về 0 và lọc bỏ `free_type` 4/5.

Nếu vẫn còn quảng cáo:

1. **Xoá module Meitu cũ**, thêm lại bằng raw link mới; kiểm tra script trên URL có `?v=2.6` (không phải `?v=2.5`).
2. Tắt hẳn app → mở lại → thử Lưu/Xuất lại. Nếu trước đó đã từng xem quảng cáo, có thể app còn cache trạng thái cũ; thử đăng xuất/đăng nhập lại hoặc xoá app cài lại.
3. Bật **Shadowrocket → Data → Log**, thực hiện xuất/lưu đúng lúc bị chặn rồi gửi các dòng `meitu.com` (host, path, status, response JSON). Cần log để xác định endpoint iOS có khác bản Android 12.26.3 hay không.
4. Nếu vẫn báo *"Dường như không có kết nối internet"*: gửi log ngay, có thể `api.posters.meitu.com` bị pinning trên phiên bản app của bạn.

## Nếu VIP vẫn báo "Dường như không có kết nối internet..."

Lỗi này thường do **TrustKit pinning** trên `api-sub.meitu.com`: nếu host đó nằm trong MITM, app từ chối cert của Shadowrocket và báo không có mạng. Từ v2.5 Meitu không MITM `api-sub.meitu.com` / `ai.xiuxiu.meitu.com` (chỉ còn `h5.xiuxiu.meitu.com, api.xiuxiu.meitu.com, api.posters.meitu.com`), nên hãy thử theo thứ tự:

1. **Xoá module Meitu cũ** (kể cả bản v2.3/v2.4), thêm lại bằng raw link mới. Kiểm tra `[MITM]` chỉ còn `h5.xiuxiu.meitu.com, api.xiuxiu.meitu.com, api.posters.meitu.com`; nếu còn `api-sub.meitu.com` trong module Meitu thì bạn đang dùng bản cũ.
2. Tắt hẳn app → mở lại; nếu vẫn lỗi, đăng xuất/đăng nhập lại tài khoản Meitu hoặc xoá app cài lại để bỏ cache trạng thái VIP cũ.
3. Tạm tắt module Wink / module Meitu khác nếu đang bật, rồi thử lại (module Wink riêng vẫn có thể bật sau khi Meitu đã vào được).
4. Bật **Shadowrocket → Data → Log**, thực hiện đúng thao tác bị lỗi rồi xem các dòng liên quan tới `meitu.com`: host/path nào trả về lỗi, response JSON ra sao. Gửi lại các dòng đó (không cần gửi dữ liệu tài khoản) để bổ sung đúng endpoint còn thiếu.
5. Nếu vẫn lỗi, thử tạm **tắt script Meitu** (chỉ giữ MITM) để xem lỗi còn không. Nếu còn, gửi log để phân biệt pinning/server với lỗi script.

## Ghi công

- **Meitu**: script `Module/js/meitu.js` (2026-05-09) của **Nguyễn Ngọc Anh Tú (z3rokaze / K4Z3X0R)**; phương pháp cũ do `chxm, 小一` phát triển; field map endpoint tham khảo từ `chxm1023/Rewrite`, `zirawell/R-Store`, `Yu9191`/`BOBOLAOSHIV587/Rules`.
- **Wink**: script `Module/js/Wink.js` (cập nhật 2026-07-21) của **z3rokaze / K4Z3X0R**, dựa trên script gốc của **Hausd0rff** (2023), phát hành trước đây qua yqc007.
- **Đóng gói / cập nhật module**: `tdzinz`.
- Giữ dòng ghi công khi chia sẻ. Dùng cho mục đích cá nhân/học tập; tôn trọng điều khoản của Meitu/Wink và pháp luật.

## Lưu ý

- Chỉ mở khoá các tính năng mà response API quyết định; **không đảm bảo** các tính năng kiểm tra/tiêu credit phía server (ví dụ một số tính năng AI xoá ảnh, xuất chất lượng cao). Nhiều người dùng báo các tính năng AI của Meitu vẫn bị server từ chối dù đã có script (xem issue #378 của top.hookvip.pro).
- Nếu app đã cache trạng thái VIP, tắt module có thể vẫn còn VIP đến khi app refresh/đăng nhập lại/xoá app.
- Script có thể cần cập nhật khi app đổi version; đây là bản cập nhật ngày 2026-12-19 (v2.6), hạn VIP giả lập 31/12/2030.
