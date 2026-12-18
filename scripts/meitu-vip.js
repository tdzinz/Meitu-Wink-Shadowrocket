// Repackaged by tdzinz for the Meitu-Wink-Shadowrocket module repo.
// Based on method 2026 (K4Z3X0R/NguyenNgocAnhTu, 2026-05-09) + multi-endpoint
// field map from chxm1023 / Wizardp007 / R-Store / Yu9191 / BOBOLAOSHIV587.
// v2.3 (2026-12-19): selective endpoint matching (unknown JSON passes through
// untouched), covers api-sub.meitu.com + api.posters.meitu.com, non-destructive
// AI permission handling, preserves Wink-flavoured vip_info_by_group responses.
// For personal/educational use.
/*
 * @name: Meitu XiuXiu Premium Unlock
 * @author: Nguyễn Ngọc Anh Tú (z3rokaze) + community
 * @homepage: https://github.com/K4Z3X0R/NguyenNgocAnhTu
 * @date: 2026-12-19
 *
 * VIP expiry simulated to 2030-12-31 23:59:59 UTC (1924991999).
 */

(function () {
var VIP_END = 1924991999;              // seconds, 2030-12-31 23:59:59 UTC
var VIP_END_STR = "1924991999000";     // milliseconds as string (as APIs expect)
var VIP_END_DATE = "2030-12-31";

function pass() { $done({}); }

function isObj(v) { return !!v && typeof v === "object" && !Array.isArray(v); }

try {
    var rawBody = ($response && $response.body) || "";
    var url = ($request && $request.url) || "";
    if (typeof rawBody !== "string" || !rawBody) { pass(); return; }
    rawBody = rawBody.replace(/^\uFEFF/, "");

    var objc;
    try { objc = JSON.parse(rawBody); } catch (e) { pass(); return; }
    if (!isObj(objc)) { pass(); return; }

    // Only touch the hosts that this module MITMs.
    var cleanUrl = url.split("#")[0].split("?")[0];
    var afterScheme = cleanUrl.split("://")[1] || "";
    var slashIdx = afterScheme.indexOf("/");
    var host = (slashIdx === -1 ? afterScheme : afterScheme.slice(0, slashIdx)).toLowerCase();
    var path = slashIdx === -1 ? "/" : afterScheme.slice(slashIdx).toLowerCase();
    var hostOk = /(^|\.)xiuxiu\.meitu\.com$/.test(host) ||
                 host === "api-sub.meitu.com" ||
                 host === "api.posters.meitu.com";
    if (!hostOk) { pass(); return; }

    function hasPath(s) { return path.indexOf(s) !== -1; }

    function makeVipInfo() {
        return {
            "active_sub_type": 2,
            "account_type": 1,
            "sub_type_name": "续期",
            "active_sub_order_id": "666666666666666666",
            "trial_period_invalid_time": VIP_END_STR,
            "current_order_invalid_time": VIP_END_STR,
            "active_order_id": "666666666666666666",
            "limit_type": 0,
            "active_sub_type_name": "续期",
            "use_vip": true,
            "have_valid_contract": true,
            "derive_type_name": "普通会员",
            "derive_type": 1,
            "in_trial_period": false,
            "is_vip": true,
            "membership": {
                "id": "7",
                "display_name": "粉钻SVIP",
                "level": 2,
                "level_name": "高级会员"
            },
            "active_promotion_status_list": [2, 6],
            "sub_type": 3,
            "account_id": "6666666666",
            "invalid_time": VIP_END_STR,
            "valid_time": VIP_END_STR,
            "active_product_id": "0",
            "active_promotion_status": 2,
            "show_renew_flag": true
        };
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

    function makeVipShow() {
        return {
            "id": "666666666666666666",
            "id_str": "666666666666666666",
            "valid_time": VIP_END,
            "in_valid_time": VIP_END,
            "uid": 1666666666,
            "sub_type": 3,
            "expire_days": 9999,
            "screen_name": "",
            "avatar_url": "",
            "gid": 1234567890,
            "s": 1,
            "vip_type": 101,
            "platform": 2,
            "sub_name": "包年",
            "renew": 2,
            "is_valid_user": 1,
            "create_time": 1666666666,
            "sub_biz_type": 1,
            "is_expire": 0
        };
    }

    function makeVipNav() {
        return {
            "id": "666666666666666666",
            "id_str": "666666666666666666",
            "valid_time": VIP_END,
            "in_valid_time": VIP_END,
            "uid": 1666666666,
            "sub_type": 3,
            "sub_biz_type": 1,
            "avatar_url": "",
            "is_expire": 0,
            "expire_days": 9999,
            "gid": 1234567890,
            "vip_type": 101,
            "platform": 2,
            "sub_name": "包年",
            "renew": 2,
            "s": 0,
            "is_valid_user": 1,
            "create_time": 1666666666,
            "screen_name": ""
        };
    }

    // api-sub.meitu.com/v2/user/vip_info_by_group is shared with Wink. If the
    // Wink module already rewrote this response (or the caller is Wink), leave
    // it alone so the two modules can stay enabled together.
    function isWinkFlavoured(o) {
        var d = o && o.data;
        if (!isObj(d) || !isObj(d.membership)) return false;
        var m = d.membership;
        return /wink/i.test(String(m.display_name || "")) ||
               String(m.gid || "") === "1230010086";
    }

    var changed = false;

    if (hasPath("/users/show_current.json")) {
        if (isObj(objc.response) && isObj(objc.response.user)) {
            objc.response.user.vip = {
                "xiuxiu_vip": 1,
                "list": [
                    {
                        "app_id": 18,
                        "icon": "https://account.meitu.com/static/image/svip.png",
                        "status": 1
                    }
                ]
            };
            changed = true;
        }
    } else if (hasPath("/vip/prompt/query.json")) {
        objc.data = {
            "home_btn_prompt": "立即查看",
            "if_transfer": 0,
            "pay_interval": 3000,
            "beautify_prompt": "",
            "home_prompt": "会员有效期至" + VIP_END_DATE,
            "svip_bubble_text": "粉钻SVIP：有效期至" + VIP_END_DATE,
            "beautify_btn_prompt": "",
            "request_time": 1666666666666
        };
        changed = true;
    } else if (hasPath("/vip/vip_show.json")) {
        objc.data = makeVipShow();
        changed = true;
    } else if (hasPath("/vip/new_sub_detail.json")) {
        if (!isObj(objc.data)) objc.data = {};
        delete objc.data.materials;
        delete objc.data.prices;
        delete objc.data.new_version_rotograms;
        var d = objc.data;
        d.vip_sign_info = {
            "sub_type": 3,
            "renew_status": 1,
            "show_auto_renew": 0,
            "next_withhold_amount": 0,
            "withhold_currency_symbol": "¥",
            "next_withhold_date": VIP_END_DATE,
            "pay_channel": "苹果支付",
            "do_pop_up": false
        };
        d.vip_power_num = 999999;
        d.new_power_num = 999999;
        d.welfare_center_num = 999999;
        d.exchange_vip = 0;
        d.platform = 2;
        d.renew = 0;
        d.is_new_vipsub = 0;
        d.s = 1;
        d.expire_days = 9999;
        d.sub_type = 3;
        d.old_vip_type = 4;
        d.valid_time = VIP_END;
        d.invalid_time = VIP_END;
        d.in_valid_time = VIP_END;
        d.is_expire = 0;
        d.rights_page_vip_btn_title = "已解锁";
        d.rights_page_svip_btn_title = "已解锁";
        d.hbp_vip = { "sub_type": 3, "valid_time": VIP_END, "renew": 0, "expire_days": 9999, "is_expire": 0, "in_valid_time": VIP_END, "s": 0 };
        d.xx_vip = { "sub_type": 3, "valid_time": VIP_END, "renew": 0, "expire_days": 9999, "is_expire": 0, "in_valid_time": VIP_END, "s": 0 };
        d.sub_biz_type = 1;
        d.vip_type = 101;
        changed = true;
    } else if (hasPath("/vip/vip_navigation.json")) {
        if (!isObj(objc.data)) objc.data = {};
        delete objc.data.rights;
        delete objc.data.navigation_card_list;
        delete objc.data.config_list;
        delete objc.data.pendant;
        objc.data.vip_type = 101;
        objc.data.display_vip_time = 1;
        objc.data.display_vip_type = 2;
        objc.data.hbp_vip = makeVipNav();
        objc.data.xx_vip = makeVipNav();
        changed = true;
    } else if (hasPath("vip_info_by_group")) {
        if (!isWinkFlavoured(objc)) {
            objc.data = makeVipInfo();
            changed = true;
        }
    } else if (hasPath("/center/user_info.json")) {
        if (!isObj(objc.data)) objc.data = {};
        objc.data.vip_end_time = VIP_END;
        objc.data.invalid_time = VIP_END;
        objc.data.valid_time = VIP_END;
        objc.data.vip_info = makeVip();
        objc.data.is_vip = true;
        changed = true;
    } else if (hasPath("/user/info_by_entrance")) {
        objc.data = {
            "vip_info": makeVipInfo(),
            "account_type": 1,
            "account_id": "6666666666",
            "rights_info": [
                {
                    "show_tips": "抠图剩余张数：9999999 张 >",
                    "commodity_unit": "2",
                    "link_words": "9999999 张 >",
                    "commodity_id": "shejishi.cutout",
                    "commodity_count": 9999999
                }
            ]
        };
        changed = true;
    } else if (hasPath("/user/show.json")) {
        if (isObj(objc.data)) {
            objc.data.vip_type = 101;
            objc.data.vip_icon = "https://xximg1.meitudata.com/6948531747980333892.png";
            objc.data.follower_count = 999000;
            objc.data.fan_count = 999000;
            objc.data.be_like_count = 999000;
            objc.data.is_vip = true;
            objc.data.vip_info = makeVip();
            changed = true;
        }
    } else if (hasPath("/home/home.json")) {
        if (isObj(objc.data) && Object.prototype.hasOwnProperty.call(objc.data, "banner")) {
            delete objc.data.banner;
            changed = true;
        }
    } else if (hasPath("/center/user_rights_consume.json")) {
        if (isObj(objc.data)) {
            objc.data.consume_result = true;
            changed = true;
        }
    } else if (hasPath("/center/user_rights.json")) {
        if (isObj(objc.data)) {
            objc.data.cutout = { "num_left": 9999999 };
            changed = true;
        }
    } else if (host === "ai.xiuxiu.meitu.com" &&
               (hasPath("permission") || hasPath("ai_graffiti"))) {
        // Only the AI permission endpoint; never rewrite arbitrary AI JSON.
        // Server-side credits may still be required for actual generation.
        if (isObj(objc.data)) {
            objc.data.is_vip = true;
            objc.data.is_svip = true;
            objc.data.vip_type = "svip";
            objc.data.allowed = true;
            objc.data.has_permission = true;
            objc.data.can_use = true;
            objc.data.permission = true;
            objc.data.remain_count = 9999999;
            objc.data.remain_times = 9999999;
            objc.data.count = 9999999;
            objc.data.quota = 9999999;
            objc.data.vip_info = makeVip();
            changed = true;
        }
    }

    if (!changed) { pass(); return; }

    // Rebuild response headers safely: body is plain JSON now, so stale framing
    // headers from the original (possibly compressed) response must be dropped.
    var out = { body: JSON.stringify(objc) };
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
    pass();
}
})();
