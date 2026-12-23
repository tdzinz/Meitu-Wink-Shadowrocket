(function () {
"use strict";
var EXPIRY_MS = 2082758400000;
var EXPIRE_DAYS = 3650;
var GID = "1230010086";
var ACTIVE_ORDER_ID = 7069961436340181000;
var ACTIVE_SUB_ORDER_ID = 7069961436604423000;
var PRODUCT_PATH_RE = /\/v\d+\/(?:meidou\/entrance\/products_by_biz_code|product\/(?:list|list_by_ids|list_by_third_ids)|entrance\/(?:products|products_by_biz_code|products_group|products_by_function|new\/entrance_by_biz_code|pop_ups))\.json$/;
var FUNCTION_USER_RE = /\/v\d+\/function\/user\/(check|consume)\.json$/;
var FUNCTION_FREE_RE = /\/v\d+\/function\/strategy\/free\.json$/;
var AI_QUOTA_PATH_RE = /\/function\/|meitu_ai|\/task|quota|credit|\/ai_|aigc|photo_?3d|meidou/;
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
if (out.level !== undefined) out.level = toNum(out.level, 1);
if (out.level_name !== undefined && typeof out.level_name !== "string") out.level_name = String(out.level_name);
return out;
}
function patchVip(d) {
d.is_vip = true;
d.use_vip = true;
d.have_valid_contract = true;
d.in_trial_period = false;
d.in_grace_period = false;
d.show_renew_flag = false;
d.question_mark_flag = false;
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
d.sub_type_name = "续期";
d.active_sub_type_name = "续期";
d.derive_type_name = "普通会员";
var now = Date.now();
d.valid_time = now;
d.invalid_time = EXPIRY_MS;
d.current_order_invalid_time = EXPIRY_MS;
d.trial_period_invalid_time = 0;
d.grace_period_invalid_time = 0;
d.expire_days = EXPIRE_DAYS;
d.active_order_id = ACTIVE_ORDER_ID;
d.active_sub_order_id = ACTIVE_SUB_ORDER_ID;
d.membership = patchMembership(d.membership);
return d;
}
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
} else if (kl === "red_envelope_promotion") {
if (v && typeof v === "object") { node[k] = null; changed++; }
} else if (kl === "pop_ups_item") {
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
// Giữ nguyên danh sách gói/giá của AI2, nhưng đồng bộ ngày hết hạn nếu
// endpoint sản phẩm có sẵn các trường thời gian mà giao diện dùng để hiển thị.
function patchProductExpiry(node, depth) {
if (!node || typeof node !== "object" || depth > 8) return 0;
var changed = 0;
if (Array.isArray(node)) {
for (var i = 0; i < node.length; i++) changed += patchProductExpiry(node[i], depth + 1);
return changed;
}
var keys = Object.keys(node);
for (var j = 0; j < keys.length; j++) {
var k = keys[j];
var kl = k.toLowerCase();
var v = node[k];
if (v && typeof v === "object") {
changed += patchProductExpiry(v, depth + 1);
continue;
}
if ((kl === "invalid_time" || kl === "expire_time" || kl === "expiry_time" ||
kl === "end_time" || kl === "endtime" || kl === "valid_until" ||
kl === "expiration_time") && (typeof v === "number" || typeof v === "string")) {
node[k] = typeof v === "number" ? EXPIRY_MS : String(EXPIRY_MS);
changed++;
}
}
return changed;
}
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
if (FUNCTION_USER_RE.test(path)) {
patchFunctionUser(obj);
notify(path + " -> AI quota: result=true");
emit(JSON.stringify(obj));
return;
}
if (obj.code !== undefined && Number(obj.code) !== 0) {
notify(path + " code=" + obj.code + " -> bỏ qua");
$done({});
return;
}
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
if (PRODUCT_PATH_RE.test(path)) {
var productChanged = patchProductExpiry(obj, 0);
if (productChanged > 0) {
notify(path + " -> giữ gói/giá, đồng bộ hạn 2036 (" + productChanged + ")");
emit(JSON.stringify(obj));
} else {
$done({});
}
return;
}
var isLoginCheck = path.indexOf("login_vip_check") >= 0;
var isVipInfo = !isLoginCheck && path.indexOf("vip_info") >= 0;
if (isLoginCheck) { $done({}); return; }
if (!isVipInfo) {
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
