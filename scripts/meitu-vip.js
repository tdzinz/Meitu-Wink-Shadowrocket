/**
 * Meitu (美图秀秀) VIP/SVIP response rewrite for Shadowrocket.
 *
 * This is a clean reimplementation of the Meitu response schema used by the
 * community script "MTXX.js" (authors: chxm, 小一; original repo Yu9191/Script
 * is no longer available). It is not a copy of the obfuscated or original code.
 * For personal / educational use only; keep this credit if you share it.
 *
 * Handles the VIP / SVIP endpoints on:
 *   *.xiuxiu.meitu.com, api-sub.meitu.com, api.posters.meitu.com
 */

(function () {
  var url = String(($request && $request.url) || "");
  var raw = $response && $response.body;
  if (!raw) {
    $done({});
    return;
  }

  var root;
  try {
    root = JSON.parse(raw);
  } catch (e) {
    $done({});
    return;
  }
  if (!root || typeof root !== "object") {
    $done({});
    return;
  }

  var has = function (s) {
    return url.indexOf(s) !== -1;
  };
  var changed = false;

  function ensureData() {
    if (!root.data || typeof root.data !== "object") root.data = {};
    return root.data;
  }

  // Shared VIP-info schema used by /user/vip_info_by_group.json and
  // /user/info_by_entrance.json.
  function vipInfo() {
    return {
      active_sub_type: 2,
      account_type: 1,
      sub_type_name: "续期",
      active_sub_order_id: "666666666666666666",
      trial_period_invalid_time: "4092599349000",
      current_order_invalid_time: "4092599349000",
      active_order_id: "666666666666666666",
      limit_type: 0,
      active_sub_type_name: "续期",
      use_vip: true,
      have_valid_contract: false,
      derive_type_name: "普通会员",
      derive_type: 1,
      in_trial_period: true,
      is_vip: true,
      membership: {
        id: "7",
        display_name: "",
        level: 2,
        level_name: "高级会员"
      },
      active_promotion_status_list: [2, 6],
      sub_type: 3,
      account_id: "1666666666",
      invalid_time: "4092599349000",
      valid_time: "4092599349000",
      active_product_id: "0",
      active_promotion_status: 2,
      show_renew_flag: false
    };
  }

  function vipPackage() {
    return {
      id: "666666666666666666",
      id_str: "666666666666666666",
      valid_time: 4092599349,
      uid: 1666666666,
      sub_type: 3,
      sub_biz_type: 1,
      avatar_url: "",
      is_expire: 0,
      expire_days: -66666,
      gid: 1234567890,
      vip_type: 101,
      platform: 2,
      sub_name: "包年",
      renew: 2,
      s: 0,
      is_valid_user: 1,
      create_time: 1666666666,
      screen_name: "",
      in_valid_time: 4092599349
    };
  }

  if (has("/vip/prompt/query.json")) {
    root.data = {
      home_btn_prompt: "立即查看",
      if_transfer: 0,
      pay_interval: 3000,
      beautify_prompt: "",
      home_prompt: "会员有效期至2099/09/09",
      svip_bubble_text: "粉钻SVIP：有效期至2099/09/09\n粉钻VIP：有效期至2099/09/99",
      beautify_btn_prompt: "",
      request_time: 1666666666666
    };
    changed = true;
  }

  if (has("/vip/vip_show.json")) {
    root.data = {
      id: "666666666666666666",
      id_str: "666666666666666666",
      valid_time: 4092599349,
      uid: 1666666666,
      sub_type: 3,
      expire_days: -66666,
      screen_name: "",
      avatar_url: "",
      in_valid_time: 4092599349,
      gid: 1234567890,
      s: 1,
      vip_type: 101,
      platform: 2,
      sub_name: "包年",
      renew: 2,
      is_valid_user: 1,
      create_time: 1666666666,
      sub_biz_type: 1,
      is_expire: 0
    };
    changed = true;
  }

  if (has("/user/show.json")) {
    var userData = ensureData();
    userData.vip_type = 101;
    userData.vip_icon = "https://xximg1.meitudata.com/6948531747980333892.png";
    userData.follower_count = 999000;
    userData.fan_count = 999000;
    userData.be_like_count = 999000;
    changed = true;
  }

  if (has("/vip/new_sub_detail.json")) {
    var detail = ensureData();
    delete detail.materials;
    delete detail.prices;
    delete detail.new_version_rotograms;
    detail.vip_sign_info = {
      sub_type: 3,
      renew_status: 1,
      show_auto_renew: 1,
      next_withhold_amount: 16800,
      withhold_currency_symbol: "¥",
      next_withhold_date: "2099-09-09",
      pay_channel: "苹果支付",
      do_pop_up: false
    };
    detail.vip_power_num = 999999;
    detail.new_power_num = 999999;
    detail.welfare_center_num = 999999;
    detail.exchange_vip = 0;
    detail.platform = 2;
    detail.renew = 1;
    detail.is_new_vipsub = 0;
    detail.s = 1;
    detail.expire_days = -66666;
    detail.sub_type = 3;
    detail.old_vip_type = 4;
    detail.valid_time = 4092599349;
    detail.invalid_time = 4092599349;
    detail.is_expire = 0;
    detail.rights_page_vip_btn_title = "立即解锁";
    detail.rights_page_svip_btn_title = "立即解锁";
    detail.hbp_vip = {
      sub_type: 3,
      valid_time: 4092599349,
      renew: 1,
      expire_days: -66666,
      is_expire: 0,
      in_valid_time: 4092599349,
      s: 0
    };
    detail.sub_biz_type = 1;
    detail.vip_type = 101;
    detail.xx_vip = {
      sub_type: 3,
      valid_time: 4092599349,
      renew: 1,
      expire_days: -66666,
      is_expire: 0,
      in_valid_time: 4092599349,
      s: 0
    };
    changed = true;
  }

  if (has("/vip/vip_navigation.json")) {
    var navigation = ensureData();
    delete navigation.rights;
    delete navigation.navigation_card_list;
    delete navigation.config_list;
    delete navigation.pendant;
    navigation.vip_type = 101;
    navigation.display_vip_time = 1;
    navigation.display_vip_type = 2;
    navigation.hbp_vip = vipPackage();
    navigation.xx_vip = vipPackage();
    changed = true;
  }

  if (has("/user/vip_info_by_group.json")) {
    root.data = vipInfo();
    changed = true;
  }

  if (has("/center/user_info.json")) {
    var center = ensureData();
    center.vip_end_time = 4092599349;
    center.is_vip = true;
    changed = true;
  }

  if (has("/user/info_by_entrance.json")) {
    root.data = {
      vip_info: vipInfo(),
      account_type: 1,
      account_id: "1666666666",
      rights_info: [
        {
          show_tips: "抠图剩余张数：9999999 张 >",
          commodity_unit: "2",
          link_words: "9999999 张 >",
          commodity_id: "shejishi.cutout",
          commodity_count: 9999999
        }
      ]
    };
    changed = true;
  }

  if (has("/home/home.json")) {
    if (root.data && typeof root.data === "object") delete root.data.banner;
    changed = true;
  }

  if (url.indexOf("https://api.posters.meitu.com/center/user_rights.json") !== -1) {
    root.data = { cutout: { num_left: 9999999 } };
    changed = true;
  }

  if (url.indexOf("https://api.posters.meitu.com/center/user_rights_consume.json") !== -1) {
    root.data = { consume_result: true };
    changed = true;
  }

  if (!changed) {
    $done({});
    return;
  }
  $done({ body: JSON.stringify(root) });
})();
