/*
 * Wink VIP 2036 - Full (Shadowrocket) - v5.0, 2026-12-23
 * ---------------------------------------------------------------------------
 * Gồm 4 nhóm xử lý, tất cả đều là sửa dữ liệu app đọc ở phía máy:
 *
 * 1) Hồ sơ VIP / trang cá nhân (api-sub.meitu.com):
 *      /v2/user/vip_info.json
 *      /v2/user/vip_info_by_group.json
 *      /v2/user/info_by_entrance.json
 *    - Ghi đè VipInfoData đúng kiểu số/boolean, hạn 2036-01-01.
 *    - Sửa cả membership LẪN membership_candidates về VIP thường (level 4,
 *      không phải 29/SVIP) để cvn.d()/pyl.A() nhận đúng VIP và không bị
 *      nhánh SVIP/gói khác đè lên.
 *    - data dạng object, dạng chuỗi JSON hay data null đều xử lý được; với
 *      vip_info / info_by_entrance thì ép code = 0 kể cả khi server trả code lỗi.
 *
 * 2) Quyền tính năng AI / MeiDou / UHD (vesdk.meitu.com + api-sub):
 *      /subscribe/exclusive_func_limit_query   -> MeidouPaymentResp
 *      /subscribe/policy_func_limit_query      -> MeidouPaymentResp
 *      /subscribe/meidou_func_limit_valid      -> MeidouPaymentResp
 *      /subscribe/*_func_limit_consume         -> MeidouConsumeResp / FreeCountListResp
 *      /subscribe/func_limit_batch_query       -> FreeCountListResp
 *      /subscribe/func_limit                   -> FreeCountResp
 *      /subscribe/portrait_enhance_right_valid -> ResultResponse
 *    - MeidouPaymentResp: coin_recharge_flag/state = 0 (không hiện màn nạp),
 *      vip_type = 1, free_left/total_num = 9999, use_num = 0, giá = 0,
 *      các remaining/free/right/avail = 9999 hoặc 0 tuỳ nghĩa.
 *    - MeidouConsumeResp: errorCode = 0, từng item result=true + res=1 +
 *      subscribe_task_id khác rỗng (điều kiện của isSuccess()).
 *    - FreeCountResp/FreeCountListResp: limit_flag=1, limit_type hợp lệ,
 *      free_num/total_num=9999, use_num=0, result=true, can_share=1.
 *    - meta.code/meta.error của BaseVesdkResponse được đưa về 0/"";
 *      response lỗi/null ở các endpoint trên được dựng lại thành công.
 *
 * 3) Lượt dùng AI / function (api-sub.meitu.com):
 *      /v2/function/user/check.json | consume.json -> data.result = true
 *      /v2/function/strategy/free.json             -> tăng quota
 *      các URL AI/task/quota khác                   -> tăng quota nếu có field quota
 *      /v1/meidou/account/balance.json, /v1/virtual/account/balance.json -> tăng số dư
 *
 * 4) Ẩn danh sách gói/giá (tuỳ chọn, mặc định TẮT ở bản Full):
 *    Đặt HIDE_PRODUCTS = true (bản Full-NoPrice do build-module.js tạo) mới làm
 *    rỗng products/product_list/retain_popup. Bản Full giữ nguyên để tránh
 *    việc app mất dữ liệu gói rồi quay về trạng thái chưa có VIP.
 *
 * Host MITM: api-sub.meitu.com, api-sub-backup.meitu.com, vesdk.meitu.com.
 * Cần HTTPS Decryption + CA tin cậy. Không có xác thực chữ ký response trong
 * SDK (theo APK 3.22.5); nếu server tự kiểm tra quyền khi xử lý cloud task thì
 * tác vụ thật vẫn có thể bị từ chối.
 */

(function () {
  "use strict";

  // 2036-01-01 00:00:00 UTC (giờ VN: 07:00 ngày 01/01/2036)
  var EXPIRY_MS = 2082758400000;
  var EXPIRE_DAYS = 3650;
  var GID = "1230010086";
  // Số nguyên > 2^53: JS làm tròn vài đơn vị cuối, không ảnh hưởng hiển thị.
  var ACTIVE_ORDER_ID = 7069961436340181000;
  var ACTIVE_PRODUCT_ID = 7069961436340180000;
  var VIP_LEVEL = 4;      // 29 = SVIP; 4 = VIP thường
  var VIP_ID = 4;
  var VIP_DISPLAY_NAME = "Wink会员";
  var VIP_LEVEL_NAME = "普通会员";

  // Bản Full: false. Bản Full-NoPrice (build-module.js) thay dòng này thành true.
  var HIDE_PRODUCTS = false;
  // Bản debug: true -> đẩy thông báo WinkTrace kèm URL + body gốc của các endpoint
  // cổng kiểm tra (valid/func_valid_info/subscribe/delivery/query/function) để
  // chẩn đoán đúng response server trả. Bản thường để false.
  var TRACE_GATE = false;

  // Các endpoint trả danh sách gói/giá của MTSub (chỉ dùng khi HIDE_PRODUCTS).
  var PRODUCT_PATH_RE = /\/v\d+\/(?:meidou\/entrance\/products_by_biz_code|product\/(?:list|list_by_ids|list_by_third_ids)|entrance\/(?:products|products_by_biz_code|products_group|products_by_function|new\/entrance_by_biz_code|pop_ups))\.json$/;

  // Endpoint kiểm tra / trừ lượt dùng tính năng AI (MTSub function user).
  var FUNCTION_USER_RE = /\/function\/user\/(?:check|consume)(?:\.json)?$/;
  var FUNCTION_FREE_RE = /\/function\/strategy\/free(?:\.json)?$/;

  // Quét quota chung trên các URL liên quan AI/task/function/meidou.
  var AI_QUOTA_PATH_RE = /\/function\/|meitu_ai|\/task|quota|credit|\/ai_|aigc|photo_?3d|meidou|subscribe/;

  var QUOTA_MAX = 9999;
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
    try_count: 1, retry_count: 1, times_used: 1, count_used: 1, cost_count: 1, used_num: 1
  };
  var QUOTA_CAP = {
    daily_limit: 1, day_limit: 1, day_count: 1, max_count: 1, max_times: 1, limit_count: 1,
    limit_times: 1, limit_num: 1, total_count: 1, total_times: 1, total_num: 1,
    quota_total: 1, quota: 1, quota_count: 1, ai_limit: 1, ai_count: 1, ai_max: 1,
    free_limit: 1, count_limit: 1, times_limit: 1, remain_limit: 1,
    can_use_max: 1, max_num: 1, max_use_count: 1
  };

  var EMPTY_ARRAY_KEYS = {
    products: 1, product_list: 1, retain_product_list: 1, retain_popup: 1,
    red_envelope_promotion_list: 1, add_on_products: 1
  };

  var DEBUG = false;
  try {
    if (typeof $argument !== "undefined" && $argument) {
      var arg = $argument;
      if (typeof arg === "string" && arg.charAt(0) === "{") arg = JSON.parse(arg);
      if (arg && (arg.debugMode === true || String(arg.debugMode) === "true")) DEBUG = true;
      if (arg && arg.expiryTime !== undefined && arg.expiryTime !== null && arg.expiryTime !== "") {
        var e = Number(arg.expiryTime);
        if (isFinite(e) && e > 1000000000000) EXPIRY_MS = e;
      }
    }
  } catch (err) {}

  function notify(msg) {
    if (!DEBUG) return;
    try { $notification.post("Wink VIP Full", "", String(msg)); } catch (err) {}
  }

  function traceGate(path, data) {
    if (!TRACE_GATE) return;
    try {
      var s = "";
      if (typeof data === "string") s = data;
      else { try { s = JSON.stringify(data); } catch (e) { s = String(data); } }
      $notification.post("WinkTrace " + path.replace(/^.*\//, ""), path.slice(0, 95), s.replace(/\s+/g, " ").slice(0, 850));
    } catch (err) {}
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

  function hostOf(url) {
    var m = String(url || "").match(/^https?:\/\/([^\/:?#]+)/i);
    return m ? m[1].toLowerCase() : "";
  }

  function pathOf(url) {
    var s = String(url || "");
    var i = s.indexOf("://");
    if (i >= 0) s = s.slice(i + 3);
    var slash = s.indexOf("/");
    s = slash >= 0 ? s.slice(slash) : s;
    var q = s.indexOf("?");
    if (q >= 0) s = s.slice(0, q);
    var h = s.indexOf("#");
    if (h >= 0) s = s.slice(0, h);
    return s.toLowerCase();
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
          if (Object.prototype.hasOwnProperty.call(copy, key) && drop[key.toLowerCase()]) delete copy[key];
        }
        copy["Content-Type"] = "application/json; charset=utf-8";
        copy["Cache-Control"] = "no-store, no-cache, must-revalidate";
        copy["Pragma"] = "no-cache";
        out.headers = copy;
      }
    } catch (err) {}
    $done(out);
  }

  // =========================================================================
  // 1) VIP 2036
  // =========================================================================

  // Nhận diện object kiểu VipInfoData (kể cả khi tài khoản đang is_vip:false).
  function looksVip(d) {
    if (!isObj(d)) return false;
    return d.is_vip !== undefined || d.use_vip !== undefined ||
      d.invalid_time !== undefined || d.valid_time !== undefined ||
      d.have_valid_contract !== undefined || d.membership !== undefined ||
      d.membership_candidates !== undefined || d.sub_type !== undefined ||
      d.derive_type !== undefined || d.expire_days !== undefined ||
      d.trial_period_invalid_time !== undefined || d.active_promotion_status !== undefined;
  }

  function patchMembership(m) {
    var out = isObj(m) ? m : {};
    out.id = VIP_ID;
    out.display_name = VIP_DISPLAY_NAME;
    out.level = VIP_LEVEL;
    out.level_name = VIP_LEVEL_NAME;
    out.gid = GID;
    return out;
  }

  function patchCandidate(c) {
    var out = isObj(c) ? c : {};
    out.membership_name = VIP_DISPLAY_NAME;
    out.level = VIP_LEVEL;
    out.level_name = VIP_LEVEL_NAME;
    out.valid_time = Date.now();
    out.invalid_time = EXPIRY_MS;
    out.status = 1;
    out.status_name = "有效";
    out.membership_id = VIP_ID;
    return out;
  }

  function patchVip(d) {
    var now = Date.now();

    // boolean
    d.is_vip = true;
    d.use_vip = true;
    d.have_valid_contract = true;
    d.in_trial_period = false;
    d.in_grace_period = false;
    d.show_renew_flag = false;
    d.question_mark_flag = false;

    // enum / int
    var at = toNum(d.account_type, 1);
    d.account_type = at > 0 ? at : 1;
    d.sub_type = 2;
    d.active_sub_type = 2;
    d.derive_type = 1;
    d.period_type = 1;
    d.contract_status = 1;
    d.limit_type = 0;
    d.active_promotion_status = 0;
    d.active_sub_period = 1;
    d.active_sub_period_duration = 1;

    // tên hiển thị
    d.sub_type_name = "续期";
    d.active_sub_type_name = "续期";
    d.derive_type_name = "普通会员";

    // thời gian: tất cả là NUMBER (ms)
    d.valid_time = now;
    d.invalid_time = EXPIRY_MS;
    d.current_order_invalid_time = EXPIRY_MS;
    d.trial_period_invalid_time = 0;
    d.grace_period_invalid_time = 0;
    d.expire_days = EXPIRE_DAYS;

    // order id: NUMBER
    d.active_order_id = ACTIVE_ORDER_ID;
    d.active_product_d = ACTIVE_PRODUCT_ID;
    d.active_sub_order_id = ACTIVE_ORDER_ID + 263000000;

    d.membership = patchMembership(d.membership);

    // membership_candidates: cvn.b()/e()/f() đọc danh sách này để phân biệt
    // VIP/SVIP; phải đồng bộ level 4 để không bị nhận nhầm là SVIP (29).
    var cands = Array.isArray(d.membership_candidates) ? d.membership_candidates : [];
    if (!cands.length) cands = [{}];
    for (var i = 0; i < cands.length; i++) cands[i] = patchCandidate(cands[i]);
    d.membership_candidates = cands;

    return d;
  }

  // Duyệt đệ quy, chỉ sửa các object "trông giống VipInfoData" hoặc key vip_info.
  function walkVip(node, depth, key) {
    if (!node || typeof node !== "object" || depth > 6) return 0;
    if (Array.isArray(node)) {
      var n = 0;
      for (var i = 0; i < node.length; i++) n += walkVip(node[i], depth + 1, "");
      return n;
    }
    if (looksVip(node) || (key === "vip_info" && isObj(node))) {
      patchVip(node);
      return 1;
    }
    var count = 0;
    var ks = Object.keys(node);
    for (var j = 0; j < ks.length; j++) {
      var v = node[ks[j]];
      if (v && typeof v === "object") count += walkVip(v, depth + 1, ks[j]);
    }
    return count;
  }

  function patchVipResponse(obj, path) {
    if (path.indexOf("login_vip_check") >= 0) return false;

    var isVipInfo = path.indexOf("vip_info") >= 0;
    var isEntrance = path.indexOf("info_by_entrance") >= 0;
    if (!isVipInfo && !isEntrance) return false;

    // Trường hợp hiếm: body chính là VipInfoData (không có envelope/data).
    if (obj.data === undefined) {
      if (looksVip(obj)) {
        patchVip(obj);
        return true;
      }
      if (isEntrance) {
        obj.data = { vip_info: patchVip({}) };
        return true;
      }
      if (isVipInfo && obj.code === undefined) {
        patchVip(obj);
        return true;
      }
      // Envelope { code, data: null/thiếu } -> dựng data mới.
      obj.data = patchVip({});
      if (obj.code !== undefined) obj.code = typeof obj.code === "number" ? 0 : "0";
      return true;
    }

    var dataWasString = false;
    var inner = obj.data;

    if (typeof inner === "string") {
      var t = inner.replace(/^\s+/, "");
      if (t.charAt(0) === "{" || t.charAt(0) === "[") {
        try { inner = JSON.parse(t); dataWasString = true; } catch (err) { inner = null; }
      } else {
        inner = null;
      }
    }

    var changed = 0;
    if (isObj(inner) || Array.isArray(inner)) {
      changed = walkVip(inner, 0, "");
      if (changed === 0) {
        if (isEntrance && isObj(inner)) {
          // VipInfoByEntranceData: data.vip_info là VipInfoData.
          inner.vip_info = patchVip({});
          changed = 1;
        } else if (isVipInfo && isObj(inner)) {
          // vip_info* trả object phẳng khác schema -> vẫn ép thành VipInfoData.
          patchVip(inner);
          changed = 1;
        }
      }
    }

    if (changed === 0) {
      // data rỗng / null / mảng / chuỗi không phải JSON: dựng object đúng kiểu.
      inner = isEntrance ? { vip_info: patchVip({}) } : patchVip({});
      changed = 1;
    }

    obj.data = dataWasString ? JSON.stringify(inner) : inner;
    if (obj.code !== undefined) obj.code = typeof obj.code === "number" ? 0 : "0";
    if (isVipInfo) {
      obj.is_vip = true;
      obj.use_vip = true;
    }
    return true;
  }

  // =========================================================================
  // 2) Vesdk: thanh toán / lượt dùng / quyền tính năng (UHD, AI, MeiDou)
  // =========================================================================

  function genTaskId(idx) {
    return "wink" + Date.now() + "_" + (idx || 0);
  }

  function validLimitType(v) {
    var n = toNum(v, 0);
    return n === 1 || n === 2 || n === 3 || n === 4 || n === 7 || n === 8 ? n : 1;
  }

  // MeidouPaymentClipResp trong item_list của MeidouPaymentResp.
  function patchPaymentClip(it) {
    if (!isObj(it)) return;
    it.cost_coin = 0;
    it.price = 0;
    it.meidou_price = 0;
    it.free_num = QUOTA_MAX;
    it.total_num = QUOTA_MAX;
    it.use_num = 0;
    it.limit_flag = 1;
    it.limit_type = validLimitType(it.limit_type);
    it.price_tip = "";
    it.price_rule_tip = "";
    it.use_up_tip = "";
    it.subscribe_banner = null;
  }

  function makePaymentClip(mediaType) {
    return {
      media_type: mediaType,
      ai_type: 0,
      cost_coin: 0,
      price: 0,
      meidou_price: 0,
      free_num: QUOTA_MAX,
      total_num: QUOTA_MAX,
      use_num: 0,
      limit_flag: 1,
      limit_type: 1,
      price_tip: "",
      price_rule_tip: "",
      use_up_tip: "",
      subscribe_banner: null
    };
  }

  // MeidouPaymentResp: kết quả /subscribe/*_query, meidou_func_limit_valid.
  function patchPaymentResp(resp) {
    if (!isObj(resp)) return;
    resp.coin_recharge_flag = 0; // state = 0 -> isShowRecharge() = false
    resp.vip_type = 1;            // isVip() = true, isSVIP() = false
    resp.free_left = QUOTA_MAX;   // remainFreeCount -> hasFreeCount() = true
    resp.total_num = QUOTA_MAX;   // notSetFreeCount() = false, isSetFreeLimit() = true
    resp.use_num = 0;
    resp.price = 0;
    resp.coin_difference = 0;
    resp.duration_difference = 0;
    resp.photo_difference = 0;
    resp.duration_difference_cost_coin = 0;
    resp.photo_difference_cost_coin = 0;
    resp.coin_balance = Math.max(toNum(resp.coin_balance, 0), 999999);
    resp.duration_current_free = QUOTA_MAX;
    resp.photo_current_free = QUOTA_MAX;
    resp.duration_total = QUOTA_MAX;
    resp.photo_total = QUOTA_MAX;
    resp.duration_free_total = QUOTA_MAX;
    resp.photo_free_total = QUOTA_MAX;
    resp.duration_free_left = 99999;
    resp.photo_free_left = 99999;
    resp.duration_avail_left = 99999;
    resp.photo_avail_left = 99999;
    resp.duration_right_left = 99999;
    resp.photo_right_left = 99999;
    resp.duration_free_used = 0;
    resp.photo_free_used = 0;
    resp.svip_extra_num = Math.max(toNum(resp.svip_extra_num, 0), QUOTA_MAX);
    resp.svip_max_num = Math.max(toNum(resp.svip_max_num, 0), QUOTA_MAX);
    resp.limit_type = validLimitType(resp.limit_type);
    resp.isCostEnough = true;
    resp.insufficient_free_tips = "";
    resp.use_up_tip = "";
    resp.vip_use_up_tip = "";
    resp.subscribe_banner = null;
    if (resp.subscribe_promotion !== undefined) resp.subscribe_promotion = null;

    if (!Array.isArray(resp.item_list) || resp.item_list.length === 0) {
      // Server lỗi / không trả item: tạo tối thiểu 1 video + 1 photo để
      // isVideoFound()/isPhotoFound() đều đúng.
      resp.item_list = [makePaymentClip("video"), makePaymentClip("photo")];
    } else {
      for (var i = 0; i < resp.item_list.length; i++) patchPaymentClip(resp.item_list[i]);
    }
  }

  // MeidouClipConsumeResp trong item_list của MeidouConsumeResp.
  function patchConsumeItem(it, idx) {
    if (!isObj(it)) return;
    it.res = 1;
    it.result = true;
    it.msg = "";
    if (!it.subscribe_task_id || typeof it.subscribe_task_id !== "string") it.subscribe_task_id = genTaskId(idx);
    if (!it.task_id || typeof it.task_id !== "string") it.task_id = genTaskId(idx) + "_task";
    it.limit_flag = 1;
    it.limit_type = validLimitType(it.limit_type);
    it.total_num = QUOTA_MAX;
    it.free_num = QUOTA_MAX;
    it.use_num = 0;
  }

  // MeidouConsumeResp: kết quả /subscribe/*_consume.
  // FreeCountListResp cũng có thể dùng chung path policy_func_limit_consume:
  // chỉ thêm key nào phù hợp với shape đang có; nếu response rỗng thì thêm cả
  // item_list (consume) trước rồi items (free count) sau.
  function patchConsumeResp(resp, alsoFree) {
    if (!isObj(resp)) return;
    resp.errorCode = 0;
    if (resp.error_code !== undefined) resp.error_code = 0;
    resp.tips = "";

    var hasItemList = Array.isArray(resp.item_list);
    var hasItems = Array.isArray(resp.items);
    var wasEmpty = !hasItemList && !hasItems;

    if (hasItemList || !hasItems) {
      if (!hasItemList) resp.item_list = [];
      var list = resp.item_list;
      if (list.length === 0) list.push({});
      for (var i = 0; i < list.length; i++) patchConsumeItem(list[i], i);
      hasItemList = true;
    }
    // policy_func_limit_consume có 2 kiểu response (MeidouConsumeResp dùng
    // item_list, FreeCountListResp dùng items). Nếu response rỗng thì thêm cả
    // hai (item_list trước, items sau) để Gson đọc đúng kiểu nào cũng có dữ liệu.
    if (alsoFree && (hasItems || wasEmpty)) {
      if (!hasItems) resp.items = [];
      var flist = resp.items;
      if (flist.length === 0) flist.push({});
      for (var j = 0; j < flist.length; j++) patchFreeCountItem(flist[j], j);
    }
    if (hasItems && !alsoFree) {
      // Phòng trường hợp path consume khác nhưng server trả FreeCountListResp.
      var flist2 = resp.items;
      if (flist2.length === 0) flist2.push({});
      for (var k = 0; k < flist2.length; k++) patchFreeCountItem(flist2[k], k);
    }
  }

  // xx9 / FreeCountResp.
  function patchFreeCountItem(it, idx) {
    if (!isObj(it)) return;
    it.use_num = 0;
    it.total_num = QUOTA_MAX;
    it.free_num = QUOTA_MAX;
    it.limit_flag = 1; // q() == true
    it.limit_type = validLimitType(it.limit_type);
    it.result = true;
    it.can_share = 1;
    it.share_limit_left_num = QUOTA_MAX;
    if (it.meidou_price !== undefined) it.meidou_price = 0;
    if (it.motivate_flag !== undefined) it.motivate_flag = 1;
    if (it.motivate_num !== undefined) it.motivate_num = QUOTA_MAX;
    if (!it.subscribe_task_id || typeof it.subscribe_task_id !== "string") it.subscribe_task_id = genTaskId(idx);
    if (it.subscribe_banner !== undefined) it.subscribe_banner = null;
  }

  // FreeCountListResp: { items: [xx9...] } (item_list là tên thay thế).
  function patchFreeCountList(resp) {
    if (!isObj(resp)) return;
    var patched = 0;
    if (Array.isArray(resp.items)) {
      for (var i = 0; i < resp.items.length; i++) patchFreeCountItem(resp.items[i], i);
      patched++;
    }
    if (Array.isArray(resp.item_list)) {
      for (var j = 0; j < resp.item_list.length; j++) patchFreeCountItem(resp.item_list[j], j);
      patched++;
    }
    if (!patched) {
      if (isObj(resp) && (resp.free_num !== undefined || resp.limit_flag !== undefined || resp.func_type !== undefined)) {
        patchFreeCountItem(resp, 0);
      } else {
        resp.items = [];
      }
    }
  }

  function looksPayment(resp) {
    return isObj(resp) && (
      resp.coin_recharge_flag !== undefined || resp.free_left !== undefined ||
      resp.vip_type !== undefined || resp.duration_limit_type !== undefined ||
      resp.photo_limit_type !== undefined || resp.duration_free_left !== undefined ||
      resp.photo_free_left !== undefined || resp.coin_balance !== undefined
    );
  }

  function looksFreeCount(resp) {
    return isObj(resp) && (
      resp.func_type !== undefined || resp.free_num !== undefined ||
      resp.limit_flag !== undefined || resp.can_share !== undefined
    );
  }

  function looksConsume(resp) {
    return isObj(resp) && (
      resp.errorCode !== undefined || (Array.isArray(resp.item_list) && resp.item_list.some(function (x) {
        return isObj(x) && (x.res !== undefined || x.result !== undefined || x.ai_type !== undefined || x.task_id !== undefined);
      }))
    );
  }

  function applySubscribePatch(resp, path) {
    var changed = 0;

    if (/func_limit_batch_consume|func_limit_batch_query/.test(path)) {
      patchFreeCountList(resp);
      changed++;
    } else if (/func_limit_consume/.test(path)) {
      patchConsumeResp(resp, /policy_func_limit_consume/.test(path));
      changed++;
    } else if (/exclusive_func_limit_query|policy_func_limit_query|meidou_func_limit_valid/.test(path)) {
      patchPaymentResp(resp);
      changed++;
    } else if (/\/subscribe\/func_limit$/.test(path) || /func_limit_rollback/.test(path)) {
      patchFreeCountItem(resp, 0);
      changed++;
    } else if (/portrait_enhance_right_valid/.test(path)) {
      if (isObj(resp)) resp.result = 1;
      changed++;
    } else if (/\/subscribe\/share_(?:info|create|award|callback)/.test(path)) {
      // Dữ liệu chia sẻ/nhận thưởng: không ép kết quả, để app tự xử lý.
      changed = 0;
    } else {
      // Endpoint /subscribe/* mới hoặc tên khác: nhận dạng theo shape.
      if (looksPayment(resp)) {
        patchPaymentResp(resp);
        changed++;
      } else if (looksFreeCount(resp)) {
        patchFreeCountItem(resp, 0);
        changed++;
      } else if (Array.isArray(resp.items) || Array.isArray(resp.item_list)) {
        var arr = Array.isArray(resp.items) ? resp.items : resp.item_list;
        var first = arr.length ? arr[0] : null;
        if (isObj(first) && (first.func_type !== undefined || first.limit_type !== undefined || first.can_share !== undefined)) {
          patchFreeCountList(resp);
          changed++;
        } else if (isObj(first) && (first.res !== undefined || first.result !== undefined || first.ai_type !== undefined || first.task_id !== undefined)) {
          patchConsumeResp(resp, false);
          changed++;
        } else if (isObj(resp.errorCode)) {
          patchConsumeResp(resp, false);
          changed++;
        }
      }
    }

    // Quota dạng khác (nếu có) tăng thêm cho chắc.
    if (changed === 0) changed += boostQuota(resp, 0);
    return changed;
  }

  // Lấy object response của BaseVesdkResponse { meta, response } hoặc
  // VideoBaseResponse { error_code, msg, response }.
  function vesdkRespInfo(obj) {
    if (isObj(obj.response)) return { box: obj, key: "response", resp: obj.response };
    if (isObj(obj.data) && !("response" in obj)) return { box: obj, key: "data", resp: obj.data };
    if (obj.data === null && !("response" in obj)) {
      obj.data = {};
      return { box: obj, key: "data", resp: obj.data };
    }
    if (obj.response === null || ("meta" in obj)) {
      obj.response = {};
      return { box: obj, key: "response", resp: obj.response };
    }
    return { box: null, key: null, resp: obj };
  }

  function clearVesdkMeta(obj) {
    if (isObj(obj.meta)) {
      if (obj.meta.code !== undefined) obj.meta.code = typeof obj.meta.code === "number" ? 0 : "0";
      obj.meta.error = "";
      if (obj.meta.msg !== undefined) obj.meta.msg = "";
    }
    if (obj.error_code !== undefined) obj.error_code = 0;
    if (obj.errorCode !== undefined) obj.errorCode = 0;
  }

  // GET /meitu_ai/valid -> BaseVesdkResponse<ValidResponse> {valid, style, text}.
  // valid = 0 làm app hiện toast text (kiểu "không phát hiện được / quá tải")
  // rồi huỷ task ở khoảng 30%. Ép valid = 1, text rỗng để task đi tiếp.
  function patchMeituAiValid(obj) {
    var info = vesdkRespInfo(obj);
    var resp = info.resp;
    resp.valid = 1;
    resp.style = 0;
    resp.text = "";
    clearVesdkMeta(obj);
    return true;
  }

  // GET /subscribe/func_valid_info -> BaseVesdkResponse<BenefitsCountResp>
  // { func_unit, total_num, free_num, right_num }.
  function patchFuncValidInfo(obj) {
    var info = vesdkRespInfo(obj);
    var resp = info.resp;
    var unit = toNum(resp.func_unit, 1);
    resp.func_unit = unit > 0 ? unit : 1;
    resp.total_num = QUOTA_MAX;
    resp.free_num = QUOTA_MAX;
    resp.right_num = QUOTA_MAX;
    clearVesdkMeta(obj);
    return true;
  }

  function handleVesdk(obj, path) {
    // Các endpoint "cổng kiểm tra" của cloud task AI:
    //   /meitu_ai/valid           -> ValidResponse (valid=0 là bị chặn + hiện text)
    //   /subscribe/func_valid_info -> số lượt quyền lợi còn lại
    // Chỉ sửa đúng các endpoint này + /subscribe/*; mọi /meitu_ai/* khác
    // (init, delivery, query, task_list, update...) đi thẳng, không đụng.
    if (/\/meitu_ai\/valid$/.test(path)) {
      patchMeituAiValid(obj);
      notify("VESDK " + path + " -> valid=1 (bỏ chặn valid/text)");
      emit(JSON.stringify(obj));
      return;
    }
    if (/\/subscribe\/func_valid_info$/.test(path)) {
      patchFuncValidInfo(obj);
      notify("VESDK " + path + " -> func_valid_info 9999");
      emit(JSON.stringify(obj));
      return;
    }

    var isSubscribe = path.indexOf("/subscribe/") >= 0;
    if (!isSubscribe) {
      // /meitu_ai/* khác, /common/*, /promotion/*, /go/*...: TUYỆT ĐỐI pass-through.
      $done({});
      return;
    }

    var touched = 0;
    if (isObj(obj.meta)) {
      if (obj.meta.code !== undefined && Number(obj.meta.code) !== 0) {
        obj.meta.code = typeof obj.meta.code === "number" ? 0 : "0";
        touched++;
      }
      if (obj.meta.error) { obj.meta.error = ""; touched++; }
    }
    if (obj.error_code !== undefined && Number(obj.error_code) !== 0) { obj.error_code = 0; touched++; }
    if (obj.errorCode !== undefined && Number(obj.errorCode) !== 0) { obj.errorCode = 0; touched++; }

    var info = vesdkRespInfo(obj);
    var resp = info.resp;
    var changed = applySubscribePatch(resp, path);

    if (changed > 0) {
      // Server báo lỗi nhưng ta đã dựng response thành công -> đưa envelope về OK.
      if (isObj(obj.meta)) {
        if (obj.meta.code !== undefined) obj.meta.code = typeof obj.meta.code === "number" ? 0 : "0";
        obj.meta.error = "";
        if (obj.meta.msg !== undefined) obj.meta.msg = "";
      }
      if (obj.error_code !== undefined) obj.error_code = 0;
      if (obj.errorCode !== undefined) obj.errorCode = 0;
      if (obj.code !== undefined) obj.code = typeof obj.code === "number" ? 0 : "0";
      notify("VESDK " + path + " -> đã mở quyền (subscribe)");
      emit(JSON.stringify(obj));
      return;
    }

    if (touched > 0) {
      notify("VESDK " + path + " -> chuẩn hoá meta lỗi");
      emit(JSON.stringify(obj));
      return;
    }
    notify("VESDK " + path + " -> giữ nguyên");
    $done({});
  }

  // =========================================================================
  // 3) Quota / function / số dư trên api-sub
  // =========================================================================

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
  // server trả { code, message, data: { result: boolean } } (model ConsumeData
  // trong MTSub 3.25.0 chỉ có đúng field boolean "result"). Ép code = 0,
  // data.result = true ở mọi dạng body; nếu thiếu data thì dựng { result: true }.
  function patchFunctionUser(obj) {
    if (obj.code !== undefined) obj.code = typeof obj.code === "number" ? 0 : "0";
    if (obj.error_code !== undefined) obj.error_code = typeof obj.error_code === "number" ? 0 : "0";
    if (obj.errorCode !== undefined) obj.errorCode = typeof obj.errorCode === "number" ? 0 : "0";
    if (obj.ret !== undefined) obj.ret = typeof obj.ret === "number" ? 0 : "0";
    if (obj.success !== undefined) obj.success = true;
    if (obj.result !== undefined) obj.result = true;

    var d = obj.data;
    if (typeof d === "string") {
      var t = d.replace(/^\s+/, "");
      if (t.charAt(0) === "{") {
        try { d = JSON.parse(t); } catch (err) { d = null; }
      } else {
        d = null;
      }
    }
    if (isObj(d)) {
      d.result = true;
      if (d.success !== undefined) d.success = true;
      if (d.error_code !== undefined) d.error_code = 0;
      boostQuota(d, 0);
      obj.data = d;
    } else {
      // boolean / null / mảng / chuỗi lạ: luôn trả đúng model { result: true }.
      obj.data = { result: true };
    }
    return true;
  }

  function hideProducts(node, depth) {
    if (!node || typeof node !== "object" || depth > 7) return 0;
    var changed = 0;
    if (Array.isArray(node)) {
      for (var i = 0; i < node.length; i++) changed += hideProducts(node[i], depth + 1);
      return changed;
    }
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
      } else if (kl === "red_envelope_promotion" || kl === "pop_ups_item") {
        if (v && typeof v === "object") { node[k] = null; changed++; }
      } else if (v && typeof v === "object") {
        changed += hideProducts(v, depth + 1);
      }
    }
    return changed;
  }

  function hidePrice(obj) {
    if (Array.isArray(obj.data)) {
      if (obj.data.length === 0) return 0;
      obj.data = [];
      return 1;
    }
    return hideProducts(obj, 0);
  }

  // Số dư MeiDou / ví ảo: nâng các field tiền tệ lên cao.
  var BALANCE_NUM_KEYS = {
    meidou_balance: 1, meiye_balance: 1, total_amount: 1, balance: 1,
    available_balance: 1, available_amount: 1, coin_balance: 1,
    remain_amount: 1, left_amount: 1, amount: 1, total_balance: 1, meidou: 1
  };

  function patchBalance(obj) {
    var d = obj.data;
    if (!isObj(d)) {
      d = {};
      obj.data = d;
    }
    var changed = 0;

    function rec(node, depth) {
      if (!isObj(node) || depth > 3) return;
      var ks = Object.keys(node);
      for (var i = 0; i < ks.length; i++) {
        var k = ks[i];
        var v = node[k];
        var kl = k.toLowerCase();
        if (v && typeof v === "object") { rec(v, depth + 1); continue; }
        if (BALANCE_NUM_KEYS[kl] && (typeof v === "number" || (typeof v === "string" && /^-?\d+$/.test(v)))) {
          var nv = rampInt(v, 999999);
          if (nv !== v) { node[k] = nv; changed++; }
        } else if (kl === "my_credits" && typeof v === "string" && Number(v) < 999999) {
          node[k] = "999999"; changed++;
        }
      }
    }
    rec(d, 0);

    // Nếu data chưa có field nào đúng model thì thêm bộ field chuẩn.
    var hasKnown = Object.keys(d).some(function (k) {
      var kl = k.toLowerCase();
      return kl === "meidou_balance" || kl === "meiye_balance" || kl === "total_amount" || kl === "my_credits";
    });
    if (!hasKnown) {
      d.meidou_balance = 999999;
      d.meiye_balance = 999999;
      d.total_amount = 999999;
      d.my_credits = "999999";
      changed++;
    }
    return changed;
  }

  // Các endpoint /subscribe/* mà script biết dựng lại response thành công.
  var PATCHABLE_SUBSCRIBE_RE = /(?:exclusive_func_limit_query|policy_func_limit_query|meidou_func_limit_valid|exclusive_func_limit_consume|policy_func_limit_consume|meidou_func_limit_consume|func_limit_batch_query|func_limit_batch_consume|exclusive_func_limit_rollback|policy_func_limit_rollback|func_limit|portrait_enhance_right_valid)$/;

  function main() {
    var url = ($request && $request.url) || "";
    var body = ($response && $response.body) || "";
    var path = pathOf(url);
    var host = hostOf(url);
    var isVesdk = /(^|\.)vesdk\.meitu\.com$/.test(host);
    var isApiSub = /(^|\.)api-sub(?:-backup)?\.meitu\.com$/.test(host);

    var obj = null;
    if (body && typeof body === "string") {
      var head = body.replace(/^\uFEFF/, "").replace(/^\s+/, "").charAt(0);
      if (head === "{") {
        try { obj = JSON.parse(body); } catch (err) { obj = null; }
      }
    }

    // Bản debug: báo URL + body gốc của các endpoint cổng kiểm tra.
    if (TRACE_GATE && (
      /\/meitu_ai\/(?:valid|delivery|query|query_batch|task_list|update)$/.test(path) ||
      /\/meitu_ai_task_group\//.test(path) ||
      /\/subscribe\/|func_limit|func_valid_info|meitu_ai\/valid/.test(path) ||
      /\/function\/user\/(?:check|consume)/.test(path) ||
      /vip_info|info_by_entrance/.test(path) ||
      /promotion|popup|pop_up|conversion|operation|banner|advert|\/ads?\/|guide|func_setting|body_effect|template\/body/.test(path)
    )) {
      traceGate(path, isObj(obj) ? obj : (body || "(body rỗng)"));
    }

    // Body rỗng / HTML / lỗi parse: với các endpoint đã biết cách dựng lại
    // (query/consume/func_limit của Vesdk, vip_info/info_by_entrance của api-sub)
    // vẫn trả về response thành công thay vì bỏ qua.
    if (!isObj(obj)) {
      // check/consume trả body rỗng / HTML / lỗi parse -> vẫn ép thành công.
      if (isApiSub && FUNCTION_USER_RE.test(path)) {
        notify(path + " body lỗi -> dựng { result: true }");
        emit(JSON.stringify({ code: 0, message: "", data: { result: true } }));
        return;
      }
      if (isVesdk && (PATCHABLE_SUBSCRIBE_RE.test(path) || /\/meitu_ai\/valid$/.test(path) || /\/subscribe\/func_valid_info$/.test(path))) {
        notify("VESDK " + path + " body lỗi -> dựng response thành công");
        handleVesdk({ meta: { code: 0, error: "", msg: "" }, response: null }, path);
        return;
      }
      if (isApiSub && path.indexOf("login_vip_check") < 0 &&
          (path.indexOf("vip_info") >= 0 || path.indexOf("info_by_entrance") >= 0)) {
        var fb = { code: 0, data: null };
        if (patchVipResponse(fb, path)) {
          notify(path + " body lỗi -> dựng response VIP 2036");
          emit(JSON.stringify(fb));
          return;
        }
      }
      $done({});
      return;
    }

    // 0) Vesdk (UHD/AI/MeiDou): envelope riêng { meta, response }.
    if (isVesdk) {
      handleVesdk(obj, path);
      return;
    }

    // Chỉ xử lý host MTSub; host khác đi thẳng.
    if (!isApiSub) { $done({}); return; }

    // 1) Endpoint kiểm tra / trừ lượt AI -> luôn cho qua (result = true),
    //    kể cả khi server trả code lỗi.
    if (FUNCTION_USER_RE.test(path)) {
      patchFunctionUser(obj);
      notify(path + " -> AI quota: result=true");
      emit(JSON.stringify(obj));
      return;
    }

    // 2) VIP / hồ sơ / info_by_entrance: xử lý TRƯỚC khi kiểm tra code để
    //    không bị bỏ qua khi server trả code lỗi.
    var isLoginCheck = path.indexOf("login_vip_check") >= 0;
    var isVipInfo = !isLoginCheck && (path.indexOf("vip_info") >= 0 || path.indexOf("info_by_entrance") >= 0);
    if (isVipInfo) {
      if (patchVipResponse(obj, path)) {
        notify(path + " -> đã mở VIP, hạn " + new Date(EXPIRY_MS).toISOString());
        emit(JSON.stringify(obj));
        return;
      }
    }

    // 2b) Nếu app gọi /subscribe/* trên api-sub (ít gặp) -> xử lý như Vesdk.
    if (path.indexOf("/subscribe/") >= 0) {
      var subResp;
      if (isObj(obj.data)) subResp = obj.data;
      else if (isObj(obj.response)) subResp = obj.response;
      else if (isObj(obj) && !("code" in obj)) subResp = obj;
      else { subResp = {}; obj.data = subResp; }
      var subChanged = applySubscribePatch(subResp, path);
      if (subChanged > 0) {
        if (obj.code !== undefined) obj.code = typeof obj.code === "number" ? 0 : "0";
        if (isObj(obj.meta)) {
          if (obj.meta.code !== undefined) obj.meta.code = typeof obj.meta.code === "number" ? 0 : "0";
          obj.meta.error = "";
        }
        notify(path + " -> subscribe (api-sub)");
        emit(JSON.stringify(obj));
        return;
      }
      if (obj.code !== undefined && Number(obj.code) !== 0) { $done({}); return; }
    }

    // 3) Các endpoint còn lại: code != 0 -> để app xử lý bình thường.
    if (obj.code !== undefined && Number(obj.code) !== 0) {
      notify(path + " code=" + obj.code + " -> bỏ qua");
      $done({});
      return;
    }

    // 4) Strategy free: tăng quota trong function_list.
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

    // 5) Số dư MeiDou / ví ảo.
    if (path.indexOf("/meidou/account/balance") >= 0 || path.indexOf("/virtual/account/balance") >= 0) {
      var bal = patchBalance(obj);
      if (bal > 0) {
        notify(path + " -> tăng số dư (" + bal + ")");
        emit(JSON.stringify(obj));
        return;
      }
      $done({});
      return;
    }

    // 6) Ẩn danh sách gói/giá (chỉ bản NoPrice; bản Full bỏ qua).
    if (HIDE_PRODUCTS && PRODUCT_PATH_RE.test(path)) {
      var hidden = hidePrice(obj);
      if (!hidden) { $done({}); return; }
      notify(path + " -> đã ẩn danh sách gói/giá");
      emit(JSON.stringify(obj));
      return;
    }

    // 7) URL khác: chỉ tăng quota trên URL liên quan AI/task/function/meidou.
    if (AI_QUOTA_PATH_RE.test(path)) {
      var qc = boostQuota(obj, 0);
      if (qc > 0) {
        notify(path + " -> tăng quota (" + qc + ")");
        emit(JSON.stringify(obj));
        return;
      }
    }
    $done({});
  }

  try { main(); } catch (err) {
    notify("Lỗi script: " + (err && err.message ? err.message : String(err)));
    $done({});
  }
})();
