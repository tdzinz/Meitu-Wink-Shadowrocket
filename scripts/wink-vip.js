// Repackaged by tdzinz for the Meitu-Wink-Shadowrocket module repo.
// Source: https://github.com/K4Z3X0R/NguyenNgocAnhTu (Module/js/Wink.js, updated 2026-07-21).
// Original script: Hausd0rff (2023). For personal/educational use.
/******************************
 * @name: Wink Forever VIP (Original script by Hausd0rff)
 * @author: Hausd0rff / Nguyễn Ngọc Anh Tú (z3rokaze)
 * @homepage: https://github.com/K4Z3X0R/NguyenNgocAnhTu
 * @date: 2026-07-21
 *******************************/

(function () {
var body = ($response && $response.body) || null;
if (!body) {
    $done({});
} else {
    try {
        var obj = JSON.parse(body);
        if (!obj || typeof obj !== "object" || Array.isArray(obj)) { $done({}); return; }

        // Code gốc giải mã từ script Hausd0rff (2023-05-30)
        obj.data = {
            "active_sub_type": 2,
            "account_type": 1,
            "sub_type_name": "续期",
            "active_sub_order_id": "7069961436604422668",
            "trial_period_invalid_time": "",
            "current_order_invalid_time": "32495529599000",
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
                "gid": "1230010086"
            },
            "invalid_time": "3249550800000",
            "sub_type": 2,
            "period_type": 1,
            "contract_status": 1
        };

        obj.is_vip = true;
        obj.use_vip = true;

        // Rebuild response headers safely: the body is now plain JSON, so stale
        // framing/encoding headers from the original (possibly gzipped) response
        // must be dropped or the client can fail with a network error.
        var out = { body: JSON.stringify(obj) };
        try {
          if (typeof $response !== "undefined" && $response && $response.headers) {
            var h = Object.assign({}, $response.headers);
            Object.keys(h).forEach(function (k) {
              var lk = k.toLowerCase();
              if (lk === "content-length" || lk === "content-encoding" ||
                  lk === "transfer-encoding" || lk === "connection" ||
                  lk === "etag" || lk === "if-none-match") {
                delete h[k];
              }
            });
            h["Cache-Control"] = "no-store, no-cache, must-revalidate";
            h["Pragma"] = "no-cache";
            out.headers = h;
          }
        } catch (e) {}
        $done(out);
    } catch (e) {
        $done({});
    }
}
})();
