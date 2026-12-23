# Meitu VIP & Wink VIP cho Shadowrocket

Bản cập nhật theo **method 2026**, dùng cho các phiên bản app mới. Toàn bộ script nằm trong repo này.

> Tất cả file `.module` / `.conf` trong repo đã bỏ comment ở đầu file: **dòng đầu tiên luôn là `#!name=...`**. Khi cài từ URL, Shadowrocket tự thêm dòng `#!url=...` phía trên trong trình sửa module; đó là metadata của app, không nằm trong nội dung file.

## Module

### 🔎 v5.9 Trace3D — y nguyên v5.8 QuotaAI + báo response `/meitu_ai/*` để xem vì sao nhận diện 3D lỗi

Bản v5.8 QuotaAI giữ nguyên (không sửa gì trong script v5.8). v5.9 chỉ thêm 1 script phụ trên `vesdk.meitu.com` để báo thông báo **Wink3D** kèm URL + đoạn body của `/meitu_ai/delivery`, `/meitu_ai/query`, `/meitu_ai/query_batch`, `/meitu_ai/task_list`, `/meitu_ai/update`, `/subscribe/*` — dùng để biết lỗi nhận diện 3D nằm ở cổng quota (`/subscribe/*`) hay ở cloud task server trả về (`/meitu_ai/query`).

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-Full-v5.9-Trace3D.module
```

Cách lấy log: xoá/tắt module khác → thêm v5.9 Trace3D → tắt hẳn VPN Shadowrocket → bật lại → tắt hẳn Wink → mở lại → vào Cơ thể/Bụng chạy đến khi báo lỗi nhận diện → mở Trung tâm Thông báo, chụp các thông báo **Wink3D** (ưu tiên `delivery`, `query`, `query_batch`, `func_valid_info`) gửi lại. Xong tắt/xoá module Trace ngay.

> Về việc “ép tải nhận diện 3D xuống máy để chạy local”: trong APK 3.25.0, tính năng chỉnh bụng dùng cloud task `BEAUTY_BODY_3D_DETECTOR` / `BEAUTY_BODY_3D_DETECTOR2` (`yv3 extends t9`), không có nhánh local nào do response API điều khiển. Shadowrocket chỉ sửa được response app đọc; không thể bắt app đổi sang detector local hoặc tự tạo kết quả nhận diện 3D thay server. Nếu `/meitu_ai/query` trả `error_code`/`text` từ server thì không có cách sửa bằng script.

---

### ✅ Wink VIP Full 2036 — v5.8 QuotaAI (dựa trên đúng nền v5.6-debug đang hiện gói + chặn popup)

Bản **v5.8 QuotaAI** lấy **nguyên văn script của `WinkVIP-Full-v5.6-debug`** (giữ nguyên phần VIP, giả lập gói, chặn popup, vá `vesdk` `/subscribe/*`, `/meitu_ai/valid`, `/func_valid_info`, xử lý `info_by_entrance`...), chỉ thêm/sửa **đúng phần quota AI**:

- `/v2/function/user/check.json` + `/v2/function/user/consume.json`: ép `code = 0`, `error_code = 0`, `ret = 0`, `success = true`; `data.result = true` với mọi dạng body — object, boolean, chuỗi JSON, `data = null`, thiếu `data`; nếu body rỗng/HTML/lỗi parse vẫn trả `{ code: 0, message: "", data: { result: true } }`.
- `/v2/function/strategy/free.json` và các URL quota khác: giữ nguyên logic tăng quota (`remain/free/total` lên 9999, `used` về 0).
- Tắt `TRACE_GATE` (không còn thông báo WinkTrace) — chỉ tắt thông báo, không đổi hành vi gói/popup/VIP.

Không thêm bớt gì khác so với v5.6-debug. (Diff thực tế: 27 dòng thêm, 7 dòng bớt, chỉ trong `patchFunctionUser` + fallback body lỗi + `TRACE_GATE = false`.)

**Cài bản v5.8 QuotaAI (remote raw script):**

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-Full-v5.8-QuotaAI.module
```

Cài trực tiếp:

```
shadowrocket://install?module=https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-Full-v5.8-QuotaAI.module
```

Conf riêng:

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-Full-v5.8-QuotaAI.conf
```

Script remote để test Safari:

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/scripts/wink-vip-full-v58.js?v=5.8
```

**Cách test:** xoá/tắt **tất cả** module Wink khác (kể cả v5.6-debug) → chỉ giữ một bản `WinkVIP-Full-v5.8-QuotaAI` → HTTPS Decryption + CA tin cậy → Global Routing = Config → tắt hẳn VPN Shadowrocket rồi bật lại → tắt hẳn Wink rồi mở lại. MITM hostname sẽ có 3 host: `api-sub.meitu.com, api-sub-backup.meitu.com, vesdk.meitu.com`.

> Đã test mô phỏng v5.8: check/consume với `result=false`, `code=500`, `data=null`, body rỗng/HTML → đều trả `data.result = true`; `strategy/free` → quota 9999; VIP → 2036; `func_valid_info` → 9999; `meitu_ai/valid` → valid=1. Nếu sau v5.8 tính năng AI vẫn không chạy, lỗi nằm ở response cloud task `/meitu_ai/delivery` / `/meitu_ai/query` mà script không tự bịa được kết quả AI — khi đó cần xem log (v5.6-debug hoặc v6.7 Trace3D) để xác nhận.

---

### 🔎 v6.7 Trace3D — giữ VIP/quota/gói như v6.5 + báo response `/meitu_ai/*` khi nhận diện 3D body (bụng) lỗi

Tính năng chỉnh bụng dùng cloud task `BEAUTY_BODY_3D_DETECTOR` / `BEAUTY_BODY_3D_DETECTOR2`: app gửi `/meitu_ai/delivery` rồi poll `/meitu_ai/query`; lỗi “trong quá trình nhận diện” là do response của một trong các endpoint đó (hoặc `/subscribe/*` trước khi gửi task). Script không thể tự tạo kết quả nhận diện 3D thay server; cần xem response thật để biết lỗi do cổng client (patch được) hay server từ chối xử lý (không patch được).

Bản **v6.7 Trace3D** = v6.5 SimPackage (VIP 2036 + quota + patchProductExpiry 2036) + script phụ chỉ báo thông báo **Wink3D** kèm URL + body của các response trên `vesdk.meitu.com` thuộc `/meitu_ai/delivery`, `/meitu_ai/query`, `/meitu_ai/query_batch`, `/meitu_ai/task_list`, `/meitu_ai/update`, `/subscribe/*`.

**Cài v6.7 Trace3D (inline):**

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-v6.7-Trace3D.module
```

Cách lấy log: xoá/tắt module Wink khác → thêm `WinkVIP-AI2-v6.7-Trace3D` → tắt hẳn VPN Shadowrocket → bật lại → tắt hẳn Wink → mở lại → vào Cơ thể, chọn **Bụng** và chạy đến khi báo lỗi nhận diện → mở Trung tâm Thông báo, chụp các thông báo **Wink3D** (ưu tiên `delivery`, `query`, `query_batch`, `func_valid_info`, `func_limit_batch_query`). Gửi ảnh các thông báo đó; xong tắt/xoá module Trace ngay.

---

### 🔎 v6.6 TraceAds — giữ VIP/quota/gói như v6.5 + tự báo URL popup "Body Shaping / Try Now"

Popup trong ảnh mới là creative **“Body Shaping / Try Now”** (tiếng Anh), không phải 4 endpoint api-sub đã chặn và cũng không phải `adui.tg.meitu.com` (v6.4 đã chặn host đó mà popup vẫn đổi creative). Nó có thể đến từ operation guide/config trên `captain.meitu.com`, `api.meitu.com`, `vesdk.meitu.com` hoặc cache local. Không thể chặn đúng nếu không biết URL/host.

Bản **v6.6 TraceAds** = v6.5 SimPackage (VIP 2036 + quota + patchProductExpiry 2036, vẫn hoạt động) + một script phụ chỉ để **báo thông báo `WinkAdTrace`** khi response có dấu hiệu popup/quảng cáo (`popup`, `pop_up`, `promotion`, `operation`, `guide`, `convert`, `banner`, `body`, `Body Shaping`, `Try Now`...) trên các host: `api-sub`, `api-sub-backup`, `vesdk`, `captain`, `api.meitu.com`, `adui.tg.meitu.com`... Nó **không sửa** response quảng cáo, chỉ báo URL + đoạn body.

**Cài v6.6 TraceAds (inline):**

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-v6.6-TraceAds.module
```

Cách lấy log:

1. Xoá/tắt module Wink khác → thêm `WinkVIP-AI2-v6.6-TraceAds`.
2. Tắt hẳn VPN Shadowrocket → bật lại → tắt hẳn Wink → mở lại.
3. Vào Cơ thể/AI đến khi popup “Body Shaping / Try Now” (hoặc “Nâng vòng một / Tạo ngay”) hiện.
4. Mở **Trung tâm Thông báo**, chụp các thông báo **WinkAdTrace** (tiêu đề có host, dòng dưới là path, nội dung là đoạn body).
5. Gửi ảnh các thông báo đó. Xong tắt/xoá module Trace ngay (body có thể chứa token).

Có host + path + body thật, mình mới thêm đúng handler chặn popup (hoặc rule REJECT host đó) mà không đoán nữa.

---

### 🏆 Wink VIP AI2 2036 — v6.5 SimPackage (đúng script đã từng chạy được: AI2 v4.0 + đồng bộ hạn gói sản phẩm 2036)

Nhớ lại chi tiết bạn nói: **“giả lập được gói luôn nên mấy cái icon kim cương mất hết và sử dụng được bình thường”**. Đó chính là `patchProductExpiry` trong file test cũ `WinkVIP-AI2-Display-Test-v2.sgmodule`: ngoài VIP 2036 + quota, script còn **sửa các field hạn gói (`invalid_time`, `expire_time`, `expiry_time`, `end_time`, `valid_until`, `expiration_time`) trong response danh sách sản phẩm/gói thành 2036** để app coi như gói đang còn hạn. Các bản v6.1–v6.4 không có bước này nên app vẫn coi gói hết hạn → hiện popup/quảng cáo mua gói.

Bản **v6.5 SimPackage** dùng **đúng nguyên script của bản test v2 đã chạy được** (đã giải mã base64 từ `WinkVIP-AI2-Display-Test-v2.sgmodule`):

- VIP 2036 (`vip_info*`) + giữ danh sách gói.
- Ép quota `/v2/function/user/check.json` + `consume.json` → `data.result = true`.
- `patchProductExpiry`: đồng bộ hạn sản phẩm/gói trong `/v2/entrance/products*`, `/v2/product/list*`... thành `2036-01-01` (giữ nguyên giá/sản phẩm, chỉ đổi hạn).
- Chỉ MITM `api-sub.meitu.com` + `api-sub-backup.meitu.com`, **không `vesdk`**, không chặn ad host.

**Bản inline v6.5 (script nhúng sẵn, khuyên dùng):**

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-v6.5-SimPackage-inline.module
```

Cài trực tiếp:

```
shadowrocket://install?module=https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-v6.5-SimPackage-inline.module
```

Bản remote (raw script):

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-v6.5-SimPackage.module
```

Conf riêng:

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-v6.5-SimPackage.conf
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-v6.5-SimPackage-inline.conf
```

Script remote để test Safari:

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/scripts/wink-vip-ai2-v65.js?v=6.5
```

**Cách test:** xoá/tắt **tất cả** module Wink khác (kể cả v6.4) → chỉ giữ một bản `WinkVIP-AI2-v6.5-SimPackage` (ưu tiên bản inline) → MITM chỉ còn `api-sub.meitu.com, api-sub-backup.meitu.com` (không `vesdk`, không `adui`) → HTTPS Decryption + CA tin cậy → tắt hẳn VPN Shadowrocket rồi bật lại → tắt hẳn Wink rồi mở lại. Nếu app còn cache gói cũ, xoá app/cài lại hoặc đăng xuất/đăng nhập.

> Đây là bản sát nhất với trạng thái “đã từng chạy được” bạn nhớ. Nếu v6.5 vẫn hiện popup mua gói thì cần xem app 3.25.0 có còn đọc hạn gói từ endpoint khác (ví dụ `info_by_entrance` / `rights_info`) — khi đó dùng Debug để lấy URL/body thật, không đoán thêm.

---

### ⭐⭐⭐⭐⭐ Wink VIP AI2 2036 — v6.4 NoAds (chặn popup api-sub + chặn ad server `adui.tg.meitu.com`)

v6.3 vẫn còn popup vì popup không chỉ đến từ `api-sub`: APK 3.25.0 dùng **Meitu Ad SDK** với ad server `https://adui.tg.meitu.com` (và `stable-app.adui.tg.meitu.com`, `fe.adui.tg.meitu.com`). Bản v6.4 giữ nguyên AI2 v4.0 + chặn 4 endpoint popup api-sub (như v6.3) và thêm:

- Script `Wink Block Ads` match `^https?://(adui|stable-app\.adui|fe\.adui)\.tg\.meitu\.com/` → trả body rỗng (`{"body":""}`) để SDK quảng cáo không dựng popup.
- MITM thêm 3 host quảng cáo đó.

**Cài bản inline v6.4 NoAds (tất cả script nhúng sẵn trong module):**

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-v6.4-NoAds.module
```

Cài trực tiếp:

```
shadowrocket://install?module=https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-v6.4-NoAds.module
```

Conf riêng:

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-v6.4-NoAds.conf
```

**Cách test:** xoá/tắt **tất cả** module Wink khác (kể cả v6.3) → chỉ giữ `WinkVIP-AI2-v6.4-NoAds` → bật HTTPS Decryption + CA tin cậy → tắt hẳn VPN Shadowrocket rồi bật lại → tắt hẳn Wink rồi mở lại. MITM hostname sẽ có 5 host: `api-sub.meitu.com, api-sub-backup.meitu.com, adui.tg.meitu.com, stable-app.adui.tg.meitu.com, fe.adui.tg.meitu.com`.

> Nếu v6.4 vẫn còn popup: popup lấy từ host khác hoặc SDK dùng CDN ảnh/ad khác. Khi đó bắt buộc phải có URL thật (dùng Debug v5.6 hoặc Shadowrocket Log lúc popup hiện); mình sẽ không đoán thêm endpoint.

---

### ⭐⭐⭐⭐ Wink VIP AI2 2036 — v6.3 NoPopup (chặn thêm `popup_config` + `repeat_purchase_popup`)

v6.2 chỉ chặn `conversion_popup_products` + `pop_ups`, nhưng APK 3.25.0 còn 2 endpoint popup khác trên `api-sub`:

- `/v2/entrance/popup_config.json`
- `/v2/user/repeat_purchase_popup.json`

Bản **v6.3** giữ nguyên AI2 v4.0 (VIP 2036 + giữ gói + quota check/consume `result = true`, chỉ `api-sub`, không `vesdk`) và chặn cả 4 endpoint popup:

- `/subscribe/conversion_popup_products.json` → `code = 0`, `data = null`
- `/v2/entrance/popup_config.json` → `code = 0`, `data = null`
- `/v2/user/repeat_purchase_popup.json` → `code = 0`, `data = null`
- `/v2/entrance/pop_ups.json` → `pop_ups_item = null`, rỗng `pop_ups_list` / `products` / `product_list`

Sản phẩm/gói (`products*`, `product_info.json`) vẫn đi thẳng, không bị ảnh hưởng.

**Bản inline v6.3 (khuyên dùng, script nhúng sẵn):**

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-v6.3-inline.module
```

Cài trực tiếp:

```
shadowrocket://install?module=https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-v6.3-inline.module
```

Bản remote (raw script):

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-v6.3.module
```

Conf riêng:

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-v6.3.conf
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-v6.3-inline.conf
```

Script remote để test Safari:

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/scripts/wink-vip-ai2-v63.js?v=6.3
```

**Cách test:** xoá/tắt **tất cả** module Wink khác (kể cả v6.2) → chỉ giữ `WinkVIP-AI2-v6.3-inline` → MITM chỉ còn `api-sub.meitu.com, api-sub-backup.meitu.com` (không `vesdk`) → HTTPS Decryption + CA tin cậy → tắt hẳn VPN Shadowrocket rồi bật lại → tắt hẳn Wink rồi mở lại. Nếu popup cũ còn do cache ảnh trong app, xoá app/cài lại hoặc đăng xuất/đăng nhập để làm mới cache.

> Nếu v6.3 vẫn còn popup, gần như chắc chắn popup lấy từ host khác `api-sub` (ví dụ `captain.meitu.com`, `api.meitu.com`, `vesdk.meitu.com`) — khi đó cần log URL thật từ Debug v5.6 hoặc gửi ảnh thông báo **WinkTrace** để chặn đúng host/endpoint.

---

### ⭐⭐⭐ Wink VIP AI2 2036 — v6.2 NoPopup (AI2 v4.0 + chặn popup conversion/pop_ups trên api-sub)

Bản v6.1 đã giúp mất icon kim cương (VIP có tác dụng), nhưng bấm vào tính năng vẫn hiện popup “Nâng vòng một / Tạo ngay” và bấm vào thì bắt mua. Trong APK 3.25.0, popup này được lấy từ API `GET /subscribe/conversion_popup_products.json` (interface `ModularVipApi.a`, trả `Bean<a16>`; caller `VideoEditJobConversionHelper`) — trên cùng host `api-sub`. Ngoài ra còn `/v2/entrance/pop_ups.json` (popup bán gói).

Bản **v6.2** = nguyên văn AI2 v4.0 (VIP 2036 + giữ gói + ép quota check/consume `result = true`, chỉ `api-sub`, không `vesdk`) + thêm đúng 2 handler:

- `/subscribe/conversion_popup_products.json` → `code = 0`, `data = null` (không có sản phẩm/popup để vẽ quảng cáo).
- `/v2/entrance/pop_ups.json` → `pop_ups_item = null`, làm rỗng `pop_ups_list` / `products` / `product_list`.

**Bản inline v6.2 (khuyên dùng, script nhúng sẵn ~16.9 KB, không tải script ngoài):**

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-v6.2-inline.module
```

Cài trực tiếp:

```
shadowrocket://install?module=https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-v6.2-inline.module
```

Bản remote (raw script):

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-v6.2.module
```

Conf riêng:

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-v6.2.conf
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-v6.2-inline.conf
```

Script remote để test Safari:

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/scripts/wink-vip-ai2-v62.js?v=6.2
```

**Cách test:** xoá/tắt **tất cả** module Wink khác (kể cả v6.1) → chỉ giữ `WinkVIP-AI2-v6.2-inline` → MITM hostname chỉ còn `api-sub.meitu.com, api-sub-backup.meitu.com` (không `vesdk`) → HTTPS Decryption + CA tin cậy → tắt hẳn VPN Shadowrocket rồi bật lại → tắt hẳn Wink rồi mở lại.

> Lưu ý thật: v6.2 chặn được popup quảng cáo conversion/pop_ups. Nếu sau khi chặn popup mà bấm tính năng vẫn không chạy (hoặc hiện bảng mua gói), nghĩa là tính năng đó còn bị server kiểm tra quyền riêng (ví dụ gói lợi ích Body 3D / MeiDou) — khi đó cần log **WinkTrace** của Debug v5.6 để xem đúng endpoint quyền lợi, không thể suy đoán thêm.

---

### ⭐⭐ Wink VIP AI2 2036 — v6.1 Rollback (raw GitHub + inline, KHÔNG dùng jsDelivr cho script)

Bản v6.0 dùng `script-path` trên jsDelivr; Safari mở được link jsDelivr **không có nghĩa Shadowrocket tải được script từ jsDelivr** — nếu script không tải được thì module coi như trống: mất VIP, hiện quảng cáo, tính năng báo lỗi. Bản v6.1 vẫn là **nguyên văn AI2 v4.0**, nhưng:

- Bản remote: `script-path` quay lại **raw.githubusercontent.com** với tên file mới `scripts/wink-vip-ai2-v61.js?v=6.1`.
- Bản inline: script nhúng base64 ~16 KB ngay trong module, **không cần tải script ngoài** — giống bản inline 4.0 đã chạy được.

**Ưu tiên bản INLINE (tải file module raw, script nằm sẵn bên trong):**

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-v6.1-inline.module
```

Cài trực tiếp bản inline:

```
shadowrocket://install?module=https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-v6.1-inline.module
```

**Bản remote (script tải từ raw GitHub):**

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-v6.1.module
```

```
shadowrocket://install?module=https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-v6.1.module
```

Conf riêng:

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-v6.1.conf
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-v6.1-inline.conf
```

Kiểm tra script remote trong Safari (phải hiện code JavaScript):

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/scripts/wink-vip-ai2-v61.js?v=6.1
```

**Bắt buộc trước khi test:** xoá/tắt **tất cả** module Wink khác; MITM hostname chỉ còn `api-sub.meitu.com, api-sub-backup.meitu.com` (không `vesdk.meitu.com`); bật HTTPS Decryption + CA tin cậy; tắt hẳn VPN Shadowrocket rồi bật lại; tắt hẳn Wink rồi mở lại. Nếu bản inline v6.1 vẫn không hiện VIP, hãy chụp màn hình **danh sách module đang bật** và **mục MITM/HTTPS Decryption** trong Shadowrocket — lúc đó lỗi nằm ở cấu hình/module chưa chạy chứ không phải script.

---

### ⭐ Wink VIP AI2 2036 — v6.0 Rollback: quay lại ĐÚNG bản AI2 v4.0 đã được xác nhận chạy được

Bản duy nhất từng được xác nhận **VIP 2036 + mất icon kim cương + dùng được tính năng** là **AI2 v4.0** (commit `ecc7cd1`). Các bản sau (Full v5.x, AI3D v5.x) đã thay đổi quá nhiều thứ: thêm `membership_candidates`, ép `code = 0`, thêm `info_by_entrance`, thêm MITM `vesdk.meitu.com` và patch `/subscribe/*` — đó là lúc icon kim cương quay lại, popup quảng cáo xuất hiện và Cơ thể 3D báo “người dùng đang cao”.

Bản **v6.0 Rollback** dùng **nguyên văn logic AI2 v4.0** (không thêm bớt gì trong script):

- Chỉ MITM `api-sub.meitu.com` + `api-sub-backup.meitu.com`; **không `vesdk`**.
- `vip_info*` → VIP 2036, **giữ nguyên danh sách gói** như bản 4.0 (không có `membership_candidates`, không ép `code`, không đụng `info_by_entrance`).
- `/v2/function/user/check.json` + `/v2/function/user/consume.json` → `data.result = true` (kể cả khi code lỗi); `/v2/function/strategy/free.json` → tăng quota.
- Không đụng popup/promotion `/subscribe/conversion_popup_products.json`... và không có bất kỳ thay đổi nào khác.

Chỉ đổi **tên file** và trỏ script qua **jsDelivr** để tránh cache/raw cũ.

**Bản remote (script tải từ jsDelivr):**

```
https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/WinkVIP-AI2-v6.0.module
```

Cài trực tiếp:

```
shadowrocket://install?module=https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/WinkVIP-AI2-v6.0.module
```

**Bản inline (script nhúng sẵn, ~16 KB — giống bản inline 4.0 đã chạy được):**

```
https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/WinkVIP-AI2-v6.0-inline.module
```

Conf riêng:

```
https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/WinkVIP-AI2-v6.0.conf
```

Link script để test tải trong Safari:

```
https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/scripts/wink-vip-ai2-v60.js?v=6.0
```

**Cách test đúng bản đã từng chạy được:**

1. Xoá/tắt **toàn bộ** module Wink khác (Full v5.0/v5.1/v5.4, debug v5.5/v5.6, AI3D v5.2/v5.3/v5.7, AI2, NoPrice, file `.sgmodule` test...). Chỉ giữ **một** bản `WinkVIP-AI2-v6.0` (ưu tiên bản inline nếu remote không chạy).
2. Config phải có HTTPS Decryption + CA tin cậy; MITM hostname **chỉ còn** `api-sub.meitu.com, api-sub-backup.meitu.com` — **không có `vesdk.meitu.com`**.
3. Tắt hẳn VPN Shadowrocket → bật lại → tắt hẳn Wink rồi mở lại.
4. Kiểm tra lại: trang cá nhân VIP 2036, icon kim cương biến mất, Cơ thể 3D chạy 100%.

> Nếu bản Rollback v6.0 (giống hệt 4.0) vẫn không mở được VIP trên app 3.25.0, thì app mới đã đổi dữ liệu hồ sơ khiến bản 4.0 cũ không còn khớp; khi đó mới cần bản AI3D v5.7 (đã thêm sửa VIP mới) chứ không phải do thiếu patch vesdk.

---

### ✅ Wink VIP AI3D — v5.7: ép quota AI đúng trên `api-sub.meitu.com` (check/consume), KHÔNG đụng `vesdk`

Đối chiếu APK 3.25.0: MTSub vẫn gọi đúng `/v2/function/user/check.json` + `/v2/function/user/consume.json`; response model `ConsumeData` chỉ có **một field boolean `result`** (`{ code, message, data: { result: boolean } }`). Khi `result = false` hoặc `code != 0`, app hiện thông báo kiểu “đang nhiều người dùng, thử lại sau”.

Bản **AI3D v5.7** chỉ MITM `api-sub.meitu.com` + `api-sub-backup.meitu.com` (không `vesdk`, không popup/promotion), và ép quota mạnh hơn 4.0:

- `/v2/function/user/check.json` và `/v2/function/user/consume.json`: ép `code = 0`, `error_code = 0`, `ret = 0`, `success = true`; `data` dạng object → `data.result = true`; `data` dạng boolean/chuỗi/null/thiếu → dựng `data = { result: true }`; body rỗng/HTML/lỗi parse → vẫn trả `{ code: 0, message: "", data: { result: true } }`.
- `/v2/function/strategy/free.json`: tăng quota (`remain/free/total` lên 9999, `used` về 0).
- Giữ VIP 2036 (membership + membership_candidates + info_by_entrance) như v5.4.

**Cài v5.7 (jsDelivr, file mới):**

```
https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/WinkVIP-AI3D-v5.7.module
```

Link cài trực tiếp:

```
shadowrocket://install?module=https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/WinkVIP-AI3D-v5.7.module
```

Conf riêng:

```
https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/WinkVIP-AI3D-v5.7.conf
```

Cách dùng: xoá/tắt **tất cả** module Wink khác → kiểm tra config **không còn `vesdk.meitu.com`** trong MITM hostname → bật HTTPS Decryption + CA tin cậy → tắt hẳn VPN Shadowrocket rồi bật lại → tắt hẳn Wink rồi mở lại. Link script để test tải trong Safari:

```
https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/scripts/wink-vip-ai3d-v57.js?v=5.7
```

> Lưu ý: v5.7 không sửa `/meitu_ai/valid` / `/subscribe/*` trên vesdk (vì không MITM vesdk), nên nếu app vẫn dùng cloud task body 3D và server từ chối ở bước đó thì cần log Debug v5.6 để xem response thật. Nhưng với các tính năng xin lượt qua `/v2/function/user/check|consume.json` trên api-sub (3D Photo, làm nét, xoá vật...), v5.7 ép `data.result = true` ở mọi dạng body.

---

### 🔎 Debug v5.6: bắt URL quảng cáo popup toàn màn hình ("Nâng vòng một — Tạo ngay")

Popup quảng cáo kiểu này là **creative server-driven** (app tải cấu hình/popup từ API rồi vẽ ảnh + chữ + nút). Trên iOS không có APK để đọc trực tiếp, nên cần log URL thật. Bản Debug v5.6 giống v5.4 nhưng đẩy thông báo **WinkTrace** cho mọi URL có dấu hiệu `promotion`, `popup`, `pop_up`, `conversion`, `operation`, `banner`, `advert`, `/ad/`, `guide`, `func_setting`, `body_effect`, `template/body`, `/subscribe/*`, `/meitu_ai/*`... kèm đoạn body gốc:

```
https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/WinkVIP-Full-v5.6-debug.module
```

Cách làm: tắt/xoá module đang dùng → thêm Debug v5.6 → tắt hẳn VPN Shadowrocket → bật lại → tắt hẳn Wink → mở lại → vào Cơ thể/AI đến khi popup "Nâng vòng một / Tạo ngay" hiện → mở Trung tâm Thông báo, chụp các thông báo **WinkTrace conversion_popup / promotion / pop_ups / func_setting / body_effect / ...** (ưu tiên thông báo có chữ `popup`, `pop_up`, `conversion`, `banner`, `image`, `Nâng vòng`). Gửi log để mình thêm đúng endpoint vào danh sách chặn popup. Xong tắt/xoá module Debug ngay.

> Các endpoint popup nghi vấn đã thấy trong APK 3.25.0: `/subscribe/conversion_popup_products.json`, `/v2/entrance/pop_ups.json`, `/promotion/config.json`, `/promotion/func_sort_list`. Debug v5.6 sẽ cho biết iOS đang gọi đúng cái nào.

---

### 🔎 Cần chẩn đoán tiếp: lỗi "Không phát hiện được / Hiện tại số lượng người dùng đang cao" ở tính năng Cơ thể 3D (APK 3.25.0)

Đối chiếu **APK 3.25.0** (mới tải, mới hơn bản 3.22.5 dùng trước đây):

- Tính năng trong ảnh là **Cơ thể 3D / Body 3D** (`BEAUTY_BODY_3D_DETECTOR`, `BEAUTY_BODY_3D_DETECTOR2`, các mã `3D_body_lift_chest_pro`, `3D_body_lift_hips`, `3D_body_posture_correction`...). Đây là **cloud task** chạy qua `/meitu_ai/delivery` rồi poll `/meitu_ai/query` / `/meitu_ai/query_batch`.
- **APK 3.25.0 không còn endpoint `/meitu_ai/valid`** trong danh sách path; thông báo "Không phát hiện được. Hãy thử lại." và "Hiện tại số lượng người dùng đang cao" là **chuỗi server trả trong response cloud task** (các field kiểu `text`, `media_progress_tips`, `error_code`), không phải chuỗi cố định trong app.
- Vì vậy bản v5.4 (sửa `/meitu_ai/valid`) không giải quyết được lỗi này trên app 3.25.0. Cần xem đúng body server trả ở `/meitu_ai/delivery` / `/meitu_ai/query` để biết field nào báo lỗi và có thể sửa được hay không (nếu server từ chối xử lý AI thật thì không thể bịa kết quả thay server).

**Bản debug v5.5** (giống v5.4 nhưng tự đẩy thông báo **WinkTrace** kèm URL + body gốc của `/meitu_ai/valid`, `/meitu_ai/delivery`, `/meitu_ai/query`, `/meitu_ai/query_batch`, `/subscribe/*`, `/function/user/*`, `vip_info`):

```
https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/WinkVIP-Full-v5.5-debug.module
```

Cách lấy log: tắt/xoá module đang dùng → thêm module Debug v5.5 → tắt hẳn VPN Shadowrocket rồi bật lại → tắt hẳn Wink rồi mở lại → vào **Cơ thể**, chọn mục bị lỗi và bấm chạy đến khi hiện thông báo lỗi → mở **Trung tâm Thông báo**, chụp các thông báo **WinkTrace delivery / query / query_batch / func_valid_info / ...** (ưu tiên các thông báo có chữ `error`, `busy`, `text`, `quota`, `benefit`, `limit`). Dùng xong tắt/xoá module Debug ngay (body có thể chứa token/account id).

> Nếu thông báo `WinkTrace query` cho thấy server trả `response.text = "Hiện tại số lượng người dùng đang cao"` hoặc `error_code` khác 0 ở task body 3D, nghĩa là server đang từ chối xử lý AI cho tài khoản này; script phía máy chỉ sửa được dữ liệu app đọc, không thể tạo kết quả body detection thay server. Khi có log, mình sẽ xác định chính xác có thể patch field nào (ví dụ `valid`, `benefit`, `error_code`, `media_progress_tips`) hay phải dừng ở giới hạn server.

---

### Bản cũ: Wink VIP Full 2036 — v5.4 (sửa cổng `/meitu_ai/valid` làm 3D dừng ở ~30%)

Triệu chứng: 3D Photo chạy tới ~30% rồi báo **"không phát hiện được / quá nhiều người dùng, thử lại sau"**. Đối chiếu code APK: sau khi upload, app gọi `GET /meitu_ai/valid` trên `vesdk.meitu.com`; server trả `ValidResponse { valid: 0, text: "..." }` và app hiện đúng chuỗi `text` đó rồi huỷ task. Bản v5.4 MITM thêm `vesdk.meitu.com` và sửa **đúng các cổng kiểm tra**:

- `/meitu_ai/valid` → `response.valid = 1`, `style = 0`, `text = ""` (bỏ toast chặn + không huỷ task).
- `/subscribe/func_valid_info` → `total_num = free_num = right_num = 9999`.
- Giữ nguyên phần `/subscribe/*` (query/consume/free count) và VIP 2036.
- **Mọi `/meitu_ai/*` khác** (`*_init`, `delivery`, `query`, `query_batch`, `task_list`, `update`...) đi thẳng, không sửa — nên không phá tính năng AI như v5.0.
- Script tải qua **jsDelivr**, tên file mới `wink-vip-full-v54.js?v=5.4` (không dính raw 404/cache).

**Cài v5.4 (khuyên dùng cho 3D Photo):**

```
https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/WinkVIP-Full-v5.4.module
```

Cài trực tiếp:

```
shadowrocket://install?module=https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/WinkVIP-Full-v5.4.module
```

Conf riêng:

```
https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/WinkVIP-Full-v5.4.conf
```

**Cách dùng:**

1. Xoá/tắt **tất cả** module Wink khác (AI3D v5.2/v5.3, Full v5.0/v5.1, AI2, file test `.sgmodule`...). Chỉ giữ **một** bản `WinkVIP-Full-v5.4`.
2. Config đang dùng phải có HTTPS Decryption + CA tin cậy; MITM hostname cần đủ 3 host: `api-sub.meitu.com, api-sub-backup.meitu.com, vesdk.meitu.com` (module `%APPEND%` tự thêm).
3. Tắt hẳn VPN Shadowrocket → bật lại → tắt hẳn Wink rồi mở lại.
4. Thử 3D Photo. Nếu vẫn dừng ở ~30% và báo lỗi, mở thử link script trong Safari để chắc máy tải được:
   `https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/scripts/wink-vip-full-v54.js?v=5.4`
5. Nếu vẫn lỗi: dùng `WinkVIP-Full-probe.module` (bản probe có MITM vesdk) để chụp các thông báo **WinkProbe RES** của `/meitu_ai/valid`, `/meitu_ai/delivery`, `/meitu_ai/query`, `/subscribe/*` gửi lại — đó là dữ liệu thật để xử lý bước tiếp theo (delivery/query).

> **Giới hạn:** nếu server vẫn từ chối ở bước `/meitu_ai/delivery` hoặc trả task lỗi trong `/meitu_ai/query` (không phải ở `/meitu_ai/valid`), script không thể tự tạo kết quả AI thay server; khi đó cần log probe để xem đúng field lỗi. Bản v5.4 xử lý đúng cổng `valid` đã xác định từ code APK.

---

### Bản cũ: Wink VIP AI3D 2036 — v5.3 (dùng khi v5.2 báo lỗi tải script / mất VIP)

Bản v5.3 dùng **cùng script api-sub-only** như v5.2 (VIP 2036 + quota AI như v4.0, KHÔNG MITM `vesdk`), nhưng đổi tên file script và tải script qua **jsDelivr** thay vì raw GitHub — để loại trừ khả năng raw GitHub trả 404 tạm thời ngay sau khi đẩy file khiến module không tải được script (mất VIP, hiện quảng cáo, 3D không chạy).

**Cài bằng jsDelivr (khuyên dùng cho v5.3 — cả module lẫn script đều qua jsDelivr):**

```
https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/WinkVIP-AI3D-v53.module
```

Link cài trực tiếp:

```
shadowrocket://install?module=https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/WinkVIP-AI3D-v53.module
```

Bản raw (dự phòng):

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI3D-v53.module
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI3D-v53.conf
```

**Trước khi cài v5.3, làm đúng thứ tự sau:**

1. Xoá **tất cả** module Wink đang có (kể cả bản Full v5.0/v5.1, AI3D v5.2, các bản test `.sgmodule`). Không bật 2 module Wink cùng lúc.
2. Vào Config đang dùng → MITM hostname: bảo đảm **không còn `vesdk.meitu.com`** (nếu còn, xoá dòng đó hoặc tạo config mới chỉ có `api-sub.meitu.com, api-sub-backup.meitu.com`).
3. Tắt hẳn VPN Shadowrocket → bật lại → thêm module v5.3 bằng link jsDelivr ở trên.
4. Bật HTTPS Decryption + CA tin cậy; Global Routing = Config; tắt hẳn Wink rồi mở lại.
5. Thử 3D. Nếu vẫn mất VIP/quảng cáo: mở thử link sau trong Safari để kiểm tra máy có tải được script không:
   `https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/scripts/wink-vip-ai3d-v53.js?v=5.3` (phải hiện ra code JavaScript).
6. Nếu Safari tải được script mà app vẫn lỗi: dùng `WinkVIP-AI3D-probe.module` (chỉ MITM api-sub) để lấy log **WinkProbe REQ/RES** gửi lại. Không đoán thêm khi chưa có log.

---

### Bản cũ: Wink VIP AI3D 2036 — v5.2, cập nhật 2026-12-23 (CHỈ api-sub, KHÔNG MITM vesdk)

Lý do có bản này: v5.1 vẫn làm **3D Photo / tính năng AI không chạy** dù đã pass-through `/meitu_ai/*`. Nguyên nhân còn lại là việc **MITM chính host `vesdk.meitu.com`** (thêm host vào HTTPS Decryption) đã can thiệp vào các request khởi tạo / cloud task của AI (pinning, streaming, body lớn...), trong khi bản v4.0 chỉ MITM `api-sub` thì 3D/AI chạy bình thường. Bản **AI3D v5.2** chỉ MITM `api-sub.meitu.com` + `api-sub-backup.meitu.com`, giữ nguyên cách ép quota AI của v4.0 và giữ bản sửa VIP 2036 mới (membership + membership_candidates + info_by_entrance).

**Cài AI3D v5.2 (khuyên dùng để test 3D/AI):**

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI3D.module
```

Cài trực tiếp:

```
shadowrocket://install?module=https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI3D.module
```

Inline (script nhúng sẵn):

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI3D-inline.module
```

Conf riêng:

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI3D.conf
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI3D-inline.conf
```

Mirror jsDelivr:

```
https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/WinkVIP-AI3D.module
https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/WinkVIP-AI3D-inline.module
```

**Cách dùng AI3D v5.2:**

1. Tắt/xoá **tất cả** module Wink khác, đặc biệt `WinkVIP-Full` v5.0/v5.1 (đang bật MITM `vesdk.meitu.com`) và 2 file `.sgmodule` test.
2. Nếu trước đó dùng conf riêng có `vesdk.meitu.com`, hãy kiểm tra danh sách MITM hostname của config đang dùng: **không để `vesdk.meitu.com`** trong đó. Cách chắc nhất: xoá module cũ → tắt hẳn Shadowrocket VPN → bật lại → thêm `WinkVIP-AI3D`.
3. Bật HTTPS Decryption + CA tin cậy; Global Routing = Config; tắt hẳn Wink rồi mở lại.
4. Thử 3D Photo / làm nét / xoá vật. Vì không còn MITM `vesdk.meitu.com`, tab UHD/AI phục hồi có thể quay lại trạng thái có icon kim cương (nếu gating của các tab đó nằm trên vesdk) — nhưng ưu tiên hiện tại là trả lại 3D/AI như v4.0. Nếu 3D chạy lại mà UHD vẫn cần mở, mình sẽ tách riêng phần UHD sau khi có probe log.

> **Nếu AI3D v5.2 vẫn không chạy 3D:** gần như chắc chắn không phải do script mà do trạng thái tài khoản/server (hoặc còn module/conf cũ giữ MITM `vesdk`). Hãy dùng **probe riêng cho AI3D** (chỉ MITM `api-sub`, KHÔNG đụng `vesdk` để không tự làm hỏng 3D):
>
> ```
> https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI3D-probe.module
> ```
>
> Tắt/xoá AI3D v5.2 → thêm probe AI3D → tắt hẳn Wink rồi mở lại → bấm thử 3D → mở Trung tâm Thông báo, chụp các thông báo **WinkProbe REQ / RES** (ưu tiên `/function/`, `/task`, `/cloud`, `/v2/function/...`, `/v2/user/...`) gửi lại. Probe không sửa dữ liệu; xong tắt/xoá ngay.

---

### Bản cũ: Wink VIP Full 2036 — v5.1, cập nhật 2026-12-23

Bản **v5.1** sửa lỗi của v5.0: **không đụng bất kỳ response nào ngoài `/subscribe/*` trên `vesdk.meitu.com`** (đặc biệt `/meitu_ai/*`, `/common/*`, `/promotion/*` được pass-through tuyệt đối) để trả lại ép quota AI / tính năng AI như bản v4.0; đồng thời nếu `/subscribe/*` (query/consume/func_limit) trả body rỗng/HTML/lỗi parse thì script vẫn dựng response thành công.

**Vẫn giữ nguyên phần đã chạy tốt ở v5.0:** hiển thị VIP 2036 trên trang cá nhân, ẩn icon kim cương, bật tab Chất lượng UHD / AI phục hồi, xử lý `/subscribe/*` trên `vesdk.meitu.com` (query/consume/free count), quota AI/function trên `api-sub.meitu.com`, số dư MeiDou/ví ảo, **không** ẩn danh sách gói.

**Cài module v5.1 (file mới, không dính cache):**

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-Full-v5.1.module
```

Link cài trực tiếp:

```
shadowrocket://install?module=https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-Full-v5.1.module
```

**Bản inline v5.1 (script nhúng sẵn):**

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-Full-v5.1-inline.module
```

**Conf riêng v5.1:**

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-Full-v5.1.conf
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-Full-v5.1-inline.conf
```

**Mirror jsDelivr v5.1:**

```
https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/WinkVIP-Full-v5.1.module
https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/WinkVIP-Full-v5.1-inline.module
```

**Cách dùng v5.1:** tắt/xoá **tất cả** module Wink khác (kể cả `WinkVIP-Full` v5.0, các bản test `.sgmodule`), chỉ giữ `WinkVIP-Full-v5.1`; bật HTTPS Decryption + CA tin cậy; Global Routing = Config; tắt hẳn Wink rồi mở lại. Thử lại tính năng AI (3D Photo, làm nét, xoá vật...) trước, sau đó mở Chất lượng UHD / AI phục hồi và bấm **Bắt đầu / Bật Cường độ**.

**Nếu bấm Bắt đầu / Bật Cường độ vẫn không chạy — dùng probe v5.1 để lấy đúng request/response:**

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-Full-probe.module
```

Cách làm: tắt/xoá module Full v5.1 → thêm module Probe ở trên → tắt hẳn Wink rồi mở lại → vào Chất lượng UHD / AI phục hồi, bấm **Bắt đầu / Bật Cường độ** → mở Trung tâm Thông báo, chụp các thông báo có tiêu đề **WinkProbe REQ / WinkProbe RES** (ưu tiên các dòng có `/subscribe/`, `/meitu_ai/`, `/function/`, `/task`) rồi gửi lại. Probe **không sửa dữ liệu**; dùng xong nhớ tắt/xoá ngay vì body có thể chứa token/account id.

> **Lưu ý:** `/meitu_ai/*` trên `vesdk.meitu.com` giờ chỉ được đi thẳng, không bị script sửa — đây chính là phần dễ làm mất tính năng AI ở v5.0. Nếu sau v5.1 tính năng AI đã trở lại nhưng nút Bắt đầu / Bật Cường độ vẫn không chạy, nguyên nhân còn lại nhiều khả năng nằm ở bước cloud task/server sau `/subscribe/*`; probe ở trên sẽ chỉ ra chính xác URL và body để xử lý tiếp.

---

### Bản cũ: Wink VIP Full 2036 — v5.0, cập nhật 2026-12-23

Bản **Full v5.0** xử lý cả 3 host `api-sub.meitu.com`, `api-sub-backup.meitu.com`, `vesdk.meitu.com`: VIP 2036 cho trang cá nhân + quyền dùng UHD/AI/MeiDou (`/subscribe/*`) + quota AI/function + số dư MeiDou/ví ảo. Bản này **không** làm rỗng danh sách gói (để tránh app mất dữ liệu gói rồi hiện sai trạng thái VIP). **Lưu ý:** v5.0 có lỗi sửa nhầm response `/meitu_ai/*` trên `vesdk.meitu.com` làm mất tính năng AI — hãy dùng v5.1 ở trên.

**Cài module Full (khuyên dùng):**

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-Full.module
```

Link cài trực tiếp:

```
shadowrocket://install?module=https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-Full.module
```

**Bản inline (script nhúng sẵn trong file, không cần tải script từ GitHub):**

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-Full-inline.module
```

**File conf riêng cho Full** (không cần module; sẽ thay config đang dùng):

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-Full.conf
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-Full-inline.conf
```

**Bản Full + ẩn danh sách gói/giá** (chỉ dùng sau khi bản Full ở trên đã hiện VIP 2036 và mở được tính năng; nếu bản này làm mất VIP thì quay lại bản Full):

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-Full-NoPrice.module
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-Full-NoPrice-inline.module
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-Full-NoPrice.conf
```

**Mirror jsDelivr** (nếu raw GitHub bị chặn):

```
https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/WinkVIP-Full.module
https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/WinkVIP-Full-inline.module
https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/WinkVIP-Full-NoPrice.module
```

**Cách dùng Full v5.0:**

1. **Tắt/xoá tất cả module Wink khác** (`WinkVIP`, `WinkVIP-AI*`, `WinkVIP-AINoPrice`, `WinkVIP-SVIP`, `WinkVIP-NoPrice`...) để tránh 2 script cùng bật/xung đột MITM. Chỉ giữ **một** bản Full (hoặc Full NoPrice).
2. Thêm module bằng link trên → bật HTTPS Decryption + CA tin cậy trên config đang dùng (module không chứa CA). Nếu dùng conf riêng: thay config đang dùng rồi vào `ⓘ` → HTTPS Decryption → tạo/cài/tin cậy CA.
3. Đặt Global Routing = **Config**, tắt hẳn Wink (vuốt lên) rồi mở lại. Vào **trang cá nhân** đợi 3–5 giây để app gọi lại `/v2/user/vip_info_by_group.json` và `/v2/user/info_by_entrance.json`.
4. Mở thử màn **Chất lượng UHD / AI phục hồi** và một tính năng AI; app sẽ gọi `/subscribe/exclusive_func_limit_query` trên `vesdk.meitu.com`.

**Đã sửa gì so với v4.2:**

- VIP: sửa cả `membership` **lẫn** `membership_candidates` về VIP thường (`level = 4`, không phải 29/SVIP), hạn `invalid_time` = 2036-01-01; xử lý `data` dạng object, chuỗi JSON hoặc `null`; **ép `code = 0`** cho `vip_info*` và `info_by_entrance` kể cả khi server trả code lỗi; patch `vip_info` lồng trong `info_by_entrance` (object hoặc chuỗi).
- UHD/AI/MeiDou: thêm MITM `vesdk.meitu.com` và xử lý toàn bộ `/subscribe/*`:
  - `MeidouPaymentResp` (query/valid): `coin_recharge_flag = 0`, `vip_type = 1`, `free_left = total_num = 9999`, `use_num = 0`, giá/coin = 0, các `*_free_left`/`*_avail_left`/`*_right_left` = 99999; `item_list` giá 0, `free_num = total_num = 9999`, `limit_flag = 1`. Response lỗi/null được dựng lại thành công (có tối thiểu item video + photo).
  - `MeidouConsumeResp` (consume): `errorCode = 0`, từng item `res = 1`, `result = true`, `subscribe_task_id` khác rỗng (đúng điều kiện `isSuccess()`), `free_num = total_num = 9999`, `use_num = 0`.
  - `FreeCountResp`/`FreeCountListResp` (batch/func_limit/rollback): `limit_flag = 1`, `limit_type` hợp lệ (1/2/3/4/7/8), `free_num = total_num = 9999`, `use_num = 0`, `result = true`, `can_share = 1`.
  - `portrait_enhance_right_valid`: `response.result = 1`.
  - `meta.code`/`meta.error` được đưa về `0`/rỗng; không đụng `share_*`, `meitu_ai/*_init`, `promotion/config.json`.
- Giữ phần quota AI/function (`/v2/function/user/check|consume.json` → `data.result = true`, `strategy/free.json` → tăng quota) và thêm tăng số dư `/v1/meidou/account/balance.json`, `/v1/virtual/account/balance.json`.
- Bản Full **không** ẩn gói; chỉ bản `Full-NoPrice` mới làm rỗng `products/product_list/retain_popup` (đúng 1 dòng `HIDE_PRODUCTS = true` khác bản Full).

> **Giới hạn cần biết (nói thật):** script chỉ sửa dữ liệu app đọc ở phía máy (theo đối chiếu APK Android 3.22.5; iOS hiện tại có thể mới hơn). Chưa có response thật từ máy iOS của bạn và chưa test trên iPhone thật. Nếu server tự kiểm tra quyền/quota khi xử lý cloud task (render AI, UHD...) thì tác vụ thật vẫn có thể bị từ chối; khi đó cần gửi log/probe để xem đúng host + endpoint đang chặn. Nếu bản Full vẫn không hiện VIP 2036, hãy chắc chắn không còn module Wink cũ nào đang bật và đã bật HTTPS Decryption cho cả `api-sub.meitu.com`, `api-sub-backup.meitu.com`, `vesdk.meitu.com`.

---

**Các bản cũ (giữ nguyên để dự phòng):**

**Meitu (VIP/SVIP)** — v2.8, cập nhật 2026-12-19

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/MeituVIP.module
```

**Wink (VIP)** — v3.0, cập nhật 2026-12-22 (hạn hiển thị **2036**)

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP.module
```

Link cài trực tiếp:

```
shadowrocket://install?module=https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/MeituVIP.module
shadowrocket://install?module=https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP.module
```

**Wink (VIP) — file conf riêng** (không cần module; sẽ thay config đang dùng):

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-2036.conf
```

Cách dùng conf: Shadowrocket → Cấu hình → dấu `+` → dán link trên → tải về → **Dùng cấu hình** → bấm `ⓘ` ở config vừa dùng → **HTTPS Decryption** → **Certificate** → **Generate new CA certificate** → **Install certificate** → cài profile + bật tin cậy trong iOS (Cài đặt → Cài đặt chung → Thông tin → Cài đặt tin cậy chứng chỉ). File conf **không chứa sẵn CA**.

**Wink (VIP + Ẩn phần giá)** — v3.1, cập nhật 2026-12-23 (dùng khi module đã mở được VIP nhưng vẫn hiện bảng giá)

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-NoPrice.module
```

Link cài trực tiếp:

```
shadowrocket://install?module=https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-NoPrice.module
```

**Wink (VIP + Ẩn phần giá) — file conf riêng** (không cần module; sẽ thay config đang dùng):

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-NoPrice.conf
```

**Bản inline (nhúng sẵn script, KHÔNG cần tải script từ GitHub)** — dùng khi máy không tải được `raw.githubusercontent.com` (mạng VN hay chặn/treo raw GitHub, nhất là lúc conf đang để `FINAL,DIRECT`):

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-NoPrice-inline.conf
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-NoPrice-inline.module
```

> Bản inline chỉ cần tải 1 lần file conf/module (lúc thêm vào Shadowrocket); sau đó script nằm sẵn trong file, không phụ thuộc GitHub raw lúc chạy. Nếu Shadowrocket bản quá cũ không nhận `script-path="data:..."` thì quay lại bản remote.

**Wink (VIP + Ẩn giá + Ép quota AI)** — v3.4, cập nhật 2026-12-23 (dùng khi tính năng AI/3D Photo báo "đang nhiều người dùng, thử lại sau")

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI-inline.conf
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI-inline.module
```

Bản remote (script tải từ GitHub): `.../WinkVIP-AI.conf`, `.../WinkVIP-AI.module`.

> Bản AI đã gồm VIP 2036 + ẩn giá + ép quota AI. **Chỉ bật 1 bản** (AI hoặc NoPrice hoặc WinkVIP), tắt/xoá các bản còn lại và xoá app cài lại nếu dính cache. Cách hoạt động: app gọi `/v2/function/user/check.json` + `/v2/function/user/consume.json` để xin lượt dùng AI; script ép `data.result = true` (kể cả khi server trả code lỗi) và đẩy các field quota (`remain_*`, `free_*` lên 9999; `used_*` về 0). Nếu server vẫn tự kiểm tra quota/VIP khi tạo cloud task (3D Photo, làm nét, xoá vật...) thì tác vụ thật vẫn có thể bị từ chối — khi đó cần probe log lúc bấm tính năng để xem endpoint/host nào trả lỗi.

> Bản NoPrice đã gồm cả phần mở VIP 2036. Khi dùng nó, **tắt/xoá `WinkVIP.module`** (và module Wink của nguồn khác) để tránh 2 script cùng chạy. Cách dùng y như trên: thêm module → bật HTTPS Decryption + CA tin cậy trên config đang dùng → **tắt hẳn Wink rồi mở lại**.

## Thay đổi so với bản cũ

- **Wink v3.1 NoPrice (2026-12-23)**: thêm `WinkVIP-NoPrice.module` + `WinkVIP-NoPrice.conf` + `scripts/wink-vip-noprice.js`. Vẫn mở VIP 2036 như v3.0 nhưng bắt thêm các endpoint danh sách gói/giá của MTSub (`/v2/entrance/products_group.json`, `/v2/entrance/products_by_biz_code.json`, `/v2/product/list*.json`, `/v2/entrance/products*.json`, `/v2/entrance/pop_ups.json`...) và làm rỗng `products` / `product_list` / `retain_popup`, bỏ `red_envelope_promotion` + `pop_ups_item`, để app không còn dữ liệu giá để vẽ bảng gói. Pattern mở rộng thành toàn bộ `api-sub.meitu.com` + `api-sub-backup.meitu.com`; mọi URL khác vẫn pass-through. Module v3.0 cũ giữ nguyên để dự phòng.
- **Wink v3.0 (2026-12-22)**: viết lại `scripts/wink-vip.js` theo đúng schema `VipInfoData` của Wink 3.x (đối chiếu APK 3.22.5): `invalid_time`, `valid_time`, `current_order_invalid_time`, `active_order_id`, `membership.id`, `membership.level`... đều gửi dạng **số** (bản K4Z3X0R gửi chuỗi, Gson Android tự ép kiểu nhưng decoder iOS dễ fail → vẫn hiện gói trả phí). Giữ nguyên `data` gốc, chỉ ghi đè field quyền lợi; **không** ghi đè `login_vip_check` (schema token khác); bỏ header framing cũ. Hạn mặc định **2036-01-01** (`2082758400000` ms, đổi thành `4070908800000` nếu muốn 2099). Thêm `WinkVIP-probe.module` + `scripts/wink-probe.js` để chẩn đoán xem module có bắt được `vip_info` hay không. Bản remote là bản chính; `WinkVIP-inline.module` chỉ là dự phòng base64.
- **v2.8 (2026-12-19)**: **quay về nền v2.4 đã ổn định kết nối trên iOS**, chỉ giữ đúng phần sửa cổng quảng cáo Xuất/Lưu tối thiểu. Lý do: các script cộng đồng Trung Quốc (chxm1023/Rewrite, zirawell/R-Store, BOBOLAOSHIV587, K4Z3X0R) chỉ **merge field VIP vào JSON hiện có**, không ép `ret/error_code`, không tự tạo `data` khi response thiếu, không sửa envelope lỗi. Các thay đổi "mạnh tay" của v2.6/v2.7 (ép success, tạo data, sửa `meta.code`, thêm handler free_info/free_popup/free_* và mở rộng pattern) đã bị gỡ bỏ vì có thể là nguyên nhân gây lỗi *"Dường như có vấn đề với kết nối internet"*. v2.8 chỉ còn: (1) `/v1/vip/prompt/query.json`: xoá các entry `free_rights_detail` có `free_type` 4/5 (`AdFreeOnSave`), giữ nguyên mọi field khác; (2) `/v1/vip/vip_show.json`: thêm `vip_block_ad: 1` (vẫn merge `is_valid_user: 1`, `vip_type: 101` như v2.4); (3) giữ nguyên pattern + MITM của v2.4 (`h5.xiuxiu.meitu.com, api.xiuxiu.meitu.com`), không đụng `api.posters.meitu.com`/`api-sub.meitu.com`. Hạn VIP vẫn **31/12/2030** (`1924991999`).
- **v2.7 (2026-12-19)**: **bỏ hẳn `api.posters.meitu.com` khỏi MITM, pattern và host allowlist của script** để sửa lỗi *"Dường như có vấn đề với kết nối internet. Vui lòng thử lại"* trên iOS (host này bị TrustKit pinning, giống `api-sub.meitu.com`). Từ v2.7 chỉ còn MITM đúng 2 host đã ổn định ở v2.4: `h5.xiuxiu.meitu.com, api.xiuxiu.meitu.com`; mọi request tới `api.posters.meitu.com` được để app đi thẳng ra server, script không đụng tới. Toàn bộ fix cổng quảng cáo Lưu/Xuất của v2.6 trên `h5/api.xiuxiu.meitu.com` vẫn giữ nguyên. Hạn VIP vẫn **31/12/2030** (`1924991999`).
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

> Nếu đã cài module bản cũ, hãy xoá module cũ và thêm lại bằng link trên để nhận pattern/MITM mới (Meitu `?v=2.8`, Wink `?v=3.0-2036` để tránh cache).

## Cách dùng

1. Xoá module bản cũ (nếu có), thêm module bằng link trên và bật lên.
2. Bật **HTTPS Decryption** trên config đang dùng và cài/tin cậy CA (module không tự sinh CA): bấm `ⓘ` ở config đang dùng → **HTTPS Decryption** → **Certificate** → **Generate new CA certificate** → **Install certificate** → cài profile trong iOS Settings → General → About → Certificate Trust Settings → bật tin cậy Shadowrocket CA. Đặt Global Routing = **Config**. Nếu hay đổi config, sau khi CA đã tin cậy có thể tạo certificate module (`[MITM] enable = true`, `ca-passphrase = Shadowrocket`, `ca-p12 = <CA copy từ config>`).
3. Tắt hẳn app rồi mở lại. Nếu chưa ăn: đăng xuất/đăng nhập lại hoặc xoá app/cài lại để bỏ cache cũ.
4. Mở trang VIP trong app để app gọi lại các API trạng thái tài khoản trên `h5/api.xiuxiu.meitu.com`.

## Cấu trúc

```
MeituVIP.module          # pattern (h5|api).xiuxiu.meitu.com, bỏ qua feed/search/channel/home
WinkVIP.module           # pattern api-sub.meitu.com/.*vip, script remote (bản chính v3.0)
WinkVIP-NoPrice.module   # v3.1: mở VIP 2036 + ẩn danh sách gói/giá, pattern toàn bộ api-sub
WinkVIP-NoPrice.conf     # file conf riêng cho bản NoPrice (thay config đang dùng, [MITM] enable = true)
WinkVIP-NoPrice-inline.conf   # NoPrice conf nhúng base64, không cần tải script từ GitHub
WinkVIP-NoPrice-inline.module # NoPrice module nhúng base64, không cần tải script từ GitHub
WinkVIP-AI.conf / .module  # v3.4: VIP + ẩn giá + ép quota AI (function check/consume)
WinkVIP-AI-inline.*        # v3.4 bản nhúng base64, không cần tải script từ GitHub
scripts/wink-vip-ai.js     # như noprice + ép quota AI / function strategy free
WinkVIP-inline.module    # cùng script nhưng nhúng base64 (dự phòng)
WinkVIP-probe.module     # chẩn đoán: báo URL + body api-sub, không sửa gì
WinkVIP-2036.conf        # file conf riêng (thay config đang dùng, có [MITM] enable = true)
scripts/meitu-vip.js     # VIP + rights/consume + quota + chặn quảng cáo Lưu/Xuất, pass-through JSON lạ
scripts/wink-vip.js      # VipInfoData đúng kiểu số, hạn 2036, giữ field gốc
scripts/wink-vip-noprice.js # như wink-vip.js + làm rỗng products/product_list/popup giá
scripts/wink-probe.js    # script chẩn đoán
WinkVIP-yqc.module       # module gốc lấy từ yfamilys.com/module/wink.module (whatshub cũ)
WinkVIP-yqc-2036.module  # bản sao dữ liệu yqc/Hausd0rff, đổi hạn thành 2036
WinkVIP-yqc-2036.conf    # conf riêng dùng script yqc-2036
scripts/wink-yqc-2036.js # dữ liệu gốc yqc/Hausd0rff, invalid_time = 2082758400000
```

## Wink v3.0 — vì sao bản cũ vẫn hiện gói trả phí

1. **Sai kiểu dữ liệu**: bản K4Z3X0R cũ gửi `invalid_time`, `active_order_id`, `membership.id`... dưới dạng chuỗi. Android dùng Gson nên tự ép kiểu; iOS giải mã JSON khắt khe hơn nên có thể bỏ cả response → app vẫn nghĩ chưa mua. v3.0 gửi đúng số/boolean và giữ nguyên các field gốc (`account_id`, `membership`...).
2. **Không ghi đè endpoint sai schema**: `login_vip_check.json` dùng model token `vwc`, không phải `VipInfoData`; bản cũ thay `data` của cả endpoint này bằng object VIP. v3.0 bỏ qua endpoint đó.
3. **Module inline `data:text/javascript;base64,...`**: nhiều bản Shadowrocket không chạy `script-path` dạng `data:`. Bản chính dùng URL raw GitHub. Nếu nghi ngờ, thử `WinkVIP-probe.module`: mở Wink → vào trang VIP, nếu không có thông báo nào thì module/MITM chưa bắt được request.

Sau khi cài: xoá module Wink cũ → thêm `WinkVIP.module` → bật HTTPS Decryption + tạo/cài/tin cậy CA trên **config đang dùng** (module không tự sinh CA; `WinkVIP-2036.conf` cũng không chứa CA) → **tắt hẳn Wink rồi mở lại** → vào 我的 → 会员中心. Nếu vẫn hiện gói trả phí, bật thêm `WinkVIP-probe.module` (tắt module kia đi) để xem có thông báo `vip_info.json` không.

## Ẩn phần giá / bảng gói (WinkVIP-NoPrice.module, v3.1)

Module v3.0 chỉ sửa `vip_info` nên app vẫn có thể vẽ trang gói/giá từ các API sản phẩm của Meitu MTSub (những URL này không chứa chữ `vip` nên pattern cũ không bắt). Bản NoPrice bắt toàn bộ `api-sub.meitu.com` + `api-sub-backup.meitu.com` rồi:

- `/v2/entrance/products_group.json`: `product_list: []`, `retain_popup: []`, `red_envelope_promotion: null`
- `/v2/entrance/products_by_biz_code.json`, `/v2/product/list.json`, `/v2/product/list_by_ids.json`, `/v2/product/list_by_third_ids.json`, `/v2/entrance/products.json`, `/v2/entrance/new/entrance_by_biz_code.json`, `/v2/entrance/products_by_function.json`, `/v1/meidou/entrance/products_by_biz_code.json`: `data: []`, `products: []`
- `/v2/entrance/pop_ups.json`: `pop_ups_item: null`, rỗng `products_info.product_list`
- Giữ nguyên envelope `code` / `message` và các field khác; `vip_info` vẫn được mở VIP 2036 như v3.0; URL khác pass-through.

Cách dùng:

1. **Tắt/xoá `WinkVIP.module`** (và module Wink nguồn khác) — chỉ bật `WinkVIP-NoPrice.module`.
2. Bật HTTPS Decryption + CA đã cài & tin cậy trên config đang dùng; bật VPN.
3. **Tắt hẳn Wink** rồi mở lại → vào trang VIP. Bảng giá phải trống/không còn gói để chọn.

**Vì sao máy này chạy mà máy khác không?** `WinkVIP-2036.conf` / `WinkVIP-NoPrice.conf` là conf riêng: (a) chỉ có hiệu lực khi đã bấm **Dùng cấu hình** cho đúng conf đó; (b) script được tải từ `raw.githubusercontent.com` — mạng chặn raw GitHub thì script không tải được và app không bị sửa gì (dùng bản `-inline` để bỏ hẳn phụ thuộc này); (c) CA phải là CA của **chính config đang dùng** và đã bật tin cậy trong iOS; (d) không bật trùng module Wink khác; (e) `FINAL,DIRECT` nên nếu ISP chặn `raw.githubusercontent.com` hoặc DNS `1.1.1.1`/`8.8.8.8` thì sẽ hỏng dù máy khác cùng mạng khác lại chạy.

Nếu vẫn còn giá: (1) app cache danh sách gói — thử đăng xuất/đăng nhập lại hoặc xoá app cài lại; (2) chụp màn hình phần giá + bật probe (`WinkVIP-probe.module`) rồi gửi URL/body lúc mở trang đó để bổ sung đúng endpoint; (3) nếu giá do StoreKit/native hard-code (không lấy từ API), script response không xoá được UI đó — chỉ có thể chặn ở tầng giao diện (tweak/jailbreak), không làm được bằng module Shadowrocket.

## Module gốc từ danh sách whatshub (SoundCloud)

Link `whatshub.top/module/wink.module` (nằm cùng danh sách với `soundcloud.module`) hiện chuyển hướng sang **`https://yfamilys.com/module/wink.module`**. Nội dung module gốc:

- Tác giả `yqc007`, script `WinkForeverVipCrack.js` (Hausd0rff 2023).
- Pattern **chỉ** `^https?:\/\/api-sub\.meitu\.com\/v2\/user\/vip_info_by_group\.json`.
- Script thay toàn bộ `data` bằng object cố định, các field thời gian/order id là **chuỗi**; `invalid_time = "3249550800000"` (2072-12-21), `current_order_invalid_time = "32495529599000"` (2999-09-28). **Không phải 2036.**
- Bản sao nguyên gốc: `WinkVIP-yqc.module` (trỏ thẳng script yqc007). Bản đổi hạn 2036, giữ nguyên dữ liệu/kiểu chuỗi: `WinkVIP-yqc-2036.module` / `WinkVIP-yqc-2036.conf`; script `scripts/wink-yqc-2036.js` chỉ đổi hai mốc thời gian thành `"2082758400000"`.

## Nếu chọn được hiệu ứng nhưng bấm Lưu bị bắt đăng ký / xoá hiệu ứng

Từ **v2.7**, `api.posters.meitu.com` đã bị bỏ khỏi MITM vì gây lỗi kết nối (TrustKit pinning). Vì vậy nếu Save vẫn bị bắt đăng ký/xoá hiệu ứng, khả năng cao là app đang dựa vào `/center/user_rights_consume.json` trên host posters (host này không MITM được). Hãy thử:

1. **Xoá module Meitu cũ** (kể cả v2.5/v2.6), thêm lại bằng raw link mới. Kiểm tra `[MITM]` chỉ có `h5.xiuxiu.meitu.com, api.xiuxiu.meitu.com`, **không** có `api-sub.meitu.com` và **không** có `api.posters.meitu.com`.

   ```
   hostname = %APPEND% h5.xiuxiu.meitu.com, api.xiuxiu.meitu.com
   ```

2. Tắt hẳn app → mở lại → chọn lại hiệu ứng → bấm Lưu.
3. Nếu vẫn bị bắt đăng ký/xoá hiệu ứng: ghi lại log Shadowrocket đúng lúc bấm **Lưu** (lọc `meitu.com`, gửi host/path/status và response JSON của các request xuất hiện ngay lúc đó). Không bật lại MITM `api.posters.meitu.com` khi chưa có cách xử lý pinning, vì sẽ làm app báo lỗi kết nối trở lại.

## Nếu bấm Lưu/Xuất vẫn hiện quảng cáo "xem video để lưu / tiếp tục"

Từ **v2.8**, script chỉ sửa tối thiểu cổng chặn quảng cáo khi Lưu/Xuất trên nền v2.4:

- `/v1/vip/prompt/query.json`: xoá các mục `free_rights_detail` có `free_type` 4/5 (`AdFreeOnSave`), giữ nguyên các field khác và không sửa envelope.
- `/v1/vip/vip_show.json`: thêm `vip_block_ad: 1` (vẫn merge `is_valid_user: 1`, `vip_type: 101`).
- Không ép `ret/error_code`, không tự tạo `data` khi response rỗng/lỗi, không đụng `free_info`/`free_popup`/`prompt/free_*`.

Nếu vẫn còn quảng cáo:

1. **Xoá module Meitu cũ**, thêm lại bằng raw link mới; kiểm tra script trên URL có `?v=2.8`.
2. Tắt hẳn app → mở lại → thử Lưu/Xuất lại.
3. Bật **Shadowrocket → Data → Log**, thực hiện xuất/lưu đúng lúc bị chặn rồi gửi các dòng `meitu.com` (host, path, status, response JSON). Cần log để xác định endpoint iOS có khác bản Android 12.26.3 hay không.
4. Nếu vẫn báo *"Dường như không có kết nối internet"*: thử tạm tắt script Meitu (giữ MITM) để kiểm tra pinning; sau đó gửi log các request `meitu.com` lúc lỗi.

## Chẩn đoán nhanh lỗi "Dường như có vấn đề với kết nối internet"

Nếu bấm vào tính năng VIP vẫn báo lỗi kết nối, hãy xoá module Meitu hiện tại rồi thử lần lượt 2 module chẩn đoán (mỗi lần chỉ bật 1 module Meitu):

1. **Bản v2.4 gốc** (không có fix Export):
   `https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/MeituVIP-v24.module`
   - Nếu bản này **chạy được** → lỗi nằm ở một trong hai thay đổi nhỏ của v2.8 (`strip free_type 4/5` hoặc `vip_block_ad`).
   - Nếu bản này **vẫn lỗi** → không phải do thay đổi v2.8 (có thể app đã cập nhật, pinning, hoặc lỗi mạng/account).
2. **Chỉ MITM, không chạy script**:
   `https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/MeituVIP-mitm-only.module`
   - Nếu chỉ MITM đã gây lỗi → host `h5/api.xiuxiu.meitu.com` bị pinning hoặc app tự chặn MITM.
   - Nếu chỉ MITM không lỗi → lỗi nằm ở script.
3. Nếu **tắt hẳn module Meitu** mà tính năng VIP vẫn báo lỗi kết nối → lỗi không nằm ở module (app/network/account); thử tắt Shadowrocket hoàn toàn để kiểm tra.

## Nếu VIP vẫn báo "Dường như không có kết nối internet..."

Lỗi này có thể do **TrustKit pinning** trên host bị MITM, hoặc do script sửa response quá tay khiến app parse lỗi. Từ v2.8 Meitu chỉ MITM đúng `h5.xiuxiu.meitu.com, api.xiuxiu.meitu.com` và quay lại cách merge tối thiểu của v2.4, nên hãy thử theo thứ tự:

1. **Xoá module Meitu cũ** (kể cả bản v2.3–v2.7), thêm lại bằng raw link mới. Kiểm tra `[MITM]` chỉ còn `h5.xiuxiu.meitu.com, api.xiuxiu.meitu.com`; script trên URL phải có `?v=2.8`.
2. Tắt hẳn app → mở lại; nếu vẫn lỗi, đăng xuất/đăng nhập lại tài khoản Meitu hoặc xoá app cài lại để bỏ cache trạng thái cũ.
3. Tạm tắt module Wink / module Meitu khác nếu đang bật, rồi thử lại.
4. Bật **Shadowrocket → Data → Log**, thực hiện đúng thao tác bị lỗi rồi xem các dòng liên quan tới `meitu.com`: host/path nào trả về lỗi, response JSON ra sao. Gửi lại các dòng đó (không cần gửi dữ liệu tài khoản) để xác định chính xác nguyên nhân.
5. Nếu vẫn lỗi, thử tạm **tắt script Meitu** (chỉ giữ MITM) để xem lỗi còn không. Nếu còn → pinning/server; nếu hết → lỗi script, gửi log để sửa đúng endpoint.

## Ghi công

- **Meitu**: script `Module/js/meitu.js` (2026-05-09) của **Nguyễn Ngọc Anh Tú (z3rokaze / K4Z3X0R)**; phương pháp cũ do `chxm, 小一` phát triển; field map endpoint tham khảo từ `chxm1023/Rewrite`, `zirawell/R-Store`, `Yu9191`/`BOBOLAOSHIV587/Rules`.
- **Wink**: script `Module/js/Wink.js` (cập nhật 2026-07-21) của **z3rokaze / K4Z3X0R**, dựa trên script gốc của **Hausd0rff** (2023), phát hành trước đây qua yqc007; v3.0 sửa kiểu dữ liệu theo schema `VipInfoData` của APK Wink 3.22.5 và thêm script chẩn đoán.
- **Đóng gói / cập nhật module**: `tdzinz`.
- Giữ dòng ghi công khi chia sẻ. Dùng cho mục đích cá nhân/học tập; tôn trọng điều khoản của Meitu/Wink và pháp luật.

## Lưu ý

- Chỉ mở khoá các tính năng mà response API quyết định; **không đảm bảo** các tính năng kiểm tra/tiêu credit phía server (ví dụ một số tính năng AI xoá ảnh, xuất chất lượng cao). Nhiều người dùng báo các tính năng AI của Meitu vẫn bị server từ chối dù đã có script (xem issue #378 của top.hookvip.pro).
- Nếu app đã cache trạng thái VIP, tắt module có thể vẫn còn VIP đến khi app refresh/đăng nhập lại/xoá app.
- Script có thể cần cập nhật khi app đổi version; Meitu cập nhật ngày 2026-12-19 (v2.8), hạn VIP giả lập 31/12/2030; Wink cập nhật ngày 2026-12-22 (v3.0), hạn hiển thị 01/01/2036.

**Wink (VIP nh? b?n c? + ?p quota AI)** ? v4.0, c?p nh?t 2026-12-23 (khuy?n d?ng: hi?n t?n g?i + h?n 2036 nh? module VIP c?, 3D/AI kh?ng c?n kim c??ng)

```
https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/WinkVIP-AI2-inline.module
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AI2-inline.module?v=4.0
```

B?n remote: `.../WinkVIP-AI2.module`, b?n conf: `.../WinkVIP-AI2-inline.conf`.

> AI2 = VIP v3.0 (KH?NG ?n danh s?ch g?i/gi? n?n trang VIP v?n hi?n t?n g?i + h?n 2036) + ?p quota AI (function check/consume result=true, t?ng remain/gi?m used tr?n URL AI). B?n NoPrice/AI c? l?m r?ng danh s?ch g?i n?n trang VIP tr?ng. Ch? b?t 1 module Wink.


**Wink VIP AI NoPrice 2036** — v4.2, cập nhật 2026-12-23 (VIP 2036 + ẩn gói/giá + ép quota AI)

```
https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/WinkVIP-AINoPrice-inline.module
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-AINoPrice-inline.module?v=4.2
```

> Bản kết hợp: mở VIP hạn 2036 (giữ nguyên tên/chuỗi hiển thị như bản VIP 2036 gốc, vá cả `vip_info` lồng trong `info_by_entrance`) + làm rỗng danh sách gói/giá như NoPrice + ép quota AI (check/consume result=true). Script: `scripts/wink-vip-ai-noprice.js?v=4.2`. Chỉ bật 1 module Wink.

> Lưu ý: bản SVIP v4.1 bên dưới chỉ là thử nghiệm, chưa hiển thị được VIP+ trên app; nếu chỉ cần VIP + hạn 2036 + ẩn gói thì dùng bản AI NoPrice v4.2 này.

**Wink VIP+ (SVIP) 2036 + AI** ? v4.1, c?p nh?t 2026-12-23 (th? hi?n th? VIP+ / SVIP thay v? VIP)

```
https://cdn.jsdelivr.net/gh/tdzinz/Meitu-Wink-Shadowrocket@main/WinkVIP-SVIP-inline.module
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP-SVIP-inline.module?v=4.1
```

> B?n SVIP ?p `sub_type=3`, `is_svip=true`, `membership.id=7, level=2, level_name=SVIP` + gi? h?n 2036 + ?p quota AI. Ch? l? d? li?u ph?a m?y; n?u app kh?ng nh?n s? quay l?i d?ng `WinkVIP-AI2-inline.module`. Ch? b?t 1 module Wink.

