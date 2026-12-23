/*
 * Wink VIP 2036 + Ẩn phần giá + AI quota (AI) - Shadowrocket script (v4.0, 2026-12-23)
 * ---------------------------------------------------------------------------
 * Gồm 3 phần:
 *
 * 1) Giữ nguyên cách mở VIP của wink-vip.js v3.0:
 *      /v2/user/vip_info.json          -> VipInfoData
 *      /v2/user/vip_info_by_group.json -> VipInfoData
 *    Ghi đè field VIP đúng kiểu số/boolean, hạn 2036-01-01 (2082758400000 ms).
 *
 * 2) Ẩn phần giá / danh sách gói:
 *    App lấy giá và các gói từ các endpoint sản phẩm của Meitu MTSub:
 *      /v2/entrance/products_group.json
 *      /v2/entrance/products_by_biz_code.json
 *      /v2/entrance/products.json
 *      /v2/entrance/new/entrance_by_biz_code.json
 *      /v2/entrance/products_by_function.json
 *      /v2/entrance/pop_ups.json
 *      /v2/product/list.json
 *      /v2/product/list_by_ids.json
 *      /v2/product/list_by_third_ids.json
 *      /v1/meidou/entrance/products_by_biz_code.json
 *    Script làm rỗng các mảng sản phẩm/gói (products, product_list,
 *    retain_popup, ...) và bỏ popup/red envelope, giữ nguyên envelope
 *    { code, message, data } để app không bị lỗi parse.
 *
 * 3) AI quota / quyền dùng thử tính năng AI (3D Photo, làm nét, xoá vật...):
 *      /v2/function/user/check.json     -> data.result = true
 *      /v2/function/user/consume.json   -> data.result = true (kể cả khi server code != 0)
 *      /v2/function/strategy/free.json  -> tăng các field quota (remain/left/free...)
 *    và mọi response JSON khác trên api-sub có field kiểu quota: remain_count,
 *    free_times, used_count... -> remaining lên 9999, used về 0.
 *    Lưu ý: đây vẫn là sửa phía máy. Nếu server chấm công việc AI (cloud task)
 *    kiểm tra lại quota/VIP ở server thì tác vụ thật vẫn có thể bị từ chối.
 *
 * URL khác trên api-sub: pass-through ($done({})).
 * Cần HTTPS Decryption + CA tin cậy. Chỉ sửa dữ liệu app đọc ở phía máy;
 * server vẫn tự kiểm tra quyền với các tính năng cloud/AI.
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

  // Các endpoint trả danh sách gói/giá của MTSub (Wink 3.x).
  var PRODUCT_PATH_RE = /\/v\d+\/(?:meidou\/entrance\/products_by_biz_code|product\/(?:list|list_by_ids|list_by_third_ids)|entrance\/(?:products|products_by_biz_code|products_group|products_by_function|new\/entrance_by_biz_code|pop_ups))\.json$/;

  // Endpoint kiểm tra / trừ lượt dùng tính năng AI (MTSub function user).
  var FUNCTION_USER_RE = /\/v\d+\/function\/user\/(check|consume)\.json$/;
  var FUNCTION_FREE_RE = /\/v\d+\/function\/strategy\/free\.json$/;

  // Chỉ quét quota chung trên các URL liên quan AI/task/function.
  // Tránh đụng response ví dụ info_by_entrance / rights_info (có field "used"/"count"
  // không phải quota AI) làm app mất trạng thái gói.
  var AI_QUOTA_PATH_RE = /\/function\/|meitu_ai|\/task|quota|credit|\/ai_|aigc|photo_?3d|meidou/;

  // Field quota: remaining chỉ tăng, used chỉ giảm về 0, cap tăng lên QUOTA_MAX.
  var QUOTA_LEFT = {
    remain_count: 1, remaining_count: 1, remain_times: 1, remaining_times: 1, left_count: 1,
    left_times: 1, available_count: 1, available_times: 1, surplus_count: 1, surplus_times: 1,
    free_count: 1, free_times: 1, free_num: 1, free_num_left: 1, remain_num: 1, remain_times_today: 1,
    ai_remain: 1, ai_remain_count: 1, ai_left: 1, can_use_count: 1, can_use_times: 1,
    quota_left: 1, quota_remain: 1, times_left: 1, count_left: 1, rest_count: 1, rest_times: 1,
    rest_num: 1, left_num: 1, balance: 1, credits: 1, credit: 1, point: 1, points: 1,
    coin: 1, coins: 1, energy: 1, free_quota: 1, remain_quota: 1, left_quota: 1, total_remain: 1
  };
  var QUOTA_USED = {
    used_count: 1, used_times: 1, use_count: 1, use_times: 1, used_quota: 1, used_credit: 1,
    daily_used: 1, today_used: 1, day_used_count: 1, consumed_count: 1, consumed_times: 1,
    ai_used: 1, ai_used_count: 1, ai_used_times: 1, generate_count: 1, generated_count: 1,
    try_count: 1, retry_count: 1, times_used: 1, count_used: 1, cost_count: 1,
    used_num: 1
  };
  var QUOTA_CAP = {
    daily_limit: 1, day_limit: 1, day_count: 1, max_count: 1, max_times: 1, limit_count: 1,
    limit_times: 1, limit_num: 1, total_count: 1, total_times: 1, total_num: 1,
    quota_total: 1, quota: 1, quota_count: 1, ai_limit: 1, ai_count: 1, ai_max: 1,
    free_limit: 1, count_limit: 1, times_limit: 1, remain_limit: 1,
    can_use_max: 1, max_num: 1, max_use_count: 1
  };
  var QUOTA_MAX = 9999;

  // Các mảng chứa sản phẩm/gói/popup giữ chân -> làm rỗng.
  var EMPTY_ARRAY_KEYS = {
    products: 1,
    product_list: 1,
    retain_product_list: 1,
    retain_popup: 1,
    red_envelope_promotion_list: 1,
    add_on_products: 1
  };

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
    try { $notification.post("Wink VIP AI2", "", String(msg)); } catch (err) {}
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

    // tên hiển thị (giữ bộ giá trị bản K4Z3X0R đã dùng)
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

  /*
   * Làm rỗng danh sách sản phẩm/gói ở mọi độ sâu hợp lý.
   * - Dạng hki (ProductListData): { data: [...], products: [...] }
   * - Dạng kki (ProductListsData): { product_list: [{ products: [...] }], retain_popup: [...] }
   * - Dạng popup ib8: { products_info: kki, pop_ups_item: {...} }
   */
  function hideProducts(node, depth) {
    if (!node || typeof node !== "object" || depth > 7) return 0;
    var changed = 0;
    if (Array.isArray(node)) {
      for (var i = 0; i < node.length; i++) changed += hideProducts(node[i], depth + 1);
      return changed;
    }

    // Dạng ProductListData: data[] và products[] là 2 danh sách sản phẩm.
    if (Array.isArray(node.products)) {
      if (node.products.length > 0) { node.products = []; changed++; }
      if (Array.isArray(node.data) && node.data.length > 0) { node.data = []; changed++; }
    }

    var keys = Object.keys(node);
    for (var j = 0; j < keys.length; j++) {
      var k = keys[j];
      var kl = k.toLowerCase();
      var v = node[k];
      if (EMPTY_ARRAY_KEYS[kl]) {
        if (Array.isArray(v) && v.length > 0) { node[k] = []; changed++; }
      } else if (kl === "red_envelope_promotion") {
        // Red envelope/promo có product_id + giá riêng -> bỏ hẳn.
        if (v && typeof v === "object") { node[k] = null; changed++; }
      } else if (kl === "pop_ups_item") {
        // Popup bán gói -> bỏ hẳn.
        if (v && typeof v === "object") { node[k] = null; changed++; }
      } else if (v && typeof v === "object") {
        changed += hideProducts(v, depth + 1);
      }
    }
    return changed;
  }

  function hidePrice(obj) {
    // Một số endpoint trả thẳng data là mảng sản phẩm.
    if (Array.isArray(obj.data)) {
      if (obj.data.length === 0) return 0;
      obj.data = [];
      return 1;
    }
    return hideProducts(obj, 0);
  }

  /*
   * Quota AI: chỉ đụng object có ít nhất một field "remaining/used".
   * remaining -> tối thiểu QUOTA_MAX; used -> 0; cap -> tối thiểu QUOTA_MAX.
   * Giữ nguyên kiểu dữ liệu (number hay string số).
   */
  function rampInt(v, min) {
    if (typeof v === "number") return v < min ? min : v;
    if (typeof v === "string" && /^-?\d+$/.test(v.trim())) {
      var n = parseInt(v.trim(), 10);
      return n < min ? String(min) : v;
    }
    return v;
  }

  function boostQuota(node, depth) {
    if (!node || typeof node !== "object" || depth > 8) return 0;
    var changed = 0;
    if (Array.isArray(node)) {
      for (var i = 0; i < node.length; i++) changed += boostQuota(node[i], depth + 1);
      return changed;
    }
    var ks = Object.keys(node);
    var isQuota = false;
    for (var a = 0; a < ks.length; a++) {
      var lk = ks[a].toLowerCase();
      if (QUOTA_LEFT[lk] || QUOTA_USED[lk]) { isQuota = true; break; }
    }
    if (isQuota) {
      for (var b = 0; b < ks.length; b++) {
        var k = ks[b];
        var v = node[k];
        if (v === null || typeof v === "object") continue;
        var key = k.toLowerCase();
        if (QUOTA_LEFT[key]) {
          var nl = rampInt(v, QUOTA_MAX);
          if (nl !== v) { node[k] = nl; changed++; }
        } else if (QUOTA_USED[key]) {
          var nu = rampInt(v, 0);
          if (typeof nu === "number" && nu > 0) { node[k] = 0; changed++; }
          else if (typeof nu === "string" && /^\d+$/.test(nu) && Number(nu) > 0) { node[k] = "0"; changed++; }
        } else if (QUOTA_CAP[key]) {
          var nc = rampInt(v, QUOTA_MAX);
          if (nc !== v) { node[k] = nc; changed++; }
        }
      }
    }
    for (var c = 0; c < ks.length; c++) {
      var cv = node[ks[c]];
      if (cv && typeof cv === "object") changed += boostQuota(cv, depth + 1);
    }
    return changed;
  }

  // /v2/function/user/check.json + consume.json:
  // server trả { code, message, data: { result: boolean } }. Ép result = true.
  function patchFunctionUser(obj) {
    if (obj.code !== undefined && Number(obj.code) !== 0) {
      obj.code = typeof obj.code === "number" ? 0 : "0";
    }
    var d = obj.data;
    if (d && typeof d === "object" && !Array.isArray(d)) {
      d.result = true;
      boostQuota(d, 0);
    } else if (typeof d === "boolean") {
      obj.data = true;
    } else {
      obj.data = { result: true };
    }
    return true;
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

    var rawPath = pathOf(url);
    var q = rawPath.indexOf("?");
    if (q >= 0) rawPath = rawPath.slice(0, q);
    var hsh = rawPath.indexOf("#");
    if (hsh >= 0) rawPath = rawPath.slice(0, hsh);
    var path = rawPath.toLowerCase();

    // 0a) Chan popup quang cao tren api-sub: conversion_popup_products,
    // popup_config, repeat_purchase_popup, pop_ups.
    if (path.indexOf("/subscribe/conversion_popup_products") >= 0 ||
        path.indexOf("/v2/entrance/popup_config") >= 0 ||
        path.indexOf("/v2/user/repeat_purchase_popup") >= 0) {
      obj.code = typeof obj.code === "number" ? 0 : "0";
      obj.data = null;
      notify(path + " -> chan popup");
      emit(JSON.stringify(obj));
      return;
    }
    if (path.indexOf("/entrance/pop_ups") >= 0) {
      if (isObj(obj.data)) {
        obj.data.pop_ups_item = null;
        if (Array.isArray(obj.data.pop_ups_list)) obj.data.pop_ups_list = [];
        if (Array.isArray(obj.data.products)) obj.data.products = [];
        if (Array.isArray(obj.data.product_list)) obj.data.product_list = [];
      }
      notify(path + " -> chan pop_ups");
      emit(JSON.stringify(obj));
      return;
    }

    // 0) Endpoint kiểm tra / trừ lượt AI -> luôn cho qua (result = true).
    if (FUNCTION_USER_RE.test(path)) {
      patchFunctionUser(obj);
      notify(path + " -> AI quota: result=true");
      emit(JSON.stringify(obj));
      return;
    }

    if (obj.code !== undefined && Number(obj.code) !== 0) {
      // Server báo lỗi (token hết hạn...) -> để app xử lý bình thường.
      notify(path + " code=" + obj.code + " -> bỏ qua");
      $done({});
      return;
    }

    // 0b) Strategy free: tăng quota trong function_list.
    if (FUNCTION_FREE_RE.test(path)) {
      var qf = boostQuota(obj, 0);
      if (qf > 0) {
        notify(path + " -> tăng quota free (" + qf + ")");
        emit(JSON.stringify(obj));
        return;
      }
      $done({});
      return;
    }

    // 1) Endpoint danh sách gói/giá -> ẩn giá.
    if (false && PRODUCT_PATH_RE.test(path)) { // AI2: KH?NG ?n g?i/gi? ?? app v?n hi?n t?n g?i + h?n 2036 nh? b?n VIP c?
      var hidden = hidePrice(obj);
      if (!hidden) {
        notify(path + " -> không có danh sách giá để ẩn");
        $done({});
        return;
      }
      notify(path + " -> đã ẩn danh sách gói/giá");
      emit(JSON.stringify(obj));
      return;
    }

    // 2) Endpoint VIP -> mở VIP như v3.0.
    var isLoginCheck = path.indexOf("login_vip_check") >= 0;
    var isVipInfo = !isLoginCheck && path.indexOf("vip_info") >= 0;

    if (isLoginCheck) { $done({}); return; }
    if (!isVipInfo) {
      // URL khác: chỉ tăng quota trên URL liên quan AI/task/function và chỉ khi
      // response có field kiểu quota; còn lại pass-through tuyệt đối.
      if (AI_QUOTA_PATH_RE.test(path)) {
        var qc = boostQuota(obj, 0);
        if (qc > 0) {
          notify(path + " -> tăng quota (" + qc + ")");
          emit(JSON.stringify(obj));
          return;
        }
      }
      $done({});
      return;
    }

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
    } else {
      // data rỗng / null / mảng: dựng object VipInfoData tối thiểu, đúng kiểu.
      inner = patchVip({});
      obj.data = inner;
      obj.is_vip = true;
      obj.use_vip = true;
      changed = 1;
    }

    if (!changed) {
      notify(path + " không khớp field VIP -> giữ nguyên");
      $done({});
      return;
    }

    notify(path + " -> đã mở VIP, hạn " + new Date(EXPIRY_MS).toISOString());
    emit(JSON.stringify(obj));
  }

  try { main(); } catch (err) {
    notify("Lỗi script: " + (err && err.message ? err.message : String(err)));
    $done({});
  }
})();
