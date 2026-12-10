// IY-2795: the "mark what is wrong" button of the empire.
// Sandbox (iy-new) is entirely behind the imperial login, so the button is always there.
// The live site is public: the button is shown only to a signed-in person. They open any page
// with ?otmetka once (that asks them to sign in); other visitors send no extra requests at all.
// sborka.json is generated from the shared otmetka module — do not edit it by hand.
(function () {
  var SANDBOX = "iy-new.sazanoff.ru";
  var LIVE = ["imperialyachting.com", "www.imperialyachting.com"];
  var FLAG = "iy-otmetka";
  var LOGIN = "https://auth.imperialyachting.com/?rd=";

  function mount() {
    fetch("/otmetka/sborka.json")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (s) {
        if (!s || document.getElementById("otm-fab")) return;
        var style = document.createElement("style");
        style.setAttribute("data-otmetka", "");
        style.textContent = s.css;
        document.head.appendChild(style);
        document.body.insertAdjacentHTML("beforeend", s.html);
        var script = document.createElement("script");
        script.textContent = s.js;
        document.body.appendChild(script);
      })
      .catch(function () {});
  }

  if (location.hostname === SANDBOX) return mount();
  if (LIVE.indexOf(location.hostname) === -1) return;

  var asked = new URLSearchParams(location.search).has("otmetka");
  var known = false;
  try {
    if (asked) localStorage.setItem(FLAG, "1");
    known = !!localStorage.getItem(FLAG);
  } catch {}
  if (!asked && !known) return;

  // 200 only for a signed-in person; anything else (401, 403, 404) means no button
  fetch("/otmetka-vhod", { credentials: "same-origin", redirect: "manual", cache: "no-store" })
    .then(function (r) {
      if (r.status === 200) mount();
      else if (asked && (r.status === 401 || r.type === "opaqueredirect"))
        location.assign(LOGIN + encodeURIComponent(location.origin + location.pathname));
    })
    .catch(function () {});
})();
