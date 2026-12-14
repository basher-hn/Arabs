/* core.js - المحرك المركزي لمنصة العربيون (Silky Minimalist Mobile UI) */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut, sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getDatabase, ref, set, get, push, update, remove, onValue, onDisconnect
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyAcWT6udXyxaO-NX85N1v-PFTzVJ9---NM",
  authDomain: "onchat-ef657.firebaseapp.com",
  databaseURL: "https://onchat-ef657-default-rtdb.firebaseio.com",
  projectId: "onchat-ef657",
  storageBucket: "onchat-ef657.appspot.com",
  messagingSenderId: "633382463794",
  appId: "1:633382463794:web:b400aefd8dc6c905390f2b"
};

const IMGBB_KEY = "6062c1a0e81e57b4484980358921462f";
const ADMIN_UID = "otdlWaB35AS5cNtnAo2VuUebadz2";
const DEFAULT_AVATAR = "https://i.imgur.com/3VuCLtW.png";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

const ArabiyoonCore = {
  auth, db, ADMIN_UID, DEFAULT_AVATAR,
  dbRefs: { ref, set, get, push, update, remove, onValue, onDisconnect },
  authHelpers: { sendPasswordResetEmail },
  currentUser: null, userProfile: null, activePage: "home", isRegistering: false,
  onReadyCallback: null, deferredInstallPrompt: null, _listenersStarted: false,
  _unreadNotifCount: 0, _unreadMsgCount: 0, _pendingFriendReqCount: 0, _pinnedAnnouncementData: null,

  SVG: {
    search: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7.5"/><path d="m20.5 20.5-4.2-4.2"/></svg>`,
    sliders: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="7" x2="14" y2="7"/><circle cx="17" cy="7" r="2.2"/><line x1="10" y1="17" x2="20" y2="17"/><circle cx="7" cy="17" r="2.2"/></svg>`,
    bell: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
    mail: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3 7 9 6 9-6"/></svg>`,
    pin: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-5.3-6.5-11a6.5 6.5 0 1 1 13 0c0 5.7-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.2"/></svg>`
  },

  REACTIONS: {
    like: { key: "like", emoji: "👍", label: "أعجبني", color: "#5282F5" },
    love: { key: "love", emoji: "❤️", label: "أحببته", color: "#F43F5E" },
    haha: { key: "haha", emoji: "😂", label: "أضحكني", color: "#F59E0B" },
    wow:  { key: "wow",  emoji: "😮", label: "أدهشني", color: "#EA580C" },
    sad:  { key: "sad",  emoji: "😢", label: "أحزنني", color: "#6366F1" },
    fire: { key: "fire", emoji: "🔥", label: "مميز",   color: "#5282F5" }
  },

  VIP_TIERS: {
    bronze: { key: "bronze", order: 1, name: "برونزي", fullName: "عضوية النخبة البرونزية", icon: "🥉", ribbonText: "عضوية النخبة البرونزية 🥉", frameClass: "arb-vip-frame-bronze", badgeClass: "arb-vip-badge-bronze", cardClass: "arb-vip-card-bronze", photoClass: "arb-vip-photo-bronze", textClass: "arb-vip-text-bronze", profileClass: "arb-prof-bronze", canCustomNameColor: false, canCustomBubbleColor: false, canCustomTitle: false, canCustomTheme: false, hasCrown: false },
    silver: { key: "silver", order: 2, name: "فضي", fullName: "عضوية النخبة الفضية", icon: "🥈", ribbonText: "عضوية النخبة الفضية 🥈", frameClass: "arb-vip-frame-silver", badgeClass: "arb-vip-badge-silver", cardClass: "arb-vip-card-silver", photoClass: "arb-vip-photo-silver", textClass: "arb-vip-text-silver", profileClass: "arb-prof-silver", canCustomNameColor: true, canCustomBubbleColor: false, canCustomTitle: false, canCustomTheme: false, hasCrown: false },
    gold: { key: "gold", order: 3, name: "ذهبي", fullName: "العضوية الذهبية الفاخرة", icon: "🥇", ribbonText: "العضوية الذهبية الفاخرة 🥇", frameClass: "arb-vip-frame-gold", badgeClass: "arb-vip-badge-gold", cardClass: "arb-vip-card-gold", photoClass: "arb-vip-photo-gold", textClass: "arb-vip-text-gold", profileClass: "arb-prof-gold", canCustomNameColor: true, canCustomBubbleColor: true, canCustomTitle: false, canCustomTheme: false, hasCrown: false },
    diamond: { key: "diamond", order: 4, name: "ماسي", fullName: "العضوية الماسية الكريستالية", icon: "💎", ribbonText: "العضوية الماسية الكريستالية 💎", frameClass: "arb-vip-frame-diamond", badgeClass: "arb-vip-badge-diamond", cardClass: "arb-vip-card-diamond", photoClass: "arb-vip-photo-diamond", textClass: "arb-vip-text-diamond", profileClass: "arb-prof-diamond", canCustomNameColor: true, canCustomBubbleColor: true, canCustomTitle: true, canCustomTheme: false, hasCrown: false },
    royal: { key: "royal", order: 5, name: "ملكي", fullName: "الديوان الملكي VIP", icon: "👑", ribbonText: "الديوان الملكي VIP 👑", frameClass: "arb-vip-frame-royal", badgeClass: "arb-vip-badge-royal", cardClass: "arb-vip-card-royal", photoClass: "arb-vip-photo-royal", textClass: "arb-vip-text-royal", profileClass: "arb-prof-royal", canCustomNameColor: true, canCustomBubbleColor: true, canCustomTitle: true, canCustomTheme: true, hasCrown: true }
  },

  VIP_MEDALS: {
    bronze_star: { label: "وسام البرونز", icon: "🥉", cls: "arb-m-bronze" },
    silver_shield: { label: "درع الفضة", icon: "🥈", cls: "arb-m-silver" },
    gold_crown: { label: "وسام الذهب", icon: "🥇", cls: "arb-m-gold" },
    diamond_gem: { label: "جوهرة الماس", icon: "💎", cls: "arb-m-diamond" },
    royal_king: { label: "الوسام الملكي", icon: "👑", cls: "arb-m-royal" },
    top_active: { label: "نجم التفاعل", icon: "🔥", cls: "arb-m-fire" },
    best_writer: { label: "قلم العربيون", icon: "✍️", cls: "arb-m-gold" },
    old_member: { label: "عضو مؤسس", icon: "🏛️", cls: "arb-m-silver" },
    vip_heart: { label: "محبوب الجميع", icon: "❤️", cls: "arb-m-royal" }
  },

  escapeHtml: function (str) {
    return String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  },

  getRankClass: function (rank) {
    const r = String(rank || "");
    if (r.includes("المؤسس") || r.includes("المدير") || r.includes("مدير")) return "arb-rank-founder";
    if (r.includes("أدار") || r.includes("إدار")) return "arb-rank-admin";
    if (r.includes("مشرف")) return "arb-rank-mod";
    if (r.includes("مميز") || r.includes("VIP")) return "arb-rank-vip";
    return "arb-rank-member";
  },

  getUserVip: function (u) {
    if (!u || !u.vip || typeof u.vip !== "object") return null;
    const v = u.vip;
    if (!v.active || !v.tier || !this.VIP_TIERS[v.tier]) return null;
    if (v.expiresAt && Number(v.expiresAt) > 0 && Number(v.expiresAt) < Date.now()) return null;
    return v;
  },
  getVipTierInfo: function (u) { const v = this.getUserVip(u); return v ? this.VIP_TIERS[v.tier] : null; },
  getVipFrameClass: function (u) { const t = this.getVipTierInfo(u); return t ? t.frameClass : ""; },
  getVipCardClass: function (u) { const t = this.getVipTierInfo(u); return t ? t.cardClass : ""; },
  getVipPhotoClass: function (u) { const t = this.getVipTierInfo(u); return t ? t.photoClass : ""; },
  getVipTextClass: function (u) { const t = this.getVipTierInfo(u); return t ? t.textClass : ""; },
  getVipProfileClass: function (u) { const t = this.getVipTierInfo(u); return t ? t.profileClass : ""; },

  renderVipBadge: function (u) {
    const t = this.getVipTierInfo(u);
    return t ? `<span class="arb-vip-badge ${t.badgeClass}">${t.icon} ${t.name}</span>` : "";
  },
  renderVipCrown: function (u) {
    const t = this.getVipTierInfo(u);
    if (!t) return "";
    if (t.hasCrown) return `<span class="arb-crown-float">👑</span>`;
    if (t.key === "diamond") return `<span class="arb-crown-float">💎</span>`;
    return "";
  },
  getCustomNameStyle: function (u) {
    const v = this.getUserVip(u), t = v ? this.VIP_TIERS[v.tier] : null;
    if (v && t) {
      if (t.canCustomNameColor && v.customNameColor && /^#[0-9A-Fa-f]{6}$/.test(v.customNameColor)) return `color:${v.customNameColor} !important; font-weight:700;`;
      if (v.tier === "royal")   return "color:#4f7df3 !important; font-weight:700;";
      if (v.tier === "diamond") return "color:#2563eb !important; font-weight:700;";
      if (v.tier === "gold")    return "color:#b45309 !important; font-weight:700;";
      if (v.tier === "silver")  return "color:#475569 !important; font-weight:700;";
      if (v.tier === "bronze")  return "color:#92400e !important; font-weight:700;";
    }
    return "";
  },
  renderUserMedals: function (u) {
    const v = this.getUserVip(u), tierInfo = this.getVipTierInfo(u);
    const medals = (v && Array.isArray(v.medals)) ? [...v.medals] : [];
    const autoMap = { bronze: "bronze_star", silver: "silver_shield", gold: "gold_crown", diamond: "diamond_gem", royal: "royal_king" };
    if (tierInfo && autoMap[tierInfo.key] && !medals.includes(autoMap[tierInfo.key])) medals.unshift(autoMap[tierInfo.key]);
    if (!medals.length) return "";
    const chips = medals.map((k) => this.VIP_MEDALS[k] ? `<span class="arb-medal-chip">${this.VIP_MEDALS[k].icon} ${this.VIP_MEDALS[k].label}</span>` : "").join("");
    return `<div class="arb-medals-box"><div class="arb-medals-title">أوسمة العضو</div><div class="arb-medals-grid">${chips}</div></div>`;
  },

  getLevelInfo: function (points) {
    const pts = Math.max(0, Number(points) || 0);
    let level = 1, startPts = 0, step = 40;
    while (level < 100) {
      step = level < 15 ? (40 + (level - 1) * 20) : (350 + (level - 14) * 65);
      if (pts >= startPts + step) { startPts += step; level++; } else break;
    }
    const isMax = level >= 100;
    const remainingPts = isMax ? 0 : Math.max(0, (startPts + step) - pts);
    const progressPct = isMax ? 100 : Math.min(100, Math.round(((pts - startPts) / step) * 100));
    let honorTitle = "عضو جديد", honorIcon = "✦";
    if (level >= 80) { honorTitle = "نخبة العربيون"; honorIcon = "👑"; }
    else if (level >= 50) { honorTitle = "عضو متألق"; honorIcon = "🏆"; }
    else if (level >= 25) { honorTitle = "عضو نشيط"; honorIcon = "✨"; }
    else if (level >= 10) { honorTitle = "عضو متفاعل"; honorIcon = "⭐"; }
    return { level, currentPts: pts, remainingPts, progressPct, isMax, honorTitle, honorIcon };
  },
  renderLevelBadge: function (points) { return `<span class="arb-lvl-pill">Lv.${this.getLevelInfo(points).level}</span>`; },

  _pendingReport: null,
  openReportModal: function (type, targetId, authorUid, authorName, snippet, linkUrl) {
    if (!this.currentUser) return;
    this._pendingReport = { type: type || "محتوى", targetId: targetId || "", authorUid: authorUid || "", authorName: authorName || "عضو", snippet: String(snippet || "").substring(0, 140), linkUrl: linkUrl || "index.html" };
    let ov = document.getElementById("arbReportOverlay");
    if (!ov) {
      ov = document.createElement("div"); ov.id = "arbReportOverlay"; ov.className = "arb-modal-overlay hidden"; ov.onclick = () => ArabiyoonCore.closeReportModal();
      ov.innerHTML = `<div class="arb-modal-card" onclick="event.stopPropagation()"><div class="arb-modal-head" style="background:#fff1f2; color:#e11d48;">إبلاغ الإدارة</div><div id="arbReportSummary" class="arb-info-note" style="margin:10px 0;"></div><select id="arbReportReason" class="arb-input"><option value="إساءة أدب أو ألفاظ غير لائقة">إساءة أدب أو ألفاظ غير لائقة</option><option value="صورة مخالفة">صورة مخالفة</option><option value="إزعاج">إزعاج</option><option value="سبب آخر">سبب آخر</option></select><textarea id="arbReportDetails" class="arb-textarea" placeholder="تفاصيل إضافية..."></textarea><div class="arb-row-between" style="margin-top:12px;"><button type="button" id="arbReportSendBtn" class="arb-btn arb-btn-danger" onclick="ArabiyoonCore.submitReportNow()">إرسال البلاغ</button><button type="button" class="arb-btn arb-btn-ghost" onclick="ArabiyoonCore.closeReportModal()">إلغاء</button></div></div>`;
      document.body.appendChild(ov);
    }
    document.getElementById("arbReportSummary").innerHTML = `<strong>${this.escapeHtml(this._pendingReport.type)}</strong> • بواسطة: ${this.escapeHtml(this._pendingReport.authorName)}`;
    ov.classList.remove("hidden");
  },
  closeReportModal: function () { const ov = document.getElementById("arbReportOverlay"); if (ov) ov.classList.add("hidden"); this._pendingReport = null; },
  submitReportNow: async function () {
    if (!this._pendingReport || !this.currentUser) return;
    const reason = document.getElementById("arbReportReason").value, det = document.getElementById("arbReportDetails").value.trim();
    const rRef = push(ref(db, "reports"));
    await set(rRef, { id: rRef.key, ...this._pendingReport, reason: det ? `${reason} - ${det}` : reason, reporterUid: this.currentUser.uid, reporterName: (this.userProfile && this.userProfile.name) || "عضو", timestamp: Date.now() });
    this.showToast("تم إرسال البلاغ بنجاح ✓"); this.closeReportModal();
  },

  addPoints: async function (amount) {
    if (!this.currentUser || !amount) return;
    try {
      const pRef = ref(db, `users/${this.currentUser.uid}/points`);
      const snap = await get(pRef);
      const updated = (snap.exists() ? (Number(snap.val()) || 0) : 0) + Number(amount);
      await set(pRef, updated);
      if (this.userProfile) this.userProfile.points = updated;
    } catch (e) {}
  },
  blockUser: async function (targetUid, targetName) {
    if (!this.currentUser || !targetUid || targetUid === this.currentUser.uid || targetUid === ADMIN_UID) return false;
    if (!confirm(`هل تريد حظر (${targetName || "هذا العضو"})؟`)) return false;
    await set(ref(db, `blocks/${this.currentUser.uid}/${targetUid}`), true);
    this.showToast("تم الحظر ✓"); return true;
  },
  unblockUser: async function (targetUid) {
    if (!this.currentUser || !targetUid) return false;
    await remove(ref(db, `blocks/${this.currentUser.uid}/${targetUid}`));
    this.showToast("تم فك الحظر ✓"); return true;
  },
  isAdmin: function () { return !!(this.currentUser && this.currentUser.uid === ADMIN_UID); },
  isStaff: function () {
    if (this.isAdmin()) return true;
    const r = (this.userProfile && this.userProfile.rank) ? String(this.userProfile.rank) : "";
    return ["المؤسس", "المدير", "مدير الموقع", "أداري", "إداري", "أدارية", "مشرف", "مشرفة"].some((k) => r.includes(k));
  },
  formatTime: function (ts) { return !ts ? "الآن" : new Date(ts).toLocaleString("ar-IQ", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "short" }); },
  formatRelativeTime: function (ts) {
    if (!ts || isNaN(ts)) return "الآن";
    const diff = Math.floor((Date.now() - Number(ts)) / 1000);
    if (diff < 60) return "الآن";
    const m = Math.floor(diff / 60); if (m < 60) return `منذ ${m} د`;
    const h = Math.floor(m / 60); if (h < 24) return `منذ ${h} س`;
    const d = Math.floor(h / 24); if (d < 7) return `منذ ${d} ي`;
    return this.formatTime(ts);
  },
  uploadImage: async function (file) {
    if (!file) throw new Error("لم يتم اختيار صورة");
    const fd = new FormData(); fd.append("image", file);
    const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_KEY}`, { method: "POST", body: fd });
    const data = await res.json();
    if (data && data.success && data.data) return (data.data.image && data.data.image.url) || data.data.display_url || data.data.url;
    throw new Error("فشل رفع الصورة");
  },
  sendWelcomeMessageFromAdmin: async function (newUid, newName) {
    if (!newUid || newUid === ADMIN_UID) return;
    try {
      let adminAv = DEFAULT_AVATAR;
      const aSnap = await get(ref(db, "users/" + ADMIN_UID));
      if (aSnap.exists() && aSnap.val().avatar) adminAv = aSnap.val().avatar;
      const roomId = [ADMIN_UID, newUid].sort().join("_");
      const mRef = push(ref(db, "privateMessages/" + roomId));
      await set(mRef, { id: mRef.key, senderUid: ADMIN_UID, senderName: "إدارة العربيون", senderAvatar: adminAv, receiverUid: newUid, text: `أهلاً بك يا ${newName} في منصة العربيون ✨\nيسعدنا انضمامك إلينا ونتمنى لك أوقاتاً ممتعة!`, read: false, timestamp: Date.now() });
    } catch (e) {}
  },
  syncUserEverywhere: async function (uid, newName, newAvatar, extraFields) {
    const updates = {}; updates[`users/${uid}/name`] = newName; updates[`users/${uid}/avatar`] = newAvatar;
    if (extraFields) Object.keys(extraFields).forEach((k) => { updates[`users/${uid}/${k}`] = extraFields[k]; });
    const onSnap = await get(ref(db, `online/${uid}`));
    if (onSnap.exists()) { updates[`online/${uid}/name`] = newName; updates[`online/${uid}/avatar`] = newAvatar; }
    await update(ref(db), updates);
  },
  syncUserRankEverywhere: async function (uid, newRank) {
    const updates = {}; updates[`users/${uid}/rank`] = newRank;
    const onSnap = await get(ref(db, `online/${uid}`));
    if (onSnap.exists()) updates[`online/${uid}/rank`] = newRank;
    await update(ref(db), updates);
  },
  sendNotification: async function (targetUid, type, text, linkUrl) {
    if (!targetUid || !this.currentUser || targetUid === this.currentUser.uid || type === "message") return;
    let icon = "fa-bell", color = "#5282f5";
    if (type === "like") { icon = "fa-heart"; color = "#f43f5e"; }
    else if (type === "comment" || type === "reply") { icon = "fa-comment"; color = "#5282f5"; }
    else if (type === "friend") { icon = "fa-user-plus"; color = "#10b981"; }
    const nRef = push(ref(db, "notifications/" + targetUid));
    await set(nRef, { id: nRef.key, icon, color, text, linkUrl: linkUrl || "index.html", read: false, timestamp: Date.now() });
  },
  showToast: function (msg) {
    let t = document.getElementById("arbToast");
    if (!t) { t = document.createElement("div"); t.id = "arbToast"; t.className = "arb-toast hidden"; document.body.appendChild(t); }
    t.innerText = msg; t.classList.remove("hidden");
    clearTimeout(window._arbToastT); window._arbToastT = setTimeout(() => t.classList.add("hidden"), 2500);
  },
  showSplash: function () {
    if (document.getElementById("arbSplash")) return;
    const s = document.createElement("div"); s.id = "arbSplash"; s.className = "arb-splash";
    s.innerHTML = `<div class="arb-splash-box"><div class="arb-splash-name">العربيون</div><div class="arb-splash-sub">جاري التحميل...</div></div>`;
    document.body.appendChild(s);
    clearTimeout(this._splashFailsafe);
    this._splashFailsafe = setTimeout(() => this.hideSplash(), 4000);
  },
  hideSplash: function () {
    clearTimeout(this._splashFailsafe);
    const s = document.getElementById("arbSplash");
    if (s) { s.style.opacity = "0"; setTimeout(() => { if (s && s.parentNode) s.remove(); }, 220); }
  },
  setupPwa: function () {
    document.documentElement.dir = "rtl"; document.documentElement.lang = "ar";
    if (!document.getElementById("arb-manifest")) { const m = document.createElement("link"); m.id = "arb-manifest"; m.rel = "manifest"; m.href = "manifest.json"; document.head.appendChild(m); }
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
    window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); this.deferredInstallPrompt = e; const b = document.getElementById("arbInstallBtn"); if (b) b.classList.remove("hidden"); });
  },
  triggerPwaInstall: async function () {
    if (!this.deferredInstallPrompt) { this.showToast("من قائمة المتصفح اختر (إضافة إلى الشاشة الرئيسية)"); return; }
    this.deferredInstallPrompt.prompt(); this.deferredInstallPrompt = null;
  },

  injectStyles: function () {
    this.setupPwa();
    if (!document.getElementById("arb-fa")) { const fa = document.createElement("link"); fa.id = "arb-fa"; fa.rel = "stylesheet"; fa.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"; document.head.appendChild(fa); }
    if (!document.getElementById("arb-font")) { const gf = document.createElement("link"); gf.id = "arb-font"; gf.rel = "stylesheet"; gf.href = "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap"; document.head.appendChild(gf); }
    if (!document.getElementById("arb-core-css")) {
      const st = document.createElement("style"); st.id = "arb-core-css";
      st.textContent = `
        :root {
          --arb-bg: #ffffff;
          --arb-surface: #f2f6ff;
          --arb-surface-2: #f6f7f9;
          --arb-surface-soft: #f2f6ff;
          --arb-border: rgba(82, 130, 245, 0.12);
          --arb-border-subtle: rgba(15, 23, 42, 0.05);
          --arb-text: #1e293b;
          --arb-text-muted: #64748b;
          --arb-gold: #5282f5;
          --arb-emerald: #10b981;
          --arb-crimson: #e11d48;
          --arb-input-bg: #f6f7f9;
        }
        * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
        html, body { max-width: 100%; overflow-x: hidden; background: #ffffff; }
        body {
          margin: 0;
          padding: calc(64px + env(safe-area-inset-top)) 0 calc(80px + env(safe-area-inset-bottom)) 0;
          font-family: -apple-system, BlinkMacSystemFont, "SF Pro Arabic", "SF Pro Display", "IBM Plex Sans Arabic", sans-serif !important;
          background: #ffffff; color: var(--arb-text); text-align: right; -webkit-font-smoothing: antialiased;
        }
        body, input, textarea, button, select { font-family: -apple-system, BlinkMacSystemFont, "SF Pro Arabic", "SF Pro Display", "IBM Plex Sans Arabic", sans-serif !important; }
        input, textarea, select { -webkit-appearance: none; font-size: 15px; }
        a { color: inherit; }

        .arb-shell { width: 100%; max-width: 460px; margin: 0 auto; padding: 0 16px; }
        .hidden { display: none !important; }
        .arb-row-between { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
        .arb-flex { display: flex; align-items: center; gap: 10px; }

        .silky-navbar {
          position: fixed; top: 0; left: 0; right: 0;
          height: calc(60px + env(safe-area-inset-top));
          padding: env(safe-area-inset-top) 16px 0 16px;
          background: rgba(255, 255, 255, 0.92);
          backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
          z-index: 950; display: flex; align-items: center; justify-content: center;
        }
        .silky-navbar-inner { width: 100%; max-width: 460px; display: flex; align-items: center; justify-content: space-between; gap: 10px; }
        .silky-page-title { font-size: 21px; font-weight: 700; color: #1e293b; text-decoration: none; letter-spacing: -0.3px; }
        .silky-nav-group { display: flex; align-items: center; gap: 9px; }

        .arb-icon-btn {
          position: relative; width: 40px; height: 40px; border-radius: 13px;
          display: inline-flex; align-items: center; justify-content: center;
          background: #eff4ff; color: #4f7df3; border: none; font-size: 15px;
          text-decoration: none; cursor: pointer; transition: transform 0.14s ease, background 0.15s ease;
        }
        .arb-icon-btn:active { transform: scale(0.93); background: #e2ecff; }
        .arb-icon-btn.gold-solid { background: #eff4ff; color: #4f7df3; }

        .arb-badge {
          position: absolute; top: -3px; left: -3px; min-width: 17px; height: 17px; padding: 0 4px;
          border-radius: 999px; background: #5282f5; color: #ffffff; font-size: 9.5px; font-weight: 700;
          display: flex; align-items: center; justify-content: center; border: 2px solid #ffffff;
        }
        .arb-badge.green { background: #10b981; }

        .arb-card { background: #f2f6ff; border-radius: 20px; padding: 16px 18px; margin: 12px 0; border: none; }
        .arb-card.alt-gray { background: #f6f7f9; }
        .arb-section-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; font-size: 15px; font-weight: 700; color: #1e293b; }

        .arb-av-frame { position: relative; width: 38px; height: 38px; border-radius: 50%; flex-shrink: 0; background: #e2e8f0; }
        .arb-av-frame img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; display: block; }

        .arb-drawer-ov { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.28); backdrop-filter: blur(5px); -webkit-backdrop-filter: blur(5px); z-index: 1000; opacity: 0; visibility: hidden; transition: all 0.24s; }
        .arb-drawer-ov.open { opacity: 1; visibility: visible; }
        .arb-drawer {
          position: fixed; top: 0; right: -295px; width: 280px; max-width: 84vw; height: 100%;
          background: #ffffff; padding: calc(18px + env(safe-area-inset-top)) 16px calc(24px + env(safe-area-inset-bottom)) 16px;
          z-index: 1001; transition: right 0.26s cubic-bezier(0.2, 0.9, 0.2, 1); overflow-y: auto;
          box-shadow: -12px 0 40px rgba(15, 23, 42, 0.08);
        }
        .arb-drawer-ov.open .arb-drawer { right: 0; }
        .arb-drawer-link {
          display: flex; align-items: center; gap: 11px; width: 100%; padding: 11px 14px; margin: 6px 0; border-radius: 14px;
          background: #f6f7f9; border: none; color: #1e293b; text-decoration: none; font-size: 13.5px; font-weight: 600; cursor: pointer; text-align: right;
        }
        .arb-drawer-link i { width: 18px; text-align: center; color: #5282f5; }
        .arb-drawer-link.active { background: #eff4ff; color: #4f7df3; font-weight: 700; }
        .arb-drawer-link.vip-special { background: #5282f5; color: #ffffff; }
        .arb-drawer-link.vip-special i { color: #ffffff; }

        .silky-tabbar {
          position: fixed; bottom: 0; left: 0; right: 0; background: rgba(255, 255, 255, 0.94);
          backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); border-top: 1px solid rgba(15, 23, 42, 0.05);
          padding: 7px 10px calc(7px + env(safe-area-inset-bottom)) 10px; z-index: 960; display: flex; justify-content: center;
        }
        .silky-tabbar-inner { width: 100%; max-width: 460px; display: flex; align-items: center; justify-content: space-around; }
        .silky-tab-item { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 3px; text-decoration: none; color: #94a3b8; font-size: 10.5px; font-weight: 600; padding: 3px 0; }
        .silky-tab-item i { font-size: 17px; }
        .silky-tab-item.active { color: #5282f5; font-weight: 700; }

        .arb-btn {
          display: inline-flex; align-items: center; justify-content: center; gap: 6px;
          padding: 8px 18px; border-radius: 999px; font-size: 13px; font-weight: 600;
          cursor: pointer; text-decoration: none; border: none; transition: transform 0.14s ease;
        }
        .arb-btn:active { transform: scale(0.96); }
        .arb-btn-gold { background: #5282f5; color: #ffffff; }
        .arb-btn-emerald { background: #10b981; color: #ffffff; }
        .arb-btn-danger { background: #f43f5e; color: #ffffff; }
        .arb-btn-ghost { background: #eff4ff; color: #4f7df3; }
        .arb-btn-full { display: flex; width: 100%; padding: 12px; }

        .arb-input, .arb-textarea, .arb-select {
          display: block; width: 100%; padding: 11px 14px; margin: 6px 0;
          border-radius: 14px; border: 1px solid transparent; background: #ffffff; color: #1e293b;
          font-size: 14.5px; font-weight: 500; text-align: right; outline: none;
        }
        body > .arb-shell > .arb-input, .arb-modal-card .arb-input, .arb-modal-card .arb-textarea { background: #f6f7f9; }
        .arb-input:focus, .arb-textarea:focus { border-color: rgba(82, 130, 245, 0.45); }
        .arb-textarea { min-height: 88px; resize: vertical; line-height: 1.65; }

        .arb-rank { display: inline-flex; align-items: center; gap: 3px; padding: 2px 9px; border-radius: 999px; font-size: 10.5px; font-weight: 600; }
        .arb-rank-founder { background: #5282f5; color: #ffffff; }
        .arb-rank-admin   { background: #eff4ff; color: #4f7df3; }
        .arb-rank-mod     { background: #ecfdf5; color: #059669; }
        .arb-rank-vip     { background: #fef3c7; color: #b45309; }
        .arb-rank-member  { background: rgba(100, 116, 139, 0.1); color: #64748b; }

        .arb-lvl-pill { position: absolute; top: -4px; right: -4px; z-index: 6; padding: 1px 5px; border-radius: 999px; font-size: 8.5px; font-weight: 700; background: #5282f5; color: #ffffff; border: 1.5px solid #ffffff; pointer-events: none; }
        .arb-crown-float { position: absolute; top: -10px; left: -3px; z-index: 9; font-size: 12px; pointer-events: none; }
        .arb-vip-badge { display: inline-flex; align-items: center; gap: 3px; padding: 2px 9px; border-radius: 999px; font-size: 10px; font-weight: 700; vertical-align: middle; }
        .arb-vip-badge-bronze { background: #fef3c7; color: #92400e; } .arb-vip-badge-silver { background: #f1f5f9; color: #475569; }
        .arb-vip-badge-gold { background: #fef08a; color: #854d0e; } .arb-vip-badge-diamond { background: #e0f2fe; color: #0369a1; }
        .arb-vip-badge-royal { background: #5282f5; color: #ffffff; }

        .arb-vip-frame-bronze { padding: 2px; background: #d97706 !important; } .arb-vip-frame-silver { padding: 2px; background: #94a3b8 !important; }
        .arb-vip-frame-gold { padding: 2px; background: #f59e0b !important; } .arb-vip-frame-diamond { padding: 2px; background: #38bdf8 !important; }
        .arb-vip-frame-royal { padding: 2px; background: linear-gradient(135deg, #5282f5, #818cf8) !important; }

        .arb-vip-card-bronze { background: #fdfaf5 !important; } .arb-vip-card-silver { background: #f6f8fb !important; }
        .arb-vip-card-gold { background: #fefcf3 !important; } .arb-vip-card-diamond { background: #f0f7ff !important; }
        .arb-vip-card-royal { background: #eef4ff !important; }

        .arb-vip-photo-bronze { border: 2px solid #d97706 !important; } .arb-vip-photo-silver { border: 2px solid #94a3b8 !important; }
        .arb-vip-photo-gold { border: 2px solid #f59e0b !important; } .arb-vip-photo-diamond { border: 2px solid #38bdf8 !important; }
        .arb-vip-photo-royal { border: 2px solid #5282f5 !important; }

        .arb-medals-box { background: #ffffff; border-radius: 16px; padding: 12px; margin: 8px 0; text-align: center; }
        .arb-medals-title { font-size: 12.5px; font-weight: 700; color: #1e293b; margin-bottom: 8px; }
        .arb-medals-grid { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; }
        .arb-medal-chip { display: inline-flex; align-items: center; gap: 4px; padding: 5px 11px; border-radius: 999px; font-size: 11px; font-weight: 600; background: #eff4ff; color: #4f7df3; }

        .arb-pinned-banner { background: #eff4ff; color: #4f7df3; border-radius: 16px; padding: 11px 14px; margin: 8px 0; font-size: 12.5px; font-weight: 600; }
        .arb-info-note { background: #f6f7f9; border-radius: 16px; padding: 14px; font-size: 13px; font-weight: 500; text-align: center; color: #64748b; }

        .arb-toast { position: fixed; top: calc(66px + env(safe-area-inset-top)); left: 50%; transform: translateX(-50%); background: #1e293b; color: #ffffff; border-radius: 999px; padding: 9px 18px; font-size: 12.5px; font-weight: 600; z-index: 99998; max-width: 90%; text-align: center; }
        .arb-splash { position: fixed; inset: 0; background: #ffffff; z-index: 99999; display: flex; align-items: center; justify-content: center; transition: opacity 0.22s; }
        .arb-splash-box { text-align: center; padding: 28px 36px; border-radius: 22px; background: #f2f6ff; }
        .arb-splash-name { font-size: 21px; font-weight: 700; color: #1e293b; }
        .arb-splash-sub { font-size: 12.5px; color: #64748b; margin-top: 4px; }

        .arb-modal-overlay { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.32); backdrop-filter: blur(5px); -webkit-backdrop-filter: blur(5px); z-index: 99995; display: flex; align-items: flex-end; justify-content: center; }
        .arb-modal-card { width: 100%; max-width: 460px; background: #ffffff; border-radius: 22px 22px 0 0; padding: 18px 16px calc(20px + env(safe-area-inset-bottom)) 16px; }
        .arb-modal-head { padding: 9px 12px; border-radius: 12px; font-size: 14px; font-weight: 700; margin-bottom: 10px; }

        .arb-zoom-img { position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important; max-width: none !important; max-height: none !important; object-fit: contain !important; background: rgba(15, 23, 42, 0.94) !important; z-index: 99999 !important; margin: 0 !important; border: none !important; border-radius: 0 !important; }
        .arb-footer { text-align: center; font-size: 11.5px; color: #94a3b8; padding: 16px 8px; font-weight: 500; }
      `;
      document.head.appendChild(st);
    }
  },

  updateHeaderBadgesUI: function () {
    const m = document.getElementById("arbMsgBadge"); if (m) { m.innerText = this._unreadMsgCount; m.classList.toggle("hidden", this._unreadMsgCount === 0); }
    const n = document.getElementById("arbNotifBadge"); if (n) { n.innerText = this._unreadNotifCount; n.classList.toggle("hidden", this._unreadNotifCount === 0); }
    const f = document.getElementById("arbFriendBadge"); if (f) { f.innerText = this._pendingFriendReqCount; f.classList.toggle("hidden", this._pendingFriendReqCount === 0); }
    const host = document.getElementById("arbPinnedHost");
    if (host) {
      const d = this._pinnedAnnouncementData;
      if (d && d.active && d.text) { host.classList.remove("hidden"); host.innerHTML = `<div class="arb-pinned-banner">${this.escapeHtml(d.text)}</div>`; }
      else { host.classList.add("hidden"); host.innerHTML = ""; }
    }
  },

  renderHeader: function (pageType) {
    const target = document.getElementById("arb-header");
    if (!target) return;
    if (pageType === "auth") {
      target.innerHTML = `<div style="text-align:center; padding:22px 10px 8px 10px;"><div style="font-size:24px; font-weight:700; color:#1e293b;">العربيون</div><div style="font-size:13px; color:#64748b; margin-top:4px;">مجتمع التواصل الاجتماعي الحديث</div></div>`;
      return;
    }
    const u = this.userProfile || {}, uName = this.escapeHtml(u.name || "عضو"), uRank = this.escapeHtml(this.isAdmin() ? (u.rank || "المؤسس") : (u.rank || "عضو")), uAv = u.avatar || DEFAULT_AVATAR;
    target.innerHTML = `
      <header class="silky-navbar">
        <div class="silky-navbar-inner">
          <a href="index.html" class="silky-page-title">العربيون</a>
          <div class="silky-nav-group">
            <a href="members.html" class="arb-icon-btn" title="البحث والأعضاء">${this.SVG.search}</a>
            <a href="messages.html" class="arb-icon-btn" title="الرسائل الخاصة">${this.SVG.mail}<span id="arbMsgBadge" class="arb-badge hidden">0</span></a>
            <a href="notifications.html" class="arb-icon-btn" title="الإشعارات">${this.SVG.bell}<span id="arbNotifBadge" class="arb-badge hidden">0</span></a>
            <button type="button" id="arbMenuBtn" class="arb-icon-btn" title="القائمة">${this.SVG.sliders}</button>
          </div>
        </div>
      </header>
      <div id="arbPinnedHost" class="hidden"></div>
      <div class="arb-drawer-ov" id="arbDrawerOv">
        <div class="arb-drawer">
          <div class="arb-row-between" style="padding-bottom:14px; margin-bottom:10px;">
            <a href="profile.html" class="arb-flex" style="text-decoration:none; min-width:0;">
              <img src="${uAv}" style="width:44px; height:44px; border-radius:50%; object-fit:cover;">
              <div style="min-width:0;"><div style="font-size:14.5px; font-weight:700; color:#1e293b; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${uName}</div><div style="font-size:11.5px; color:#64748b;">${uRank} • Lv.${this.getLevelInfo(u.points).level}</div></div>
            </a>
            <button type="button" id="arbDrawerClose" class="arb-icon-btn"><i class="fa-solid fa-xmark"></i></button>
          </div>
          ${this.isAdmin() ? `<a href="admin.html" class="arb-drawer-link active"><i class="fa-solid fa-shield-halved"></i> لوحة الإدارة والتحكم</a>` : ""}
          <a href="vip.html" class="arb-drawer-link vip-special"><i class="fa-solid fa-crown"></i> عضويات VIP الملكية</a>
          <a href="index.html" class="arb-drawer-link ${this.activePage==='home'?'active':''}"><i class="fa-solid fa-house"></i> الرئيسية</a>
          <a href="profile.html" class="arb-drawer-link ${this.activePage==='profile'?'active':''}"><i class="fa-solid fa-user"></i> الملف الشخصي</a>
          <a href="edit-profile.html" class="arb-drawer-link"><i class="fa-solid fa-user-pen"></i> تعديل الملف</a>
          <a href="leaderboard.html" class="arb-drawer-link ${this.activePage==='leaderboard'?'active':''}"><i class="fa-solid fa-trophy"></i> المتصدرون</a>
          <a href="online.html" class="arb-drawer-link ${this.activePage==='online'?'active':''}"><i class="fa-solid fa-signal"></i> المتواجدون الآن</a>
          <a href="members.html" class="arb-drawer-link ${this.activePage==='members'?'active':''}"><i class="fa-solid fa-users"></i> دليل الأعضاء</a>
          <a href="chat.html" class="arb-drawer-link ${this.activePage==='chat'?'active':''}"><i class="fa-solid fa-comments"></i> الدردشة العامة</a>
          <a href="messages.html" class="arb-drawer-link ${this.activePage==='messages'?'active':''}"><i class="fa-solid fa-envelope"></i> الرسائل الخاصة</a>
          <a href="forum.html" class="arb-drawer-link ${this.activePage==='forums'?'active':''}"><i class="fa-solid fa-scroll"></i> المنتديات</a>
          <a href="user-friends.html" class="arb-drawer-link ${this.activePage==='friends'?'active':''}"><i class="fa-solid fa-user-group"></i> الأصدقاء والطلبات <span id="arbFriendBadge" class="arb-badge green hidden" style="position:static; margin-right:auto;">0</span></a>
          <a href="upload-photo.html" class="arb-drawer-link ${this.activePage==='photos'?'active':''}"><i class="fa-solid fa-images"></i> معرض الصور</a>
          <a href="user-photos.html" class="arb-drawer-link"><i class="fa-solid fa-photo-film"></i> ألبوم صوري</a>
          <a href="photos.html" class="arb-drawer-link"><i class="fa-solid fa-cloud-arrow-up"></i> رفع صورة</a>
          <button type="button" id="arbInstallBtn" class="arb-drawer-link ${this.deferredInstallPrompt?'':'hidden'}" onclick="ArabiyoonCore.triggerPwaInstall()"><i class="fa-solid fa-mobile-screen-button"></i> تثبيت التطبيق</button>
          <button type="button" class="arb-drawer-link" style="color:var(--arb-crimson); margin-top:12px;" id="arbLogoutBtn"><i class="fa-solid fa-right-from-bracket" style="color:var(--arb-crimson);"></i> تسجيل الخروج</button>
        </div>
      </div>
    `;
    const ov = document.getElementById("arbDrawerOv");
    document.getElementById("arbMenuBtn").onclick = () => ov.classList.add("open");
    document.getElementById("arbDrawerClose").onclick = () => ov.classList.remove("open");
    ov.onclick = (e) => { if (e.target === ov) ov.classList.remove("open"); };
    document.getElementById("arbLogoutBtn").onclick = () => { if (confirm("هل تريد تسجيل الخروج؟")) this.logout(); };
    this.updateHeaderBadgesUI();
    if (this.currentUser && !this._listenersStarted) { this._listenersStarted = true; this.startCoreBadgesListeners(); }
  },

  renderFooter: function () { const f = document.getElementById("arb-footer"); if (f) f.innerHTML = `<div class="arb-footer">العربيون © 2026</div>`; },
  renderBottomDock: function () {
    const old = document.getElementById("arbBottomDock"); if (old) old.remove();
    const dock = document.createElement("nav"); dock.id = "arbBottomDock"; dock.className = "silky-tabbar";
    const tabs = [
      { key: "home", label: "الرئيسية", icon: "fa-house", url: "index.html" },
      { key: "chat", label: "الدردشة", icon: "fa-comments", url: "chat.html" },
      { key: "forums", label: "المنتدى", icon: "fa-scroll", url: "forum.html" },
      { key: "vip", label: "VIP", icon: "fa-crown", url: "vip.html" },
      { key: "profile", label: "حسابي", icon: "fa-user", url: "profile.html" }
    ];
    dock.innerHTML = `<div class="silky-tabbar-inner">${tabs.map((t) => `<a href="${t.url}" class="silky-tab-item ${this.activePage===t.key?'active':''}"><i class="fa-solid ${t.icon}"></i><span>${t.label}</span></a>`).join("")}</div>`;
    document.body.appendChild(dock);
  },

  startCoreBadgesListeners: function () {
    const myUid = this.currentUser.uid;
    onValue(ref(db, "siteSettings/announcement"), (s) => { this._pinnedAnnouncementData = s.exists() ? s.val() : null; this.updateHeaderBadgesUI(); }, () => {});
    onValue(ref(db, "friends/" + myUid), (s) => { let c = 0; if (s.exists()) s.forEach((ch) => { const v = ch.val(); if (v && v.status === "pending_received") c++; }); this._pendingFriendReqCount = c; this.updateHeaderBadgesUI(); }, () => {});
    onValue(ref(db, "notifications/" + myUid), (s) => { let c = 0; if (s.exists()) s.forEach((ch) => { const v = ch.val(); if (v && !v.read) c++; }); this._unreadNotifCount = c; this.updateHeaderBadgesUI(); }, () => {});
    onValue(ref(db, "privateMessages"), (s) => {
      let c = 0;
      if (s.exists()) s.forEach((r) => { if ((r.key || "").split("_").includes(myUid)) r.forEach((m) => { const v = m.val(); if (v && v.senderUid !== myUid && !v.read) c++; }); });
      this._unreadMsgCount = c; this.updateHeaderBadgesUI();
    }, () => {});
  },

  register: async function (name, email, password, gender, avatarFile) {
    this.isRegistering = true;
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      let av = DEFAULT_AVATAR; if (avatarFile) av = await this.uploadImage(avatarFile);
      await set(ref(db, "users/" + cred.user.uid), { uid: cred.user.uid, name, email, gender: gender || "ذكر", avatar: av, coverUrl: "", bio: "مرحباً بكم في ملفي الشخصي على منصة العربيون", city: "العراق", rank: cred.user.uid === ADMIN_UID ? "المؤسس" : "عضو جديد", points: 0, banned: false, createdAt: Date.now() });
      await this.sendWelcomeMessageFromAdmin(cred.user.uid, name);
      this.isRegistering = false; window.location.replace("index.html");
    } catch (e) { this.isRegistering = false; throw e; }
  },
  login: async function (email, password) { await signInWithEmailAndPassword(auth, email, password); window.location.replace("index.html"); },
  loginWithGoogle: async function () {
    this.isRegistering = true;
    try {
      const prov = new GoogleAuthProvider(); prov.setCustomParameters({ prompt: "select_account" });
      const cred = await signInWithPopup(auth, prov); const u = cred.user;
      const uRef = ref(db, "users/" + u.uid); const snap = await get(uRef);
      if (!snap.exists()) {
        const newName = u.displayName || u.email.split("@")[0];
        await set(uRef, { uid: u.uid, name: newName, email: u.email, gender: "ذكر", avatar: u.photoURL || DEFAULT_AVATAR, coverUrl: "", bio: "مرحباً بكم في ملفي الشخصي على منصة العربيون", city: "العراق", rank: u.uid === ADMIN_UID ? "المؤسس" : "عضو جديد", points: 0, banned: false, createdAt: Date.now() });
        await this.sendWelcomeMessageFromAdmin(u.uid, newName);
      }
      this.isRegistering = false; window.location.replace("index.html");
    } catch (e) { this.isRegistering = false; throw e; }
  },
  logout: async function () {
    try { if (this.currentUser) await remove(ref(db, "online/" + this.currentUser.uid)); } catch (e) {}
    await signOut(auth);
    window.location.replace("sign-in.html");
  },

  init: function (options) {
    const pageType = (options && options.pageType) || "app";
    this.activePage = (options && options.activePage) || "home";
    this.onReadyCallback = (options && options.onReady) || null;
    this.injectStyles();
    if (pageType === "app") this.showSplash();
    this.renderHeader(pageType); this.renderFooter();
    if (pageType === "app") this.renderBottomDock();

    onAuthStateChanged(auth, async (user) => {
      if (this.isRegistering) return;
      if (user) {
        if (pageType === "auth") { window.location.replace("index.html"); return; }
        this.currentUser = user;
        const fallbackName = user.displayName || (user.email ? user.email.split("@")[0] : "عضو");
        const defaultProfile = {
          uid: user.uid, name: fallbackName, email: user.email || "", gender: "ذكر",
          avatar: user.photoURL || DEFAULT_AVATAR, coverUrl: "",
          bio: "مرحباً بكم في منصة العربيون", city: "العراق",
          rank: user.uid === ADMIN_UID ? "المؤسس" : "عضو جديد",
          points: 0, banned: false, createdAt: Date.now()
        };

        try {
          const snapPromise = get(ref(db, "users/" + user.uid));
          const timeoutPromise = new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 3500));
          const snap = await Promise.race([snapPromise, timeoutPromise]);

          if (snap && snap.exists()) {
            this.userProfile = snap.val();
            if (user.uid === ADMIN_UID && !this.userProfile.rank) {
              this.userProfile.rank = "المؤسس";
              update(ref(db, "users/" + user.uid), { rank: "المؤسس" }).catch(() => {});
            }
          } else {
            this.userProfile = defaultProfile;
            set(ref(db, "users/" + user.uid), this.userProfile).catch(() => {});
            this.sendWelcomeMessageFromAdmin(user.uid, fallbackName);
          }
        } catch (err) {
          this.userProfile = this.userProfile || defaultProfile;
        }

        if (this.userProfile && this.userProfile.banned && user.uid !== ADMIN_UID) {
          alert("تم حظر هذا الحساب."); await this.logout(); return;
        }

        // تحديث حالة الاتصال بشكل غير معطّل للصفحة حتى لو لم تُحدث قواعد الفايربيس بعد
        try {
          const onRef = ref(db, "online/" + user.uid);
          set(onRef, { uid: user.uid, name: this.userProfile.name, avatar: this.userProfile.avatar, rank: this.userProfile.rank || "عضو", lastSeen: Date.now() }).catch(() => {});
          onDisconnect(onRef).remove().catch(() => {});
        } catch (e) {}

        onValue(ref(db, "users/" + user.uid), async (ls) => {
          if (ls.exists()) {
            const up = ls.val();
            if (up.banned && user.uid !== ADMIN_UID) { alert("تم حظر الحساب."); await this.logout(); return; }
            const changed = JSON.stringify(this.userProfile) !== JSON.stringify(up);
            this.userProfile = up;
            if (changed) this.renderHeader("app");
          }
        }, () => {});

        this.renderHeader("app");
        this.renderBottomDock();
        this.hideSplash();
        if (this.onReadyCallback) this.onReadyCallback(this.userProfile);
      } else {
        this.hideSplash();
        if (pageType === "app") window.location.replace("sign-in.html");
      }
    });
  }
};

window.ArabiyoonCore = ArabiyoonCore;
export default ArabiyoonCore;
