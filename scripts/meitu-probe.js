(function () {
  "use strict";
  try {
    var url = (($request && $request.url) || "").split("#")[0].split("?")[0];
    var status = ($response && $response.status) || "";
    var body = ($response && $response.body) || "";
    var keys = "";
    try {
      var obj = JSON.parse(String(body));
      if (obj && typeof obj === "object") keys = Object.keys(obj).slice(0, 20).join(", ");
    } catch (e) {}
    $notification.post("Meitu probe", String(status) + " " + url.slice(0, 180), "JSON keys: " + (keys || "(not JSON)"));
  } catch (e) {}
  $done({});
})();
