# Meitu VIP & Wink VIP cho Shadowrocket

Bản **viết lại sạch** (clean reimplementation), tự host toàn bộ script trong repo này. Không tải script từ repo của tác giả gốc, không chứa mã obfuscate.

## Module

**Meitu (VIP/SVIP)**

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/MeituVIP.module
```

**Wink (VIP)**

```
https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP.module
```

Link cài trực tiếp:

```
shadowrocket://install?module=https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/MeituVIP.module
shadowrocket://install?module=https://raw.githubusercontent.com/tdzinz/Meitu-Wink-Shadowrocket/refs/heads/main/WinkVIP.module
```

## Cách dùng

1. Thêm module bằng raw link ở trên và bật lên.
2. Bật **HTTPS Decryption** và tin cậy CA của Shadowrocket (Cài đặt → Cài đặt chung → Giới thiệu → Cài đặt tin cậy chứng chỉ).
3. Tắt hẳn app rồi mở lại. Nếu chưa có hiệu lực, thử đăng xuất/đăng nhập lại hoặc xoá cache/cài lại app.
4. Đặt Global Routing về **Config**.

## Cấu trúc

```
MeituVIP.module          # module Meitu, trỏ vào scripts/meitu-vip.js
WinkVIP.module           # module Wink, trỏ vào scripts/wink-vip.js
scripts/meitu-vip.js     # xử lý các endpoint VIP/SVIP của Meitu
scripts/wink-vip.js      # xử lý endpoint VIP của Wink
```

## Cảnh báo: đừng bật cả hai cùng lúc

Cả hai app dùng chung `api-sub.meitu.com`, và module Meitu bắt cả endpoint:

```
https://api-sub.meitu.com/v2/user/vip_info_by_group.json
```

Trong khi đó module Wink cũng bắt đúng URL này. Nếu bật cả hai, script Meitu có thể ghi đè response bằng schema Meitu, làm Wink hiển thị sai hoặc lỗi. Cách an toàn: **bật module nào thì dùng app đó**, xong tắt đi rồi bật module kia. Nếu cần dùng cả hai app cùng lúc, cần một module gộp có logic phân biệt app (chưa có trong repo này).

## Ghi công

- **Meitu**: schema/endpoint dựa trên script cộng đồng `MTXX.js` của `chxm, 小一` (repo gốc `Yu9191/Script` hiện không còn; bản tham khảo được mirror tại `BOBOLAOSHIV587/Rules`).
- **Wink**: schema dựa trên script cộng đồng `WinkForeverVipCrack.js` của `Hausd0rff`, phát hành bởi `yqc007`.
- **Viết lại sạch, đóng gói, bảo trì**: `tdzinz`.
- Đây là bản viết lại độc lập về mã; không sao chép nguyên văn mã obfuscate của tác giả gốc. Vui lòng giữ dòng ghi công này khi chia sẻ.

## Lưu ý kỹ thuật

- **Wink**: response dùng lại schema mà script cũ trả về (membership `Wink会员`, `sub_type: 2`, ...). Script gốc được viết cho Wink 1.3.81 (2023); nếu Wink đã đổi schema thì bản này cũng có thể không còn tác dụng.
- **Meitu**: module xử lý các endpoint VIP/SVIP (`/vip/*`, `/user/*`, `/center/*`, `/home/home.json`, `user_rights*.json`). Chức năng "AI xoá ảnh" không được đưa vào vì script thứ hai (`mtxx2.js`) của bản cũ không còn và script `MTXX.js` hiện tại cũng không xử lý endpoint đó.
- Đã kiểm tra bằng Node: kết quả xử lý của cả hai script mới trùng khớp với script cũ trên các endpoint/response mẫu. Chưa thể test trên app thật trong môi trường này.
- Dùng cho mục đích cá nhân/học tập; không khuyến khích thương mại hoá; tuân thủ điều khoản của Meitu/Wink và pháp luật.
