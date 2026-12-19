// Repackaged by tdzinz for the Meitu-Wink-Shadowrocket module repo.
// Based on method 2026 (K4Z3X0R/NguyenNgocAnhTu, 2026-05-09) + multi-endpoint
// field map from chxm1023 / Wizardp007 / R-Store / Yu9191 / BOBOLAOSHIV587.
// v2.7 (2026-12-19): removed api.posters.meitu.com from MITM/host allowlist.
// On iOS it triggers TrustKit pinning and the "Dường như có vấn đề với kết
// nối internet" error. Connectivity host set is now the v2.4-proven pair:
// h5.xiuxiu.meitu.com + api.xiuxiu.meitu.com (api-sub is also excluded).
// v2.6 Export ad-gate fix is kept: strip free_type 4/5 from VipConfigBean
// free_rights_detail (prompt/query, free_share, free_use, free_ad_video),
// disable free_ad_status/refresh_vip_status, neutralize free_info/free_popup,
// and force vip_show.json success (ret/error_code=0, is_valid_user=1,
// vip_type=101, vip_block_ad=1) so XXVipUtil.B0() is true.
// Unknown endpoints and unknown JSON pass through untouched.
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
var VIP_END_MS = 1924991999000;        // milliseconds (numeric)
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

function applyGenericVip(data) {
    if (!isObj(data)) return false;
    data.is_vip = true;
    data.is_svip = true;
    data.use_vip = true;
    data.vip_status = 1;
    data.is_expire = 0;
    data.expire_days = 9999;
    data.have_valid_contract = true;
    data.in_trial_period = false;
    data.in_grace_period = false;
    data.limit_type = 0;
    data.vip_type = (typeof data.vip_type === "string") ? "svip" : 101;
    // Keep the time format the endpoint already uses: string ms vs numeric.
    ["valid_time", "invalid_time", "in_valid_time", "expire_time",
     "vip_end_time", "expiry", "trial_period_invalid_time",
     "current_order_invalid_time"].forEach(function (k) {
        if (!(k in data)) return;
        if (typeof data[k] === "string") data[k] = VIP_END_STR;
        else if (typeof data[k] === "number") {
            data[k] = (data[k] > 100000000000) ? VIP_END_MS : VIP_END;
        }
    });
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

function ensureData(objc) {
    if (!isObj(objc.data)) objc.data = {};
    return objc.data;
}

function cleanupSuccessCodes(objc) {
    if (typeof objc.code === "number" && objc.code !== 0) objc.code = 0;
    if (typeof objc.success === "boolean") objc.success = true;
    if (typeof objc.message === "string" && /fail|error/i.test(objc.message)) objc.message = "success";
}

function markVipSuccess(objc) {
    if (!isObj(objc)) return;
    // com.meitu.vip.resp.base.XXJsonResp: jr40.a() accepts ret/error_code
    // 0 or 9876543210 and rejects any other value.
    objc.ret = 0;
    objc.error_code = 0;
    if ("error" in objc) objc.error = "";
    if ("msg" in objc) objc.msg = "";
    if (isObj(objc.meta)) {
        if (typeof objc.meta.code === "number" && objc.meta.code !== 0) objc.meta.code = 0;
        if (typeof objc.meta.message === "string" && /fail|error/i.test(objc.meta.message)) objc.meta.message = "success";
    }
    cleanupSuccessCodes(objc);
}

function stripAdGateRights(map) {
    if (!isObj(map)) return {};
    Object.keys(map).forEach(function (key) {
        var bean = map[key];
        if (!isObj(bean)) return;
        var freeType = Number(bean.free_type);
        if (freeType === 4 || freeType === 5) delete map[key];
    });
    return map;
}

function sanitizeVipConfigData(data) {
    if (!isObj(data)) data = {};
    // FreeRightsBean.free_type: 4 = rewarded-ad gate on Save/Export,
    // 5 = new ad-free type. Keep all other free-rights entries untouched.
    data.free_rights_detail = stripAdGateRights(data.free_rights_detail);
    // VipConfigBean.needPrefetchRewardAd()/needRefreshVipStatus() read these.
    data.free_ad_status = 0;
    data.refresh_vip_status = 0;
    if ("need_popup_function_ids" in data) data.need_popup_function_ids = [];
    return data;
}

function sanitizeFreeInfoData(data) {
    if (!isObj(data)) data = {};
    if (!isObj(data.function_info)) {
        data.function_info = {};
    } else {
        Object.keys(data.function_info).forEach(function (key) {
            var info = data.function_info[key];
            if (!isObj(info)) return;
            if ("left_ad_count" in info) info.left_ad_count = 0;
            if ("limit_free_count" in info) info.limit_free_count = 0;
            if ("function_count" in info) info.function_count = 0;
            if ("right_count" in info) info.right_count = 0;
            if ("show_popup" in info) info.show_popup = false;
        });
    }
    return data;
}

function sanitizeFreePopData(data) {
    if (!isObj(data)) data = {};
    if (Array.isArray(data.free_info)) {
        data.free_info = data.free_info.filter(function (item) {
            if (!isObj(item)) return true;
            var freeType = Number(item.free_type);
            return freeType !== 4 && freeType !== 5;
        });
    }
    return data;
}

function classify(path) {
    if (path.indexOf("/users/show_current.json") !== -1) return "show_current";
    if (path.indexOf("/vip/prompt/query.json") !== -1) return "prompt";
    if (path.indexOf("/vip/prompt/free_share.json") !== -1 ||
        path.indexOf("/vip/prompt/free_use.json") !== -1 ||
        path.indexOf("/vip/prompt/free_ad_video.json") !== -1) return "vip_config";
    if (path.indexOf("/vip/rights/free_info.json") !== -1) return "free_info";
    if (path.indexOf("/vip/func_free_use_popup.json") !== -1) return "free_popup";
    if (path.indexOf("/vip/vip_show.json") !== -1) return "vip_show";
    if (path.indexOf("/vip/new_sub_detail.json") !== -1 ||
        path.indexOf("/vip/sub_detail.json") !== -1) return "sub_detail";
    if (path.indexOf("/vip/vip_navigation.json") !== -1) return "nav";
    if (path.indexOf("/center/user_info") !== -1) return "center_info";
    if (path.indexOf("/user/info_by_entrance") !== -1) return "entrance";
    if (path.indexOf("/center/user_rights_consume") !== -1) return "rights_consume";
    if (path.indexOf("/center/user_rights") !== -1) return "rights";
    if (path.indexOf("/user/vip_info_by_group") !== -1) return "group";
    if (path.indexOf("/user/show.json") !== -1) return "user_show";
    if (path.indexOf("/function/user/consume") !== -1 ||
        path.indexOf("/virtual/account/record/consume") !== -1) return "function_consume";
    if (path.indexOf("/function/user/check") !== -1 ||
        path.indexOf("/function/strategy/free") !== -1 ||
        path.indexOf("/entrance/products_by_function") !== -1) return "free_quota";
    if (path.indexOf("/transaction/permission_check") !== -1) return "permission";
    if (path.indexOf("/user/vip_info") !== -1 ||
        path.indexOf("/user/login_vip_check") !== -1 ||
        path.indexOf("/user/login_limit_check") !== -1) return "generic_vip";
    if (path.indexOf("/user/rights_package") !== -1) return "rights_package";
    if (path.indexOf("/subscribe/") !== -1) return "subscribe_limit";
    return "";
}

try {
    var url = ($request && $request.url) || "";
    if (!url) { pass(); return; }

    // Only touch the hosts that this module MITMs. api-sub.meitu.com and
    // api.posters.meitu.com are intentionally excluded because of TrustKit
    // pinning on iOS (they cause "Dường như có vấn đề với kết nối internet").
    var cleanUrl = url.split("#")[0].split("?")[0];
    var afterScheme = cleanUrl.split("://")[1] || "";
    var slashIdx = afterScheme.indexOf("/");
    var host = (slashIdx === -1 ? afterScheme : afterScheme.slice(0, slashIdx)).toLowerCase();
    var path = (slashIdx === -1 ? "/" : afterScheme.slice(slashIdx)).toLowerCase();
    var hostOk = host === "h5.xiuxiu.meitu.com" ||
                 host === "api.xiuxiu.meitu.com";
    if (!hostOk) { pass(); return; }

    var kind = classify(path);
    if (!kind) { pass(); return; }

    var rawBody = ($response && $response.body) || "";
    if (typeof rawBody !== "string" || !rawBody) { pass(); return; }
    rawBody = rawBody.replace(/^\uFEFF/, "");

    var objc;
    try { objc = JSON.parse(rawBody); } catch (e) { pass(); return; }
    if (!isObj(objc)) { pass(); return; }

    var changed = false;

    if (kind === "show_current") {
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
    } else if (kind === "prompt") {
        var pdata = sanitizeVipConfigData(objc.data);
        objc.data = pdata;
        if (!pdata.home_btn_prompt) pdata.home_btn_prompt = "\u7acb\u5373\u7eed\u8d39";
        pdata.if_transfer = 0;
        if (!pdata.pay_interval) pdata.pay_interval = 3000;
        if (!pdata.home_prompt) pdata.home_prompt = "SVIP\u6709\u6548\u671f\u81f3" + VIP_END_DATE;
        if (!pdata.svip_bubble_text) pdata.svip_bubble_text = "\u7c89\u94bbSVIP\u6709\u6548\u671f\u81f3" + VIP_END_DATE;
        if (!pdata.request_time) pdata.request_time = 1666666666666;
        markVipSuccess(objc);
        changed = true;
    } else if (kind === "vip_config") {
        objc.data = sanitizeVipConfigData(objc.data);
        markVipSuccess(objc);
        changed = true;
    } else if (kind === "free_info") {
        objc.data = sanitizeFreeInfoData(objc.data);
        markVipSuccess(objc);
        changed = true;
    } else if (kind === "free_popup") {
        objc.data = sanitizeFreePopData(objc.data);
        markVipSuccess(objc);
        changed = true;
    } else if (kind === "vip_show") {
        if (!isObj(objc.data)) objc.data = {};
        merge(objc.data, makeVipShow());
        objc.data.vip_block_ad = 1;
        objc.data.is_valid_user = 1;
        applyCommonVip(objc.data);
        markVipSuccess(objc);
        changed = true;
    } else if (kind === "sub_detail") {
        if (isObj(objc.data)) {
            var sdata = objc.data;
            if (!isObj(sdata.vip_sign_info)) sdata.vip_sign_info = {};
            merge(sdata.vip_sign_info, {
                "sub_type": 3,
                "renew_status": 1,
                "show_auto_renew": 0,
                "next_withhold_amount": 0,
                "withhold_currency_symbol": "\u00a5",
                "next_withhold_date": VIP_END_DATE,
                "pay_channel": "Apple",
                "do_pop_up": false
            });
            sdata.vip_power_num = 999999;
            sdata.new_power_num = 999999;
            sdata.welfare_center_num = 999999;
            sdata.exchange_vip = 0;
            sdata.platform = 2;
            sdata.renew = 0;
            sdata.is_new_vipsub = 0;
            sdata.s = 1;
            sdata.expire_days = 9999;
            sdata.sub_type = 3;
            sdata.old_vip_type = 4;
            sdata.valid_time = VIP_END;
            sdata.invalid_time = VIP_END;
            sdata.in_valid_time = VIP_END;
            sdata.is_expire = 0;
            if (!sdata.rights_page_vip_btn_title) sdata.rights_page_vip_btn_title = "\u5df2\u5f00\u901a";
            if (!sdata.rights_page_svip_btn_title) sdata.rights_page_svip_btn_title = "\u5df2\u5f00\u901a";
            if (!isObj(sdata.hbp_vip)) sdata.hbp_vip = {};
            merge(sdata.hbp_vip, { "sub_type": 3, "valid_time": VIP_END, "renew": 0, "expire_days": 9999, "is_expire": 0, "in_valid_time": VIP_END, "s": 0 });
            if (!isObj(sdata.xx_vip)) sdata.xx_vip = {};
            merge(sdata.xx_vip, { "sub_type": 3, "valid_time": VIP_END, "renew": 0, "expire_days": 9999, "is_expire": 0, "in_valid_time": VIP_END, "s": 0 });
            sdata.sub_biz_type = 1;
            sdata.vip_type = 101;
            applyCommonVip(sdata);
            changed = true;
        }
    } else if (kind === "nav") {
        if (isObj(objc.data)) {
            var ndata = objc.data;
            ndata.vip_type = 101;
            ndata.display_vip_time = 1;
            ndata.display_vip_type = 2;
            if (!isObj(ndata.hbp_vip)) ndata.hbp_vip = {};
            merge(ndata.hbp_vip, makeVipNav());
            if (!isObj(ndata.xx_vip)) ndata.xx_vip = {};
            merge(ndata.xx_vip, makeVipNav());
            applyCommonVip(ndata);
            changed = true;
        }
    } else if (kind === "center_info") {
        if (isObj(objc.data)) {
            var cdata = objc.data;
            cdata.vip_end_time = VIP_END;
            cdata.invalid_time = VIP_END;
            cdata.valid_time = VIP_END;
            ensureVipInfo(cdata, makeVip);
            cdata.is_vip = true;
            applyCommonVip(cdata);
            changed = true;
        }
    } else if (kind === "entrance") {
        if (isObj(objc.data)) {
            var edata = objc.data;
            ensureVipInfo(edata, makeVipInfo);
            edata.account_type = 1;
            if (!edata.account_id) edata.account_id = "6666666666";
            addRight(edata, {
                "show_tips": "\u5269\u4f59 9999999 \u6b21",
                "commodity_unit": "2",
                "link_words": "9999999 \u6b21",
                "commodity_id": "shejishi.cutout",
                "commodity_count": 9999999
            });
            applyCommonVip(edata);
            changed = true;
        }
    } else if (kind === "user_show") {
        if (isObj(objc.data)) {
            var udata = objc.data;
            udata.vip_type = 101;
            if (!udata.vip_icon) udata.vip_icon = VIP_ICON;
            udata.is_vip = true;
            ensureVipInfo(udata, makeVip);
            applyCommonVip(udata);
            changed = true;
        }
    } else if (kind === "rights_consume") {
        var rcdata = ensureData(objc);
        rcdata.consume_result = true;
        rcdata.consume_status = 1;
        rcdata.status = 1;
        cleanupSuccessCodes(objc);
        changed = true;
    } else if (kind === "rights") {
        var rdata = ensureData(objc);
        if (!isObj(rdata.cutout)) rdata.cutout = {};
        rdata.cutout.num_left = 9999999;
        changed = true;
    } else if (kind === "group") {
        if (!isObj(objc.data)) {
            objc.data = makeVipInfo();
            applyGenericVip(objc.data);
            changed = true;
        } else {
            var gdata = objc.data;
            var membership = gdata.membership;
            var isWink = isObj(membership) && (
                String(membership.gid || "") === "1230010086" ||
                (typeof membership.display_name === "string" && membership.display_name.indexOf("Wink") !== -1)
            );
            if (!isWink) {
                merge(gdata, makeVipInfo());
                applyGenericVip(gdata);
                changed = true;
            }
        }
    } else if (kind === "function_consume") {
        var fcdata = ensureData(objc);
        fcdata.consume_status = 1;
        fcdata.consume_result = true;
        fcdata.status = 1;
        cleanupSuccessCodes(objc);
        changed = true;
    } else if (kind === "free_quota") {
        var fqdata = ensureData(objc);
        fqdata.is_free = true;
        fqdata.free_count = 9999;
        fqdata.free_num = 9999;
        fqdata.total_num = 9999;
        fqdata.left_num = 9999;
        fqdata.limit_flag = 0;
        fqdata.limit_type = 0;
        fqdata.use_num = 0;
        fqdata.can_share = 1;
        fqdata.preview_flag = 0;
        cleanupSuccessCodes(objc);
        changed = true;
    } else if (kind === "permission") {
        var pmdata = ensureData(objc);
        pmdata.has_permission = true;
        pmdata.allowed = true;
        pmdata.can_use = true;
        pmdata.permission = true;
        pmdata.is_free = true;
        applyGenericVip(pmdata);
        cleanupSuccessCodes(objc);
        changed = true;
    } else if (kind === "generic_vip") {
        var gvdata = ensureData(objc);
        applyGenericVip(gvdata);
        cleanupSuccessCodes(objc);
        changed = true;
    } else if (kind === "rights_package") {
        var rpdata = ensureData(objc);
        if (!isObj(rpdata.rights_package)) rpdata.rights_package = {};
        merge(rpdata.rights_package, {
            "in_use": 1,
            "photo_free_total": 9999,
            "photo_free_used": 0,
            "photo_free_left": 9999,
            "duration_free_total": 999999,
            "duration_free_used": 0,
            "duration_free_left": 999999,
            "valid_days": 9999,
            "remaining_days": 9999
        });
        changed = true;
    } else if (kind === "subscribe_limit") {
        if (isObj(objc.response)) {
            var sresp = objc.response;
            if (Array.isArray(sresp.items)) {
                sresp.items.forEach(function (it) {
                    if (!isObj(it)) return;
                    it.limit_flag = 0;
                    it.total_num = 9999;
                    it.free_num = 9999;
                    it.limit_type = 0;
                    it.use_num = 0;
                    it.can_share = 1;
                    it.preview_flag = 0;
                });
            } else {
                sresp.limit_flag = 0;
                sresp.total_num = 9999;
                sresp.free_num = 9999;
                sresp.limit_type = 0;
                sresp.use_num = 0;
                sresp.can_share = 1;
                sresp.preview_flag = 0;
            }
            if (isObj(objc.meta)) objc.meta.code = 0;
            changed = true;
        } else if (isObj(objc.data)) {
            objc.data.limit_flag = 0;
            objc.data.total_num = 9999;
            objc.data.free_num = 9999;
            objc.data.limit_type = 0;
            objc.data.use_num = 0;
            objc.data.can_share = 1;
            objc.data.preview_flag = 0;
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
