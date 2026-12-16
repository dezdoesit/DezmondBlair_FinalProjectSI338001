(function () {
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  function pauseAll(except) {
    document.querySelectorAll(".demo video").forEach(function (video) {
      if (video !== except && !video.paused) video.pause();
    });
  }

  function setButton(button, playing) {
    const name = button.getAttribute("data-name");
    button.textContent = (playing ? "Pause " : "Play ") + name + " demo";
    button.setAttribute("aria-pressed", playing ? "true" : "false");
  }

  document.querySelectorAll(".demo").forEach(function (demo) {
    const video = demo.querySelector("video");
    const poster = demo.querySelector("img");
    const button = demo.querySelector("button");
    if (!video || !poster || !button) return;

    const name = button.textContent.replace(/^Play\s+/, "").replace(/\s+demo$/, "");
    button.setAttribute("data-name", name);

    button.addEventListener("click", function () {
      if (video.paused) {
        pauseAll(video);
        poster.hidden = true;
        video.hidden = false;
        const started = video.play();
        if (started && typeof started.catch === "function") {
          started.catch(function () {
            video.pause();
            video.hidden = true;
            poster.hidden = false;
          });
        }
      } else {
        video.pause();
      }
    });

    video.addEventListener("play", function () { setButton(button, true); });
    video.addEventListener("pause", function () { setButton(button, false); });
  });

  function pauseIfReduced() {
    if (!motionQuery.matches) return;
    pauseAll(null);
  }

  if (typeof motionQuery.addEventListener === "function") {
    motionQuery.addEventListener("change", pauseIfReduced);
  }
})();
