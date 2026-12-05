/* Public site behavior: age, zodiac, mature reveal, and the lightbox. */
(function () {
  var SIGNS = [
    [3, 21, 4, 19, "Aries"],
    [4, 20, 5, 20, "Taurus"],
    [5, 21, 6, 20, "Gemini"],
    [6, 21, 7, 22, "Cancer"],
    [7, 23, 8, 22, "Leo"],
    [8, 23, 9, 22, "Virgo"],
    [9, 23, 10, 22, "Libra"],
    [10, 23, 11, 21, "Scorpio"],
    [11, 22, 12, 21, "Sagittarius"],
    [12, 22, 1, 19, "Capricorn"],
    [1, 20, 2, 18, "Aquarius"],
    [2, 19, 3, 20, "Pisces"]
  ];

  function parts(iso) {
    var bits = String(iso || "").split("-");
    if (bits.length !== 3) return null;
    var y = Number(bits[0]);
    var m = Number(bits[1]);
    var d = Number(bits[2]);
    if (!y || !m || !d) return null;
    return { y: y, m: m, d: d };
  }

  function ageOf(iso) {
    var dob = parts(iso);
    if (!dob) return null;
    var now = new Date();
    var age = now.getFullYear() - dob.y;
    var month = now.getMonth() + 1;
    if (month < dob.m || (month === dob.m && now.getDate() < dob.d)) age -= 1;
    return Math.max(0, age);
  }

  function zodiacOf(iso) {
    var dob = parts(iso);
    if (!dob) return "";
    for (var i = 0; i < SIGNS.length; i += 1) {
      var sign = SIGNS[i];
      var start = sign[0] * 100 + sign[1];
      var end = sign[2] * 100 + sign[3];
      var cursor = dob.m * 100 + dob.d;
      if (start <= end) {
        if (cursor >= start && cursor <= end) return sign[4];
      } else if (cursor >= start || cursor <= end) {
        return sign[4];
      }
    }
    return "";
  }

  document.querySelectorAll("[data-age]").forEach(function (node) {
    var age = ageOf(node.getAttribute("data-dob"));
    if (age !== null) node.textContent = age + " years old";
  });

  document.querySelectorAll("[data-zodiac]").forEach(function (node) {
    var sign = zodiacOf(node.getAttribute("data-dob"));
    if (sign) node.textContent = sign;
  });

  function fitTagline(line) {
    if (!line.dataset.fitMax) line.dataset.fitMax = getComputedStyle(line).fontSize;
    line.style.fontSize = line.dataset.fitMax;
    var limit = line.clientWidth;
    if (!limit) return;
    var size = parseFloat(line.dataset.fitMax);
    var steps = 0;
    while (line.scrollWidth > limit + 1 && size > 11 && steps < 40) {
      size = Math.round(size * 0.96);
      line.style.fontSize = size + "px";
      steps += 1;
    }
  }
  function fitTaglines() {
    document.querySelectorAll(".tagline").forEach(fitTagline);
  }
  fitTaglines();
  window.addEventListener("resize", fitTaglines);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitTaglines);

  document.querySelectorAll(".tagline[data-hover]").forEach(function (line) {
    var hover = (line.getAttribute("data-hover") || "").trim();
    var span = line.querySelector("span");
    if (!hover || !span) return;
    var original = span.textContent;
    line.addEventListener("pointerenter", function () {
      span.textContent = hover;
      fitTagline(line);
    });
    line.addEventListener("pointerleave", function () {
      span.textContent = original;
      fitTagline(line);
    });
  });

  var refSlides = Array.prototype.slice.call(document.querySelectorAll(".ref-slide"));
  var refCaptions = Array.prototype.slice.call(document.querySelectorAll(".ref-caption"));
  var refIndex = 0;
  function showRef(next) {
    if (!refSlides.length) return;
    refIndex = (next + refSlides.length) % refSlides.length;
    refSlides.forEach(function (slide, index) {
      slide.hidden = index !== refIndex;
    });
    refCaptions.forEach(function (caption, index) {
      caption.hidden = index !== refIndex;
    });
    hidePeek();
  }
  var refOutfit = document.querySelector(".ref-outfit");
  if (refOutfit) refOutfit.addEventListener("click", function () { showRef(refIndex + 1); });

  document.querySelectorAll(".hero-portrait").forEach(function (portrait) {
    var credit = portrait.querySelector(".avatar-credit");
    var slot = portrait.querySelector(".avatar-slot");
    if (!credit || !slot) return;
    var timer = null;
    function showCredit() {
      clearTimeout(timer);
      timer = null;
      portrait.classList.add("is-credit");
    }
    function hideCreditSoon() {
      clearTimeout(timer);
      timer = setTimeout(function () {
        portrait.classList.remove("is-credit");
        timer = null;
      }, 5000);
    }
    slot.addEventListener("pointerenter", showCredit);
    slot.addEventListener("pointerleave", hideCreditSoon);
    credit.addEventListener("pointerenter", showCredit);
    credit.addEventListener("pointerleave", hideCreditSoon);
    credit.addEventListener("focusin", showCredit);
    credit.addEventListener("focusout", hideCreditSoon);
  });

  document.querySelectorAll(".avatar-slot").forEach(function (slot) {
    var bubble = slot.querySelector(".speech");
    if (!bubble) return;
    var timer = null;
    function hush() {
      slot.classList.remove("is-speaking");
      slot.classList.add("is-quiet");
    }
    function keepBubbleOnScreen() {
      var margin = 10;
      var bottom = parseFloat(getComputedStyle(bubble).bottom);
      if (!isFinite(bottom)) return;
      var slotBox = slot.getBoundingClientRect();
      var top = slotBox.top + slotBox.height - bottom - bubble.offsetHeight;
      var bounce = Math.min(14, (bubble.offsetHeight + 6) * 0.08);
      var shift = Math.max(0, margin + bounce - top);
      bubble.style.translate = shift ? "0 " + Math.ceil(shift) + "px" : "";
    }
    slot.addEventListener("pointerenter", function () {
      clearTimeout(timer);
      if (!slot.classList.contains("is-speaking")) {
        slot.classList.remove("is-quiet");
        keepBubbleOnScreen();
        void bubble.offsetWidth;
        slot.classList.add("is-speaking");
      }
      timer = setTimeout(hush, 2600);
    });
    bubble.addEventListener("animationend", function (event) {
      if (event.animationName !== "speech-out") return;
      slot.classList.remove("is-quiet");
    });
  });

  var peek = document.getElementById("peek");
  var peekPhoto = document.getElementById("peek-photo");
  var peekCaption = document.getElementById("peek-caption");
  var peekVideo = document.getElementById("peek-video");
  var peekTimer = null;
  var peekFrame = null;
  function hidePeek() {
    clearTimeout(peekTimer);
    peekTimer = null;
    peekFrame = null;
    if (peek) peek.hidden = true;
    if (peekVideo) {
      peekVideo.pause();
      peekVideo.removeAttribute("src");
      peekVideo.load();
    }
  }
  function quoteCaption(value) {
    var text = String(value || "").trim();
    var pairs = [["\"", "\""], ["'", "'"], ["“", "”"], ["‘", "’"]];
    var changed = true;
    while (changed && text.length >= 2) {
      changed = false;
      for (var i = 0; i < pairs.length; i += 1) {
        if (text.charAt(0) === pairs[i][0] && text.charAt(text.length - 1) === pairs[i][1]) {
          text = text.slice(1, -1).trim();
          changed = true;
          break;
        }
      }
    }
    return text ? '"' + text + '"' : "";
  }
  function fitPeek() {
    if (!peek) return;
    var margin = 12;
    var captionHeight = peekCaption.offsetHeight || 0;
    peek.style.maxWidth = Math.min(620, window.innerWidth - margin * 2) + "px";
    var maxHeight = Math.max(120, window.innerHeight - margin * 2 - captionHeight - 18) + "px";
    peekPhoto.style.maxHeight = maxHeight;
    if (peekVideo) peekVideo.style.maxHeight = maxHeight;
  }
  function positionPeek(frame) {
    if (!peek) return;
    var margin = 12;
    var box = frame.getBoundingClientRect();
    var width = peek.offsetWidth;
    var height = peek.offsetHeight;
    var left = box.right + 12;
    if (left + width > window.innerWidth - margin) left = box.left - width - 12;
    if (left < margin) left = margin;
    if (left + width > window.innerWidth - margin) left = Math.max(margin, window.innerWidth - width - margin);
    var top = box.top;
    if (top + height > window.innerHeight - margin) top = window.innerHeight - height - margin;
    if (top < margin) top = margin;
    peek.style.left = left + "px";
    peek.style.top = top + "px";
  }
  function fillPeekCaption(frame) {
    peekCaption.replaceChildren();
    var title = quoteCaption(frame.dataset.caption || "");
    var artistName = (frame.dataset.artistName || "").trim();
    if (title) {
      var titleEl = document.createElement("span");
      titleEl.className = "art-name";
      titleEl.textContent = title;
      peekCaption.append(titleEl);
    }
    if (!artistName) return;
    var credit = document.createElement("span");
    credit.className = "peek-artist";
    credit.textContent = (title ? " by " : "") + artistName;
    peekCaption.append(credit);
  }
  function placePeek(frame) {
    if (!peek) return;
    var isVideo = frame.dataset.type === "video" && peekVideo;
    peekPhoto.hidden = !!isVideo;
    if (peekVideo) peekVideo.hidden = !isVideo;
    if (isVideo) {
      var src = frame.dataset.full || "";
      if (peekVideo.getAttribute("src") !== src) {
        peekVideo.setAttribute("src", src);
        peekVideo.poster = frame.dataset.poster || "";
      }
      peekVideo.style.filter = frame.dataset.mature === "true" && frame.classList.contains("is-mature") ? "blur(16px)" : "";
      fillPeekCaption(frame);
      peek.hidden = false;
      fitPeek();
      positionPeek(frame);
      peekVideo.onloadeddata = function () {
        if (peekFrame !== frame || peek.hidden) return;
        fitPeek();
        positionPeek(frame);
      };
      var started = peekVideo.play();
      if (started && started.catch) started.catch(function () {});
      popPeek();
      return;
    }
    var full = frame.dataset.full || "";
    var swapped = peekPhoto.getAttribute("src") !== full;
    if (swapped) {
      peekPhoto.style.visibility = "hidden";
      peekPhoto.removeAttribute("src");
      peekPhoto.src = full;
    }
    peekPhoto.alt = frame.dataset.alt || "";
    fillPeekCaption(frame);
    peekPhoto.style.filter = frame.dataset.mature === "true" && frame.classList.contains("is-mature") ? "blur(16px)" : "";
    peek.hidden = false;
    fitPeek();
    positionPeek(frame);
    function ready() {
      peekPhoto.style.visibility = "";
      if (peekFrame !== frame || peek.hidden) return;
      fitPeek();
      positionPeek(frame);
    }
    if (peekPhoto.complete && peekPhoto.naturalWidth) {
      peekPhoto.onload = null;
      ready();
    } else {
      peekPhoto.onload = ready;
      peekPhoto.onerror = ready;
    }
    popPeek();
  }
  function frameOf(node) {
    return node && node.closest && node.closest(".mosaic .frame");
  }
  function popPeek() {
    if (!peek) return;
    peek.classList.remove("is-pop");
    void peek.offsetWidth;
    peek.classList.add("is-pop");
  }
  document.addEventListener("pointerover", function (event) {
    var frame = frameOf(event.target);
    if (!frame || frame === peekFrame || frame.hidden) return;
    clearTimeout(peekTimer);
    peekFrame = frame;
    var delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 280;
    peekTimer = setTimeout(function () { placePeek(frame); }, delay);
  });
  document.addEventListener("pointerout", function (event) {
    var frame = frameOf(event.target);
    if (!frame || frame !== peekFrame) return;
    var next = frameOf(event.relatedTarget);
    if (next === frame) return;
    hidePeek();
  });

  var bio = document.querySelector(".bio");
  var paletteToggle = document.querySelector(".palette-toggle");
  var palettePop = document.getElementById("palette");
  if (bio && paletteToggle && palettePop) {
    var paletteTimer = 0;
    function placePalette() {
      if (palettePop.hidden) return;
      var box = bio.getBoundingClientRect();
      var width = palettePop.offsetWidth;
      var left = box.right + 14;
      var top = box.top;
      var maxLeft = window.innerWidth - width - 12;
      if (left > maxLeft) left = Math.max(12, maxLeft);
      var toggle = paletteToggle.getBoundingClientRect();
      if (left < toggle.right - 4 && top < toggle.bottom) top = toggle.bottom + 10;
      var maxTop = window.innerHeight - palettePop.offsetHeight - 12;
      if (top > maxTop) top = Math.max(12, maxTop);
      palettePop.style.left = left + "px";
      palettePop.style.top = top + "px";
    }
    function openPalette() {
      window.clearTimeout(paletteTimer);
      bio.style.animation = "none";
      palettePop.hidden = false;
      placePalette();
      void palettePop.offsetWidth;
      palettePop.classList.add("is-open");
      paletteToggle.setAttribute("aria-expanded", "true");
      paletteToggle.querySelector(".palette-toggle-label").textContent = "hide palette";
    }
    function closePalette() {
      if (!palettePop.classList.contains("is-open")) return;
      palettePop.classList.remove("is-open");
      paletteToggle.setAttribute("aria-expanded", "false");
      paletteToggle.querySelector(".palette-toggle-label").textContent = "view palette";
      window.clearTimeout(copiedTimer);
      if (copiedMark) copiedMark.classList.remove("is-shown");
      window.clearTimeout(paletteTimer);
      paletteTimer = window.setTimeout(function () {
        if (!palettePop.classList.contains("is-open")) palettePop.hidden = true;
      }, 420);
    }
    palettePop.addEventListener("transitionend", function (event) {
      if (event.propertyName !== "opacity" || palettePop.classList.contains("is-open")) return;
      palettePop.hidden = true;
    });
    paletteToggle.addEventListener("click", function () {
      if (palettePop.classList.contains("is-open")) closePalette();
      else openPalette();
    });
    var copiedMark = null;
    var copiedTimer = 0;
    function showCopied(button) {
      var mark = button.closest(".stat-row").querySelector(".palette-copied");
      if (!mark) return;
      if (copiedMark && copiedMark !== mark) copiedMark.classList.remove("is-shown");
      copiedMark = mark;
      mark.classList.remove("is-shown");
      void mark.offsetWidth;
      mark.classList.add("is-shown");
      window.clearTimeout(copiedTimer);
      copiedTimer = window.setTimeout(function () {
        mark.classList.remove("is-shown");
      }, 2000);
    }
    function copyText(text) {
      function legacy() {
        return new Promise(function (resolve, reject) {
          var area = document.createElement("textarea");
          area.value = text;
          area.setAttribute("readonly", "");
          area.style.position = "fixed";
          area.style.left = "-9999px";
          document.body.appendChild(area);
          area.select();
          var ok = false;
          try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
          area.remove();
          if (ok) resolve();
          else reject(new Error("copy failed"));
        });
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text).catch(legacy);
      }
      return legacy();
    }
    palettePop.addEventListener("click", function (event) {
      var button = event.target.closest("[data-color]");
      if (!button) return;
      copyText(button.getAttribute("data-color")).then(function () {
        showCopied(button);
      }).catch(function () {});
    });
    document.addEventListener("click", function (event) {
      if (!palettePop.classList.contains("is-open")) return;
      if (event.target.closest(".palette-toggle, #palette")) return;
      closePalette();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape" || !palettePop.classList.contains("is-open")) return;
      if (event.target.closest && event.target.closest(".lightbox")) return;
      closePalette();
      paletteToggle.focus();
    });
    window.addEventListener("resize", placePalette);
    window.addEventListener("scroll", placePalette, { passive: true });
  }

  window.addEventListener("resize", function () {
    if (peek && !peek.hidden && peekFrame) {
      fitPeek();
      positionPeek(peekFrame);
    }
  });
  window.addEventListener("scroll", function () {
    if (peek && !peek.hidden && peekFrame) positionPeek(peekFrame);
  }, { passive: true });

  var dialog = document.getElementById("lightbox");
  if (!dialog) return;

  var photo = document.getElementById("lb-photo");
  var video = document.getElementById("lb-video");
  var pauseBtn = document.getElementById("lb-pause");
  var photoWrap = document.getElementById("lb-photo-wrap");
  var caption = document.getElementById("lb-caption");
  var artist = document.getElementById("lb-artist");
  var prev = document.getElementById("lb-prev");
  var next = document.getElementById("lb-next");
  var dots = document.getElementById("lb-dots");
  var reveal = document.getElementById("lb-reveal");
  var KEY = "my-fursonas-revealed";
  var slides = [];
  var index = 0;
  var opener = null;

  function readSet() {
    try {
      return new Set(JSON.parse(sessionStorage.getItem(KEY) || "[]"));
    } catch (err) {
      return new Set();
    }
  }

  function writeSet(set) {
    sessionStorage.setItem(KEY, JSON.stringify(Array.from(set)));
  }

  function applySession() {
    var set = readSet();
    document.querySelectorAll(".frame").forEach(function (frame) {
      if (frame.dataset.mature === "true" && set.has(frame.dataset.file)) {
        frame.classList.remove("is-mature");
      }
    });
  }

  function remember(file) {
    var set = readSet();
    set.add(file);
    writeSet(set);
    document.querySelectorAll(".frame").forEach(function (frame) {
      if (frame.dataset.file === file) frame.classList.remove("is-mature");
    });
  }

  function safeHttp(url) {
    try {
      var parsed = new URL(url, window.location.origin);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") return parsed.href;
    } catch (err) {
      return "";
    }
    return "";
  }

  function current() {
    return slides[index] || null;
  }

  function arrive(direction) {
    var figure = photo.closest(".lb-figure");
    if (!figure) return;
    figure.classList.remove("is-arriving", "from-next", "from-prev");
    void figure.offsetWidth;
    figure.classList.add("is-arriving");
    if (direction) figure.classList.add(direction > 0 ? "from-next" : "from-prev");
  }

  function paint(animate, direction) {
    var frame = current();
    if (!frame) return;
    var isVideo = frame.dataset.type === "video" && video;
    var shown = isVideo ? video : photo;
    var hidden = isVideo ? photo : video;
    if (video) {
      video.pause();
      if (!isVideo) video.removeAttribute("src");
    }
    if (pauseBtn) pauseBtn.hidden = !isVideo;
    if (hidden) hidden.hidden = true;
    shown.hidden = false;
    var source = frame.dataset.full || "";
    if (isVideo) {
      if (video.getAttribute("src") !== source) {
        video.setAttribute("src", source);
        video.poster = frame.dataset.poster || "";
      }
      var playing = video.play();
      if (playing && playing.catch) playing.catch(function () {});
    } else {
      photo.src = source;
    }
    shown.setAttribute(isVideo ? "aria-label" : "alt", frame.dataset.alt || "");
    if (frame.dataset.width && frame.dataset.height) {
      shown.width = Number(frame.dataset.width);
      shown.height = Number(frame.dataset.height);
    }
    caption.replaceChildren();
    artist.replaceChildren();
    var title = quoteCaption(frame.dataset.caption || "");
    var artistName = frame.dataset.artistName || "";
    if (title) {
      var titleEl = document.createElement("span");
      titleEl.className = "art-name";
      titleEl.textContent = title;
      caption.append(titleEl);
    }
    if (artistName) {
      if (title) caption.append(document.createTextNode(" by "));
      var href = safeHttp(frame.dataset.artistUrl || "");
      if (href) {
        var link = document.createElement("a");
        link.href = href;
        link.rel = "noopener noreferrer";
        link.textContent = artistName;
        caption.append(link);
      } else {
        caption.append(document.createTextNode(artistName));
      }
    }
    var concealed = frame.dataset.mature === "true" && frame.classList.contains("is-mature");
    photoWrap.classList.toggle("is-concealed", concealed);
    reveal.hidden = !concealed;
    var multiple = slides.length > 1;
    prev.hidden = !multiple;
    next.hidden = !multiple;
    paintDots();
    dialog.setAttribute("aria-label", frame.dataset.alt || "Image preview");
    if (animate) arrive(direction);
  }

  function paintDots() {
    if (!dots) return;
    if (dots.childElementCount !== slides.length) {
      dots.replaceChildren();
      slides.forEach(function () {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "lb-dot";
        btn.addEventListener("click", function () {
          var nextIndex = Number(btn.dataset.index);
          if (nextIndex === index) return;
          var direction = nextIndex > index ? 1 : -1;
          index = nextIndex;
          paint(true, direction);
        });
        dots.append(btn);
      });
    }
    Array.prototype.forEach.call(dots.children, function (btn, dotIndex) {
      var currentDot = dotIndex === index;
      btn.dataset.index = String(dotIndex);
      btn.classList.toggle("is-current", currentDot);
      if (currentDot) btn.setAttribute("aria-current", "true");
      else btn.removeAttribute("aria-current");
      btn.setAttribute("aria-label", "Image " + (dotIndex + 1) + " of " + slides.length);
    });
  }

  function openFrame(frame) {
    hidePeek();
    slides = Array.prototype.slice.call(
      document.querySelectorAll('.frame[data-gallery="' + frame.dataset.gallery + '"]')
    );
    index = Math.max(0, slides.indexOf(frame));
    opener = document.activeElement;
    paint();
    if (!dialog.open) dialog.showModal();
  }

  function step(delta) {
    if (slides.length < 2) return;
    index = (index + delta + slides.length) % slides.length;
    paint(true, delta);
  }

  applySession();

  document.addEventListener("click", function (event) {
    var revealBtn = event.target.closest(".frame .reveal-btn");
    if (revealBtn) {
      var frame = revealBtn.closest(".frame");
      remember(frame.dataset.file);
      if (dialog.open && current() === frame) paint();
      return;
    }
    var thumb = event.target.closest(".thumb");
    if (!thumb) return;
    var host = thumb.closest(".frame");
    if (host) openFrame(host);
  });

  document.getElementById("lb-close").addEventListener("click", function () {
    dialog.close();
  });
  document.getElementById("lb-backdrop").addEventListener("click", function () {
    dialog.close();
  });
  prev.addEventListener("click", function () { step(-1); });
  next.addEventListener("click", function () { step(1); });
  reveal.addEventListener("click", function () {
    var frame = current();
    if (!frame) return;
    remember(frame.dataset.file);
    paint();
  });

  dialog.addEventListener("keydown", function (event) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (event.key === "Escape") {
      event.preventDefault();
      dialog.close();
    }
  });

  dialog.addEventListener("close", function () {
    if (video) {
      video.pause();
      video.removeAttribute("src");
      video.load();
    }
    if (opener && typeof opener.focus === "function") opener.focus();
  });

  function syncPause() {
    if (!pauseBtn || !video) return;
    var paused = video.paused;
    pauseBtn.classList.toggle("is-paused", paused);
    pauseBtn.setAttribute("aria-label", paused ? "Play video" : "Pause video");
  }
  if (pauseBtn && video) {
    pauseBtn.addEventListener("click", function () {
      if (video.paused) video.play();
      else video.pause();
    });
    video.addEventListener("play", syncPause);
    video.addEventListener("pause", syncPause);
    video.addEventListener("emptied", syncPause);
  }

  var swipe = null;
  var stage = document.getElementById("lb-stage");
  stage.addEventListener("pointerdown", function (event) {
    if (event.target.closest("a, button")) return;
    swipe = { x: event.clientX, y: event.clientY, id: event.pointerId };
  });
  stage.addEventListener("pointerup", function (event) {
    if (!swipe || swipe.id !== event.pointerId) return;
    var dx = event.clientX - swipe.x;
    var dy = event.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return;
    step(dx < 0 ? 1 : -1);
  });
  stage.addEventListener("pointercancel", function () {
    swipe = null;
  });
})();
