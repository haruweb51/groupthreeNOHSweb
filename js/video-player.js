/* VIDEO-PLAYER.JS - custom HTML5 player. Default video: SCHOOL_CONFIG.video.src
   Add your video by putting it in assets/videos/ and setting video.src in js/site-config.js. */
(function () {
  const p = document.getElementById("player"); if (!p) return;
  const v = p.querySelector("video"), $ = s => p.querySelector(s), V = SCHOOL_CONFIG.video;
  const play = $("#pp"), seek = $("#seek"), time = $("#time"), vol = $("#vol"), mute = $("#mute"), fs = $("#fs"), msg = $("#vmsg");
  const title = document.getElementById("vtitle"), desc = document.getElementById("vdesc"), file = document.getElementById("vfile");
  let url = null;
  const fmt = s => isFinite(s) ? Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0") : "0:00";
  function load(src, t, d) { msg.hidden = true; v.src = src; v.load(); title.textContent = t; desc.textContent = d; play.textContent = "Play"; }
  const sources = [V.src].concat(V.fallbacks || []); let si = 0, userFile = false;
  load(sources[0], V.title, V.description);
  v.addEventListener("error", () => {
    if (!userFile && si < sources.length - 1) { si++; v.src = sources[si]; v.load(); return; }   // try the next backup file name
    msg.hidden = false; msg.textContent = "Checking the video...";
    // Find out WHY it failed: missing file (404) or a file this browser cannot play
    Promise.all(sources.map(s => fetch(s, { method: "HEAD" })
      .then(r => s + " -> " + (r.status === 404 ? "NOT FOUND (404)" : r.ok ? "found, but this browser cannot play it" : "error " + r.status))
      .catch(() => s + " -> could not be checked")))
      .then(list => { msg.textContent = "This video could not be played. " + list.join("  |  ") + ". Upload the file to assets/videos/ on your hosting (names are case-sensitive) and use MP4 with H.264 video and AAC audio."; });
  });
  play.onclick = () => (v.paused ? v.play() : v.pause());
  v.onclick = play.onclick;
  v.addEventListener("play", () => (play.textContent = "Pause")); v.addEventListener("pause", () => (play.textContent = "Play"));
  v.addEventListener("timeupdate", () => { seek.value = v.duration ? (v.currentTime / v.duration) * 100 : 0; time.textContent = fmt(v.currentTime) + " / " + fmt(v.duration); });
  v.addEventListener("loadedmetadata", () => (time.textContent = "0:00 / " + fmt(v.duration)));
  seek.oninput = () => { if (v.duration) v.currentTime = (seek.value / 100) * v.duration; };
  vol.oninput = () => { v.volume = vol.value; v.muted = v.volume === 0; mute.textContent = v.muted ? "Unmute" : "Mute"; };
  mute.onclick = () => { v.muted = !v.muted; mute.textContent = v.muted ? "Unmute" : "Mute"; };
  fs.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : (p.requestFullscreen || p.webkitRequestFullscreen).call(p));
  if (file) file.onchange = () => {
    userFile = true;
    const f = file.files[0]; if (!f) return;
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(f); load(url, f.name, "Playing a video from your device."); v.play().catch(() => {});
  };
})();
