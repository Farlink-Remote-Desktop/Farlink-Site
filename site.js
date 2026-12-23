// The page works without this file: the downloads are plain links, and the
// large picture shows a running session either way.
(function () {
  // --- offer the right download first ------------------------------------
  var ua = navigator.userAgent || "";
  var mobile = /Android|iPhone|iPad|iPod/i.test(ua);
  var os = mobile ? null : /Windows/i.test(ua) ? "windows" : /Macintosh|Mac OS X/i.test(ua) ? "macos" : /Linux|X11/i.test(ua) ? "linux" : null;
  var row = os && document.getElementById("dl-" + os);
  var primary = document.getElementById("primary-download");
  if (row && primary) {
    primary.href = row.querySelector("a").getAttribute("href");
    primary.setAttribute("download", "");
    primary.textContent = "Download for " + (os === "windows" ? "Windows" : os === "macos" ? "Mac (Apple silicon)" : "Linux");
    row.classList.add("yours");
  }

  // --- say thank you when a download starts (once per visit of the page) ----
  // The click is left alone, so the download runs behind the message. The
  // browser moves the focus into the dialog and back to the link afterwards.
  var thanks = document.getElementById("thanks");
  var thanked = false;
  document.addEventListener("click", function (e) {
    if (thanked || !thanks.showModal || !e.target.closest("a[download]")) return;
    thanked = true;
    thanks.showModal();
  });

  // --- copy buttons --------------------------------------------------------
  document.querySelectorAll("button.copy").forEach(function (b) {
    if (!navigator.clipboard) { b.hidden = true; return; }
    b.addEventListener("click", function () {
      navigator.clipboard.writeText(document.getElementById(b.dataset.copy).innerText.trim()).then(function () {
        var said = b.nextElementSibling;
        b.firstChild.data = "Copied";
        said.textContent = "Copied";
        setTimeout(function () { b.firstChild.data = "Copy"; said.textContent = ""; }, 1400);
      });
    });
  });

  // --- the demo: ID, then password, then the session window "connects" -----
  var demo = document.getElementById("demo");
  var form = document.getElementById("demo-form");
  var stage = document.getElementById("stage");
  if (!demo || !form || !stage) return;
  var idField = document.getElementById("demo-id");
  var pwField = document.getElementById("demo-pw");
  var pwRow = document.getElementById("demo-pw-row");
  var button = document.getElementById("demo-go");
  var status = document.getElementById("demo-status");
  var ID = demo.dataset.id, PW = demo.dataset.password;
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var step = "id"; // "id" -> "password" -> "on"
  var busy = false;

  var spaced = function (s, n) { return s.replace(new RegExp("(.{" + n + "})(?=.)", "g"), "$1 "); };
  var digits = function (s) { return s.replace(/\D/g, "").slice(0, 9); };
  var plain = function (s) { return s.replace(/\s/g, "").toLowerCase(); };

  form.hidden = false;
  idField.addEventListener("input", function () { idField.value = spaced(digits(idField.value), 3); });

  // Type `text` into `field` as a person would (at once if motion is unwelcome).
  function type(field, text, done) {
    if (calm) { field.value = text; done(); return; }
    var i = field.value.length <= text.length && text.indexOf(field.value) === 0 ? field.value.length : 0;
    busy = true;
    (function next() {
      field.value = text.slice(0, ++i);
      if (i < text.length) { setTimeout(next, 55); } else { busy = false; setTimeout(done, 220); }
    })();
  }

  function askPassword() {
    step = "password";
    pwRow.hidden = false;
    status.textContent = "Now the one-time password from the other screen.";
    stage.classList.add("is-waiting");
    pwField.focus({ preventScroll: true });
  }

  function connect() {
    step = "on";
    demo.classList.add("is-on");
    stage.classList.remove("is-waiting");
    idField.readOnly = pwField.readOnly = true;
    button.textContent = "Start over";
    status.textContent = "Connected to office-pc. Its screen is below.";
    stage.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
  }

  function reset() {
    step = "id";
    demo.classList.remove("is-on");
    stage.classList.remove("is-waiting");
    idField.readOnly = pwField.readOnly = false;
    idField.value = pwField.value = "";
    pwRow.hidden = true;
    button.textContent = "Connect";
    status.textContent = "Type the ID you see, or press Connect and watch.";
    idField.focus({ preventScroll: true });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (busy) return;
    if (step === "on") { reset(); return; }
    if (step === "id") {
      var typed = digits(idField.value);
      if (typed === ID) { askPassword(); }
      else if (typed.length === 9) { status.textContent = "No computer with that ID here. The other one shows " + spaced(ID, 3) + "."; }
      else { type(idField, spaced(ID, 3), function () { askPassword(); type(pwField, spaced(PW, 4), connect); }); }
      return;
    }
    if (plain(pwField.value) === plain(PW)) { connect(); }
    else if (pwField.value.trim() === "") { type(pwField, spaced(PW, 4), connect); }
    else { status.textContent = "Wrong password. The other screen shows " + spaced(PW, 4) + "."; }
  });
})();
