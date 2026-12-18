// Repackaged by tdzinz for the Meitu-Wink-Shadowrocket module repo.
// Source: https://github.com/K4Z3X0R/NguyenNgocAnhTu (Module/js/meitu.js, 2026-05-09).
// Previous community method: chxm, 小一. For personal/educational use.
/*
 * @name: Meitu XiuXiu Premium Unlock
 * @author: Nguyễn Ngọc Anh Tú (z3rokaze)
 * @homepage: https://github.com/K4Z3X0R/NguyenNgocAnhTu
 * @date: 2026-05-09
 */

(function () {
var rawBody = ($response && $response.body) || "";
var objc;
try { objc = JSON.parse(rawBody); } catch (e) {}

const vip = {
    "vip_type": "svip",
    "vip_status": 1,
    "in_trial": 0,
    "expiry": 32662137600,
    "level_info": {
        "level": 10,
        "days": 9999,
        "end_days": 9999
    },
    "is_auto_renew": true,
    "product_id": "com.meitu.xiuxiu.vip.yearly",
    "purchase_date": "2024-01-09T02:00:00Z",
    "original_purchase_date": "2024-01-09T02:00:00Z",
    "store": "apple"
};

// Rebuild response headers safely: the body is now plain JSON, so stale
// framing/encoding headers from the original (possibly gzipped) response
// must be dropped or the client can fail with a network error.
function makeOut(bodyStr) {
    var out = { body: bodyStr };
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
    return out;
}

if (!objc || typeof objc !== "object" || Array.isArray(objc)) {
    $done({});
} else if (objc.data && typeof objc.data === "object") {
    objc.data.vip_info = vip;
    objc.data.is_vip = true;
    objc.data.vip_type = "svip";
    $done(makeOut(JSON.stringify(objc)));
} else {
    objc.vip_info = vip;
    objc.is_vip = true;
    objc.vip_type = "svip";
    $done(makeOut(JSON.stringify(objc)));
}
})();
