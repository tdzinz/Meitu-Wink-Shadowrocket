/*
 * Wink VIP Probe - script chẩn đoán cho Shadowrocket (v1.0)
 * Không sửa response. Chỉ báo URL + đoạn đầu body của api-sub.meitu.com
 * để biết module có MITM được hay không, và response vip_info trả gì.
 * CẢNH BÁO: body có thể chứa token/account id -> chỉ dùng khi cần, xong tắt ngay.
 */
(function () {
  "use strict";
  try {
    var url = ($request && $request.url) || "";
    var body = ($response && $response.body) || "";
    var short = String(url).replace(/^https?:\/\//, "").slice(0, 120);
    var snippet = String(body).replace(/\s+/g, " ").slice(0, 360);
    $notification.post("Wink probe", short, snippet || "(body rỗng)");
  } catch (err) {}
  $done({});
})();
