/*
 * Wink Full Probe v5.1 - script chẩn đoán cho Shadowrocket
 * Không sửa dữ liệu. Báo URL + method + đoạn body của request/response trên
 * api-sub.meitu.com, api-sub-backup.meitu.com, vesdk.meitu.com khi URL liên quan
 * VIP / function / subscribe / meitu_ai / meidou / task / rights.
 * CẢNH BÁO: body có thể chứa token/account id -> chỉ dùng khi cần, xong tắt/xoá ngay.
 * Dùng bản module WinkVIP-Full-probe.module (có cả http-request + http-response).
 */
(function () {
  "use strict";
  var url = ($request && $request.url) || "";
  var host = "";
  var path = "";
  var m = String(url).match(/^https?:\/\/([^\/:?#]+)(\/[^?#]*)?/i);
  if (m) {
    host = m[1].toLowerCase();
    path = m[2] || "";
  }
  if (!/(^|\.)(api-sub(?:-backup)?|vesdk)\.meitu\.com$/.test(host)) { $done({}); return; }

  var isResp = (typeof $response !== "undefined") && $response && typeof $response.body === "string";
  var body = isResp ? String($response.body || "") : String(($request && $request.body) || "");

  // Chỉ báo các URL liên quan tính năng / quyền / quota / cloud task.
  if (!/\/subscribe\/|vip_info|info_by_entrance|\/function\/|meitu_ai|meidou|\/task|rights|func_limit|balance/i.test(path)) {
    $done({});
    return;
  }
  // Bỏ qua dữ liệu chia sẻ và ảnh/cấu hình quá dài không liên quan.
  if (/\/subscribe\/share_/i.test(path)) { $done({}); return; }

  try {
    var tag = host.indexOf("vesdk") >= 0 ? "vesdk" : "apisub";
    var title = "WinkProbe " + (isResp ? "RES" : "REQ") + " " + tag;
    var method = ($request && $request.method) || "";
    var sub = (method ? method + " " : "") + path.slice(0, 110);
    var clean = body.replace(/\s+/g, " ").slice(0, 900);
    $notification.post(title, sub, clean || "(body rỗng)");
  } catch (err) {}
  $done({});
})();
