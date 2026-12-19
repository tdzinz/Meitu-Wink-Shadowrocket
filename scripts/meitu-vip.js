// Repackaged by tdzinz for the Meitu-Wink-Shadowrocket module repo.
// Based on method 2026 (K4Z3X0R/NguyenNgocAnhTu, 2026-05-09) + multi-endpoint
// field map from chxm1023 / Wizardp007 / R-Store / Yu9191 / BOBOLAOSHIV587.
// v2.8 (2026-12-19): safe rebuild on top of v2.4 (which had stable network on
// iOS). Chinese community scripts (chxm1023/R-Store/BOBO/K4Z3X0R) only merge
// VIP fields into existing JSON; they never forge error envelopes or synthesize
// missing data. v2.6/v2.7's aggressive markVipSuccess/data synthesis is removed.
// Minimal Export ad-gate fix kept:
//   - prompt/query.json: drop free_rights_detail entries with free_type 4/5
//     (VipConfigBean.free_rights_detail -> XXVipUtil.p1 AdFreeOnSave gate).
//   - vip_show.json: add vip_block_ad=1 (plus existing is_valid_user=1,
//     vip_type=101).
// Hosts remain h5.xiuxiu.meitu.com + api.xiuxiu.meitu.com only. Unknown
// endpoints/JSON pass through untouched.
// For personal/educational use.
/*
 * @name: Meitu XiuXiu Premium Unlock
 * @author: Nguyen Ngoc Anh Tu (z3rokaze) + community
 * @homepage: https://github.com/K4Z3X0R/NguyenNgocAnhTu
 * @date: 2026-12-19
 *
 * VIP expiry simulated to 2030-12-31 23:59:59 UTC (1924991999).
 */

(function () {
var VIP_END = 1924991999;              // seconds, 2030-12-31 23:59:59 UTC
var VIP_END_STR = "1924991999000";     // milliseconds as string (as APIs expect)
var VIP_END_DATE = "2030-12-31";
var VIP_ICON = "https://xximg1.meitudata.com/6948531747980333892.png";

function pass() { $done({}); }

function isObj(v) { return !!v && typeof v === "object" && !Array.isArray(v); }

function merge(dst, src) {
    if (!isObj(dst)) return src;
    Object.keys(src).forEach(function (k) {
        if (isObj(src[k]) && isObj(dst[k])) merge(dst[k], src[k]);
        else dst[k] = src[k];
    });
    return dst;
}

function makeVip() {
    return {
        "vip_type": "svip",
        "vip_status": 1,
        "in_trial": 0,
        "expiry": VIP_END,
        "expire_time": VIP_END,
        "expire_days": 9999,
        "is_vip": true,
        "is_svip": true,
        "is_expire": 0,
        "is_valid_user": 1,
        "valid_time": VIP_END,
        "in_valid_time": VIP_END,
        "invalid_time": VIP_END,
        "level_info": { "level": 10, "days": 9999, "end_days": 9999 },
        "is_auto_renew": false,
        "product_id": "com.meitu.xiuxiu.vip.yearly",
        "purchase_date": "2024-01-09T02:00:00Z",
        "original_purchase_date": "2024-01-09T02:00:00Z",
        "store": "apple"
    };
}

function makeVipInfo() {
    return {
        "active_sub_type": 2,
        "account_type": 1,
        "sub_type_name": "\u7eed\u671f",
        "active_sub_order_id": "666666666666666666",
        "trial_period_invalid_time": VIP_END_STR,
        "current_order_invalid_time": VIP_END_STR,
        "active_order_id": "666666666666666666",
        "limit_type": 0,
        "active_sub_type_name": "\u7eed\u671f",
        "use_vip": true,
        "have_valid_contract": true,
        "derive_type_name": "\u666e\u901a\u4f1a\u5458",
        "derive_type": 1,
        "in_trial_period": false,
        "is_vip": true,
        "is_svip": true,
        "vip_type": "svip",
        "membership": {
            "id": "7",
            "display_name": "\u7c89\u94bbSVIP",
            "level": 2,
            "level_name": "SVIP"
        },
        "active_promotion_status_list": [2, 6],
        "sub_type": 3,
        "invalid_time": VIP_END_STR,
        "valid_time": VIP_END_STR,
        "active_product_id": "0",
        "active_promotion_status": 2,
        "show_renew_flag": true
    };
}

function makeVipShow() {
    return {
        "valid_time": VIP_END,
        "in_valid_time": VIP_END,
        "invalid_time": VIP_END,
        "sub_type": 3,
        "expire_days": 9999,
        "s": 1,
        "vip_type": 101,
        "platform": 2,
        "sub_name": "SVIP",
        "renew": 2,
        "is_valid_user": 1,
        "vip_block_ad": 1,
        "sub_biz_type": 1,
        "is_expire": 0
    };
}

function makeVipNav() {
    return {
        "valid_time": VIP_END,
        "in_valid_time": VIP_END,
        "invalid_time": VIP_END,
        "sub_type": 3,
        "sub_biz_type": 1,
        "is_expire": 0,
        "expire_days": 9999,
        "vip_type": 101,
        "platform": 2,
        "sub_name": "SVIP",
        "renew": 2,
        "s": 0,
        "is_valid_user": 1
    };
}

function applyCommonVip(data) {
    if (!isObj(data)) return false;
    data.is_vip = true;
    data.is_svip = true;
    data.vip_status = 1;
    data.is_expire = 0;
    data.expire_days = 9999;
    data.valid_time = VIP_END;
    data.in_valid_time = VIP_END;
    data.invalid_time = VIP_END;
    data.have_valid_contract = true;
    data.in_trial_period = false;
    return true;
}

function ensureVipInfo(data, factory) {
    if (!isObj(data.vip_info)) data.vip_info = factory();
    else merge(data.vip_info, factory());
}

function addRight(data, right) {
    if (!Array.isArray(data.rights_info)) data.rights_info = [];
    var exists = false;
    for (var i = 0; i < data.rights_info.length; i++) {
        var item = data.rights_info[i];
        if (isObj(item) && item.commodity_id === right.commodity_id) { exists = true; break; }
    }
    if (!exists) data.rights_info.push(right);
}

function stripAdGateRights(map) {
    if (!isObj(map)) return;
    Object.keys(map).forEach(function (key) {
        var bean = map[key];
        if (!isObj(bean)) return;
        var freeType = Number(bean.free_type);
        if (freeType === 4 || freeType === 5) delete map[key];
    });
}

try {
    var rawBody = ($response && $response.body) || "";
    var url = ($request && $request.url) || "";
    if (typeof rawBody !== "string" || !rawBody) { pass(); return; }
    rawBody = rawBody.replace(/^\uFEFF/, "");

    var objc;
    try { objc = JSON.parse(rawBody); } catch (e) { pass(); return; }
    if (!isObj(objc)) { pass(); return; }

    // Only touch the hosts that this module MITMs. api-sub.meitu.com and the
    // AI/poster hosts are intentionally excluded (pinning / unrelated app).
    var cleanUrl = url.split("#")[0].split("?")[0];
    var afterScheme = cleanUrl.split("://")[1] || "";
    var slashIdx = afterScheme.indexOf("/");
    var host = (slashIdx === -1 ? afterScheme : afterScheme.slice(0, slashIdx)).toLowerCase();
    var path = slashIdx === -1 ? "/" : afterScheme.slice(slashIdx).toLowerCase();
    var hostOk = host === "h5.xiuxiu.meitu.com" || host === "api.xiuxiu.meitu.com";
    if (!hostOk) { pass(); return; }

    function hasPath(s) { return path.indexOf(s) !== -1; }

    var data = isObj(objc.data) ? objc.data : null;
    var changed = false;

    if (hasPath("/users/show_current.json")) {
        var user = objc.response && objc.response.user;
        if (isObj(user)) {
            if (!isObj(user.vip)) user.vip = {};
            user.vip.xiuxiu_vip = 1;
            if (!Array.isArray(user.vip.list)) user.vip.list = [];
            var hasIcon = false;
            for (var i = 0; i < user.vip.list.length; i++) {
                var entry = user.vip.list[i];
                if (isObj(entry) && Number(entry.app_id) === 18) { hasIcon = true; break; }
            }
            if (!hasIcon) {
                user.vip.list.push({ "app_id": 18, "icon": VIP_ICON, "status": 1 });
            }
            changed = true;
        }
    } else if (hasPath("/vip/prompt/query.json")) {
        if (isObj(data)) {
            stripAdGateRights(data.free_rights_detail);
            if (!data.home_btn_prompt) data.home_btn_prompt = "\u7acb\u5373\u7eed\u8d39";
            data.if_transfer = 0;
            if (!data.pay_interval) data.pay_interval = 3000;
            if (!data.home_prompt) data.home_prompt = "SVIP\u6709\u6548\u671f\u81f3" + VIP_END_DATE;
            if (!data.svip_bubble_text) data.svip_bubble_text = "\u7c89\u94bbSVIP\u6709\u6548\u671f\u81f3" + VIP_END_DATE;
            if (!data.request_time) data.request_time = 1666666666666;
            changed = true;
        }
    } else if (hasPath("/vip/vip_show.json")) {
        if (isObj(data)) {
            merge(data, makeVipShow());
            applyCommonVip(data);
            changed = true;
        }
    } else if (hasPath("/vip/new_sub_detail.json") || hasPath("/vip/sub_detail.json")) {
        if (isObj(data)) {
            if (!isObj(data.vip_sign_info)) data.vip_sign_info = {};
            merge(data.vip_sign_info, {
                "sub_type": 3,
                "renew_status": 1,
                "show_auto_renew": 0,
                "next_withhold_amount": 0,
                "withhold_currency_symbol": "\u00a5",
                "next_withhold_date": VIP_END_DATE,
                "pay_channel": "Apple",
                "do_pop_up": false
            });
            data.vip_power_num = 999999;
            data.new_power_num = 999999;
            data.welfare_center_num = 999999;
            data.exchange_vip = 0;
            data.platform = 2;
            data.renew = 0;
            data.is_new_vipsub = 0;
            data.s = 1;
            data.expire_days = 9999;
            data.sub_type = 3;
            data.old_vip_type = 4;
            data.valid_time = VIP_END;
            data.invalid_time = VIP_END;
            data.in_valid_time = VIP_END;
            data.is_expire = 0;
            if (!data.rights_page_vip_btn_title) data.rights_page_vip_btn_title = "\u5df2\u5f00\u901a";
            if (!data.rights_page_svip_btn_title) data.rights_page_svip_btn_title = "\u5df2\u5f00\u901a";
            if (!isObj(data.hbp_vip)) data.hbp_vip = {};
            merge(data.hbp_vip, { "sub_type": 3, "valid_time": VIP_END, "renew": 0, "expire_days": 9999, "is_expire": 0, "in_valid_time": VIP_END, "s": 0 });
            if (!isObj(data.xx_vip)) data.xx_vip = {};
            merge(data.xx_vip, { "sub_type": 3, "valid_time": VIP_END, "renew": 0, "expire_days": 9999, "is_expire": 0, "in_valid_time": VIP_END, "s": 0 });
            data.sub_biz_type = 1;
            data.vip_type = 101;
            applyCommonVip(data);
            changed = true;
        }
    } else if (hasPath("/vip/vip_navigation.json")) {
        if (isObj(data)) {
            data.vip_type = 101;
            data.display_vip_time = 1;
            data.display_vip_type = 2;
            if (!isObj(data.hbp_vip)) data.hbp_vip = {};
            merge(data.hbp_vip, makeVipNav());
            if (!isObj(data.xx_vip)) data.xx_vip = {};
            merge(data.xx_vip, makeVipNav());
            applyCommonVip(data);
            changed = true;
        }
    } else if (hasPath("/center/user_info.json")) {
        if (isObj(data)) {
            data.vip_end_time = VIP_END;
            data.invalid_time = VIP_END;
            data.valid_time = VIP_END;
            ensureVipInfo(data, makeVip);
            data.is_vip = true;
            applyCommonVip(data);
            changed = true;
        }
    } else if (hasPath("/user/info_by_entrance")) {
        if (isObj(data)) {
            ensureVipInfo(data, makeVipInfo);
            data.account_type = 1;
            if (!data.account_id) data.account_id = "6666666666";
            addRight(data, {
                "show_tips": "\u5269\u4f59 9999999 \u6b21",
                "commodity_unit": "2",
                "link_words": "9999999 \u6b21",
                "commodity_id": "shejishi.cutout",
                "commodity_count": 9999999
            });
            applyCommonVip(data);
            changed = true;
        }
    } else if (hasPath("/user/show.json")) {
        if (isObj(data)) {
            data.vip_type = 101;
            if (!data.vip_icon) data.vip_icon = VIP_ICON;
            data.is_vip = true;
            ensureVipInfo(data, makeVip);
            applyCommonVip(data);
            changed = true;
        }
    } else if (hasPath("/center/user_rights_consume.json")) {
        if (isObj(data)) {
            data.consume_result = true;
            changed = true;
        }
    } else if (hasPath("/center/user_rights.json")) {
        if (isObj(data)) {
            if (!isObj(data.cutout)) data.cutout = {};
            data.cutout.num_left = 9999999;
            changed = true;
        }
    }

    if (!changed) { pass(); return; }

    // Rebuild response headers safely: body is plain JSON now, so stale framing
    // or integrity headers from the original response must be dropped.
    var out = { body: JSON.stringify(objc) };
    try {
        if (typeof $response !== "undefined" && $response && $response.headers) {
            var h = Object.assign({}, $response.headers);
            Object.keys(h).forEach(function (k) {
                var lk = k.toLowerCase();
                if (lk === "content-length" || lk === "content-encoding" ||
                    lk === "transfer-encoding" || lk === "connection" ||
                    lk === "etag" || lk === "if-none-match" ||
                    lk === "content-md5" || lk === "content-digest" ||
                    lk === "digest" || lk === "x-content-md5") {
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
    pass();
}
})();
