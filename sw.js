/* sw.js - مشغل تطبيق العربيون */
const CACHE_NAME = "arabiyoon-silky-v4";
const CORE_ASSETS = [
  "./", "./index.html", "./core.js", "./manifest.json", "./vip.html",
  "./leaderboard.html", "./sign-in.html", "./sign-up.html", "./chat.html",
  "./forum.html", "./topic.html", "./edit-topic.html", "./messages.html",
  "./profile.html", "./edit-profile.html", "./online.html", "./members.html",
  "./notifications.html", "./photos.html", "./upload-photo.html",
  "./user-friends.html", "./user-photos.html", "./admin.html", "./404.html"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(CORE_ASSETS).catch(() => {})));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.map((k) => k !== CACHE_NAME ? caches.delete(k) : null))));
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const u = e.request.url || "";
  if (u.includes("firebaseio.com") || u.includes("googleapis.com") || u.includes("imgbb.com") || u.includes("gstatic.com")) return;
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res && res.status === 200 && res.type === "basic") {
        const cl = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(e.request, cl));
      }
      return res;
    }).catch(() => caches.match(e.request))
  );
});
