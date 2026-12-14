/* core.js - المحرك المركزي الفاخر لمنصة العربيون */
/* هوية الفخامة الليلية (Obsidian & Champagne Gold) + وضع لؤلؤي نهاري اختياري */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getDatabase,
  ref,
  set,
  get,
  push,
  update,
  remove,
  onValue,
  onDisconnect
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
const THEME_STORAGE_KEY = "arabiyoon_theme_mode_v1";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

const ArabiyoonCore = {
  auth,
  db,
  ADMIN_UID,
  DEFAULT_AVATAR,
  dbRefs: { ref, set, get, push, update, remove, onValue, onDisconnect },
  authHelpers: { sendPasswordResetEmail },
  currentUser: null,
  userProfile: null,
  activePage: "home",
  isRegistering: false,
  onReadyCallback: null,
  deferredInstallPrompt: null,
  _listenersStarted: false,
  _unreadNotifCount: 0,
  _unreadMsgCount: 0,
  _pendingFriendReqCount: 0,
  _pinnedAnnouncementData: null,

  /* ===== تفاعلات المنشورات بستايل فيسبوك ===== */
  REACTIONS: {
    like: { key: "like", emoji: "👍", label: "أعجبني", color: "#38bdf8" },
    love: { key: "love", emoji: "❤️", label: "أحببته", color: "#fb7185" },
    haha: { key: "haha", emoji: "😂", label: "أضحكني", color: "#fbbf24" },
    wow:  { key: "wow",  emoji: "😮", label: "أدهشني", color: "#f97316" },
    sad:  { key: "sad",  emoji: "😢", label: "أحزنني", color: "#a78bfa" },
    fire: { key: "fire", emoji: "🔥", label: "فخم",    color: "#f59e0b" }
  },

  /* ===== منظومة عضويات العربيون VIP (5 فئات مستقلة) ===== */
  VIP_TIERS: {
    bronze: {
      key: "bronze", order: 1, name: "برونزي", fullName: "عضوية النخبة البرونزية", icon: "🥉",
      ribbonText: "عضوية النخبة البرونزية • العربيون 🥉",
      frameClass: "arb-vip-frame-bronze", badgeClass: "arb-vip-badge-bronze",
      cardClass: "arb-vip-card-bronze", photoClass: "arb-vip-photo-bronze",
      textClass: "arb-vip-text-bronze", profileClass: "arb-prof-bronze",
      canCustomNameColor: false, canCustomBubbleColor: false, canCustomTitle: false, canCustomTheme: false, hasCrown: false
    },
    silver: {
      key: "silver", order: 2, name: "فضي", fullName: "عضوية النخبة الفضية", icon: "🥈",
      ribbonText: "عضوية النخبة الفضية • العربيون 🥈",
      frameClass: "arb-vip-frame-silver", badgeClass: "arb-vip-badge-silver",
      cardClass: "arb-vip-card-silver", photoClass: "arb-vip-photo-silver",
      textClass: "arb-vip-text-silver", profileClass: "arb-prof-silver",
      canCustomNameColor: true, canCustomBubbleColor: false, canCustomTitle: false, canCustomTheme: false, hasCrown: false
    },
    gold: {
      key: "gold", order: 3, name: "ذهبي", fullName: "العضوية الذهبية الفاخرة", icon: "🥇",
      ribbonText: "الديوان الذهبي الفاخر • العربيون 🥇",
      frameClass: "arb-vip-frame-gold", badgeClass: "arb-vip-badge-gold",
      cardClass: "arb-vip-card-gold", photoClass: "arb-vip-photo-gold",
      textClass: "arb-vip-text-gold", profileClass: "arb-prof-gold",
      canCustomNameColor: true, canCustomBubbleColor: true, canCustomTitle: false, canCustomTheme: false, hasCrown: false
    },
    diamond: {
      key: "diamond", order: 4, name: "ماسي", fullName: "العضوية الماسية الكريستالية", icon: "💎",
      ribbonText: "الديوان الماسي الكريستالي • العربيون 💎",
      frameClass: "arb-vip-frame-diamond", badgeClass: "arb-vip-badge-diamond",
      cardClass: "arb-vip-card-diamond", photoClass: "arb-vip-photo-diamond",
      textClass: "arb-vip-text-diamond", profileClass: "arb-prof-diamond",
      canCustomNameColor: true, canCustomBubbleColor: true, canCustomTitle: true, canCustomTheme: false, hasCrown: false
    },
    royal: {
      key: "royal", order: 5, name: "ملكي", fullName: "الديوان الملكي VIP", icon: "👑",
      ribbonText: "الديوان الملكي الخاص • VIP العربيون 👑",
      frameClass: "arb-vip-frame-royal", badgeClass: "arb-vip-badge-royal",
      cardClass: "arb-vip-card-royal", photoClass: "arb-vip-photo-royal",
      textClass: "arb-vip-text-royal", profileClass: "arb-prof-royal",
      canCustomNameColor: true, canCustomBubbleColor: true, canCustomTitle: true, canCustomTheme: true, hasCrown: true
    }
  },

  VIP_MEDALS: {
    bronze_star:   { label: "وسام البرونز",  icon: "🥉", cls: "arb-m-bronze" },
    silver_shield: { label: "درع الفضة",     icon: "🥈", cls: "arb-m-silver" },
    gold_crown:    { label: "وسام الذهب",    icon: "🥇", cls: "arb-m-gold" },
    diamond_gem:   { label: "جوهرة الماس",   icon: "💎", cls: "arb-m-diamond" },
    royal_king:    { label: "الوسام الملكي", icon: "👑", cls: "arb-m-royal" },
    top_active:    { label: "نجم التفاعل",   icon: "🔥", cls: "arb-m-fire" },
    best_writer:   { label: "قلم العربيون",  icon: "✍️", cls: "arb-m-gold" },
    old_member:    { label: "عضو مؤسس",      icon: "🏛️", cls: "arb-m-silver" },
    vip_heart:     { label: "محبوب الجميع",  icon: "❤️", cls: "arb-m-royal" }
  },

  navItems: [
    { key: "home",        label: "الساحة",     icon: "fa-house",          url: "index.html" },
    { key: "online",      label: "المتواجدون", icon: "fa-tower-broadcast",url: "online.html" },
    { key: "chat",        label: "الدردشة",    icon: "fa-comments",       url: "chat.html" },
    { key: "forums",      label: "المنتديات",  icon: "fa-scroll",         url: "forum.html" },
    { key: "members",     label: "الأعضاء",    icon: "fa-users",          url: "members.html" },
    { key: "friends",     label: "الأصدقاء",   icon: "fa-user-group",     url: "user-friends.html" },
    { key: "photos",      label: "المعرض",     icon: "fa-images",         url: "upload-photo.html" },
    { key: "leaderboard", label: "المتصدرون",  icon: "fa-trophy",         url: "leaderboard.html" },
    { key: "vip",         label: "الديوان VIP",icon: "fa-crown",          url: "vip.html" }
  ],

  escapeHtml: function (str) {
    return String(str || "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  },

  getRankClass: function (rank) {
    const r = String(rank || "");
    if (r.includes("المؤسس") || r.includes("المدير") || r.includes("مدير")) return "arb-rank-founder";
    if (r.includes("أدار") || r.includes("إدار")) return "arb-rank-admin";
    if (r.includes("مشرف")) return "arb-rank-mod";
    if (r.includes("مميز") || r.includes("VIP")) return "arb-rank-vip";
    return "arb-rank-member";
  },

  /* ===== دوال الـ VIP ===== */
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
    if (!t) return "";
    return `<span class="arb-vip-badge ${t.badgeClass}" title="${t.fullName}">${t.icon} ${t.name}</span>`;
  },

  renderVipCrown: function (u) {
    const t = this.getVipTierInfo(u);
    if (!t) return "";
    if (t.hasCrown) return `<span class="arb-crown-float" title="الديوان الملكي VIP">👑</span>`;
    if (t.key === "diamond") return `<span class="arb-crown-float" title="العضوية الماسية">💎</span>`;
    return "";
  },

  getCustomNameStyle: function (u) {
    const v = this.getUserVip(u);
    const t = v ? this.VIP_TIERS[v.tier] : null;
    if (v && t) {
      if (v.tier === "royal") {
        if (v.customNameColor && /^#[0-9A-Fa-f]{6}$/.test(v.customNameColor)) {
          return `color:${v.customNameColor} !important; font-weight:900; text-shadow:0 0 10px ${v.customNameColor}66;`;
        }
        return "display:inline-block; background:linear-gradient(90deg,#fde047,#f59e0b,#fb7185,#fde047) !important; background-size:220% auto !important; -webkit-background-clip:text !important; background-clip:text !important; -webkit-text-fill-color:transparent !important; animation:arbGoldShine 2.2s linear infinite !important; font-weight:900 !important;";
      }
      if (t.canCustomNameColor && v.customNameColor && /^#[0-9A-Fa-f]{6}$/.test(v.customNameColor)) {
        return `color:${v.customNameColor} !important; font-weight:900;`;
      }
      if (v.tier === "diamond") return "color:#38bdf8 !important; text-shadow:0 0 10px rgba(56,189,248,0.45); font-weight:900;";
      if (v.tier === "gold")    return "color:#f5d061 !important; text-shadow:0 0 8px rgba(245,208,97,0.38); font-weight:900;";
      if (v.tier === "silver")  return "color:#cbd5e1 !important; font-weight:900;";
      if (v.tier === "bronze")  return "color:#f59e0b !important; font-weight:900;";
    }
    const pts = Number(u && u.points) || 0;
    if (pts >= 15000) return "color:#f5d061 !important; font-weight:900;";
    if (pts >= 8000)  return "color:#34d399 !important; font-weight:900;";
    return "";
  },

  renderUserMedals: function (u) {
    const v = this.getUserVip(u);
    const tierInfo = this.getVipTierInfo(u);
    const medals = (v && Array.isArray(v.medals)) ? [...v.medals] : [];
    const autoMap = { bronze: "bronze_star", silver: "silver_shield", gold: "gold_crown", diamond: "diamond_gem", royal: "royal_king" };
    if (tierInfo && autoMap[tierInfo.key] && !medals.includes(autoMap[tierInfo.key])) medals.unshift(autoMap[tierInfo.key]);
    if (!medals.length) return "";
    const chips = medals.map((k) => {
      const m = this.VIP_MEDALS[k];
      return m ? `<span class="arb-medal-chip ${m.cls}">${m.icon} ${m.label}</span>` : "";
    }).join("");
    return `<div class="arb-medals-box"><div class="arb-medals-title"><i class="fa-solid fa-medal"></i> أوسمة وشرف العضو</div><div class="arb-medals-grid">${chips}</div></div>`;
  },

  /* ===== نظام المستويات (Lv.1 - Lv.100) + أوسمة الشرف الذهبية ===== */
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
    let honorTitle = "عضو واعد";
    let honorIcon = "⭐";
    if (level >= 80) { honorTitle = "أسطورة العربيون"; honorIcon = "👑"; }
    else if (level >= 50) { honorTitle = "فارس الديوان"; honorIcon = "🏆"; }
    else if (level >= 30) { honorTitle = "نجم متألق"; honorIcon = "✨"; }
    else if (level >= 15) { honorTitle = "عضو نشيط"; honorIcon = "🌟"; }
    return { level, currentPts: pts, remainingPts, progressPct, isMax, honorTitle, honorIcon };
  },

  renderLevelBadge: function (points) {
    const info = this.getLevelInfo(points);
    return `<span class="arb-lvl-pill" title="المستوى ${info.level} • ${info.currentPts} نقطة">Lv.${info.level}</span>`;
  },

  /* ===== نظام الثيم (داكن ملكي / لؤلؤي نهاري) ===== */
  getThemeMode: function () {
    try { return localStorage.getItem(THEME_STORAGE_KEY) || "dark"; } catch (e) { return "dark"; }
  },
  applyThemeMode: function (mode) {
    const m = mode === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", m);
    try { localStorage.setItem(THEME_STORAGE_KEY, m); } catch (e) {}
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = m === "light" ? "#f6f4ef" : "#090d16";
  },
  toggleThemeMode: function () {
    const next = this.getThemeMode() === "dark" ? "light" : "dark";
    this.applyThemeMode(next);
    this.showToast(next === "light" ? "تم التبديل للوضع اللؤلؤي النهاري ☀️" : "تم التبديل للوضع الليلي الملكي 🌙");
    const btn = document.getElementById("arbThemeToggleBtn");
    if (btn) btn.innerHTML = next === "light" ? `<i class="fa-solid fa-moon"></i>` : `<i class="fa-solid fa-sun"></i>`;
  },

  /* ===== نظام البلاغات والحظر والنقاط ===== */
  _pendingReport: null,
  openReportModal: function (type, targetId, authorUid, authorName, snippet, linkUrl) {
    if (!this.currentUser) return;
    this._pendingReport = { type: type || "محتوى", targetId: targetId || "", authorUid: authorUid || "", authorName: authorName || "عضو", snippet: String(snippet || "").substring(0, 140), linkUrl: linkUrl || "index.html" };
    let ov = document.getElementById("arbReportOverlay");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "arbReportOverlay";
      ov.className = "arb-modal-overlay hidden";
      ov.onclick = () => ArabiyoonCore.closeReportModal();
      ov.innerHTML = `
        <div class="arb-modal-card" onclick="event.stopPropagation()">
          <div class="arb-modal-head" style="background:linear-gradient(135deg,#e11d48,#9f1239); color:#fff;">
            <i class="fa-solid fa-flag"></i> إبلاغ إدارة العربيون
          </div>
          <div id="arbReportSummary" class="arb-info-note" style="margin:10px 0;"></div>
          <select id="arbReportReason" class="arb-input">
            <option value="إساءة أدب أو ألفاظ غير لائقة">إساءة أدب أو ألفاظ غير لائقة</option>
            <option value="صورة مخالفة أو غير مناسبة">صورة مخالفة أو غير مناسبة</option>
            <option value="إزعاج أو مضايقة الأعضاء">إزعاج أو مضايقة الأعضاء</option>
            <option value="إعلانات مزعجة أو روابط مشبوهة">إعلانات مزعجة أو روابط مشبوهة</option>
            <option value="سبب آخر">سبب آخر</option>
          </select>
          <textarea id="arbReportDetails" class="arb-textarea" placeholder="تفاصيل إضافية (اختياري)..."></textarea>
          <div class="arb-row-between" style="margin-top:10px;">
            <button type="button" id="arbReportSendBtn" class="arb-btn arb-btn-danger" onclick="ArabiyoonCore.submitReportNow()"><i class="fa-solid fa-paper-plane"></i> إرسال البلاغ</button>
            <button type="button" class="arb-btn arb-btn-ghost" onclick="ArabiyoonCore.closeReportModal()">إلغاء</button>
          </div>
        </div>
      `;
      document.body.appendChild(ov);
    }
    document.getElementById("arbReportSummary").innerHTML = `<strong>${this.escapeHtml(this._pendingReport.type)}</strong> • بواسطة: ${this.escapeHtml(this._pendingReport.authorName)}<div style="margin-top:4px; opacity:0.85;">${this.escapeHtml(this._pendingReport.snippet || "محتوى مصور")}</div>`;
    document.getElementById("arbReportDetails").value = "";
    ov.classList.remove("hidden");
  },
  closeReportModal: function () {
    const ov = document.getElementById("arbReportOverlay");
    if (ov) ov.classList.add("hidden");
    this._pendingReport = null;
  },
  submitReportNow: async function () {
    if (!this._pendingReport || !this.currentUser) return;
    const reason = document.getElementById("arbReportReason").value;
    const det = document.getElementById("arbReportDetails").value.trim();
    const btn = document.getElementById("arbReportSendBtn");
    if (btn) btn.disabled = true;
    try {
      const rRef = push(ref(db, "reports"));
      await set(rRef, {
        id: rRef.key, ...this._pendingReport,
        reason: det ? `${reason} - ${det}` : reason,
        reporterUid: this.currentUser.uid,
        reporterName: (this.userProfile && this.userProfile.name) || "عضو",
        timestamp: Date.now()
      });
      if (this.currentUser.uid !== ADMIN_UID) {
        await this.sendNotification(ADMIN_UID, "system", `بلاغ جديد (${this._pendingReport.type}): ${reason}`, "admin.html");
      }
      this.showToast("تم إرسال البلاغ للإدارة بنجاح ✓");
      this.closeReportModal();
    } catch (e) { this.showToast("تعذر إرسال البلاغ: " + e.message); }
    finally { if (btn) btn.disabled = false; }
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
    if (!this.currentUser || !targetUid || targetUid === this.currentUser.uid) return false;
    if (targetUid === ADMIN_UID) { this.showToast("لا يمكن حظر مؤسس الموقع"); return false; }
    if (!confirm(`هل تريد حظر (${targetName || "هذا العضو"}) ومنعه من مراسلتك؟`)) return false;
    await set(ref(db, `blocks/${this.currentUser.uid}/${targetUid}`), true);
    this.showToast(`تم حظر (${targetName || "العضو"}) ✓`);
    return true;
  },
  unblockUser: async function (targetUid, targetName) {
    if (!this.currentUser || !targetUid) return false;
    await remove(ref(db, `blocks/${this.currentUser.uid}/${targetUid}`));
    this.showToast(`تم فك الحظر عن (${targetName || "العضو"}) ✓`);
    return true;
  },

  isAdmin: function () { return !!(this.currentUser && this.currentUser.uid === ADMIN_UID); },
  isStaff: function () {
    if (this.isAdmin()) return true;
    const r = (this.userProfile && this.userProfile.rank) ? String(this.userProfile.rank) : "";
    return ["المؤسس", "المدير", "مدير الموقع", "أداري", "إداري", "أدارية", "مشرف", "مشرفة"].some((k) => r.includes(k));
  },

  formatTime: function (ts) {
    if (!ts) return "الآن";
    return new Date(ts).toLocaleString("ar-IQ", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "short" });
  },
  formatRelativeTime: function (ts) {
    if (!ts || isNaN(ts)) return "الآن";
    const diff = Math.floor((Date.now() - Number(ts)) / 1000);
    if (diff < 60) return "الآن";
    const m = Math.floor(diff / 60);
    if (m < 60) return `منذ ${m} د`;
    const h = Math.floor(m / 60);
    if (h < 24) return `منذ ${h} س`;
    const d = Math.floor(h / 24);
    if (d < 7) return `منذ ${d} ي`;
    return this.formatTime(ts);
  },

  /* ===== رفع الصور عبر ImgBB API الجديد ===== */
  uploadImage: async function (file) {
    if (!file) throw new Error("لم يتم اختيار صورة");
    const fd = new FormData();
    fd.append("image", file);
    const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_KEY}`, { method: "POST", body: fd });
    const data = await res.json();
    if (data && data.success && data.data) {
      return (data.data.image && data.data.image.url) || data.data.display_url || data.data.url;
    }
    throw new Error("فشل رفع الصورة إلى السيرفر");
  },

  sendWelcomeMessageFromAdmin: async function (newUid, newName) {
    if (!newUid || newUid === ADMIN_UID) return;
    try {
      let adminAv = DEFAULT_AVATAR;
      const aSnap = await get(ref(db, "users/" + ADMIN_UID));
      if (aSnap.exists() && aSnap.val().avatar) adminAv = aSnap.val().avatar;
      const roomId = [ADMIN_UID, newUid].sort().join("_");
      const mRef = push(ref(db, "privateMessages/" + roomId));
      await set(mRef, {
        id: mRef.key, senderUid: ADMIN_UID, senderName: "إدارة العربيون", senderAvatar: adminAv,
        receiverUid: newUid,
        text: `أهلاً بك يا ${newName} في منصة العربيون 👑\nيسعدنا انضمامك إلى مجتمعنا الراقي، نتمنى لك أوقاتاً مميزة!`,
        read: false, timestamp: Date.now()
      });
    } catch (e) {}
  },

  syncUserEverywhere: async function (uid, newName, newAvatar, extraFields) {
    const updates = {};
    updates[`users/${uid}/name`] = newName;
    updates[`users/${uid}/avatar`] = newAvatar;
    if (extraFields) Object.keys(extraFields).forEach((k) => { updates[`users/${uid}/${k}`] = extraFields[k]; });
    const onSnap = await get(ref(db, `online/${uid}`));
    if (onSnap.exists()) { updates[`online/${uid}/name`] = newName; updates[`online/${uid}/avatar`] = newAvatar; }
    await update(ref(db), updates);
  },

  syncUserRankEverywhere: async function (uid, newRank) {
    const updates = {};
    updates[`users/${uid}/rank`] = newRank;
    const onSnap = await get(ref(db, `online/${uid}`));
    if (onSnap.exists()) updates[`online/${uid}/rank`] = newRank;
    await update(ref(db), updates);
  },

  sendNotification: async function (targetUid, type, text, linkUrl) {
    if (!targetUid || !this.currentUser || targetUid === this.currentUser.uid || type === "message") return;
    let icon = "fa-bell", color = "#f5d061";
    if (type === "like") { icon = "fa-heart"; color = "#fb7185"; }
    else if (type === "comment" || type === "reply") { icon = "fa-comment"; color = "#38bdf8"; }
    else if (type === "friend") { icon = "fa-user-plus"; color = "#10b981"; }
    else if (type === "system") { icon = "fa-crown"; color = "#f5d061"; }
    const nRef = push(ref(db, "notifications/" + targetUid));
    await set(nRef, { id: nRef.key, icon, color, text, linkUrl: linkUrl || "index.html", read: false, timestamp: Date.now() });
  },

  showToast: function (msg) {
    let t = document.getElementById("arbToast");
    if (!t) {
      t = document.createElement("div");
      t.id = "arbToast";
      t.className = "arb-toast hidden";
      document.body.appendChild(t);
    }
    t.innerHTML = `<i class="fa-solid fa-sparkles" style="color:#f5d061; margin-left:6px;"></i> ${this.escapeHtml(msg)}`;
    t.classList.remove("hidden");
    clearTimeout(window._arbToastT);
    window._arbToastT = setTimeout(() => t.classList.add("hidden"), 2800);
  },

  showSplash: function () {
    if (document.getElementById("arbSplash")) return;
    const s = document.createElement("div");
    s.id = "arbSplash";
    s.className = "arb-splash";
    s.innerHTML = `
      <div class="arb-splash-box">
        <div class="arb-splash-crest"><i class="fa-solid fa-crown"></i></div>
        <div class="arb-splash-name">العربيون</div>
        <div class="arb-splash-sub">جاري الدخول إلى الديوان...</div>
      </div>
    `;
    document.body.appendChild(s);
  },
  hideSplash: function () {
    const s = document.getElementById("arbSplash");
    if (s) { s.style.opacity = "0"; setTimeout(() => s.remove(), 250); }
  },

  setupPwa: function () {
    document.documentElement.dir = "rtl";
    document.documentElement.lang = "ar";
    this.applyThemeMode(this.getThemeMode());
    if (!document.getElementById("arb-manifest")) {
      const m = document.createElement("link"); m.id = "arb-manifest"; m.rel = "manifest"; m.href = "manifest.json"; document.head.appendChild(m);
    }
    if (!document.querySelector('meta[name="theme-color"]')) {
      const t = document.createElement("meta"); t.name = "theme-color"; t.content = this.getThemeMode() === "light" ? "#f6f4ef" : "#090d16"; document.head.appendChild(t);
    }
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      this.deferredInstallPrompt = e;
      const b = document.getElementById("arbInstallBtn");
      if (b) b.classList.remove("hidden");
    });
  },
  triggerPwaInstall: async function () {
    if (!this.deferredInstallPrompt) {
      this.showToast("للتثبيت: افتح قائمة المتصفح ثم (إضافة إلى الشاشة الرئيسية)");
      return;
    }
    this.deferredInstallPrompt.prompt();
    this.deferredInstallPrompt = null;
  },

  injectStyles: function () {
    this.setupPwa();
    if (!document.getElementById("arb-fa")) {
      const fa = document.createElement("link"); fa.id = "arb-fa"; fa.rel = "stylesheet";
      fa.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css";
      document.head.appendChild(fa);
    }
    if (!document.getElementById("arb-font")) {
      const gf = document.createElement("link"); gf.id = "arb-font"; gf.rel = "stylesheet";
      gf.href = "https://fonts.googleapis.com/css2?family=Cairo:wght@500;600;700;800;900&display=swap";
      document.head.appendChild(gf);
    }
    if (!document.getElementById("arb-core-css")) {
      const st = document.createElement("style");
      st.id = "arb-core-css";
      st.textContent = `
        :root, [data-theme="dark"] {
          --arb-bg: radial-gradient(circle at 20% 0%, #162033 0%, #090d16 65%, #05080f 100%);
          --arb-surface: rgba(17, 24, 39, 0.88);
          --arb-surface-2: rgba(24, 33, 52, 0.92);
          --arb-surface-soft: rgba(30, 41, 59, 0.62);
          --arb-border: rgba(212, 175, 55, 0.22);
          --arb-border-subtle: rgba(148, 163, 184, 0.16);
          --arb-text: #f8fafc;
          --arb-text-muted: #94a3b8;
          --arb-gold: #f5d061;
          --arb-gold-deep: #c9971c;
          --arb-emerald: #10b981;
          --arb-crimson: #fb7185;
          --arb-shadow: 0 14px 36px rgba(0, 0, 0, 0.45);
          --arb-input-bg: rgba(10, 15, 28, 0.85);
          --arb-dock-bg: rgba(12, 18, 32, 0.92);
        }

        [data-theme="light"] {
          --arb-bg: linear-gradient(150deg, #faf8f4 0%, #f3efe6 55%, #eae4d6 100%);
          --arb-surface: rgba(255, 255, 255, 0.94);
          --arb-surface-2: rgba(252, 250, 245, 0.96);
          --arb-surface-soft: rgba(241, 236, 224, 0.72);
          --arb-border: rgba(184, 134, 11, 0.26);
          --arb-border-subtle: rgba(15, 23, 42, 0.1);
          --arb-text: #111827;
          --arb-text-muted: #64748b;
          --arb-gold: #b8860b;
          --arb-gold-deep: #926606;
          --arb-emerald: #059669;
          --arb-crimson: #e11d48;
          --arb-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);
          --arb-input-bg: #ffffff;
          --arb-dock-bg: rgba(255, 253, 248, 0.95);
        }

        * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
        html, body { max-width: 100%; overflow-x: hidden; }
        body {
          margin: 0;
          padding: calc(6px + env(safe-area-inset-top)) 8px calc(90px + env(safe-area-inset-bottom)) 8px;
          font-family: 'Cairo', 'Segoe UI', Tahoma, sans-serif !important;
          background: var(--arb-bg);
          background-attachment: fixed;
          color: var(--arb-text);
          text-align: right;
          -webkit-font-smoothing: antialiased;
        }
        body, input, textarea, button, select { font-family: 'Cairo', 'Segoe UI', Tahoma, sans-serif !important; }
        input, textarea, select { -webkit-appearance: none; font-size: 15px; }
        a { color: inherit; }

        .arb-shell { width: 100%; max-width: 530px; margin: 0 auto; }
        .hidden { display: none !important; }
        .arb-row-between { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
        .arb-flex { display: flex; align-items: center; gap: 8px; }

        /* ===== البطاقة الفاخرة الأساسية ===== */
        .arb-card {
          background: var(--arb-surface);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border: 1px solid var(--arb-border);
          border-radius: 18px;
          padding: 14px;
          margin: 10px 0;
          box-shadow: var(--arb-shadow);
        }

        .arb-section-head {
          display: flex; align-items: center; justify-content: space-between;
          padding-bottom: 10px; margin-bottom: 10px;
          border-bottom: 1px solid var(--arb-border);
          font-size: 14.5px; font-weight: 900; color: var(--arb-gold);
        }

        /* ===== الهيدر الملكي ===== */
        .arb-header {
          background: var(--arb-surface);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid var(--arb-border);
          border-radius: 20px;
          padding: 12px;
          margin: 4px 0 10px 0;
          box-shadow: var(--arb-shadow);
        }

        .arb-brand { display: flex; align-items: center; gap: 10px; text-decoration: none; }
        .arb-crest {
          width: 42px; height: 42px; border-radius: 13px; flex-shrink: 0;
          background: linear-gradient(135deg, #f5d061 0%, #b8860b 100%);
          color: #090d16; font-size: 19px;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 6px 18px rgba(212, 175, 55, 0.35);
        }
        .arb-brand-title { font-size: 18px; font-weight: 900; color: var(--arb-gold); line-height: 1.15; }
        .arb-brand-sub { font-size: 10.5px; font-weight: 700; color: var(--arb-text-muted); display: flex; align-items: center; gap: 5px; }
        .arb-dot-live { width: 7px; height: 7px; border-radius: 50%; background: #10b981; box-shadow: 0 0 8px #10b981; display: inline-block; }

        .arb-dock-icons { display: flex; align-items: center; gap: 5px; }
        .arb-icon-btn {
          position: relative; width: 36px; height: 36px; border-radius: 11px;
          display: inline-flex; align-items: center; justify-content: center;
          background: var(--arb-surface-soft); color: var(--arb-gold);
          border: 1px solid var(--arb-border); font-size: 14px; text-decoration: none; cursor: pointer;
          transition: transform 0.15s ease;
        }
        .arb-icon-btn:active { transform: scale(0.92); }
        .arb-icon-btn.gold-solid { background: linear-gradient(135deg, #f5d061 0%, #c9971c 100%); color: #090d16; border: none; }

        .arb-badge {
          position: absolute; top: -5px; left: -5px; min-width: 17px; height: 17px; padding: 0 4px;
          border-radius: 999px; background: #e11d48; color: #fff; font-size: 9.5px; font-weight: 900;
          display: flex; align-items: center; justify-content: center; border: 1.5px solid #090d16;
        }
        .arb-badge.green { background: #10b981; }

        .arb-user-bar {
          margin-top: 10px; padding: 9px 10px; border-radius: 14px;
          background: var(--arb-surface-soft); border: 1px solid var(--arb-border-subtle);
          display: flex; align-items: center; justify-content: space-between; gap: 8px;
        }
        .arb-user-bar-link { display: flex; align-items: center; gap: 10px; text-decoration: none; min-width: 0; flex: 1; }
        .arb-av-frame {
          position: relative; width: 44px; height: 44px; padding: 2px; border-radius: 13px; flex-shrink: 0;
          background: linear-gradient(135deg, #f5d061, #10b981);
        }
        .arb-av-frame img { width: 100%; height: 100%; border-radius: 11px; object-fit: cover; display: block; background: #1e293b; }

        .arb-nav-strip {
          margin-top: 10px; display: flex; align-items: center; gap: 6px;
          overflow-x: auto; -webkit-overflow-scrolling: touch; padding: 3px 1px; scrollbar-width: none;
        }
        .arb-nav-strip::-webkit-scrollbar { display: none; }
        .arb-nav-pill {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 7px 13px; border-radius: 999px; font-size: 12px; font-weight: 800;
          color: var(--arb-text-muted); background: var(--arb-surface-soft);
          border: 1px solid var(--arb-border-subtle); text-decoration: none; white-space: nowrap; flex-shrink: 0;
        }
        .arb-nav-pill i { color: var(--arb-gold); font-size: 12px; }
        .arb-nav-pill.active {
          background: linear-gradient(135deg, #f5d061 0%, #c9971c 100%);
          color: #090d16; border-color: transparent;
          box-shadow: 0 6px 16px rgba(212, 175, 55, 0.35);
        }
        .arb-nav-pill.active i { color: #090d16; }

        /* ===== القائمة الجانبية ===== */
        .arb-drawer-ov { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.62); backdrop-filter: blur(6px); z-index: 1000; opacity: 0; visibility: hidden; transition: all 0.25s; }
        .arb-drawer-ov.open { opacity: 1; visibility: visible; }
        .arb-drawer {
          position: fixed; top: 0; right: -300px; width: 285px; max-width: 85vw; height: 100%;
          background: var(--arb-surface-2); border-left: 1px solid var(--arb-border);
          padding: calc(16px + env(safe-area-inset-top)) 12px calc(24px + env(safe-area-inset-bottom)) 12px;
          z-index: 1001; transition: right 0.28s ease; overflow-y: auto;
        }
        .arb-drawer-ov.open .arb-drawer { right: 0; }
        .arb-drawer-link {
          display: flex; align-items: center; gap: 10px; width: 100%;
          padding: 10px 12px; margin: 6px 0; border-radius: 13px;
          background: var(--arb-surface-soft); border: 1px solid var(--arb-border-subtle);
          color: var(--arb-text); text-decoration: none; font-size: 13px; font-weight: 800; cursor: pointer; text-align: right;
        }
        .arb-drawer-link i { width: 20px; text-align: center; color: var(--arb-gold); }
        .arb-drawer-link.active { background: linear-gradient(135deg, #f5d061 0%, #c9971c 100%); color: #090d16; border: none; }
        .arb-drawer-link.active i { color: #090d16; }
        .arb-drawer-link.vip-special { background: linear-gradient(135deg, #7c3aed, #be123c, #d97706); color: #fff; border: none; }
        .arb-drawer-link.vip-special i { color: #fde047; }

        /* ===== الشريط السفلي العائم ===== */
        .arb-bottom-dock {
          position: fixed; bottom: calc(10px + env(safe-area-inset-bottom)); left: 50%; transform: translateX(-50%);
          width: calc(100% - 20px); max-width: 490px;
          background: var(--arb-dock-bg); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
          border: 1px solid var(--arb-border); border-radius: 20px;
          padding: 7px 6px; z-index: 990;
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.42);
          display: flex; align-items: center; justify-content: space-around;
        }
        .arb-dock-item {
          flex: 1; display: flex; flex-direction: column; align-items: center; gap: 2px;
          text-decoration: none; color: var(--arb-text-muted); font-size: 10px; font-weight: 800;
        }
        .arb-dock-item i { font-size: 16px; padding: 6px 14px; border-radius: 12px; transition: all 0.2s; }
        .arb-dock-item.active { color: var(--arb-gold); }
        .arb-dock-item.active i { background: linear-gradient(135deg, #f5d061 0%, #c9971c 100%); color: #090d16; box-shadow: 0 4px 12px rgba(212, 175, 55, 0.35); }

        /* ===== الأزرار والحقول ===== */
        .arb-btn {
          display: inline-flex; align-items: center; justify-content: center; gap: 6px;
          padding: 9px 16px; border-radius: 12px; font-size: 13px; font-weight: 800;
          cursor: pointer; text-decoration: none; border: 1px solid transparent; transition: transform 0.15s ease;
        }
        .arb-btn:active { transform: scale(0.96); }
        .arb-btn-gold { background: linear-gradient(135deg, #f5d061 0%, #c9971c 100%); color: #090d16; box-shadow: 0 6px 16px rgba(212, 175, 55, 0.3); }
        .arb-btn-emerald { background: linear-gradient(135deg, #10b981 0%, #047857 100%); color: #ffffff; }
        .arb-btn-danger { background: linear-gradient(135deg, #f43f5e 0%, #be123c 100%); color: #ffffff; }
        .arb-btn-ghost { background: var(--arb-surface-soft); color: var(--arb-text); border-color: var(--arb-border); }
        .arb-btn-full { display: flex; width: 100%; padding: 11px; }

        .arb-input, .arb-textarea, .arb-select {
          display: block; width: 100%; padding: 10px 13px; margin: 6px 0;
          border-radius: 13px; border: 1px solid var(--arb-border);
          background: var(--arb-input-bg); color: var(--arb-text);
          font-size: 14.5px; font-weight: 600; text-align: right; outline: none;
        }
        .arb-input:focus, .arb-textarea:focus { border-color: var(--arb-gold); box-shadow: 0 0 0 3px rgba(245, 208, 97, 0.15); }
        .arb-textarea { min-height: 82px; resize: vertical; line-height: 1.65; }

        /* ===== الرتب والمستويات ===== */
        .arb-rank { display: inline-flex; align-items: center; gap: 3px; padding: 2px 9px; border-radius: 999px; font-size: 10px; font-weight: 800; }
        .arb-rank-founder { background: linear-gradient(135deg, #f5d061, #b8860b); color: #090d16; }
        .arb-rank-admin   { background: linear-gradient(135deg, #a855f7, #6d28d9); color: #fff; }
        .arb-rank-mod     { background: linear-gradient(135deg, #10b981, #047857); color: #fff; }
        .arb-rank-vip     { background: linear-gradient(135deg, #f97316, #c2410c); color: #fff; }
        .arb-rank-member  { background: var(--arb-surface-soft); color: var(--arb-gold); border: 1px solid var(--arb-border); }

        .arb-lvl-pill {
          position: absolute; top: -6px; right: -6px; z-index: 6;
          padding: 1px 6px; border-radius: 999px; font-size: 8.5px; font-weight: 900;
          background: linear-gradient(135deg, #0f172a, #1e293b); color: #f5d061;
          border: 1.5px solid #f5d061; pointer-events: none;
        }

        /* ===== شارات وإطارات وبطاقات الـ VIP (5 فئات) ===== */
        .arb-crown-float { position: absolute; top: -12px; left: -5px; z-index: 9; font-size: 14px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.6)); pointer-events: none; }
        .arb-vip-badge { display: inline-flex; align-items: center; gap: 3px; padding: 2px 8px; border-radius: 999px; font-size: 9.5px; font-weight: 900; vertical-align: middle; }
        .arb-vip-badge-bronze  { background: linear-gradient(135deg, #d97706, #92400e); color: #fff; }
        .arb-vip-badge-silver  { background: linear-gradient(135deg, #94a3b8, #475569); color: #fff; }
        .arb-vip-badge-gold    { background: linear-gradient(135deg, #fde047, #b8860b); color: #090d16; }
        .arb-vip-badge-diamond { background: linear-gradient(135deg, #38bdf8, #2563eb); color: #fff; }
        .arb-vip-badge-royal   { background: linear-gradient(90deg, #7c3aed, #be123c, #f59e0b, #7c3aed); background-size: 220% auto; animation: arbGoldShine 2.4s linear infinite; color: #fef08a; }

        .arb-vip-frame-bronze  { background: linear-gradient(135deg, #f59e0b, #92400e) !important; box-shadow: 0 0 10px rgba(217,119,6,0.5) !important; }
        .arb-vip-frame-silver  { background: linear-gradient(135deg, #f8fafc, #64748b, #e2e8f0) !important; box-shadow: 0 0 12px rgba(148,163,184,0.55) !important; }
        .arb-vip-frame-gold    { background: linear-gradient(135deg, #fef08a, #f59e0b, #b45309) !important; box-shadow: 0 0 14px rgba(245,158,11,0.75) !important; }
        .arb-vip-frame-diamond { background: linear-gradient(135deg, #7dd3fc, #2563eb, #a855f7) !important; box-shadow: 0 0 16px rgba(56,189,248,0.8) !important; }
        .arb-vip-frame-royal   { background: linear-gradient(135deg, #fde047, #e11d48, #7c3aed) !important; box-shadow: 0 0 18px rgba(245,208,97,0.9) !important; }

        .arb-vip-card-bronze  { border-right: 4px solid #d97706 !important; }
        .arb-vip-card-silver  { border-right: 4px solid #94a3b8 !important; }
        .arb-vip-card-gold    { border: 1px solid rgba(245, 208, 97, 0.65) !important; border-right: 4px solid #f5d061 !important; }
        .arb-vip-card-diamond { border: 1px solid rgba(56, 189, 248, 0.65) !important; border-right: 4px solid #38bdf8 !important; box-shadow: 0 8px 24px rgba(56, 189, 248, 0.16) !important; }
        .arb-vip-card-royal   { border: 1.5px solid rgba(245, 208, 97, 0.85) !important; border-right: 4px solid #f5d061 !important; box-shadow: 0 10px 28px rgba(212, 175, 55, 0.22) !important; }

        .arb-vip-photo-bronze  { border: 2px solid #d97706 !important; }
        .arb-vip-photo-silver  { border: 2px solid #94a3b8 !important; }
        .arb-vip-photo-gold    { border: 2.5px solid #f5d061 !important; box-shadow: 0 6px 18px rgba(245,208,97,0.35) !important; }
        .arb-vip-photo-diamond { border: 2.5px solid #38bdf8 !important; box-shadow: 0 6px 20px rgba(56,189,248,0.4) !important; }
        .arb-vip-photo-royal   { border: 3px solid #f5d061 !important; box-shadow: 0 0 0 2px rgba(225,29,72,0.6), 0 8px 24px rgba(245,208,97,0.45) !important; }

        .arb-medals-box { background: var(--arb-surface-soft); border: 1px solid var(--arb-border); border-radius: 14px; padding: 10px; margin: 8px 0; text-align: center; }
        .arb-medals-title { font-size: 12px; font-weight: 900; color: var(--arb-gold); margin-bottom: 8px; }
        .arb-medals-grid { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; }
        .arb-medal-chip { display: inline-flex; align-items: center; gap: 4px; padding: 5px 11px; border-radius: 999px; font-size: 11px; font-weight: 900; color: #fff; }
        .arb-m-bronze  { background: linear-gradient(135deg, #d97706, #92400e); }
        .arb-m-silver  { background: linear-gradient(135deg, #94a3b8, #475569); }
        .arb-m-gold    { background: linear-gradient(135deg, #f59e0b, #b45309); }
        .arb-m-diamond { background: linear-gradient(135deg, #38bdf8, #1d4ed8); }
        .arb-m-royal   { background: linear-gradient(135deg, #7c3aed, #be123c, #d97706); }
        .arb-m-fire    { background: linear-gradient(135deg, #f97316, #dc2626); }

        @keyframes arbGoldShine { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }

        /* ===== الإعلانات، التنبيهات، السبلاش، النوافذ ===== */
        .arb-pinned-banner {
          background: linear-gradient(135deg, rgba(245, 208, 97, 0.16), rgba(16, 185, 129, 0.14));
          border: 1px solid var(--arb-gold); border-radius: 14px; padding: 10px 12px; margin: 8px 0;
          font-size: 12.5px; font-weight: 800; color: var(--arb-text);
        }
        .arb-info-note { background: var(--arb-surface-soft); border: 1px solid var(--arb-border-subtle); border-radius: 13px; padding: 11px; font-size: 12.5px; font-weight: 700; text-align: center; color: var(--arb-text-muted); }

        .arb-toast {
          position: fixed; top: calc(14px + env(safe-area-inset-top)); left: 50%; transform: translateX(-50%);
          background: #111827; color: #f8fafc; border: 1px solid var(--arb-gold);
          border-radius: 14px; padding: 10px 18px; font-size: 12.5px; font-weight: 800; z-index: 99998;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.5); max-width: 92%; text-align: center;
        }
        .arb-splash { position: fixed; inset: 0; background: #090d16; z-index: 99999; display: flex; align-items: center; justify-content: center; transition: opacity 0.25s; }
        .arb-splash-box { text-align: center; padding: 28px 36px; border-radius: 22px; background: rgba(17, 24, 39, 0.92); border: 1px solid rgba(245, 208, 97, 0.4); }
        .arb-splash-crest { width: 62px; height: 62px; margin: 0 auto 12px auto; border-radius: 18px; background: linear-gradient(135deg, #f5d061, #b8860b); color: #090d16; font-size: 28px; display: flex; align-items: center; justify-content: center; }
        .arb-splash-name { font-size: 22px; font-weight: 900; color: #f5d061; }
        .arb-splash-sub { font-size: 12px; color: #94a3b8; margin-top: 4px; }

        .arb-modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.65); backdrop-filter: blur(6px); z-index: 99995; display: flex; align-items: center; justify-content: center; padding: 16px; }
        .arb-modal-card { width: 100%; max-width: 400px; background: var(--arb-surface-2); border: 1px solid var(--arb-border); border-radius: 18px; padding: 14px; box-shadow: 0 20px 50px rgba(0,0,0,0.5); }
        .arb-modal-head { padding: 10px 12px; border-radius: 12px; font-size: 14px; font-weight: 900; margin-bottom: 8px; }

        .arb-zoom-img {
          position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important;
          max-width: none !important; max-height: none !important; object-fit: contain !important;
          background: rgba(5, 8, 15, 0.96) !important; z-index: 99999 !important; margin: 0 !important; border: none !important; border-radius: 0 !important;
        }
        .arb-footer { text-align: center; font-size: 11.5px; color: var(--arb-text-muted); padding: 12px; font-weight: 700; }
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
      if (d && d.active && d.text) {
        host.classList.remove("hidden");
        host.innerHTML = `<div class="arb-pinned-banner"><i class="fa-solid fa-bullhorn" style="color:var(--arb-gold); margin-left:6px;"></i> <strong>إعلان الإدارة:</strong> ${this.escapeHtml(d.text)}</div>`;
      } else { host.classList.add("hidden"); host.innerHTML = ""; }
    }
  },

  renderHeader: function (pageType) {
    const target = document.getElementById("arb-header");
    if (!target) return;
    if (pageType === "auth") {
      target.innerHTML = `
        <div class="arb-header" style="text-align:center; padding:18px 12px;">
          <div class="arb-crest" style="width:56px; height:56px; font-size:24px; margin:0 auto 10px auto;"><i class="fa-solid fa-crown"></i></div>
          <div class="arb-brand-title" style="font-size:22px;">العربيون</div>
          <div style="font-size:12px; color:var(--arb-text-muted); margin-top:3px; font-weight:700;">ديوان الفخامة والتواصل العربي الراقي</div>
        </div>
      `;
      return;
    }

    const u = this.userProfile || {};
    const uName = this.escapeHtml(u.name || "عضو");
    const uRank = this.escapeHtml(this.isAdmin() ? (u.rank || "المؤسس") : (u.rank || "عضو"));
    const uAv = u.avatar || DEFAULT_AVATAR;
    const isLight = this.getThemeMode() === "light";

    const navHtml = this.navItems.map((it) => `
      <a href="${it.url}" class="arb-nav-pill ${it.key === this.activePage ? 'active' : ''}" ${it.key === this.activePage ? 'id="arbActiveNav"' : ''}>
        <i class="fa-solid ${it.icon}"></i> ${it.label}
      </a>
    `).join("");

    target.innerHTML = `
      <div class="arb-header">
        <div class="arb-row-between">
          <a href="index.html" class="arb-brand">
            <div class="arb-crest"><i class="fa-solid fa-crown"></i></div>
            <div>
              <div class="arb-brand-title">العربيون</div>
              <div class="arb-brand-sub"><span class="arb-dot-live"></span> متصل بالديوان</div>
            </div>
          </a>

          <div class="arb-dock-icons">
            <button type="button" id="arbThemeToggleBtn" class="arb-icon-btn" onclick="ArabiyoonCore.toggleThemeMode()" title="تبديل المظهر">
              <i class="fa-solid ${isLight ? 'fa-moon' : 'fa-sun'}"></i>
            </button>
            <a href="user-friends.html?tab=requests" class="arb-icon-btn" title="طلبات الصداقة">
              <i class="fa-solid fa-user-plus"></i>
              <span id="arbFriendBadge" class="arb-badge green hidden">0</span>
            </a>
            <a href="messages.html" class="arb-icon-btn" title="الرسائل الخاصة">
              <i class="fa-solid fa-envelope"></i>
              <span id="arbMsgBadge" class="arb-badge hidden">0</span>
            </a>
            <a href="notifications.html" class="arb-icon-btn" title="الإشعارات">
              <i class="fa-solid fa-bell"></i>
              <span id="arbNotifBadge" class="arb-badge hidden">0</span>
            </a>
            <button type="button" id="arbMenuBtn" class="arb-icon-btn gold-solid" title="القائمة"><i class="fa-solid fa-bars"></i></button>
          </div>
        </div>

        <div class="arb-user-bar">
          <a href="profile.html" class="arb-user-bar-link">
            <div class="arb-av-frame ${this.getVipFrameClass(u)}">
              ${this.renderVipCrown(u)}
              <img src="${uAv}" alt="avatar">
              ${this.renderLevelBadge(u.points)}
            </div>
            <div style="min-width:0; flex:1;">
              <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
                <span style="font-size:14px; font-weight:900; ${this.getCustomNameStyle(u)}">${uName}</span>
                ${this.renderVipBadge(u)}
              </div>
              <div style="margin-top:2px;">
                <span class="arb-rank ${this.getRankClass(uRank)}"><i class="fa-solid fa-shield-halved" style="font-size:9px;"></i> ${uRank}</span>
              </div>
            </div>
          </a>

          <div class="arb-flex">
            ${this.isAdmin() ? `<a href="admin.html" class="arb-btn arb-btn-gold" style="padding:6px 11px; font-size:11.5px;"><i class="fa-solid fa-shield-halved"></i> الإدارة</a>` : `<a href="edit-profile.html" class="arb-btn arb-btn-ghost" style="padding:6px 11px; font-size:11.5px;"><i class="fa-solid fa-pen"></i> تعديل</a>`}
          </div>
        </div>

        <div class="arb-nav-strip" id="arbNavStrip">${navHtml}</div>
      </div>

      <div id="arbPinnedHost" class="hidden"></div>

      <div class="arb-drawer-ov" id="arbDrawerOv">
        <div class="arb-drawer">
          <div class="arb-row-between" style="padding-bottom:12px; border-bottom:1px solid var(--arb-border); margin-bottom:10px;">
            <div class="arb-flex" style="min-width:0;">
              <img src="${uAv}" style="width:42px; height:42px; border-radius:12px; object-fit:cover; border:2px solid var(--arb-gold);">
              <div style="min-width:0;">
                <div style="font-size:14px; font-weight:900; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${uName}</div>
                <div style="font-size:11px; color:var(--arb-gold); font-weight:800;">${uRank}</div>
              </div>
            </div>
            <button type="button" id="arbDrawerClose" class="arb-icon-btn"><i class="fa-solid fa-xmark"></i></button>
          </div>

          ${this.isAdmin() ? `<a href="admin.html" class="arb-drawer-link active"><i class="fa-solid fa-shield-halved"></i> لوحة الإدارة والتحكم</a>` : ""}
          <a href="vip.html" class="arb-drawer-link vip-special"><i class="fa-solid fa-crown"></i> الديوان الملكي VIP</a>
          <a href="index.html" class="arb-drawer-link ${this.activePage==='home'?'active':''}"><i class="fa-solid fa-house"></i> الساحة الرئيسية</a>
          <a href="profile.html" class="arb-drawer-link ${this.activePage==='profile'?'active':''}"><i class="fa-solid fa-user"></i> الملف الشخصي</a>
          <a href="edit-profile.html" class="arb-drawer-link"><i class="fa-solid fa-user-pen"></i> تعديل الملف والتخصيص</a>
          <a href="leaderboard.html" class="arb-drawer-link ${this.activePage==='leaderboard'?'active':''}"><i class="fa-solid fa-trophy"></i> لوحة الشرف والمتصدرون</a>
          <a href="online.html" class="arb-drawer-link ${this.activePage==='online'?'active':''}"><i class="fa-solid fa-tower-broadcast"></i> المتواجدون الآن</a>
          <a href="members.html" class="arb-drawer-link ${this.activePage==='members'?'active':''}"><i class="fa-solid fa-users"></i> دليل الأعضاء</a>
          <a href="chat.html" class="arb-drawer-link ${this.activePage==='chat'?'active':''}"><i class="fa-solid fa-comments"></i> الدردشة العامة</a>
          <a href="messages.html" class="arb-drawer-link ${this.activePage==='messages'?'active':''}"><i class="fa-solid fa-envelope"></i> الرسائل الخاصة</a>
          <a href="forum.html" class="arb-drawer-link ${this.activePage==='forums'?'active':''}"><i class="fa-solid fa-scroll"></i> المنتديات</a>
          <a href="user-friends.html" class="arb-drawer-link ${this.activePage==='friends'?'active':''}"><i class="fa-solid fa-user-group"></i> الأصدقاء والطلبات</a>
          <a href="upload-photo.html" class="arb-drawer-link ${this.activePage==='photos'?'active':''}"><i class="fa-solid fa-images"></i> معرض الصور</a>
          <a href="user-photos.html" class="arb-drawer-link"><i class="fa-solid fa-photo-film"></i> ألبوم صوري</a>
          <a href="photos.html" class="arb-drawer-link"><i class="fa-solid fa-cloud-arrow-up"></i> رفع صورة جديدة</a>
          <a href="notifications.html" class="arb-drawer-link ${this.activePage==='notifications'?'active':''}"><i class="fa-solid fa-bell"></i> الإشعارات</a>
          <button type="button" id="arbInstallBtn" class="arb-drawer-link ${this.deferredInstallPrompt?'':'hidden'}" onclick="ArabiyoonCore.triggerPwaInstall()"><i class="fa-solid fa-mobile-screen-button"></i> تثبيت تطبيق العربيون</button>
          <button type="button" class="arb-drawer-link" style="color:var(--arb-crimson); margin-top:12px;" id="arbLogoutBtn"><i class="fa-solid fa-right-from-bracket" style="color:var(--arb-crimson);"></i> تسجيل الخروج</button>
        </div>
      </div>
    `;

    const ov = document.getElementById("arbDrawerOv");
    document.getElementById("arbMenuBtn").onclick = () => ov.classList.add("open");
    document.getElementById("arbDrawerClose").onclick = () => ov.classList.remove("open");
    ov.onclick = (e) => { if (e.target === ov) ov.classList.remove("open"); };
    document.getElementById("arbLogoutBtn").onclick = () => { if (confirm("هل تريد تسجيل الخروج من العربيون؟")) this.logout(); };

    const activeNav = document.getElementById("arbActiveNav");
    const strip = document.getElementById("arbNavStrip");
    if (activeNav && strip) {
      try {
        const sR = strip.getBoundingClientRect(), aR = activeNav.getBoundingClientRect();
        strip.scrollLeft += (aR.left + aR.width / 2) - (sR.left + sR.width / 2);
      } catch (e) {}
    }

    this.updateHeaderBadgesUI();
    if (this.currentUser && !this._listenersStarted) {
      this._listenersStarted = true;
      this.startCoreBadgesListeners();
    }
  },

  renderFooter: function () {
    const f = document.getElementById("arb-footer");
    if (f) f.innerHTML = `<div class="arb-footer">جميع الحقوق محفوظة لمنصة <strong>العربيون</strong> © 2026</div>`;
  },

  renderBottomDock: function () {
    const old = document.getElementById("arbBottomDock"); if (old) old.remove();
    const dock = document.createElement("div");
    dock.id = "arbBottomDock";
    dock.className = "arb-bottom-dock";
    const tabs = [
      { key: "home",    label: "الساحة",   icon: "fa-house",      url: "index.html" },
      { key: "chat",    label: "الدردشة",  icon: "fa-comments",   url: "chat.html" },
      { key: "forums",  label: "المنتدى",  icon: "fa-scroll",     url: "forum.html" },
      { key: "vip",     label: "الملكي",   icon: "fa-crown",      url: "vip.html" },
      { key: "profile", label: "حسابي",    icon: "fa-user",       url: "profile.html" }
    ];
    dock.innerHTML = tabs.map((t) => `<a href="${t.url}" class="arb-dock-item ${this.activePage===t.key?'active':''}"><i class="fa-solid ${t.icon}"></i><span>${t.label}</span></a>`).join("");
    document.body.appendChild(dock);
  },

  startCoreBadgesListeners: function () {
    const myUid = this.currentUser.uid;
    onValue(ref(db, "siteSettings/announcement"), (s) => { this._pinnedAnnouncementData = s.exists() ? s.val() : null; this.updateHeaderBadgesUI(); });
    onValue(ref(db, "friends/" + myUid), (s) => {
      let c = 0; if (s.exists()) s.forEach((ch) => { const v = ch.val(); if (v && v.status === "pending_received") c++; });
      this._pendingFriendReqCount = c; this.updateHeaderBadgesUI();
    });
    onValue(ref(db, "notifications/" + myUid), (s) => {
      let c = 0; if (s.exists()) s.forEach((ch) => { const v = ch.val(); if (v && !v.read) c++; });
      this._unreadNotifCount = c; this.updateHeaderBadgesUI();
    });
    onValue(ref(db, "privateMessages"), (s) => {
      let c = 0;
      if (s.exists()) s.forEach((r) => {
        if ((r.key || "").split("_").includes(myUid)) {
          r.forEach((m) => { const v = m.val(); if (v && v.senderUid !== myUid && !v.read) c++; });
        }
      });
      this._unreadMsgCount = c; this.updateHeaderBadgesUI();
    });
  },

  register: async function (name, email, password, gender, avatarFile) {
    this.isRegistering = true;
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      let av = DEFAULT_AVATAR;
      if (avatarFile) av = await this.uploadImage(avatarFile);
      const profileData = {
        uid: cred.user.uid, name, email, gender: gender || "ذكر", avatar: av, coverUrl: "",
        bio: "مرحباً بكم في ملفي الشخصي على منصة العربيون", city: "العراق",
        rank: cred.user.uid === ADMIN_UID ? "المؤسس" : "عضو جديد",
        points: 0, banned: false, createdAt: Date.now()
      };
      await set(ref(db, "users/" + cred.user.uid), profileData);
      await this.sendWelcomeMessageFromAdmin(cred.user.uid, name);
      this.isRegistering = false;
      window.location.replace("index.html");
    } catch (e) { this.isRegistering = false; throw e; }
  },

  login: async function (email, password) {
    await signInWithEmailAndPassword(auth, email, password);
    window.location.replace("index.html");
  },

  loginWithGoogle: async function () {
    this.isRegistering = true;
    try {
      const prov = new GoogleAuthProvider();
      prov.setCustomParameters({ prompt: "select_account" });
      const cred = await signInWithPopup(auth, prov);
      const u = cred.user;
      const uRef = ref(db, "users/" + u.uid);
      const snap = await get(uRef);
      if (!snap.exists()) {
        const newName = u.displayName || u.email.split("@")[0];
        await set(uRef, {
          uid: u.uid, name: newName, email: u.email, gender: "ذكر",
          avatar: u.photoURL || DEFAULT_AVATAR, coverUrl: "",
          bio: "مرحباً بكم في ملفي الشخصي على منصة العربيون", city: "العراق",
          rank: u.uid === ADMIN_UID ? "المؤسس" : "عضو جديد",
          points: 0, banned: false, createdAt: Date.now()
        });
        await this.sendWelcomeMessageFromAdmin(u.uid, newName);
      }
      this.isRegistering = false;
      window.location.replace("index.html");
    } catch (e) { this.isRegistering = false; throw e; }
  },

  logout: async function () {
    if (this.currentUser) await remove(ref(db, "online/" + this.currentUser.uid));
    await signOut(auth);
    window.location.replace("sign-in.html");
  },

  init: function (options) {
    const pageType = (options && options.pageType) || "app";
    this.activePage = (options && options.activePage) || "home";
    this.onReadyCallback = (options && options.onReady) || null;
    this.injectStyles();
    if (pageType === "app") this.showSplash();
    this.renderHeader(pageType);
    this.renderFooter();
    if (pageType === "app") this.renderBottomDock();

    onAuthStateChanged(auth, async (user) => {
      if (this.isRegistering) return;
      if (user) {
        if (pageType === "auth") { window.location.replace("index.html"); return; }
        this.currentUser = user;
        const snap = await get(ref(db, "users/" + user.uid));
        if (snap.exists()) {
          this.userProfile = snap.val();
          if (user.uid === ADMIN_UID && !this.userProfile.rank) {
            this.userProfile.rank = "المؤسس";
            await update(ref(db, "users/" + user.uid), { rank: "المؤسس" });
          }
        } else {
          const newName = user.displayName || (user.email ? user.email.split("@")[0] : "عضو");
          this.userProfile = {
            uid: user.uid, name: newName, email: user.email || "", gender: "ذكر",
            avatar: user.photoURL || DEFAULT_AVATAR, coverUrl: "",
            bio: "مرحباً بكم في منصة العربيون", city: "العراق",
            rank: user.uid === ADMIN_UID ? "المؤسس" : "عضو جديد",
            points: 0, banned: false, createdAt: Date.now()
          };
          await set(ref(db, "users/" + user.uid), this.userProfile);
          await this.sendWelcomeMessageFromAdmin(user.uid, newName);
        }

        if (this.userProfile.banned && user.uid !== ADMIN_UID) {
          alert("تم حظر هذا الحساب من قبل إدارة العربيون.");
          await this.logout();
          return;
        }

        const onRef = ref(db, "online/" + user.uid);
        await set(onRef, { uid: user.uid, name: this.userProfile.name, avatar: this.userProfile.avatar, rank: this.userProfile.rank || "عضو", lastSeen: Date.now() });
        onDisconnect(onRef).remove();

        onValue(ref(db, "users/" + user.uid), async (ls) => {
          if (!ls.exists() && user.uid !== ADMIN_UID) { alert("تم حذف الحساب."); await this.logout(); return; }
          if (ls.exists()) {
            const up = ls.val();
            if (up.banned && user.uid !== ADMIN_UID) { alert("تم حظر الحساب."); await this.logout(); return; }
            const changed = JSON.stringify(this.userProfile) !== JSON.stringify(up);
            this.userProfile = up;
            if (changed) this.renderHeader("app");
          }
        });

        this.renderHeader("app");
        this.renderBottomDock();
        this.hideSplash();
        if (this.onReadyCallback) this.onReadyCallback(this.userProfile);
      } else {
        if (pageType === "app") window.location.replace("sign-in.html");
      }
    });
  }
};

window.ArabiyoonCore = ArabiyoonCore;
export default ArabiyoonCore;
