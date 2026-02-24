var isTouchDevice =
  "ontouchstart" in window || navigator.maxTouchPoints > 0;

(function initMobileNav() {
  var hamburger = document.getElementById("navHamburger");
  var navLinks = document.querySelector(".nav-links");
  if (!hamburger || !navLinks) return;

  hamburger.addEventListener("click", function () {
    navLinks.classList.toggle("open");
    hamburger.textContent = navLinks.classList.contains("open")
      ? "\u2715"
      : "\u2630";
  });

  document.addEventListener("click", function (e) {
    if (!e.target.closest(".myspace-nav") && navLinks.classList.contains("open")) {
      navLinks.classList.remove("open");
      hamburger.textContent = "\u2630";
    }
  });
})();

(function initSparkles() {
  if (isTouchDevice) return;

  var overlay = document.getElementById("sparkleOverlay");
  var colors = ["#fff", "#ffffff", "#cccccc", "#aaaaaa", "#888888"];

  function spawnSparkle() {
    var s = document.createElement("div");
    s.className = "sparkle";
    s.style.left = Math.random() * 100 + "%";
    s.style.top = Math.random() * 100 + "%";
    var dur = 4 + Math.random() * 5;
    s.style.animationDuration = dur + "s";
    s.style.animationDelay = Math.random() * 2 + "s";
    var size = 1 + Math.random() * 2.5;
    s.style.width = size + "px";
    s.style.height = size + "px";
    s.style.background = colors[Math.floor(Math.random() * colors.length)];
    overlay.appendChild(s);
    setTimeout(
      function () {
        s.remove();
      },
      (dur + 2) * 1000,
    );
  }

  setInterval(spawnSparkle, 400);
  for (var i = 0; i < 12; i++) setTimeout(spawnSparkle, i * 120);
})();

(function initCursorTrail() {
  if (isTouchDevice) return;

  var trails = [];
  var trailCount = 6;

  for (var i = 0; i < trailCount; i++) {
    var dot = document.createElement("div");
    dot.className = "cursor-trail";
    dot.style.opacity = "0";
    document.body.appendChild(dot);
    trails.push({ el: dot, x: 0, y: 0 });
  }

  var mouseX = 0;
  var mouseY = 0;

  document.addEventListener("mousemove", function (e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function animateTrail() {
    var prevX = mouseX;
    var prevY = mouseY;

    for (var i = 0; i < trails.length; i++) {
      var trail = trails[i];
      var speed = 0.15 + i * 0.04;
      trail.x += (prevX - trail.x) * speed;
      trail.y += (prevY - trail.y) * speed;
      trail.el.style.left = trail.x - 2 + "px";
      trail.el.style.top = trail.y - 2 + "px";
      trail.el.style.opacity = String(0.5 - i * 0.07);
      trail.el.style.transform = "scale(" + (1 - i * 0.12) + ")";
      prevX = trail.x;
      prevY = trail.y;
    }

    requestAnimationFrame(animateTrail);
  }

  animateTrail();
})();

(function initPlayer() {
  var audio = document.getElementById("audioPlayer");
  var playBtn = document.getElementById("playBtn");
  var prevBtn = document.getElementById("prevBtn");
  var nextBtn = document.getElementById("nextBtn");
  var progressWrap = document.getElementById("progressWrap");
  var progressFill = document.getElementById("progressFill");
  var currentTimeEl = document.getElementById("currentTime");
  var totalTimeEl = document.getElementById("totalTime");
  var volumeSlider = document.getElementById("volumeSlider");
  var volumeFill = document.getElementById("volumeFill");
  var songTitle = document.getElementById("songTitle");
  var isPlaying = false;

  audio.volume = 0.7;

  function formatTime(sec) {
    if (isNaN(sec)) return "0:00";
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  playBtn.addEventListener("click", function () {
    if (!audio.src && !audio.querySelector("source")) {
      songTitle.textContent = "\u26A0 drop an mp3 in the source to play";
      return;
    }
    if (isPlaying) {
      audio.pause();
      playBtn.textContent = "\u25B6";
      playBtn.classList.remove("active");
    } else {
      audio.play();
      playBtn.textContent = "\u23F8";
      playBtn.classList.add("active");
    }
    isPlaying = !isPlaying;
  });

  audio.addEventListener("timeupdate", function () {
    if (audio.duration) {
      var pct = (audio.currentTime / audio.duration) * 100;
      progressFill.style.width = pct + "%";
      currentTimeEl.textContent = formatTime(audio.currentTime);
      totalTimeEl.textContent = formatTime(audio.duration);
    }
  });

  audio.addEventListener("ended", function () {
    isPlaying = false;
    playBtn.textContent = "\u25B6";
    playBtn.classList.remove("active");
    progressFill.style.width = "0%";
  });

  progressWrap.addEventListener("click", function (e) {
    if (audio.duration) {
      var rect = progressWrap.getBoundingClientRect();
      var pct = (e.clientX - rect.left) / rect.width;
      audio.currentTime = pct * audio.duration;
    }
  });

  volumeSlider.addEventListener("click", function (e) {
    var rect = volumeSlider.getBoundingClientRect();
    var pct = (e.clientX - rect.left) / rect.width;
    pct = Math.max(0, Math.min(1, pct));
    audio.volume = pct;
    volumeFill.style.width = pct * 100 + "%";
  });

  window.loadSong = function (url, title) {
    audio.src = url;
    songTitle.textContent = title || "Unknown Track";
    audio.load();
  };
})();

(function initSectionToggles() {
  document.querySelectorAll(".section-toggle").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      var body = this.closest(".section-box").querySelector(".section-body");
      if (body.style.display === "none") {
        body.style.display = "";
        this.textContent = this.textContent.replace("expand", "collapse");
      } else {
        body.style.display = "none";
        this.textContent = this.textContent.replace("collapse", "expand");
      }
    });
  });
})();

(function initComments() {
  var STORAGE_KEY = "bowie_myspace_comments";
  var commentsContainer = document.getElementById("userComments");
  var commentForm = document.getElementById("commentForm");
  var nameInput = document.getElementById("commentName");
  var textInput = document.getElementById("commentText");
  var commentCount = document.getElementById("commentCount");

  function getComments() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function saveComments(comments) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(comments));
  }

  function formatDate(timestamp) {
    var d = new Date(timestamp);
    var months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    var month = months[d.getMonth()];
    var day = d.getDate();
    var year = d.getFullYear();
    var hours = d.getHours();
    var mins = d.getMinutes();
    var ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;
    mins = mins < 10 ? "0" + mins : mins;
    return (
      month + " " + day + ", " + year + " " + hours + ":" + mins + " " + ampm
    );
  }

  var avatarEmojis = [
    "\uD83E\uDDDB",
    "\uD83D\uDD6F",
    "\u2620",
    "\uD83E\uDD87",
    "\uD83D\uDD77",
    "\uD83C\uDF19",
    "\u269B",
    "\u2721",
    "\uD83D\uDC80",
    "\u2694",
    "\u2BDB",
    "\u26B0",
  ];
  var avatarClasses = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8"];

  function renderUserComments() {
    var comments = getComments();
    commentsContainer.innerHTML = "";

    comments.forEach(function (comment, index) {
      var div = document.createElement("div");
      div.className = "comment";
      var avatarClass =
        avatarClasses[Math.abs(hashCode(comment.name)) % avatarClasses.length];
      var avatarEmoji =
        avatarEmojis[
          Math.abs(hashCode(comment.name + "salt")) % avatarEmojis.length
        ];

      div.innerHTML =
        '<div class="comment-avatar ' +
        avatarClass +
        '">' +
        avatarEmoji +
        "</div>" +
        '<div class="comment-body">' +
        '<div class="comment-meta">' +
        '<button class="comment-delete" data-index="' +
        index +
        '">[\u00D7]</button>' +
        '<a href="#">' +
        escapeHtml(comment.name) +
        "</a> \u2014 " +
        formatDate(comment.timestamp) +
        "</div>" +
        '<div class="comment-text">' +
        escapeHtml(comment.text) +
        "</div>" +
        "</div>";

      commentsContainer.appendChild(div);
    });

    var hardcodedCount = document.querySelectorAll(
      "#hardcodedComments .comment",
    ).length;
    var totalCount = hardcodedCount + comments.length;
    if (commentCount) {
      commentCount.textContent = totalCount;
    }

    commentsContainer
      .querySelectorAll(".comment-delete")
      .forEach(function (btn) {
        btn.addEventListener("click", function () {
          var idx = parseInt(this.getAttribute("data-index"));
          var comments = getComments();
          comments.splice(idx, 1);
          saveComments(comments);
          renderUserComments();
        });
      });
  }

  function hashCode(str) {
    var hash = 0;
    for (var i = 0; i < str.length; i++) {
      var chr = str.charCodeAt(i);
      hash = (hash << 5) - hash + chr;
      hash |= 0;
    }
    return hash;
  }

  function escapeHtml(text) {
    var div = document.createElement("div");
    div.appendChild(document.createTextNode(text));
    return div.innerHTML;
  }

  if (commentForm) {
    commentForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = nameInput.value.trim();
      var text = textInput.value.trim();
      if (!name || !text) return;

      var comments = getComments();
      comments.unshift({
        name: name,
        text: text,
        timestamp: Date.now(),
      });
      saveComments(comments);
      nameInput.value = "";
      textInput.value = "";
      renderUserComments();
    });
  }

  renderUserComments();
})();

(function initViewCounter() {
  var countEl = document.getElementById("viewCount");
  if (!countEl) return;

  var KEY = "bowie_view_count";
  var count = parseInt(localStorage.getItem(KEY)) || 66616;
  count++;
  localStorage.setItem(KEY, count);
  countEl.textContent = count.toLocaleString();
})();
