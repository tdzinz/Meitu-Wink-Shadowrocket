/*
 * Wink VIP - bản sao đúng dữ liệu của WinkForeverVipCrack.js (Hausd0rff / yqc007, 2023)
 * Chỉ đổi mốc hạn: invalid_time và current_order_invalid_time -> 2036-01-01 (2082758400000).
 * Pattern dùng đúng endpoint gốc: /v2/user/vip_info_by_group.json
 * Giữ nguyên kiểu dữ liệu (chuỗi) như script gốc đang được dùng trong module whatshub/yfamilys.
 */
(function () {
  "use strict";
  var body = $response && $response.body;
  if (!body) { $done({}); return; }
  try {
    var obj = JSON.parse(body);
    obj.data = {
      "active_sub_type": 2,
      "account_type": 1,
      "sub_type_name": "续期",
      "active_sub_order_id": "7069961436604422668",
      "trial_period_invalid_time": "",
      "current_order_invalid_time": "2082758400000",
      "active_order_id": "7069961436340181123",
      "limit_type": 0,
      "active_sub_type_name": "续期",
      "use_vip": true,
      "have_valid_contract": true,
      "derive_type_name": "普通会员",
      "derive_type": 1,
      "in_trial_period": false,
      "is_vip": true,
      "membership": {
        "id": "4",
        "display_name": "Wink会员",
        "level": 1,
        "level_name": "普通会员"
      },
      "active_promotion_status_list": [2],
      "sub_type": 2,
      "account_id": "1230010086",
      "invalid_time": "2082758400000",
      "valid_time": "1569664800000",
      "active_product_id": "0",
      "active_promotion_status": 2,
      "show_renew_flag": true
    };
    var out = { body: JSON.stringify(obj) };
    try {
      if ($response && $response.headers) {
        var h = {}, src = $response.headers;
        for (var k in src) if (Object.prototype.hasOwnProperty.call(src, k)) h[k] = src[k];
        var drop = { "content-length": 1, "content-encoding": 1, "transfer-encoding": 1, "connection": 1, "etag": 1, "if-none-match": 1 };
        for (var key in h) {
          if (Object.prototype.hasOwnProperty.call(h, key) && drop[String(key).toLowerCase()]) delete h[key];
        }
        h["Cache-Control"] = "no-store, no-cache, must-revalidate";
        h["Pragma"] = "no-cache";
        out.headers = h;
      }
    } catch (e) {}
    $done(out);
  } catch (e) {
    $done({});
  }
})();
