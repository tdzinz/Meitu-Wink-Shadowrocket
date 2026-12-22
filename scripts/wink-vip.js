/*
 * Wink VIP - Shadowrocket script (v3.0, 2026-12-22)
 * ---------------------------------------------------------------------------
 * Ý tưởng gốc: Hausd0rff (2023) / K4Z3X0R - Nguyễn Ngọc Anh Tú (Wink.js 2026-07-21)
 * Bản này giữ schema VipInfoData thật của Wink 3.x (đã đối chiếu APK 3.22.5):
 *   /v2/user/vip_info.json          -> response type VipInfoData
 *   /v2/user/vip_info_by_group.json -> response type VipInfoData
 *   /v2/user/login_vip_check.json   -> schema KHÁC (token), KHÔNG ghi đè
 *
 * Vì sao bản cũ (chèn chuỗi "324955..." / heuristics) hay không ăn trên iOS:
 *   1. VipInfoData dùng số nguyên 64-bit cho invalid_time, active_order_id,
 *      membership.id, membership.level... Bản K4Z3X0R gửi các field này dưới
 *      dạng CHUỖI. Gson (Android) tự ép kiểu, nhưng JSON decoder phía iOS có
 *      thể khó tính -> decode lỗi / rơi về trạng thái "chưa mua".
 *   2. Bản heuristics chỉ sửa field nào nó nhận ra; nếu response trả
 *      is_vip=false kèm cấu trúc lạ thì có thể bị bỏ qua.
 *
 * Cách làm ở đây:
 *   - Giữ nguyên data gốc (account_id, membership level...), chỉ ghi đè các
 *     field quyền lợi bằng ĐÚNG KIỂU số/boolean/string của VipInfoData.
 *   - Nếu data là chuỗi JSON thì giữ nguyên dạng chuỗi sau khi sửa.
 *   - login_vip_check và các endpoint không phải vip_info: không đụng vào.
 *   - Mặc định hạn VIP = 2036-01-01 (2082758400000 ms) cho giống ảnh chụp
 *     "2036" mà nhiều người đăng. Muốn 2099 thì đổi thành 4070908800000.
 *
 * Chỉ sửa dữ liệu app đọc được ở phía máy. Server vẫn tự kiểm tra quyền.
 */

(function () {
  "use strict";

  // 2036-01-01 00:00:00 UTC (giờ VN: 07:00 ngày 01/01/2036)
  var EXPIRY_MS = 2082758400000;
  var EXPIRE_DAYS = 3650;
  var GID = "1230010086";
  // active_order_id / active_sub_order_id là số nguyên > 2^53; JS làm tròn vài đơn vị cuối,
  // không ảnh hưởng hiển thị. Quan trọng là gửi dạng NUMBER, không phải chuỗi.
  var ACTIVE_ORDER_ID = 7069961436340181000;
  var ACTIVE_SUB_ORDER_ID = 7069961436604423000;

  var DEBUG = false;
  try {
    if (typeof $argument !== "undefined" && $argument) {
      var a = $argument;
      if (typeof a === "string" && a.charAt(0) === "{") a = JSON.parse(a);
      if (a && (a.debugMode === true || String(a.debugMode) === "true")) DEBUG = true;
      if (a && a.expiryTime !== undefined && a.expiryTime !== null && a.expiryTime !== "") {
        var e = Number(a.expiryTime);
        if (isFinite(e) && e > 1000000000000) EXPIRY_MS = e;
      }
    }
  } catch (err) {}

  function notify(msg) {
    if (!DEBUG) return;
    try { $notification.post("Wink VIP", "", String(msg)); } catch (err) {}
  }

  function isObj(v) {
    return !!v && typeof v === "object" && !Array.isArray(v);
  }

  function toNum(v, def) {
    if (typeof v === "number" && isFinite(v)) return v;
    if (typeof v === "string" && v.trim() !== "") {
      var n = Number(v);
      if (isFinite(n)) return n;
    }
    return def;
  }

  // Nhận diện object kiểu VipInfoData (kể cả khi tài khoản đang is_vip:false).
  function looksVip(d) {
    if (!isObj(d)) return false;
    return d.is_vip !== undefined || d.use_vip !== undefined ||
      d.invalid_time !== undefined || d.valid_time !== undefined ||
      d.have_valid_contract !== undefined || d.membership !== undefined ||
      d.sub_type !== undefined || d.derive_type !== undefined ||
      d.expire_days !== undefined || d.period_type !== undefined ||
      d.contract_status !== undefined || d.trial_period_invalid_time !== undefined;
  }

  function patchMembership(m) {
    var out = isObj(m) ? m : {};
    out.id = toNum(out.id, 4);
    if (out.id <= 0) out.id = 4;
    if (typeof out.display_name !== "string" || !out.display_name) out.display_name = "Wink会员";
    out.gid = GID;
    // Nếu server có trả level/level_name thì chuẩn hoá kiểu, không tự bịa thêm.
    if (out.level !== undefined) out.level = toNum(out.level, 1);
    if (out.level_name !== undefined && typeof out.level_name !== "string") out.level_name = String(out.level_name);
    return out;
  }

  function patchVip(d) {
    // boolean
    d.is_vip = true;
    d.use_vip = true;
    d.have_valid_contract = true;
    d.in_trial_period = false;
    d.in_grace_period = false;
    d.show_renew_flag = false;
    d.question_mark_flag = false;

    // enum / int
    d.account_type = 1;
    d.sub_type = 2;
    d.active_sub_type = 2;
    d.derive_type = 1;
    d.period_type = 1;
    d.contract_status = 1;
    d.limit_type = 0;
    d.active_promotion_status = 0;
    d.active_sub_period = 1;
    d.active_sub_period_duration = 1;

    // tên hiển thị (giữ đúng bộ giá trị bản K4Z3X0R đã dùng)
    d.sub_type_name = "续期";
    d.active_sub_type_name = "续期";
    d.derive_type_name = "普通会员";

    // thời gian: tất cả là NUMBER (ms)
    var now = Date.now();
    d.valid_time = now;
    d.invalid_time = EXPIRY_MS;
    d.current_order_invalid_time = EXPIRY_MS;
    d.trial_period_invalid_time = 0;
    d.grace_period_invalid_time = 0;
    d.expire_days = EXPIRE_DAYS;

    // order id: NUMBER
    d.active_order_id = ACTIVE_ORDER_ID;
    d.active_sub_order_id = ACTIVE_SUB_ORDER_ID;

    d.membership = patchMembership(d.membership);
    return d;
  }

  // Duyệt đệ quy, chỉ sửa các object "trông giống VipInfoData".
  function walk(node, depth) {
    if (!node || typeof node !== "object" || depth > 4) return 0;
    var count = 0;
    if (Array.isArray(node)) {
      for (var i = 0; i < node.length; i++) count += walk(node[i], depth + 1);
      return count;
    }
    if (looksVip(node)) {
      patchVip(node);
      return 1;
    }
    var ks = Object.keys(node);
    for (var j = 0; j < ks.length; j++) {
      var v = node[ks[j]];
      if (v && typeof v === "object") count += walk(v, depth + 1);
    }
    return count;
  }

  function pathOf(url) {
    var s = String(url || "");
    var i = s.indexOf("://");
    if (i >= 0) s = s.slice(i + 3);
    var slash = s.indexOf("/");
    return slash >= 0 ? s.slice(slash) : s;
  }

  function emit(bodyOut) {
    var out = { body: bodyOut };
    try {
      var h = $response && $response.headers;
      if (h) {
        var copy = {};
        for (var k in h) if (Object.prototype.hasOwnProperty.call(h, k)) copy[k] = h[k];
        // Body đã là JSON thuần -> bỏ header framing cũ để iOS không báo lỗi mạng.
        var drop = {
          "content-length": 1, "content-encoding": 1, "transfer-encoding": 1,
          "connection": 1, "etag": 1, "if-none-match": 1
        };
        for (var key in copy) {
          if (Object.prototype.hasOwnProperty.call(copy, key) && drop[String(key).toLowerCase()]) {
            delete copy[key];
          }
        }
        copy["Cache-Control"] = "no-store, no-cache, must-revalidate";
        copy["Pragma"] = "no-cache";
        out.headers = copy;
      }
    } catch (err) {}
    $done(out);
  }

  function main() {
    var url = ($request && $request.url) || "";
    var body = ($response && $response.body) || "";
    if (!body || typeof body !== "string") { $done({}); return; }

    var head = body.replace(/^\uFEFF/, "").replace(/^\s+/, "").charAt(0);
    if (head !== "{") { $done({}); return; }

    var obj;
    try { obj = JSON.parse(body); } catch (err) { $done({}); return; }
    if (!isObj(obj)) { $done({}); return; }
    if (obj.code !== undefined && Number(obj.code) !== 0) {
      // Server báo lỗi (token hết hạn...) -> để app xử lý bình thường.
      notify(pathOf(url) + " code=" + obj.code + " -> bỏ qua");
      $done({});
      return;
    }

    var path = pathOf(url).toLowerCase();
    var isLoginCheck = path.indexOf("login_vip_check") >= 0;
    var isVipInfo = !isLoginCheck && path.indexOf("vip_info") >= 0;

    if (isLoginCheck) { $done({}); return; }

    var changed = 0;
    var dat = obj.data;
    var dataWasString = false;
    var inner = dat;

    if (typeof inner === "string" && inner.replace(/^\s+/, "").charAt(0) === "{") {
      try { inner = JSON.parse(inner); dataWasString = true; } catch (err) { inner = null; }
    }

    if (isObj(inner)) {
      if (looksVip(inner) || isVipInfo) {
        patchVip(inner);
        changed = 1;
      } else {
        changed = walk(inner, 0);
      }
      if (changed > 0) {
        obj.data = dataWasString ? JSON.stringify(inner) : inner;
        obj.is_vip = true;
        obj.use_vip = true;
      }
    } else if (isVipInfo) {
      // data rỗng / null / mảng: dựng object VipInfoData tối thiểu, đúng kiểu.
      inner = patchVip({});
      obj.data = inner;
      obj.is_vip = true;
      obj.use_vip = true;
      changed = 1;
    } else {
      changed = walk(obj, 0);
    }

    if (!changed) {
      notify(pathOf(url) + " không khớp field VIP -> giữ nguyên");
      $done({});
      return;
    }

    notify(pathOf(url) + " -> đã mở VIP, hạn " + new Date(EXPIRY_MS).toISOString());
    emit(JSON.stringify(obj));
  }

  try { main(); } catch (err) {
    notify("Lỗi script: " + (err && err.message ? err.message : String(err)));
    $done({});
  }
})();
