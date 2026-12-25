// =========================================================================
// js/ui.js — Pembuatan Dinamis HUD, Menu Collapsible, KTP/SIM, Phone, Walkie, Admin & Kontrol
// =========================================================================
window.Priangan = window.Priangan || {};

// =========================================================================
// PEMBANGUN DOM DINAMIS (HUD, Menu Collapsible, Phone, Walkie, KTP/SIM, Admin & Modal)
// =========================================================================
const PRIANGAN_UI_TEMPLATE = "<!-- Tombol Menu Utama Kompak Pojok Kiri Atas & Laci Menu (PC & HP) -->\n  <nav class=\"hud-quick-bar\" id=\"hud-quick-bar\" aria-label=\"Menu Kota\">\n    <div class=\"hud-top-left-row\">\n      <button type=\"button\" class=\"hud-menu-toggle\" id=\"hud-menu-toggle\" aria-expanded=\"false\" aria-controls=\"hud-menu-drawer\" title=\"Buka Menu Kota\">☰ Menu</button>\n      <div class=\"hud-clock-chip\" id=\"hud-city-clock\" title=\"Waktu Kota Tersinkronisasi Server\">☀️ 08:00 · Pagi</div>\n      <button type=\"button\" class=\"hud-icon-pill-btn\" id=\"hud-phone-btn\" title=\"Buka Priangan Phone [P]\" aria-label=\"Priangan Phone\">📱 HP [P]</button>\n      <button type=\"button\" class=\"hud-icon-pill-btn\" id=\"hud-radio-btn\" title=\"Buka Radio Walkie-Talkie\" aria-label=\"Radio Walkie-Talkie\">📻 HT</button>\n      <div class=\"emote-picker-wrap\">\n        <button type=\"button\" class=\"hud-icon-pill-btn\" id=\"hud-emote-btn\" title=\"Ekspresi &amp; Pose Nongkrong\" aria-label=\"Pose Emote\" aria-expanded=\"false\">🕺 Pose</button>\n        <div class=\"emote-picker-pop\" id=\"emote-picker-pop\" role=\"menu\"></div>\n      </div>\n      <div class=\"hud-voice-status-chip\" id=\"hud-voice-status-chip\" role=\"status\" aria-live=\"polite\"></div>\n      <button type=\"button\" class=\"hud-audio-unlock-btn is-visible\" id=\"hud-audio-unlock-btn\" title=\"Izinkan pemutaran suara warga di perangkat ini\">🔊 Aktifkan Audio Warga</button>\n    </div>\n    <div class=\"hud-menu-drawer\" id=\"hud-menu-drawer\" role=\"menu\">\n      <button type=\"button\" class=\"qbtn qbtn-inv\" id=\"qbtn-inventory\" title=\"Tas Warga [B]\" aria-label=\"Tas Warga\"><span>🎒</span><span class=\"qbtn-label\">Tas [B]</span></button>\n      <button type=\"button\" class=\"qbtn qbtn-job\" id=\"qbtn-job-menu\" title=\"Menu Kerja &amp; Layanan [J]\" aria-label=\"Menu Kerja\"><span>💼</span><span class=\"qbtn-label\">Kerja [J]</span></button>\n      <button type=\"button\" class=\"qbtn\" id=\"qbtn-gps\" title=\"Navigasi Lokasi (GPS) [M]\" aria-label=\"Navigasi Lokasi GPS\"><span>📍</span><span class=\"qbtn-label\">GPS [M]</span></button>\n      <button type=\"button\" class=\"qbtn\" id=\"qbtn-org\" title=\"Organisasi & Instansi [O]\" aria-label=\"Organisasi & Instansi\">\n        <svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\">\n          <path d=\"M3 21h18\" />\n          <path d=\"M5 21V7l8-4v18\" />\n          <path d=\"M19 21V11l-6-4\" />\n          <path d=\"M9 9v.01M9 12v.01M9 15v.01M9 18v.01\" />\n        </svg>\n        <span class=\"qbtn-label\">Instansi [O]</span>\n      </button>\n      <button type=\"button\" class=\"qbtn\" id=\"qbtn-transfer\" title=\"Transfer Uang Antar-Warga [K]\" aria-label=\"Transfer Uang\"><span>💸</span><span class=\"qbtn-label\">Transfer [K]</span></button>\n      <button type=\"button\" class=\"qbtn\" id=\"qbtn-vehicle\" title=\"Garasi &amp; Kendaraan [G]\" aria-label=\"Garasi Kendaraan\"><span>🚗</span><span class=\"qbtn-label\">Garasi [G]</span></button>\n      <button type=\"button\" class=\"qbtn\" id=\"qbtn-house\" title=\"Rumah Pribadi &amp; Properti Kota\" aria-label=\"Rumah Pribadi\"><span>🏠</span><span class=\"qbtn-label\">Rumah</span></button>\n      <button type=\"button\" class=\"qbtn\" id=\"qbtn-players\" title=\"Warga Online [Tab]\" aria-label=\"Warga Online\">\n        <svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\">\n          <path d=\"M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2\" />\n          <circle cx=\"9\" cy=\"7\" r=\"4\" />\n          <path d=\"M23 21v-2a4 4 0 0 0-3-3.87\" />\n          <path d=\"M16 3.13a4 4 0 0 1 0 7.75\" />\n        </svg>\n        <span class=\"qbtn-label\">Warga [Tab]</span>\n      </button>\n      <button type=\"button\" class=\"qbtn-voice\" id=\"qbtn-voice\" title=\"Proximity Voice Chat [V] — Klik atau tahan V untuk bicara\" aria-pressed=\"false\">🔇 Mic Off</button>\n      <div class=\"hud-voice-drawer-status\" id=\"hud-voice-drawer-status\" role=\"status\" aria-live=\"polite\"></div>\n      <button type=\"button\" class=\"qbtn\" id=\"qbtn-chat\" title=\"Tampilkan / Sembunyikan Chat [T]\" aria-label=\"Toggle Chat\">\n        <svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\">\n          <path d=\"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z\" />\n        </svg>\n        <span class=\"qbtn-label\">Chat [T]</span>\n      </button>\n      <button type=\"button\" class=\"qbtn-mode-hp\" id=\"qbtn-touch-mode\" title=\"Aktifkan / Matikan Mode HP (Layar Sentuh)\" aria-pressed=\"false\">Mode HP</button>\n      <button type=\"button\" class=\"qbtn\" id=\"qbtn-fullscreen\" title=\"Masuk Layar Penuh (Fullscreen)\" aria-label=\"Toggle Layar Penuh\" aria-pressed=\"false\">⛶ Layar Penuh</button>\n      <button type=\"button\" class=\"qbtn\" id=\"qbtn-hide-hud\" title=\"Mode Bersih / Sembunyikan HUD [H]\" aria-label=\"Sembunyikan HUD\">\n        <svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\">\n          <path d=\"M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z\" />\n          <circle cx=\"12\" cy=\"12\" r=\"3\" />\n        </svg>\n        <span class=\"qbtn-label\">Sembunyi HUD</span>\n      </button>\n      <button type=\"button\" class=\"qbtn\" id=\"qbtn-guide\" title=\"Panduan Warga Baru\" aria-label=\"Panduan Warga Baru\"><span>📖</span><span class=\"qbtn-label\">Panduan</span></button>\n      <button type=\"button\" class=\"qbtn\" id=\"qbtn-settings\" title=\"Pengaturan [Esc]\" aria-label=\"Pengaturan\">\n        <svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\">\n          <circle cx=\"12\" cy=\"12\" r=\"3\" />\n          <path d=\"M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z\" />\n        </svg>\n        <span class=\"qbtn-label\">Pengaturan</span>\n      </button>\n      <button type=\"button\" class=\"qbtn tata-ruang-only-ui\" id=\"qbtn-tata-ruang\" title=\"Tata Ruang &amp; Pemekaran Kota [Y]\" aria-label=\"Tata Ruang Kota\"><span>🏗️</span><span class=\"qbtn-label\">Tata Ruang</span></button>\n      <button type=\"button\" class=\"qbtn is-admin-qbtn admin-only-ui\" id=\"qbtn-admin\" title=\"Panel Admin [F2]\" aria-label=\"Panel Admin\">\n        <svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\">\n          <path d=\"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z\" />\n        </svg>\n        <span class=\"qbtn-label\">Admin [F2]</span>\n      </button>\n    </div>\n  </nav>\n\n  <!-- Pengingat Orientasi Landscape untuk HP Tegak (Portrait) -->\n  <div class=\"portrait-hint\" id=\"portrait-hint\" role=\"status\">\n    <span>Putar layar ke posisi mendatar (Landscape) untuk pengalaman terbaik</span>\n    <button type=\"button\" class=\"portrait-hint-close\" id=\"portrait-hint-close\" aria-label=\"Tutup pengingat\">✕</button>\n  </div>\n\n  <!-- Overlay Kontrol Layar Sentuh (Virtual Joystick + Tombol Aksi) -->\n  <div class=\"touch-controls-layer\" id=\"touch-controls-layer\" aria-label=\"Kontrol Layar Sentuh\">\n    <div class=\"touch-joystick-base\" id=\"touch-joystick-base\">\n      <div class=\"touch-joystick-knob\" id=\"touch-joystick-knob\"></div>\n    </div>\n    <div class=\"touch-actions\">\n      <div class=\"touch-context-row\">\n        <button type=\"button\" class=\"touch-ctx-btn is-scooter\" id=\"touch-btn-scooter\">Naik Motor [F]</button>\n        <button type=\"button\" class=\"touch-ctx-btn is-interact\" id=\"touch-btn-interact\">Interaksi [E]</button>\n      </div>\n      <div class=\"touch-primary-row\">\n        <button type=\"button\" class=\"touch-action-btn is-sprint\" id=\"touch-btn-sprint\" aria-pressed=\"false\">\n          <span>Lari</span>\n        </button>\n        <button type=\"button\" class=\"touch-action-btn is-jump\" id=\"touch-btn-jump\">\n          <svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\">\n            <path d=\"M12 19V5\" />\n            <path d=\"m5 12 7-7 7 7\" />\n          </svg>\n          <span id=\"touch-jump-label\">Lompat</span>\n        </button>\n      </div>\n    </div>\n  </div>\n\n  <!-- Kontainer Atas Tengah (Keluar Gedung, Navigasi, Darurat Medis & Mode Tata Ruang) -->\n  <div class=\"hud-tc-stack\" id=\"hud-tc-stack\">\n    <button type=\"button\" class=\"interior-exit-hud-btn\" id=\"interior-exit-hud-btn\" title=\"Keluar dari gedung ke kota [E / X]\">🚪 Keluar dari Gedung [X]</button>\n    <div class=\"nav-banner\" id=\"nav-banner\" aria-live=\"polite\">\n      <div class=\"nav-arrow\" id=\"nav-arrow\">&#8593;</div>\n      <div class=\"nav-info\">\n        <div class=\"nav-label\" id=\"nav-label\">Menuju Lokasi</div>\n        <div class=\"nav-dist\" id=\"nav-dist\">Jarak: 0 m</div>\n      </div>\n      <button type=\"button\" class=\"nav-cancel\" id=\"nav-cancel-btn\">Batal</button>\n    </div>\n    <div class=\"medic-alert-banner\" id=\"medic-alert-banner\" role=\"status\">\n      <span id=\"medic-alert-text\">DARURAT MEDIS: Warga membutuhkan pertolongan!</span>\n      <button type=\"button\" class=\"alert-banner-btn\" id=\"medic-alert-nav-btn\">Arahkan</button>\n    </div>\n    <div class=\"downed-banner\" id=\"downed-banner\" role=\"alert\">\n      <span id=\"downed-timer-text\">Anda pingsan! Menunggu Paramedis...</span>\n      <button type=\"button\" class=\"alert-banner-btn\" id=\"downed-respawn-btn\" disabled>Tunggu 20d</button>\n    </div>\n    <div class=\"cuffed-banner\" id=\"cuffed-banner\" role=\"status\">\n      <span id=\"cuffed-timer-text\">Anda diborgol petugas keamanan</span>\n    </div>\n    <div class=\"crime-alert-banner\" id=\"crime-alert-banner\" role=\"alert\">\n      <span id=\"crime-alert-text\">🚨 ALARM KRIMINAL: Laporan kejahatan terdeteksi!</span>\n      <button type=\"button\" class=\"crime-alert-nav-btn\" id=\"crime-alert-nav-btn\">Kejar TKP</button>\n    </div>\n    <div class=\"tata-ruang-badge\" id=\"tata-ruang-badge\" role=\"status\">\n      <span>🏗️ Mode Tata Ruang Aktif · Marker Kavling Terlihat</span>\n      <button type=\"button\" class=\"crime-alert-nav-btn\" id=\"tata-ruang-panel-open-btn\">Panel Tata Ruang</button>\n    </div>\n    <div class=\"hud-policy-banner\" id=\"hud-policy-banner\" role=\"status\"></div>\n    <div class=\"race-hud-chip\" id=\"race-hud-chip\" role=\"status\">🏁 Time Trial Sirkuit · 0.0d · Checkpoint 1/4</div>\n  </div>\n\n  <!-- HUD Status Warga Priangan Baru Ringkas & Semi-Transparan (Pojok Kanan Atas) -->\n  <aside class=\"hud-rp\" aria-label=\"Status Warga Priangan Baru\">\n    <div class=\"hud-identity-row\">\n      <span class=\"hud-player-name\" id=\"hud-name-text\">Warga</span>\n      <span class=\"hud-role-pill\" id=\"hud-job-text\">Warga</span>\n    </div>\n\n    <div class=\"stat-mini-grid\">\n      <div class=\"stat-mini-item\" title=\"Kesehatan (HP)\">\n        <div class=\"stat-mini-head\">\n          <span class=\"stat-mini-icon\" aria-hidden=\"true\">❤️</span>\n          <span class=\"stat-val\" id=\"hud-hp-text\">100%</span>\n        </div>\n        <div class=\"stat-track\">\n          <div class=\"stat-fill hp\" id=\"hud-hp-bar\" style=\"width: 100%;\"></div>\n        </div>\n      </div>\n\n      <div class=\"stat-mini-item\" title=\"Kelaparan (Hunger)\">\n        <div class=\"stat-mini-head\">\n          <span class=\"stat-mini-icon\" aria-hidden=\"true\">🍗</span>\n          <span class=\"stat-val\" id=\"hud-hunger-text\">100%</span>\n        </div>\n        <div class=\"stat-track\">\n          <div class=\"stat-fill hunger\" id=\"hud-hunger-bar\" style=\"width: 100%;\"></div>\n        </div>\n      </div>\n\n      <div class=\"stat-mini-item\" title=\"Kehausan (Thirst)\">\n        <div class=\"stat-mini-head\">\n          <span class=\"stat-mini-icon\" aria-hidden=\"true\">💧</span>\n          <span class=\"stat-val\" id=\"hud-thirst-text\">100%</span>\n        </div>\n        <div class=\"stat-track\">\n          <div class=\"stat-fill thirst\" id=\"hud-thirst-bar\" style=\"width: 100%;\"></div>\n        </div>\n      </div>\n\n      <div class=\"stat-mini-item\" title=\"Stamina &amp; Energi\">\n        <div class=\"stat-mini-head\">\n          <span class=\"stat-mini-icon\" aria-hidden=\"true\">⚡</span>\n          <span class=\"stat-val\" id=\"hud-stamina-text\">100%</span>\n        </div>\n        <div class=\"stat-track\">\n          <div class=\"stat-fill stamina\" id=\"hud-stamina-bar\" style=\"width: 100%;\"></div>\n        </div>\n      </div>\n    </div>\n\n    <hr class=\"money-divider\" />\n\n    <div class=\"money-compact-grid\">\n      <div class=\"money-cell\">\n        <span class=\"money-label\">Rp</span>\n        <span class=\"money-amount\" id=\"hud-cash-text\">Rp 50.000</span>\n      </div>\n      <div class=\"money-cell is-bank\">\n        <span class=\"money-label\">ATM</span>\n        <span class=\"money-amount bank\" id=\"hud-bank-text\">Rp 250.000</span>\n      </div>\n    </div>\n\n    <div class=\"hud-role-row\">\n      <span class=\"hud-role-rank\" id=\"hud-org-text\">Warga Biasa</span>\n      <span class=\"hud-duty-chip\" id=\"hud-duty-chip\">ON DUTY</span>\n    </div>\n  </aside>\n\n  <div class=\"ann-banner\" id=\"ann-banner\" role=\"alert\" aria-live=\"assertive\">\n    <div class=\"ann-title\" id=\"ann-title\">PENGUMUMAN SERVER</div>\n    <div class=\"ann-text\" id=\"ann-text\"></div>\n  </div>\n\n  <!-- Kontainer Status Pojok Kanan Bawah (Flex Vertikal Anti-Tumpuk) -->\n  <div class=\"hud-br-stack\" id=\"hud-br-stack\">\n    <div class=\"fly-badge\" id=\"fly-badge\">Mode Terbang / Noclip Aktif · Spasi Naik · C Turun</div>\n    <div class=\"vehicle-badge\" id=\"vehicle-badge\">Motor Matic · 0 km/j</div>\n    <div class=\"fps-counter\" id=\"fps-counter\" aria-live=\"off\">60 FPS</div>\n    <div class=\"network-badge\" id=\"network-badge\">Status: Offline Mode (Isi Config Firebase untuk Online)</div>\n  </div>\n\n  <!-- Kotak Chat Roleplay (Pojok Kiri Bawah) -->\n  <section class=\"chat-box\" id=\"chat-box\" aria-label=\"Chat Roleplay Priangan Baru\">\n    <div class=\"chat-messages\" id=\"chat-messages\"></div>\n    <div class=\"chat-hint\" id=\"chat-hint\"></div>\n    <div class=\"chat-channel-row\" id=\"chat-channel-row\">\n      <div class=\"chat-channel-btns\">\n        <button type=\"button\" class=\"chat-channel-btn is-active\" id=\"chat-ch-ic\" data-channel=\"ic\">[IC / Ngomong Dekat]</button>\n        <button type=\"button\" class=\"chat-channel-btn\" id=\"chat-ch-global\" data-channel=\"global\">[Warga / Global]</button>\n      </div>\n      <span class=\"chat-channel-meta\" id=\"chat-channel-meta\">Radius &lt; 15m · Bubble 5d</span>\n    </div>\n    <form class=\"chat-input-row\" id=\"chat-form\">\n      <input\n        type=\"text\"\n        class=\"chat-input\"\n        id=\"chat-input\"\n        maxlength=\"160\"\n        autocomplete=\"off\"\n        placeholder=\"Ngomong dekat (<15m), /me, /do...\"\n      />\n      <button type=\"submit\" class=\"chat-send-btn\">Kirim</button>\n      <button type=\"button\" class=\"chat-close-btn\" id=\"chat-close-btn\" title=\"Tutup [Esc]\" aria-label=\"Tutup chat\">✕</button>\n    </form>\n  </section>\n\n  <!-- Daftar Warga Online (Tahan TAB atau Tombol Warga di HP) -->\n  <div class=\"player-list-overlay\" id=\"player-list-overlay\" aria-label=\"Daftar Pemain Online\">\n    <div class=\"player-list-card\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\">Warga Online Kota Priangan Baru</h2>\n          <p class=\"modal-desc\" id=\"player-list-meta\">1 Warga di Alun-Alun Priangan Baru</p>\n        </div>\n        <div style=\"display: flex; gap: 6px; align-items: center;\">\n          <button type=\"button\" class=\"btn-gold\" id=\"player-list-transfer-btn\" style=\"padding: 6px 10px; font-size: 12px;\">💸 Transfer Uang</button>\n          <button type=\"button\" class=\"modal-close\" id=\"player-list-close-btn\" title=\"Tutup [TAB]\" aria-label=\"Tutup daftar warga\">✕</button>\n        </div>\n      </div>\n      <div class=\"menu-list scroll-list\" id=\"player-list-body\" style=\"max-height: 56vh;\"></div>\n    </div>\n  </div>\n\n  <!-- Layar Login Akun Permanen (Google & Email/Password + Buat Karakter Baru) -->\n  <div class=\"login-backdrop is-open\" id=\"login-overlay\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"login-title\">\n    <div class=\"login-card\">\n      <h1 class=\"login-title\" id=\"login-title\">Kota Priangan Baru 3D RP</h1>\n      <p class=\"login-subtitle\" id=\"login-subtitle\">Masuk atau daftar akun untuk menyimpan uang, pangkat, dan progres karakter secara permanen.</p>\n\n      <div class=\"login-status-note\" id=\"login-status-note\"></div>\n      <div class=\"login-error\" id=\"login-error\"></div>\n\n      <!-- Langkah 1: Login Google / Email & Password -->\n      <div class=\"login-step is-active\" id=\"login-auth-step\">\n        <button type=\"button\" class=\"btn-google\" id=\"google-login-btn\">\n          <svg width=\"18\" height=\"18\" viewBox=\"0 0 48 48\" aria-hidden=\"true\">\n            <path fill=\"#EA4335\" d=\"M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z\"/>\n            <path fill=\"#4285F4\" d=\"M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z\"/>\n            <path fill=\"#FBBC05\" d=\"M10.53 28.59a14.5 14.5 0 0 1 0-9.18l-7.98-6.19a24.01 24.01 0 0 0 0 21.56l7.98-6.19z\"/>\n            <path fill=\"#34A853\" d=\"M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z\"/>\n          </svg>\n          <span>Masuk dengan Akun Google</span>\n        </button>\n\n        <div class=\"login-divider\">atau gunakan Email &amp; Password</div>\n\n        <form id=\"email-auth-form\">\n          <div class=\"login-field\">\n            <label class=\"login-label\" for=\"auth-email-input\">Email</label>\n            <input\n              type=\"email\"\n              class=\"login-input\"\n              id=\"auth-email-input\"\n              autocomplete=\"email\"\n              required\n              placeholder=\"warga@prianganbaru.id\"\n            />\n          </div>\n          <div class=\"login-field\">\n            <label class=\"login-label\" for=\"auth-password-input\">Password</label>\n            <input\n              type=\"password\"\n              class=\"login-input\"\n              id=\"auth-password-input\"\n              autocomplete=\"current-password\"\n              required\n              minlength=\"6\"\n              placeholder=\"Minimal 6 karakter\"\n            />\n          </div>\n          <div class=\"login-btn-row\">\n            <button type=\"submit\" class=\"btn-primary\" id=\"email-login-btn\">Masuk (Login)</button>\n            <button type=\"button\" class=\"btn-secondary\" id=\"email-register-btn\">Daftar Akun Baru</button>\n          </div>\n        </form>\n      </div>\n\n      <!-- Langkah 2: Pembuatan Karakter Pertama Kali (Jika users/{uid} belum ada) -->\n      <div class=\"login-step\" id=\"login-char-step\">\n        <div class=\"char-account-bar\">\n          <span id=\"char-account-label\">Akun terverifikasi</span>\n          <button type=\"button\" class=\"char-account-switch\" id=\"char-switch-account-btn\">Ganti Akun</button>\n        </div>\n        <form id=\"char-create-form\">\n          <div class=\"login-field\">\n            <label class=\"login-label\" for=\"char-name-input\">Nama Karakter RP</label>\n            <input\n              type=\"text\"\n              class=\"login-input\"\n              id=\"char-name-input\"\n              maxlength=\"24\"\n              required\n              placeholder=\"Contoh: Asep Sunandar\"\n            />\n          </div>\n          <div class=\"face-preview-header\">\n            <canvas id=\"char-face-preview\" class=\"face-preview-canvas\" width=\"256\" height=\"256\" data-preview-bg=\"1\"></canvas>\n            <div class=\"face-preview-meta\">\n              <div class=\"face-preview-title\" id=\"char-face-preview-title\">Wajah Karakter</div>\n              <div class=\"face-preview-sub\" id=\"char-face-preview-sub\">Tersinkron ke 3D &amp; multiplayer</div>\n              <button type=\"button\" class=\"btn-secondary randomize-btn\" id=\"char-randomize-btn\">🎲 Acak Wajah</button>\n            </div>\n          </div>\n          <div class=\"login-field\">\n            <span class=\"login-label\">Pilih Gender Karakter</span>\n            <div class=\"gender-grid\" id=\"char-gender-grid\">\n              <button type=\"button\" class=\"choice-pill-btn is-selected\" data-gender=\"male\">Laki-laki</button>\n              <button type=\"button\" class=\"choice-pill-btn\" data-gender=\"female\">Perempuan</button>\n            </div>\n          </div>\n          <div class=\"login-field\" id=\"char-skin-color-field\">\n            <span class=\"login-label\">Warna Kulit (8 Pilihan Nusantara)</span>\n            <div class=\"fabric-palette-grid swatch-grid-8\" id=\"char-skin-color-grid\"></div>\n          </div>\n          <div class=\"login-field\">\n            <span class=\"login-label\">Bentuk Kepala (5 Pilihan)</span>\n            <div class=\"choice-pill-row appearance-grid-compact\" id=\"char-head-shape-grid\"></div>\n          </div>\n          <div class=\"appearance-select-pair\">\n            <div class=\"login-field\">\n              <label class=\"login-label\" for=\"char-eye-style-select\">Gaya Mata (8)</label>\n              <select class=\"appearance-select\" id=\"char-eye-style-select\"></select>\n            </div>\n            <div class=\"login-field\">\n              <label class=\"login-label\" for=\"char-brow-style-select\">Gaya Alis (6)</label>\n              <select class=\"appearance-select\" id=\"char-brow-style-select\"></select>\n            </div>\n          </div>\n          <div class=\"appearance-select-pair\">\n            <div class=\"login-field\">\n              <label class=\"login-label\" for=\"char-mouth-style-select\">Mulut / Bibir (8)</label>\n              <select class=\"appearance-select\" id=\"char-mouth-style-select\"></select>\n            </div>\n            <div class=\"login-field\">\n              <span class=\"login-label\">Warna Mata (5)</span>\n              <div class=\"fabric-palette-grid swatch-grid-5\" id=\"char-eye-color-grid\"></div>\n            </div>\n          </div>\n          <div class=\"login-field\" id=\"char-facial-hair-field\">\n            <span class=\"login-label\">Kumis / Jenggot / Brewok (Khusus Laki-laki)</span>\n            <div class=\"choice-pill-row appearance-grid-compact\" id=\"char-facial-hair-grid\"></div>\n          </div>\n          <div class=\"login-field\">\n            <span class=\"login-label\">Gaya Rambut Unisex (14 Model)</span>\n            <div class=\"choice-pill-row appearance-grid-hair\" id=\"char-hair-grid\"></div>\n          </div>\n          <div class=\"login-field\">\n            <span class=\"login-label\">Warna Rambut (10 Pilihan)</span>\n            <div class=\"fabric-palette-grid swatch-grid-5\" id=\"char-hair-color-grid\"></div>\n          </div>\n          <div class=\"login-field\">\n            <span class=\"login-label\">Kacamata (5 Pilihan)</span>\n            <div class=\"choice-pill-row appearance-grid-compact\" id=\"char-glasses-grid\"></div>\n          </div>\n          <div class=\"login-field\" id=\"char-hijab-color-field\" style=\"display: none;\">\n            <span class=\"login-label\">Pilih Warna Hijab</span>\n            <div class=\"fabric-palette-grid\" id=\"char-hijab-color-grid\"></div>\n          </div>\n          <div class=\"login-field\">\n            <span class=\"login-label\">Pilih Warna Baju / Jaket Karakter</span>\n            <div class=\"fabric-palette-grid\" id=\"login-color-grid\"></div>\n          </div>\n          <button type=\"submit\" class=\"btn-primary login-submit\" id=\"char-create-submit\">\n            Buat Karakter &amp; Masuk Kota Priangan Baru\n          </button>\n        </form>\n      </div>\n      <div class=\"login-saweria-footer\">\n        <div class=\"login-credit-title\">Dikembangkan oleh Zainal Arifin Maulana (ZAM Studio)</div>\n        <div class=\"login-credit-tech\">Built with Three.js &amp; Firebase</div>\n        <a class=\"login-saweria-link\" href=\"https://saweria.co/zainalarip\" target=\"_blank\" rel=\"noopener noreferrer\">\n          ☕ Dukung Pengembangan Server (Saweria)\n        </a>\n      </div>\n    </div>\n  </div>\n\n  <div class=\"crosshair\" id=\"crosshair\" aria-hidden=\"true\"></div>\n  <div class=\"toast-stack\" id=\"toast-stack\" aria-live=\"polite\"></div>\n  <div class=\"interact-prompt\" id=\"interact-prompt\"></div>\n\n  <div class=\"pointer-hint is-hidden\" id=\"pointer-hint\">\n    Klik kanvas untuk mengunci kursor &amp; memutar kamera\n  </div>\n\n  <!-- Modal Toko Gerobak Kaki Lima Priangan Baru -->\n  <div class=\"modal-backdrop\" id=\"shop-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"shop-modal-title\">\n    <div class=\"modal-card\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"shop-modal-title\">Jajanan Kaki Lima Priangan Baru</h2>\n          <p class=\"modal-desc\">Beli makanan atau minuman langsung masuk ke Tas Warga [B], lalu gunakan kapan saja.</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"shop-close-btn\">✕</button>\n      </div>\n      <div class=\"modal-balance-bar\">\n        <span>Uang Tunai: <strong class=\"money-amount\" id=\"shop-cash-text\">Rp 50.000</strong></span>\n        <span>Isi Tas: <strong id=\"shop-slots-text\" style=\"color: #7dd3fc;\">0 / 12 Slot</strong></span>\n      </div>\n      <div class=\"menu-list\" id=\"shop-menu-list\"></div>\n    </div>\n  </div>\n\n  <!-- Modal Tas Warga (Inventaris Pribadi 12 Slot) -->\n  <div class=\"modal-backdrop\" id=\"inventory-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"inventory-modal-title\">\n    <div class=\"modal-card wide\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"inventory-modal-title\">🎒 Tas Warga Priangan Baru</h2>\n          <p class=\"modal-desc\">Simpan barang bawaan &amp; alat kerja Anda (tersimpan otomatis di akun).</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"inventory-close-btn\">✕</button>\n      </div>\n      <div class=\"modal-balance-bar\">\n        <span>Kapasitas Tas: <strong id=\"inventory-slots-text\" style=\"color: #fde047;\">0 / 12 Slot</strong></span>\n        <span>Tunai: <strong id=\"inventory-cash-text\" style=\"color: #86efac;\">Rp 50.000</strong></span>\n      </div>\n      <div class=\"inv-grid\" id=\"inventory-grid\"></div>\n      <div class=\"inv-detail-card\" id=\"inventory-detail-card\">\n        <div class=\"inv-detail-head\">\n          <div>\n            <div class=\"inv-detail-title\" id=\"inventory-sel-title\">Pilih item di tas</div>\n            <div class=\"inv-detail-sub\" id=\"inventory-sel-desc\">Klik salah satu slot item untuk menggunakan, memberikan, atau membuangnya.</div>\n          </div>\n          <span class=\"menu-price\" id=\"inventory-sel-qty\"></span>\n        </div>\n        <div class=\"inv-action-row\" id=\"inventory-action-row\" style=\"display: none;\">\n          <button type=\"button\" class=\"btn-primary\" id=\"inv-use-btn\">Gunakan</button>\n          <button type=\"button\" class=\"btn-gold\" id=\"inv-give-btn\">Berikan ke Warga Terdekat</button>\n          <button type=\"button\" class=\"btn-danger\" id=\"inv-drop-btn\">Buang</button>\n        </div>\n        <div class=\"inv-confirm-strip\" id=\"inventory-drop-confirm\">\n          <span id=\"inventory-drop-confirm-text\">Yakin buang item ini?</span>\n          <div class=\"inv-confirm-btns\">\n            <button type=\"button\" class=\"btn-danger\" id=\"inv-drop-one-btn\">Buang 1</button>\n            <button type=\"button\" class=\"btn-danger\" id=\"inv-drop-all-btn\">Buang Semua</button>\n            <button type=\"button\" class=\"btn-secondary\" id=\"inv-drop-cancel-btn\">Batal</button>\n          </div>\n        </div>\n      </div>\n    </div>\n  </div>\n\n  <!-- Modal Warung Priangan Baru (Belanja Barang RP ke Tas Warga) -->\n  <div class=\"modal-backdrop\" id=\"warung-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"warung-modal-title\">\n    <div class=\"modal-card wide\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"warung-modal-title\">🏪 Warung Priangan Baru</h2>\n          <p class=\"modal-desc\">Beli minuman, makanan, serta perlengkapan kerja RP langsung masuk ke Tas Warga.</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"warung-close-btn\">✕</button>\n      </div>\n      <div class=\"modal-balance-bar\">\n        <span>Uang Tunai: <strong class=\"money-amount\" id=\"warung-cash-text\">Rp 50.000</strong></span>\n        <span>Isi Tas: <strong id=\"warung-slots-text\" style=\"color: #7dd3fc;\">0 / 12 Slot</strong></span>\n      </div>\n      <div class=\"menu-list scroll-list\" id=\"warung-menu-list\" style=\"max-height: 55vh;\"></div>\n    </div>\n  </div>\n\n  <!-- Modal Menu Aksi Pekerjaan Terpadu [J] (Gudang/Loker & Penawaran Antar-Pemain) -->\n  <div class=\"modal-backdrop\" id=\"job-menu-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"job-menu-title\">\n    <div class=\"modal-card wide\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"job-menu-title\">💼 Menu Aksi Pekerjaan</h2>\n          <p class=\"modal-desc\" id=\"job-menu-desc\">Ambil stok dari Loker Kantor dan tawarkan layanan langsung ke warga terdekat (&lt; 4 meter).</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"job-menu-close-btn\">✕</button>\n      </div>\n      <div class=\"modal-balance-bar\">\n        <span>Tunai Anda: <strong class=\"money-amount\" id=\"job-menu-cash-text\">Rp 50.000</strong></span>\n        <span>Isi Tas [B]: <strong id=\"job-menu-slots-text\" style=\"color: #7dd3fc;\">0 / 12 Slot</strong></span>\n      </div>\n      <div class=\"scroll-list\" id=\"job-menu-body\" style=\"max-height: 62vh; margin-top: 8px; padding-right: 4px;\"></div>\n    </div>\n  </div>\n\n  <!-- Modal Loket Layanan Mandiri (Cadangan 2x Harga saat Pegawai Offline) -->\n  <div class=\"modal-backdrop\" id=\"self-service-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"self-service-title\">\n    <div class=\"modal-card wide\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"self-service-title\">🏧 Loket Layanan Mandiri</h2>\n          <p class=\"modal-desc\" id=\"self-service-desc\">Layanan otomatis kantor saat petugas sedang offline.</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"self-service-close-btn\">✕</button>\n      </div>\n      <div class=\"modal-balance-bar\">\n        <span>Uang Tunai: <strong class=\"money-amount\" id=\"self-service-cash-text\">Rp 50.000</strong></span>\n        <span>Isi Tas [B]: <strong id=\"self-service-slots-text\" style=\"color: #7dd3fc;\">0 / 12 Slot</strong></span>\n      </div>\n      <div class=\"kiosk-status-banner\" id=\"self-service-status-banner\"></div>\n      <div class=\"menu-list scroll-list\" id=\"self-service-menu-list\" style=\"max-height: 48vh;\"></div>\n    </div>\n  </div>\n\n  <!-- Pop-up Penawaran Real-Time Antar-Pemain (offers/{uid}) -->\n  <div class=\"offer-popup\" id=\"offer-popup\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"offer-popup-title\">\n    <div class=\"offer-popup-card\">\n      <div class=\"offer-popup-head\" id=\"offer-popup-title\">📋 Penawaran Layanan / Produk Masuk</div>\n      <div class=\"offer-popup-msg\" id=\"offer-popup-msg\"></div>\n      <div class=\"modal-balance-bar\" style=\"margin-top: 0;\">\n        <span>Tunai Anda: <strong class=\"money-amount\" id=\"offer-popup-cash-text\">Rp 50.000</strong></span>\n        <span id=\"offer-popup-split-note\" style=\"font-size: 11px; color: #93c5fd;\">Transaksi Real-Time</span>\n      </div>\n      <div class=\"offer-popup-actions\">\n        <button type=\"button\" class=\"btn-primary\" id=\"offer-accept-btn\">Terima &amp; Bayar</button>\n        <button type=\"button\" class=\"btn-danger\" id=\"offer-reject-btn\">Tolak</button>\n      </div>\n    </div>\n  </div>\n\n  <!-- Pop-up Konfirmasi Mengundurkan Diri (Resign) -->\n  <div class=\"offer-popup\" id=\"resign-confirm-modal\" style=\"z-index: 10008;\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"resign-confirm-title\">\n    <div class=\"offer-popup-card\" style=\"border-color: rgba(248, 113, 113, 0.7);\">\n      <div class=\"offer-popup-head\" id=\"resign-confirm-title\" style=\"color: #fca5a5;\">⚠️ Konfirmasi Mengundurkan Diri</div>\n      <div class=\"offer-popup-msg\" id=\"resign-confirm-msg\">Apakah Anda yakin ingin mengundurkan diri?</div>\n      <div class=\"offer-popup-actions\">\n        <button type=\"button\" class=\"btn-danger\" id=\"resign-confirm-btn\">Ya, Mengundurkan Diri</button>\n        <button type=\"button\" class=\"btn-secondary\" id=\"resign-cancel-btn\">Batal</button>\n      </div>\n    </div>\n  </div>\n\n  <!-- Pop-up Konfirmasi Reset Global Admin -->\n  <div class=\"offer-popup\" id=\"admin-confirm-modal\" style=\"z-index: 10010;\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"admin-confirm-title\">\n    <div class=\"offer-popup-card\" style=\"border-color: rgba(250, 204, 21, 0.72);\">\n      <div class=\"offer-popup-head\" id=\"admin-confirm-title\" style=\"color: #fde047;\">⚠️ Konfirmasi Reset Global Admin</div>\n      <div class=\"offer-popup-msg\" id=\"admin-confirm-msg\">Apakah Anda yakin ingin menjalankan tindakan ini?</div>\n      <div class=\"offer-popup-actions\">\n        <button type=\"button\" class=\"btn-danger\" id=\"admin-confirm-ok-btn\">Ya, Jalankan Reset</button>\n        <button type=\"button\" class=\"btn-secondary\" id=\"admin-confirm-cancel-btn\">Batal</button>\n      </div>\n    </div>\n  </div>\n\n  <!-- Modal ATM Sederhana -->\n  <div class=\"modal-backdrop\" id=\"atm-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"atm-modal-title\">\n    <div class=\"modal-card\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"atm-modal-title\">Mesin ATM Asia Afrika</h2>\n          <p class=\"modal-desc\">Kelola uang tunai dan saldo bank Anda secara instan.</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"atm-close-btn\">✕</button>\n      </div>\n      <div class=\"modal-balance-bar\">\n        <div>\n          <span class=\"money-label\">Tunai: </span>\n          <span class=\"money-amount\" id=\"atm-cash-text\">Rp 50.000</span>\n        </div>\n        <div>\n          <span class=\"money-label\">Bank: </span>\n          <span class=\"money-amount bank\" id=\"atm-bank-text\">Rp 250.000</span>\n        </div>\n      </div>\n\n      <div class=\"atm-section\">\n        <div class=\"atm-section-label\">Tarik Tunai (Bank ke Tunai)</div>\n        <div class=\"atm-grid\">\n          <button type=\"button\" class=\"btn-atm\" data-atm-action=\"withdraw\" data-amount=\"25000\">Rp 25.000</button>\n          <button type=\"button\" class=\"btn-atm\" data-atm-action=\"withdraw\" data-amount=\"50000\">Rp 50.000</button>\n          <button type=\"button\" class=\"btn-atm\" data-atm-action=\"withdraw\" data-amount=\"100000\">Rp 100.000</button>\n        </div>\n      </div>\n\n      <div class=\"atm-section\">\n        <div class=\"atm-section-label\">Setor Tunai (Tunai ke Bank)</div>\n        <div class=\"atm-grid\">\n          <button type=\"button\" class=\"btn-atm deposit\" data-atm-action=\"deposit\" data-amount=\"25000\">Rp 25.000</button>\n          <button type=\"button\" class=\"btn-atm deposit\" data-atm-action=\"deposit\" data-amount=\"50000\">Rp 50.000</button>\n          <button type=\"button\" class=\"btn-atm deposit\" data-atm-action=\"deposit\" data-amount=\"100000\">Rp 100.000</button>\n        </div>\n      </div>\n\n      <div class=\"atm-section\">\n        <div class=\"atm-section-label\">Layanan Transfer Antar-Warga (m-Banking)</div>\n        <button type=\"button\" class=\"btn-gold\" id=\"atm-open-transfer-btn\" style=\"width: 100%; margin-top: 4px;\">💸 Transfer Uang Antar-Player</button>\n      </div>\n    </div>\n  </div>\n\n  <!-- Modal Transfer Uang Antar-Player (Tatap Muka < 4m & m-Banking Online) -->\n  <div class=\"modal-backdrop\" id=\"transfer-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"transfer-modal-title\">\n    <div class=\"modal-card wide\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"transfer-modal-title\">💸 Transfer Uang Antar-Warga</h2>\n          <p class=\"modal-desc\">Kirim uang tunai langsung ke warga terdekat (&lt; 4 meter) atau jarak jauh via daftar warga online.</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"transfer-close-btn\">✕</button>\n      </div>\n      <div class=\"modal-balance-bar\">\n        <span>Uang Tunai Anda: <strong class=\"money-amount\" id=\"transfer-cash-text\">Rp 50.000</strong></span>\n        <span id=\"transfer-mode-badge\" style=\"font-size: 11px; color: #7dd3fc;\">Transaksi Atomik Real-Time</span>\n      </div>\n\n      <div class=\"transfer-tab-row\" role=\"tablist\">\n        <button type=\"button\" class=\"transfer-tab-btn is-active\" id=\"transfer-tab-nearby\" data-transfer-mode=\"nearby\">🤝 Tatap Muka (&lt; 4m)</button>\n        <button type=\"button\" class=\"transfer-tab-btn\" id=\"transfer-tab-online\" data-transfer-mode=\"online\">📱 Warga Online (m-Banking)</button>\n      </div>\n\n      <div class=\"menu-list scroll-list\" id=\"transfer-recipient-list\" style=\"max-height: 190px; margin-top: 10px;\"></div>\n\n      <form class=\"transfer-form-box\" id=\"transfer-form\">\n        <div style=\"display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;\">\n          <span style=\"font-size: 12px; color: #cbd5e1;\">Penerima Dipilih:</span>\n          <strong id=\"transfer-selected-label\" style=\"font-size: 13px; color: #fde047;\">Belum memilih penerima</strong>\n        </div>\n        <div class=\"transfer-quick-grid\">\n          <button type=\"button\" class=\"btn-secondary\" data-transfer-preset=\"10000\">Rp 10.000</button>\n          <button type=\"button\" class=\"btn-secondary\" data-transfer-preset=\"25000\">Rp 25.000</button>\n          <button type=\"button\" class=\"btn-secondary\" data-transfer-preset=\"50000\">Rp 50.000</button>\n          <button type=\"button\" class=\"btn-secondary\" data-transfer-preset=\"100000\">Rp 100.000</button>\n        </div>\n        <div style=\"display: flex; gap: 8px; align-items: center; flex-wrap: wrap;\">\n          <input\n            type=\"number\"\n            class=\"login-input\"\n            id=\"transfer-amount-input\"\n            min=\"1\"\n            step=\"1\"\n            inputmode=\"numeric\"\n            placeholder=\"Masukkan nominal bulat (contoh: 15000)\"\n            style=\"flex: 1; min-width: 180px;\"\n            required\n          />\n          <button type=\"submit\" class=\"btn-primary\" id=\"transfer-submit-btn\">💸 Kirim Uang</button>\n        </div>\n      </form>\n    </div>\n  </div>\n\n  <!-- Modal Menu Interaksi Petugas Keamanan Real-Time (Bidang Keamanan On Duty) -->\n  <div class=\"modal-backdrop\" id=\"police-rp-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"police-rp-title\">\n    <div class=\"modal-card\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"police-rp-title\">Tindakan Petugas Keamanan</h2>\n          <p class=\"modal-desc\" id=\"police-rp-target-desc\">Target Warga di Jarak Dekat</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"police-rp-close-btn\">✕</button>\n      </div>\n      <div class=\"ktp-card\" id=\"police-rp-ktp-box\">\n        <div class=\"ktp-row\"><span class=\"ktp-label\">Nama Warga</span><span class=\"ktp-val\" id=\"ktp-name\">-</span></div>\n        <div class=\"ktp-row\"><span class=\"ktp-label\">Nomor ID (UID)</span><span class=\"ktp-val\" id=\"ktp-uid\" style=\"font-size: 11px; color: #7dd3fc;\">-</span></div>\n        <div class=\"ktp-row\"><span class=\"ktp-label\">Instansi &amp; Pangkat</span><span class=\"ktp-val\" id=\"ktp-org\">-</span></div>\n        <div class=\"ktp-row\"><span class=\"ktp-label\">Profesi &amp; Shift</span><span class=\"ktp-val\" id=\"ktp-job\">-</span></div>\n        <div class=\"ktp-row\"><span class=\"ktp-label\">Paguyuban / Komunitas</span><span class=\"ktp-val\" id=\"ktp-paguyuban\">-</span></div>\n        <div class=\"ktp-row\"><span class=\"ktp-label\">Reputasi Publik</span><span class=\"ktp-val\" id=\"ktp-public-rep\" style=\"color: #86efac;\">0</span></div>\n        <div class=\"ktp-row\"><span class=\"ktp-label\">Reputasi Jalanan</span><span class=\"ktp-val\" id=\"ktp-street-rep\" style=\"color: #fca5a5;\">0</span></div>\n        <div class=\"ktp-row\"><span class=\"ktp-label\">Kepemilikan SIM</span><span class=\"ktp-val\" id=\"ktp-sim\">-</span></div>\n        <div class=\"ktp-row\"><span class=\"ktp-label\">Kesehatan &amp; Status</span><span class=\"ktp-val\" id=\"ktp-status\">-</span></div>\n      </div>\n      <div class=\"menu-list\" style=\"margin-top: 12px;\">\n        <button type=\"button\" class=\"btn-primary\" id=\"police-btn-ktp\">Periksa Identitas (KTP &amp; SIM)</button>\n        <button type=\"button\" class=\"btn-gold\" id=\"police-btn-fine\">Beri Tilang / Denda (Rp 15.000 ke Kas Pemkot)</button>\n        <button type=\"button\" class=\"btn-gold\" id=\"police-btn-nosim-fine\" style=\"display: none;\">Denda Administratif Tanpa SIM (Status Siaga)</button>\n        <button type=\"button\" class=\"btn-danger\" id=\"police-btn-cuff\">Borgol / Tahan Sementara (30 Detik)</button>\n      </div>\n    </div>\n  </div>\n\n  <!-- Modal Bursa Kerja Priangan Baru (4 Kategori Pekerjaan) -->\n  <div class=\"modal-backdrop\" id=\"job-center-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"job-center-title\">\n    <div class=\"modal-card wide\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"job-center-title\">Bursa Kerja Priangan Baru</h2>\n          <p class=\"modal-desc\">4 Kategori Pekerjaan · Bebas, Instansi Publik, Bisnis Komunitas &amp; Sisi Gelap.</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"job-center-close-btn\">✕</button>\n      </div>\n      <div class=\"modal-balance-bar\">\n        <span class=\"money-label\">Profesi Aktif Saat Ini</span>\n        <span class=\"job-status-val\" id=\"job-center-active-text\">Belum Bekerja</span>\n      </div>\n      <div class=\"scroll-list\" id=\"job-center-list\"></div>\n    </div>\n  </div>\n\n  <!-- Modal Admin Control Panel (Pintasan F2, Khusus isAdmin === true) -->\n  <div class=\"modal-backdrop\" id=\"admin-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"admin-modal-title\">\n    <div class=\"modal-card wide\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"admin-modal-title\">Admin Control Panel · Kota Priangan Baru</h2>\n          <p class=\"modal-desc\">Gunakan perintah /ann [pesan] di chat untuk pengumuman server.</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"admin-close-btn\">✕</button>\n      </div>\n\n      <div class=\"admin-section\">\n        <div class=\"admin-section-title\">Tambah Uang (Spawn Money)</div>\n        <form class=\"admin-inline-form\" id=\"admin-money-form\">\n          <select class=\"admin-control-input\" id=\"admin-money-target\"></select>\n          <input\n            type=\"number\"\n            class=\"admin-control-input\"\n            id=\"admin-money-amount\"\n            min=\"1000\"\n            max=\"10000000\"\n            step=\"5000\"\n            value=\"100000\"\n          />\n          <button type=\"submit\" class=\"btn-gold\">Kirim Rupiah</button>\n        </form>\n      </div>\n\n      <div class=\"admin-section\">\n        <div class=\"admin-section-title\">Beri Item Tas Warga ke Pemain</div>\n        <form class=\"admin-inline-form\" id=\"admin-give-item-form\">\n          <select class=\"admin-control-input\" id=\"admin-item-target\"></select>\n          <select class=\"admin-control-input\" id=\"admin-item-select\"></select>\n          <input\n            type=\"number\"\n            class=\"admin-control-input\"\n            id=\"admin-item-qty\"\n            min=\"1\"\n            max=\"50\"\n            step=\"1\"\n            value=\"1\"\n            style=\"max-width: 84px;\"\n          />\n          <button type=\"submit\" class=\"btn-primary\">Beri Item</button>\n        </form>\n      </div>\n\n      <div class=\"admin-section\">\n        <div class=\"admin-section-title\">Teleportasi Cepat (4 Zona Kota Priangan Baru)</div>\n        <div class=\"admin-btn-grid\">\n          <button type=\"button\" class=\"btn-secondary\" data-tp-loc=\"alun\">Pusat (Alun-Alun)</button>\n          <button type=\"button\" class=\"btn-secondary\" data-tp-loc=\"utara\">Utara (Balai Kota &amp; Dinas)</button>\n          <button type=\"button\" class=\"btn-secondary\" data-tp-loc=\"timur\">Timur (Niaga, Dealer &amp; Gudang)</button>\n          <button type=\"button\" class=\"btn-secondary\" data-tp-loc=\"selatan_barat\">Selatan-Barat (Danau &amp; Tambang)</button>\n          <button type=\"button\" class=\"btn-secondary\" data-tp-loc=\"penadah\">Gang Penadah (Chop Shop)</button>\n          <button type=\"button\" class=\"btn-secondary\" data-tp-loc=\"balaikota\">Balai Kota Priangan Baru</button>\n        </div>\n      </div>\n\n      <div class=\"admin-section\">\n        <div class=\"admin-section-title\">Status &amp; Moderasi Cepat</div>\n        <div class=\"admin-btn-grid\">\n          <button type=\"button\" class=\"btn-primary\" id=\"admin-heal-btn\">Pulihkan Status (100%)</button>\n          <button type=\"button\" class=\"btn-secondary\" id=\"admin-fly-btn\">Mode Terbang / Noclip: OFF</button>\n        </div>\n      </div>\n\n      <div class=\"admin-section\">\n        <div class=\"admin-section-title\">Reset Status Pemain (Online &amp; Offline)</div>\n        <div class=\"admin-inline-form\">\n          <select class=\"admin-control-input\" id=\"admin-status-target\"></select>\n          <button type=\"button\" class=\"btn-secondary\" id=\"admin-status-refresh-btn\" title=\"Muat ulang daftar akun dari Firebase\">Muat Akun</button>\n        </div>\n        <div class=\"admin-btn-grid\" style=\"margin-top: 8px;\">\n          <button type=\"button\" class=\"btn-gold\" id=\"admin-player-uncuff-btn\">Lepas Borgol</button>\n          <button type=\"button\" class=\"btn-secondary\" id=\"admin-player-unstuck-btn\">Reset Posisi ke Alun-Alun</button>\n          <button type=\"button\" class=\"btn-primary\" id=\"admin-player-heal-btn\">Pulihkan Kondisi (100%)</button>\n          <button type=\"button\" class=\"btn-danger\" id=\"admin-uncuff-reset-btn\">Reset Borgol &amp; Status Penuh</button>\n        </div>\n      </div>\n\n      <div class=\"admin-section\">\n        <div class=\"admin-section-title\">Reset Global / Admin Cepat</div>\n        <div class=\"admin-btn-grid\">\n          <button type=\"button\" class=\"btn-danger\" id=\"admin-global-reset-cuffs-btn\">Reset Semua Borgol Warga</button>\n          <button type=\"button\" class=\"btn-danger\" id=\"admin-global-reset-vehicles-btn\">Reset Kendaraan Aktif</button>\n        </div>\n      </div>\n\n      <div class=\"admin-section\">\n        <div class=\"admin-section-title\">Tetapkan Pimpinan Kota / Kepala Instansi / Usaha</div>\n        <select class=\"admin-control-input\" id=\"admin-leader-target\" style=\"width: 100%;\"></select>\n        <select class=\"admin-control-input\" id=\"admin-appoint-org-select\" style=\"width: 100%; margin-top: 7px;\">\n          <option value=\"pemkot\">Wali Kota Priangan Baru (pemkot)</option>\n          <option value=\"polres\">Kepolisian / Polres (polres)</option>\n          <option value=\"ems\">Dinas Kesehatan / EMS (ems)</option>\n          <option value=\"mekanik\">Mekanik Bengkel Kota (mekanik)</option>\n          <option value=\"warung_kafe\">Pengusaha Warung &amp; Kafe (warung_kafe)</option>\n          <option value=\"dealer\">Dealer Otomotif (dealer)</option>\n          <option value=\"jurnalis_taksi\">Jurnalis Media &amp; Taksi (jurnalis_taksi)</option>\n          <option value=\"warga\">Reset ke Warga Biasa</option>\n        </select>\n        <div class=\"admin-btn-grid\" style=\"margin-top: 7px;\">\n          <button type=\"button\" class=\"btn-gold\" id=\"admin-appoint-btn\">Lantik Jabatan Terpilih</button>\n          <button type=\"button\" class=\"btn-danger\" data-appoint-org=\"warga\">Reset ke Warga Biasa</button>\n        </div>\n      </div>\n\n      <div class=\"admin-section\">\n        <div class=\"admin-section-title\">Pemekaran Kawasan Perumahan Tanpa Batas (Gratis Admin)</div>\n        <div class=\"menu-effect\" id=\"admin-housing-stats-text\" style=\"margin-bottom: 8px;\">Total Rumah: 6 unit · Tersedia: 6 unit</div>\n        <div class=\"admin-btn-grid\">\n          <button type=\"button\" class=\"btn-gold\" id=\"admin-expand-housing-btn\">🏗️ Mekarkan Kawasan Perumahan (+2 Unit Baru)</button>\n          <button type=\"button\" class=\"btn-secondary\" id=\"admin-tp-latest-house-btn\">📍 Teleport ke Perumahan Terbaru</button>\n        </div>\n      </div>\n\n      <div class=\"admin-section\">\n        <div class=\"admin-section-title\">Manajemen Slot Jabatan &amp; Usaha Terbatas (Real-Time)</div>\n        <div class=\"scroll-list\" id=\"admin-slots-list\" style=\"max-height: 210px; margin-top: 6px;\"></div>\n      </div>\n\n      <div class=\"admin-section\">\n        <div class=\"admin-section-title\">Kelola Pemain Online</div>\n        <div class=\"scroll-list\" id=\"admin-player-list\" style=\"max-height: 190px; margin-top: 6px;\"></div>\n      </div>\n    </div>\n  </div>\n\n  <!-- Modal Panel Organisasi & Manajemen Bawahan (Tombol O) -->\n  <div class=\"modal-backdrop\" id=\"org-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"org-modal-title\">\n    <div class=\"modal-card wide\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"org-modal-title\">Organisasi &amp; Instansi Priangan Baru</h2>\n          <p class=\"modal-desc\" id=\"org-modal-desc\">Hierarki pemerintahan kota, juragan bisnis, dan warga.</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"org-close-btn\">✕</button>\n      </div>\n      <div class=\"modal-balance-bar\">\n        <span class=\"money-label\" id=\"org-self-summary\">Status: Warga Biasa</span>\n        <button type=\"button\" class=\"btn-danger\" id=\"org-leave-btn\" style=\"display: none;\">Keluar Instansi</button>\n      </div>\n      <div class=\"scroll-list\" id=\"org-modal-body\" style=\"max-height: 62vh;\"></div>\n    </div>\n  </div>\n\n  <!-- Modal Panel Pemerintahan Kota / Balai Kota Priangan Baru (Tombol E di Balai Kota) -->\n  <div class=\"modal-backdrop\" id=\"balaikota-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"balaikota-modal-title\">\n    <div class=\"modal-card wide\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"balaikota-modal-title\">Balai Kota Priangan Baru · Tata Kelola &amp; Kebijakan</h2>\n          <p class=\"modal-desc\" id=\"balaikota-modal-desc\">Kebijakan fiskal, program prioritas, ketertiban kota &amp; papan transparansi publik.</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"balaikota-close-btn\">✕</button>\n      </div>\n      <div class=\"policy-tabs\" id=\"bk-tabs\" role=\"tablist\" aria-label=\"Menu Balai Kota\">\n        <button type=\"button\" class=\"settings-tab-btn is-active\" data-bk-tab=\"govern\" role=\"tab\" aria-selected=\"true\">🏛️ Tata Kelola Wali Kota</button>\n        <button type=\"button\" class=\"settings-tab-btn\" data-bk-tab=\"public\" role=\"tab\" aria-selected=\"false\">📋 Kebijakan Wali Kota Saat Ini</button>\n      </div>\n      <div class=\"modal-stat-grid\" style=\"grid-template-columns: repeat(3, 1fr);\">\n        <div class=\"modal-stat-box\">\n          <span class=\"modal-stat-label\">Kas Kota (cityTreasury)</span>\n          <span class=\"modal-stat-val\" id=\"bk-treasury-text\">Rp 0</span>\n        </div>\n        <div class=\"modal-stat-box\">\n          <span class=\"modal-stat-label\">Tarif Pajak Belanja</span>\n          <span class=\"modal-stat-val\" id=\"bk-tax-text\">5%</span>\n        </div>\n        <div class=\"modal-stat-box\">\n          <span class=\"modal-stat-label\">Program &amp; Siaga Kota</span>\n          <span class=\"modal-stat-val\" id=\"bk-program-text\" style=\"font-size: 12px; color: #86efac;\">Reguler</span>\n        </div>\n      </div>\n      <div class=\"scroll-list\" id=\"balaikota-modal-body\" style=\"max-height: 54vh;\"></div>\n    </div>\n  </div>\n\n  <!-- Modal Konfirmasi Perekrutan Anggota / Manajer -->\n  <div class=\"modal-backdrop\" id=\"invite-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"invite-modal-title\">\n    <div class=\"modal-card\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"invite-modal-title\">Tawaran Bergabung Instansi</h2>\n          <p class=\"modal-desc\">Konfirmasi perekrutan jabatan baru di Kota Priangan Baru.</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"invite-close-btn\" title=\"Tolak\" aria-label=\"Tolak tawaran\">✕</button>\n      </div>\n      <div class=\"modal-balance-bar\" style=\"margin-top: 14px;\">\n        <span id=\"invite-message-text\" style=\"color: #f8fafc; line-height: 1.45;\"></span>\n      </div>\n      <div class=\"admin-btn-grid\" style=\"margin-top: 16px;\">\n        <button type=\"button\" class=\"btn-danger\" id=\"invite-reject-btn\">Tolak Tawaran</button>\n        <button type=\"button\" class=\"btn-success\" id=\"invite-accept-btn\">Terima &amp; Gabung</button>\n      </div>\n    </div>\n  </div>\n\n  <!-- Modal Pengepul Hasil Ikan & Tambang -->\n  <div class=\"modal-backdrop\" id=\"pengepul-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"pengepul-modal-title\">\n    <div class=\"modal-card wide\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"pengepul-modal-title\">Pengepul Hasil Ikan &amp; Tambang</h2>\n          <p class=\"modal-desc\">Jual ikan hasil pancingan dan batu/bijih tambang dari Tas Warga [B] menjadi uang tunai.</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"pengepul-close-btn\">✕</button>\n      </div>\n      <div class=\"modal-stat-grid\">\n        <div class=\"modal-stat-box\">\n          <span class=\"modal-stat-label\">Uang Tunai Anda</span>\n          <span class=\"modal-stat-val\" id=\"pengepul-cash-text\">Rp 50.000</span>\n        </div>\n        <div class=\"modal-stat-box\">\n          <span class=\"modal-stat-label\">Hasil Panen di Tas</span>\n          <span class=\"modal-stat-val\" id=\"pengepul-count-text\">0 Item</span>\n        </div>\n      </div>\n      <div class=\"scroll-list\" id=\"pengepul-items-list\" style=\"max-height: 48vh; margin-top: 12px;\"></div>\n      <div style=\"margin-top: 12px; display: flex; justify-content: flex-end;\">\n        <button type=\"button\" class=\"btn-gold\" id=\"pengepul-sell-all-btn\">Jual Semua Hasil Ikan &amp; Tambang</button>\n      </div>\n    </div>\n  </div>\n\n  <!-- Modal Garasi & Showroom Kendaraan [G] -->\n  <div class=\"modal-backdrop\" id=\"vehicle-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"vehicle-modal-title\">\n    <div class=\"modal-card wide\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"vehicle-modal-title\">Showroom &amp; Garasi Kendaraan</h2>\n          <p class=\"modal-desc\" id=\"vehicle-modal-desc\">Pilih kendaraan milik Anda yang siap dikendarai atau beli langsung dari Dealer Otomotif.</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"vehicle-close-btn\">✕</button>\n      </div>\n      <div class=\"modal-stat-grid\">\n        <div class=\"modal-stat-box\">\n          <span class=\"modal-stat-label\">Uang Tunai Anda</span>\n          <span class=\"modal-stat-val\" id=\"vehicle-cash-text\">Rp 50.000</span>\n        </div>\n        <div class=\"modal-stat-box\">\n          <span class=\"modal-stat-label\">Kendaraan Aktif</span>\n          <span class=\"modal-stat-val\" id=\"vehicle-active-text\">Motor Matic</span>\n        </div>\n      </div>\n      <div id=\"vehicle-color-bar\" style=\"display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:10px;padding:8px 10px;border-radius:10px;background:rgba(15,23,42,0.55);border:1px solid rgba(148,163,184,0.2);\"></div>\n      <div class=\"scroll-list\" id=\"vehicle-list\" style=\"max-height: 50vh; margin-top: 10px;\"></div>\n    </div>\n  </div>\n\n  <!-- Modal Navigasi Lokasi (GPS Mini) [M] -->\n  <div class=\"modal-backdrop\" id=\"gps-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"gps-modal-title\">\n    <div class=\"modal-card wide\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"gps-modal-title\">📍 Navigasi Lokasi (GPS Kota Priangan Baru)</h2>\n          <p class=\"modal-desc\">Pilih bangunan atau zona kerja di bawah ini untuk memunculkan penunjuk arah 3D &amp; jarak meter secara langsung.</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"gps-close-btn\">✕</button>\n      </div>\n      <div class=\"modal-balance-bar\" style=\"margin-top: 12px; gap: 10px; flex-wrap: wrap;\">\n        <span class=\"money-label\" id=\"gps-active-text\">GPS Saat Ini: Tidak ada tujuan aktif</span>\n        <button type=\"button\" class=\"btn-danger\" id=\"gps-cancel-active-btn\" style=\"display: none;\">Batalkan GPS</button>\n      </div>\n      <div class=\"scroll-list\" id=\"gps-list\" style=\"max-height: 58vh; margin-top: 12px;\"></div>\n    </div>\n  </div>\n\n  <!-- Modal Papan Informasi Publik Alun-Alun -->\n  <div class=\"modal-backdrop\" id=\"public-info-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"public-info-modal-title\">\n    <div class=\"modal-card wide\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"public-info-modal-title\">📰 Papan Informasi Publik Kota Priangan Baru</h2>\n          <p class=\"modal-desc\">Transparansi Kebijakan Wali Kota, Saldo Kas Kota &amp; Siaran Berita Jurnalis terkini.</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"public-info-close-btn\">✕</button>\n      </div>\n      <div class=\"scroll-list\" id=\"public-info-body\" style=\"max-height: 62vh; margin-top: 12px;\"></div>\n    </div>\n  </div>\n\n  <!-- Modal Pembelian & Pengelolaan Rumah Pribadi -->\n  <div class=\"modal-backdrop\" id=\"house-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"house-modal-title\">\n    <div class=\"modal-card wide\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"house-modal-title\">🏡 Properti &amp; Rumah Pribadi Kota Priangan Baru</h2>\n          <p class=\"modal-desc\">100% dana pembelian rumah langsung masuk ke Kas Kota (cityTreasury) untuk pembangunan &amp; layanan warga.</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"house-close-btn\">✕</button>\n      </div>\n      <div class=\"modal-stat-grid\" style=\"grid-template-columns: repeat(3, 1fr);\">\n        <div class=\"modal-stat-box\">\n          <span class=\"modal-stat-label\">Uang Tunai Anda</span>\n          <span class=\"modal-stat-val\" id=\"house-cash-text\">Rp 0</span>\n        </div>\n        <div class=\"modal-stat-box\">\n          <span class=\"modal-stat-label\">Kas Kota (cityTreasury)</span>\n          <span class=\"modal-stat-val\" id=\"house-treasury-text\">Rp 0</span>\n        </div>\n        <div class=\"modal-stat-box\">\n          <span class=\"modal-stat-label\">Stok Rumah Tersedia</span>\n          <span class=\"modal-stat-val\" id=\"house-vacant-text\">6 / 6 Unit</span>\n        </div>\n      </div>\n      <div id=\"house-detail-card\" style=\"margin-top: 12px;\"></div>\n      <div class=\"scroll-list\" id=\"house-list\" style=\"max-height: 44vh; margin-top: 12px;\"></div>\n    </div>\n  </div>\n\n  <!-- Modal Halte Angkot Priangan Baru (Fast Travel Antar Kawasan) -->\n  <div class=\"modal-backdrop\" id=\"angkot-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"angkot-modal-title\">\n    <div class=\"modal-card wide\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"angkot-modal-title\">Halte Angkot Priangan Baru · Rute Cepat</h2>\n          <p class=\"modal-desc\" id=\"angkot-modal-desc\">Pilih halte tujuan untuk berpindah cepat antar kawasan Kota Priangan Baru.</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"angkot-close-btn\">✕</button>\n      </div>\n      <div class=\"modal-stat-grid\">\n        <div class=\"modal-stat-box\">\n          <span class=\"modal-stat-label\">Halte Keberangkatan</span>\n          <span class=\"modal-stat-val\" id=\"angkot-origin-text\">Halte Alun-Alun</span>\n        </div>\n        <div class=\"modal-stat-box\">\n          <span class=\"modal-stat-label\">Tarif Angkot · Tunai Anda</span>\n          <span class=\"modal-stat-val\" id=\"angkot-fare-cash-text\">Rp 3.000 · Rp 50.000</span>\n        </div>\n      </div>\n      <div class=\"scroll-list\" id=\"angkot-routes-list\" style=\"max-height: 55vh; margin-top: 12px;\"></div>\n    </div>\n  </div>\n\n  <!-- Modal Panel Tata Ruang & Pemekaran Kota -->\n  <div class=\"modal-backdrop\" id=\"tata-ruang-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"tata-ruang-modal-title\">\n    <div class=\"modal-card wide\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"tata-ruang-modal-title\">Dinas Tata Ruang &amp; Pemekaran Kota Priangan Baru</h2>\n          <p class=\"modal-desc\">Buka blok perumahan baru dan aktifkan mode pembangunan kavling warga.</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"tata-ruang-close-btn\">✕</button>\n      </div>\n      <div class=\"modal-stat-grid\" style=\"grid-template-columns: repeat(3, 1fr);\">\n        <div class=\"modal-stat-box\">\n          <span class=\"modal-stat-label\">Kas Dinas Tata Kota</span>\n          <span class=\"modal-stat-val\" id=\"tr-treasury-text\">Rp 0</span>\n        </div>\n        <div class=\"modal-stat-box\">\n          <span class=\"modal-stat-label\">Wilayah Terbuka</span>\n          <span class=\"modal-stat-val\" id=\"tr-blocks-text\">2 Blok Perumahan</span>\n        </div>\n        <div class=\"modal-stat-box\">\n          <span class=\"modal-stat-label\">Mode Marker Kavling</span>\n          <span class=\"modal-stat-val\" id=\"tr-mode-status-text\">Nonaktif</span>\n        </div>\n      </div>\n      <div class=\"menu-list\" style=\"margin-top: 14px;\">\n        <button type=\"button\" class=\"btn-primary\" id=\"tr-toggle-mode-btn\">Aktifkan Mode Tata Ruang</button>\n        <div class=\"admin-btn-grid\">\n          <button type=\"button\" class=\"btn-gold\" id=\"tr-expand-housing-btn\">Pemekaran +1 Blok Perumahan (Rp 150.000)</button>\n          <button type=\"button\" class=\"btn-secondary\" id=\"tr-tp-housing-btn\">Teleport ke Blok Perumahan Terbaru</button>\n        </div>\n      </div>\n    </div>\n  </div>\n\n  <!-- Modal Pembangunan Kavling Tata Ruang -->\n  <div class=\"modal-backdrop\" id=\"plot-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"plot-modal-title\">\n    <div class=\"modal-card wide\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"plot-modal-title\">Tata Ruang Kavling</h2>\n          <p class=\"modal-desc\" id=\"plot-modal-desc\">Pilih bangunan untuk dibangun di kavling ini.</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"plot-close-btn\">✕</button>\n      </div>\n      <div class=\"modal-stat-grid\">\n        <div class=\"modal-stat-box\">\n          <span class=\"modal-stat-label\">Status Kavling</span>\n          <span class=\"modal-stat-val\" id=\"plot-status-text\">Kavling Kosong</span>\n        </div>\n        <div class=\"modal-stat-box\">\n          <span class=\"modal-stat-label\">Kas Dinas Tata Kota</span>\n          <span class=\"modal-stat-val\" id=\"plot-treasury-text\">Rp 0</span>\n        </div>\n      </div>\n      <div class=\"scroll-list\" id=\"plot-actions-list\" style=\"max-height: 52vh; margin-top: 12px;\"></div>\n    </div>\n  </div>\n\n  <!-- Modal Toko Pakaian & Distro Priangan Baru -->\n  <div class=\"modal-backdrop\" id=\"fashion-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"fashion-modal-title\">\n    <div class=\"modal-card wide\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"fashion-modal-title\">Butik &amp; Distro Priangan Baru</h2>\n          <p class=\"modal-desc\">Coba preview pakaian pada karakter Anda sebelum membeli. Pajak transaksi masuk ke Kas Pemkot.</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"fashion-close-btn\">✕</button>\n      </div>\n      <div class=\"modal-stat-grid\">\n        <div class=\"modal-stat-box\">\n          <span class=\"modal-stat-label\">Uang Tunai Anda</span>\n          <span class=\"modal-stat-val\" id=\"fashion-cash-text\">Rp 50.000</span>\n        </div>\n        <div class=\"modal-stat-box\">\n          <span class=\"modal-stat-label\">Saldo Bank</span>\n          <span class=\"modal-stat-val\" id=\"fashion-bank-text\">Rp 250.000</span>\n        </div>\n      </div>\n      <div class=\"fashion-preview-bar\">\n        <span id=\"fashion-preview-summary\">Preview aktif sesuai pakaian Anda</span>\n        <button type=\"button\" class=\"btn-secondary\" id=\"fashion-reset-preview-btn\" style=\"min-height: 30px; padding: 4px 10px; font-size: 11px;\">Reset Preview</button>\n      </div>\n      <div class=\"fashion-tab-row\" id=\"fashion-tab-row\">\n        <button type=\"button\" class=\"fashion-tab-btn is-active\" data-fashion-tab=\"tops\">Atasan / Baju</button>\n        <button type=\"button\" class=\"fashion-tab-btn\" data-fashion-tab=\"bottoms\">Bawahan (Celana/Rok)</button>\n        <button type=\"button\" class=\"fashion-tab-btn\" data-fashion-tab=\"hats\">Topi &amp; Aksesoris</button>\n        <button type=\"button\" class=\"fashion-tab-btn\" data-fashion-tab=\"hair\">Rambut (14)</button>\n      </div>\n      <div class=\"fashion-palette-box\">\n        <div class=\"fashion-palette-head\">\n          <span>Palet Warna Kain (10 Pilihan)</span>\n          <div class=\"color-target-row\" id=\"fashion-color-target-row\">\n            <button type=\"button\" class=\"color-target-btn is-active\" data-color-target=\"top\">Baju</button>\n            <button type=\"button\" class=\"color-target-btn\" data-color-target=\"hair\">Rambut</button>\n            <button type=\"button\" class=\"color-target-btn\" data-color-target=\"hijab\" style=\"display:none;\">Hijab</button>\n            <button type=\"button\" class=\"color-target-btn\" data-color-target=\"bottom\">Bawahan</button>\n          </div>\n        </div>\n        <div class=\"fabric-palette-grid\" id=\"fashion-color-grid\"></div>\n      </div>\n      <div class=\"scroll-list\" id=\"fashion-catalog-list\" style=\"max-height: 38vh; margin-top: 10px;\"></div>\n    </div>\n  </div>\n\n  <!-- Modal Lemari Pakaian Pribadi (Wardrobe) -->\n  <div class=\"modal-backdrop\" id=\"wardrobe-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"wardrobe-modal-title\">\n    <div class=\"modal-card wide\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"wardrobe-modal-title\">Lemari Pakaian Pribadi</h2>\n          <p class=\"modal-desc\" id=\"wardrobe-modal-desc\">Ganti pakaian, bawahan, topi, atau warna kain yang sudah Anda miliki secara gratis.</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"wardrobe-close-btn\">✕</button>\n      </div>\n      <div class=\"modal-stat-grid\">\n        <div class=\"modal-stat-box\">\n          <span class=\"modal-stat-label\">Lokasi Lemari</span>\n          <span class=\"modal-stat-val\" id=\"wardrobe-location-text\">Ruang Ganti &amp; Lemari Pakaian</span>\n        </div>\n        <div class=\"modal-stat-box\">\n          <span class=\"modal-stat-label\">Koleksi Dimiliki</span>\n          <span class=\"modal-stat-val\" id=\"wardrobe-count-text\">2 Item</span>\n        </div>\n      </div>\n      <div class=\"preset-grid\" id=\"wardrobe-presets-row\"></div>\n      <div class=\"fashion-tab-row\" id=\"wardrobe-tab-row\">\n        <button type=\"button\" class=\"fashion-tab-btn wardrobe-tab-btn is-active\" data-wardrobe-tab=\"tops\">Atasan</button>\n        <button type=\"button\" class=\"fashion-tab-btn wardrobe-tab-btn\" data-wardrobe-tab=\"bottoms\">Bawahan</button>\n        <button type=\"button\" class=\"fashion-tab-btn wardrobe-tab-btn\" data-wardrobe-tab=\"hats\">Topi / Helm</button>\n        <button type=\"button\" class=\"fashion-tab-btn wardrobe-tab-btn\" data-wardrobe-tab=\"face\">Wajah</button>\n        <button type=\"button\" class=\"fashion-tab-btn wardrobe-tab-btn\" data-wardrobe-tab=\"hair\">Rambut (14)</button>\n        <button type=\"button\" class=\"fashion-tab-btn wardrobe-tab-btn\" data-wardrobe-tab=\"accessories\">Aksesori</button>\n      </div>\n      <div class=\"fashion-palette-box\">\n        <div class=\"fashion-palette-head\">\n          <span>Ganti Warna Kain &amp; Kulit (Gratis)</span>\n          <div class=\"color-target-row\" id=\"wardrobe-color-target-row\">\n            <button type=\"button\" class=\"color-target-btn is-active\" data-color-target=\"top\">Baju</button>\n            <button type=\"button\" class=\"color-target-btn\" data-color-target=\"hijab\">Hijab</button>\n            <button type=\"button\" class=\"color-target-btn\" data-color-target=\"bottom\">Bawahan</button>\n            <button type=\"button\" class=\"color-target-btn\" data-color-target=\"skin\">Kulit</button>\n          </div>\n        </div>\n        <div class=\"fabric-palette-grid\" id=\"wardrobe-color-grid\"></div>\n      </div>\n      <div class=\"scroll-list\" id=\"wardrobe-items-list\" style=\"max-height: 36vh; margin-top: 10px;\"></div>\n    </div>\n  </div>\n\n  <!-- Modal Dapur Masak Rumah Griya Priangan -->\n  <div class=\"modal-backdrop\" id=\"kitchen-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"kitchen-modal-title\">\n    <div class=\"modal-card wide\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"kitchen-modal-title\">🍳 Dapur Masak Rumah Griya Priangan</h2>\n          <p class=\"modal-desc\">Olah bahan mentah dari Warung / hasil pancing menjadi bekal makanan &amp; kopi pemulih lapar, haus, dan stamina.</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"kitchen-close-btn\">✕</button>\n      </div>\n      <div class=\"modal-balance-bar\">\n        <span>Isi Tas [B]: <strong id=\"kitchen-slots-text\" style=\"color: #7dd3fc;\">0 / 12 Slot</strong></span>\n        <span>Stamina Saat Ini: <strong id=\"kitchen-stamina-text\" style=\"color: #fde047;\">100%</strong></span>\n      </div>\n      <div class=\"scroll-list\" id=\"kitchen-recipes-list\" style=\"max-height: 55vh; margin-top: 10px;\"></div>\n    </div>\n  </div>\n\n  <!-- Modal Brankas / Lemari Penyimpanan Rumah (Stash) -->\n  <div class=\"modal-backdrop\" id=\"stash-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"stash-modal-title\">\n    <div class=\"modal-card wide\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"stash-modal-title\">🔐 Brankas &amp; Lemari Penyimpanan Rumah</h2>\n          <p class=\"modal-desc\">Simpan barang cadangan di rumah agar kapasitas Tas Warga [B] tetap lega saat bekerja.</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"stash-close-btn\">✕</button>\n      </div>\n      <div class=\"modal-stat-grid\">\n        <div class=\"modal-stat-box\">\n          <span class=\"modal-stat-label\">Kapasitas Tas [B]</span>\n          <span class=\"modal-stat-val\" id=\"stash-inv-count-text\">0 / 12 Slot</span>\n        </div>\n        <div class=\"modal-stat-box\">\n          <span class=\"modal-stat-label\">Isi Brankas Rumah</span>\n          <span class=\"modal-stat-val\" id=\"stash-box-count-text\">0 / 24 Slot</span>\n        </div>\n      </div>\n      <div class=\"admin-btn-grid\" style=\"margin-top: 10px; align-items: start;\">\n        <div class=\"admin-section\" style=\"margin-top: 0;\">\n          <div class=\"admin-section-title\">🎒 Tas Warga (Klik Simpan ke Rumah)</div>\n          <div class=\"scroll-list\" id=\"stash-inv-list\" style=\"max-height: 44vh;\"></div>\n        </div>\n        <div class=\"admin-section\" style=\"margin-top: 0;\">\n          <div class=\"admin-section-title\">🔐 Brankas Rumah (Klik Ambil ke Tas)</div>\n          <div class=\"scroll-list\" id=\"stash-box-list\" style=\"max-height: 44vh;\"></div>\n        </div>\n      </div>\n    </div>\n  </div>\n\n  <!-- Modal Pendaftaran Paguyuban & Donasi Kas Kota (Balai Kota) -->\n  <div class=\"modal-backdrop\" id=\"paguyuban-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"paguyuban-modal-title\">\n    <div class=\"modal-card wide\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"paguyuban-modal-title\">🤝 Meja Pendaftaran Paguyuban &amp; Kontribusi Warga</h2>\n          <p class=\"modal-desc\">Daftarkan komunitas resmi (syarat minimal 3 warga berkumpul &lt; 8m, biaya Rp 50.000 ke Kas Kota) — otomatis muncul di KTP &amp; Grup Priangan Phone.</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"paguyuban-close-btn\">✕</button>\n      </div>\n      <div class=\"modal-stat-grid\" style=\"grid-template-columns: repeat(3, 1fr);\">\n        <div class=\"modal-stat-box\">\n          <span class=\"modal-stat-label\">Paguyuban Anda</span>\n          <span class=\"modal-stat-val\" id=\"pgy-self-name\" style=\"font-size: 12px;\">Belum Bergabung</span>\n        </div>\n        <div class=\"modal-stat-box\">\n          <span class=\"modal-stat-label\">Warga Terdekat (&lt; 8m)</span>\n          <span class=\"modal-stat-val\" id=\"pgy-nearby-count\">1 / 3 Warga</span>\n        </div>\n        <div class=\"modal-stat-box\">\n          <span class=\"modal-stat-label\">Reputasi Publik Anda</span>\n          <span class=\"modal-stat-val\" id=\"pgy-public-rep\" style=\"color: #86efac;\">0</span>\n        </div>\n      </div>\n      <div class=\"scroll-list\" id=\"paguyuban-modal-body\" style=\"max-height: 55vh; margin-top: 10px;\"></div>\n    </div>\n  </div>\n\n  <!-- Modal Pasar Gelap Gang Penadah (Street Rep >= 10) -->\n  <div class=\"modal-backdrop\" id=\"blackmarket-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"blackmarket-modal-title\">\n    <div class=\"modal-card wide\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"blackmarket-modal-title\">🕶️ Pasar Gelap Gang Penadah</h2>\n          <p class=\"modal-desc\">Katalog perlengkapan khusus warga dengan Reputasi Jalanan &ge; 10.</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"blackmarket-close-btn\">✕</button>\n      </div>\n      <div class=\"modal-balance-bar\">\n        <span>Uang Tunai: <strong class=\"money-amount\" id=\"blackmarket-cash-text\">Rp 50.000</strong></span>\n        <span>Reputasi Jalanan: <strong id=\"blackmarket-rep-text\" style=\"color: #fca5a5;\">0</strong></span>\n      </div>\n      <div class=\"scroll-list\" id=\"blackmarket-list\" style=\"max-height: 52vh; margin-top: 10px;\"></div>\n    </div>\n  </div>\n\n  <!-- Panduan Warga Baru (Checklist 4 Langkah) -->\n  <aside class=\"newbie-guide-box\" id=\"newbie-guide-box\" aria-label=\"Panduan Warga Baru\">\n    <div class=\"newbie-guide-head\">\n      <span>📖 Panduan Warga Baru</span>\n      <button type=\"button\" class=\"newbie-guide-close\" id=\"newbie-guide-close-btn\" title=\"Tutup Panduan\">✕</button>\n    </div>\n    <div id=\"newbie-guide-steps\"></div>\n  </aside>\n\n  <!-- Modal Pengaturan Game (Settings) -->\n  <div class=\"modal-backdrop\" id=\"settings-modal\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"settings-modal-title\">\n    <div class=\"modal-card wide\">\n      <div class=\"modal-head\">\n        <div>\n          <h2 class=\"modal-title\" id=\"settings-modal-title\">Pengaturan Kota Priangan Baru RP</h2>\n          <p class=\"modal-desc\">Setelan tersimpan otomatis di peramban dan langsung diterapkan ke game.</p>\n        </div>\n        <button type=\"button\" class=\"modal-close\" id=\"settings-close-btn\" title=\"Tutup [ESC]\" aria-label=\"Tutup pengaturan\">✕</button>\n      </div>\n\n      <div class=\"settings-tabs\" role=\"tablist\" aria-label=\"Kategori Pengaturan\">\n        <button type=\"button\" class=\"settings-tab-btn is-active\" data-settings-tab=\"grafis\" role=\"tab\" aria-selected=\"true\">Grafis &amp; Performa</button>\n        <button type=\"button\" class=\"settings-tab-btn\" data-settings-tab=\"kontrol\" role=\"tab\" aria-selected=\"false\">Kontrol &amp; Kamera</button>\n        <button type=\"button\" class=\"settings-tab-btn\" data-settings-tab=\"kebijakan\" role=\"tab\" aria-selected=\"false\">Kebijakan Kota</button>\n        <button type=\"button\" class=\"settings-tab-btn\" data-settings-tab=\"akun\" role=\"tab\" aria-selected=\"false\">Akun &amp; Panduan</button>\n      </div>\n\n      <!-- Tab 1: Grafis & Performa -->\n      <div class=\"settings-panel is-active\" id=\"settings-panel-grafis\">\n        <div class=\"settings-group\">\n          <div class=\"settings-group-title\">Kualitas Grafis</div>\n          <div class=\"settings-group-desc\">Mengatur resolusi render (pixel ratio), jarak kabut, dan jarak muat blok dinamis.</div>\n          <div class=\"settings-seg-row\" id=\"settings-quality-group\">\n            <button type=\"button\" class=\"settings-seg-btn\" data-quality=\"low\">Rendah (Hemat Daya)</button>\n            <button type=\"button\" class=\"settings-seg-btn is-active\" data-quality=\"medium\">Sedang (Laptop)</button>\n            <button type=\"button\" class=\"settings-seg-btn\" data-quality=\"high\">Tinggi (PC)</button>\n          </div>\n        </div>\n\n        <div class=\"settings-group\">\n          <div class=\"settings-toggle-row\">\n            <div>\n              <div class=\"settings-group-title\">Tampilkan FPS Counter</div>\n              <div class=\"settings-group-desc\">Pantau kelancaran frame rate di pojok layar secara real-time.</div>\n            </div>\n            <button type=\"button\" class=\"settings-switch-btn\" id=\"settings-fps-toggle\" aria-pressed=\"false\">OFF</button>\n          </div>\n        </div>\n\n        <div class=\"settings-group\">\n          <div class=\"settings-toggle-row\">\n            <div>\n              <div class=\"settings-group-title\">Tampilkan Nametag Pemain</div>\n              <div class=\"settings-group-desc\">Menyembunyikan atau menampilkan papan nama di atas kepala warga lain.</div>\n            </div>\n            <button type=\"button\" class=\"settings-switch-btn is-on\" id=\"settings-nametag-toggle\" aria-pressed=\"true\">ON</button>\n          </div>\n        </div>\n\n        <div class=\"settings-group\">\n          <div class=\"settings-toggle-row\">\n            <div>\n              <div class=\"settings-group-title\">Audio Game (SFX &amp; Suasana Kota)</div>\n              <div class=\"settings-group-desc\">Suara klik, pengumuman, langkah kaki, mesin kendaraan, dan angin kota siang-malam (tidak memengaruhi Voice Chat/HT).</div>\n            </div>\n            <button type=\"button\" class=\"settings-switch-btn is-on\" id=\"settings-audio-mute-btn\" aria-pressed=\"false\" title=\"Mute / Unmute seluruh audio game\"><span aria-hidden=\"true\">🔊</span> Aktif</button>\n          </div>\n          <div class=\"settings-range-head\">\n            <label for=\"settings-sfx-vol\">Volume SFX (UI, Langkah, Kendaraan)</label>\n            <span class=\"settings-range-val\" id=\"settings-sfx-vol-val\">70%</span>\n          </div>\n          <input type=\"range\" class=\"settings-range\" id=\"settings-sfx-vol\" min=\"0\" max=\"100\" step=\"5\" value=\"70\" />\n          <div class=\"settings-range-head\">\n            <label for=\"settings-amb-vol\">Volume Ambient (Angin &amp; Jangkrik Malam)</label>\n            <span class=\"settings-range-val\" id=\"settings-amb-vol-val\">45%</span>\n          </div>\n          <input type=\"range\" class=\"settings-range\" id=\"settings-amb-vol\" min=\"0\" max=\"100\" step=\"5\" value=\"45\" />\n        </div>\n\n        <div class=\"settings-group\">\n          <div class=\"settings-toggle-row\">\n            <div>\n              <div class=\"settings-group-title\">Mode Layar Penuh (Fullscreen)</div>\n              <div class=\"settings-group-desc\">Perluas tampilan ke seluruh layar (otomatis kunci lanskap pada Mode HP).</div>\n            </div>\n            <button type=\"button\" class=\"settings-switch-btn\" id=\"settings-fullscreen-toggle\" aria-pressed=\"false\">⛶ Fullscreen</button>\n          </div>\n        </div>\n      </div>\n\n      <!-- Tab 2: Kontrol & Kamera -->\n      <div class=\"settings-panel\" id=\"settings-panel-kontrol\">\n        <div class=\"settings-group\">\n          <div class=\"settings-range-head\">\n            <span class=\"settings-group-title\">Sensitivitas Kamera</span>\n            <span class=\"settings-range-val\" id=\"settings-sens-val\">1.0x</span>\n          </div>\n          <input type=\"range\" class=\"settings-range\" id=\"settings-sens-range\" min=\"0.2\" max=\"2.5\" step=\"0.1\" value=\"1.0\" />\n          <div class=\"settings-group-desc\">Berlaku untuk gerakan mouse (PC) maupun geser layar sentuh (HP).</div>\n        </div>\n\n        <div class=\"settings-group\">\n          <div class=\"settings-group-title\">Mode Kontrol Sentuh (HP)</div>\n          <div class=\"settings-group-desc\">Tampilkan Virtual Joystick &amp; tombol aksi layar sentuh.</div>\n          <div class=\"settings-seg-row\" id=\"settings-touch-group\">\n            <button type=\"button\" class=\"settings-seg-btn is-active\" data-touch-mode=\"auto\">Otomatis</button>\n            <button type=\"button\" class=\"settings-seg-btn\" data-touch-mode=\"on\">Selalu Aktif</button>\n            <button type=\"button\" class=\"settings-seg-btn\" data-touch-mode=\"off\">Nonaktif (PC)</button>\n          </div>\n        </div>\n\n        <div class=\"settings-group\">\n          <div class=\"settings-group-title\">Posisi Kamera Third-Person</div>\n          <div class=\"settings-group-desc\">Pilih jarak sudut pandang karakter saat berjalan di kota.</div>\n          <div class=\"settings-seg-row two-col\" id=\"settings-cam-group\">\n            <button type=\"button\" class=\"settings-seg-btn is-active\" data-cam-pos=\"normal\">Normal (6.2m)</button>\n            <button type=\"button\" class=\"settings-seg-btn\" data-cam-pos=\"far\">Agak Jauh (8.4m)</button>\n          </div>\n        </div>\n      </div>\n\n      <!-- Tab 3: Akun & Panduan Singkat -->\n      <div class=\"settings-panel\" id=\"settings-panel-akun\">\n        <div class=\"settings-account-card\">\n          <div class=\"settings-acc-row\">\n            <span class=\"settings-acc-label\">Akun Login</span>\n            <span class=\"settings-acc-val\" id=\"settings-acc-email\">-</span>\n          </div>\n          <div class=\"settings-acc-row\">\n            <span class=\"settings-acc-label\">User ID (UID)</span>\n            <span class=\"settings-acc-val\" id=\"settings-acc-uid\" style=\"font-size: 11px; color: #7dd3fc;\">-</span>\n          </div>\n          <div class=\"settings-acc-row\">\n            <span class=\"settings-acc-label\">Status &amp; Jabatan</span>\n            <span class=\"settings-acc-val\" id=\"settings-acc-role\" style=\"color: #fde047;\">Warga</span>\n          </div>\n        </div>\n\n        <div class=\"settings-action-row\">\n          <button type=\"button\" class=\"btn-primary\" id=\"settings-gps-btn\">📍 Navigasi Lokasi (GPS)</button>\n          <button type=\"button\" class=\"btn-primary\" id=\"settings-self-ktp-btn\">🪪 Cek KTP &amp; Reputasi</button>\n          <button type=\"button\" class=\"btn-secondary\" id=\"settings-open-guide-btn\">📖 Panduan Warga Baru</button>\n          <button type=\"button\" class=\"btn-secondary\" id=\"settings-unstuck-btn\">Reset Posisi (Unstuck)</button>\n          <button type=\"button\" class=\"btn-danger\" id=\"settings-resign-btn\">Mengundurkan Diri (Resign)</button>\n          <button type=\"button\" class=\"btn-danger\" id=\"settings-logout-btn\">Keluar Akun (Logout)</button>\n        </div>\n\n        <div class=\"saweria-support-card\">\n          <div class=\"settings-group-title\" style=\"color: #fde68a;\">Tentang &amp; Kredit Game</div>\n          <div class=\"credits-meta-list\">\n            <div class=\"credits-meta-row\">\n              <span class=\"credits-meta-label\">Creator &amp; Lead Developer</span>\n              <span class=\"credits-meta-val\">Zainal Arifin Maulana (ZAM Studio)</span>\n            </div>\n            <div class=\"credits-meta-row\">\n              <span class=\"credits-meta-label\">Versi Game</span>\n              <span class=\"credits-meta-val\">v1.0 Priangan Baru RP Edition</span>\n            </div>\n            <div class=\"credits-meta-row\">\n              <span class=\"credits-meta-label\">Engine &amp; Backend</span>\n              <span class=\"credits-meta-val\">Three.js (Low-Poly WebGL) &amp; Firebase Realtime Database</span>\n            </div>\n          </div>\n          <div class=\"saweria-support-desc\">Dukung Pengembangan:</div>\n          <div class=\"saweria-action-row\">\n            <a class=\"btn-saweria-warm\" href=\"https://saweria.co/zainalarip\" target=\"_blank\" rel=\"noopener noreferrer\">\n              ☕ Traktir Kopi / Dukung via Saweria\n            </a>\n            <button type=\"button\" class=\"btn-secondary saweria-copy-btn\" id=\"settings-saweria-copy-btn\">Salin Link Saweria</button>\n          </div>\n        </div>\n\n        <div class=\"settings-group\">\n          <div class=\"settings-group-title\">Panduan Tombol &amp; Perintah RP</div>\n          <div class=\"settings-guide-grid\">\n            <div class=\"settings-guide-item\"><span class=\"settings-guide-label\">Gerak Karakter</span><span class=\"settings-guide-key\">W A S D</span></div>\n            <div class=\"settings-guide-item\"><span class=\"settings-guide-label\">Berlari (Sprint)</span><span class=\"settings-guide-key\">Shift</span></div>\n            <div class=\"settings-guide-item\"><span class=\"settings-guide-label\">Melompat</span><span class=\"settings-guide-key\">Spasi</span></div>\n            <div class=\"settings-guide-item\"><span class=\"settings-guide-label\">Putar Kamera</span><span class=\"settings-guide-key\">Klik + Mouse</span></div>\n            <div class=\"settings-guide-item\"><span class=\"settings-guide-label\">Interaksi / Shift Kerja</span><span class=\"settings-guide-key\">E</span></div>\n            <div class=\"settings-guide-item\"><span class=\"settings-guide-label\">Naik / Turun Motor</span><span class=\"settings-guide-key\">F</span></div>\n            <div class=\"settings-guide-item\"><span class=\"settings-guide-label\">Chat Roleplay</span><span class=\"settings-guide-key\">T / Enter</span></div>\n            <div class=\"settings-guide-item\"><span class=\"settings-guide-label\">Warga Online</span><span class=\"settings-guide-key\">Tab</span></div>\n            <div class=\"settings-guide-item\"><span class=\"settings-guide-label\">Organisasi &amp; Pemkot</span><span class=\"settings-guide-key\">O</span></div>\n            <div class=\"settings-guide-item\"><span class=\"settings-guide-label\">Mode Bersih (Hide HUD)</span><span class=\"settings-guide-key\">H</span></div>\n            <div class=\"settings-guide-item\"><span class=\"settings-guide-label\">Tas Warga (Inventaris)</span><span class=\"settings-guide-key\">B</span></div>\n            <div class=\"settings-guide-item\"><span class=\"settings-guide-label\">Menu Aksi Pekerjaan</span><span class=\"settings-guide-key\">J</span></div>\n            <div class=\"settings-guide-item\"><span class=\"settings-guide-label\">Priangan Phone (HP)</span><span class=\"settings-guide-key\">P</span></div>\n            <div class=\"settings-guide-item\"><span class=\"settings-guide-label\">Pengaturan / Radio HT</span><span class=\"settings-guide-key\">Esc / N</span></div>\n            <div class=\"settings-guide-item\"><span class=\"settings-guide-label\">Garasi Kendaraan / Admin</span><span class=\"settings-guide-key\">G / F2</span></div>\n            <div class=\"settings-guide-item\"><span class=\"settings-guide-label\">Navigasi Lokasi (GPS)</span><span class=\"settings-guide-key\">M</span></div>\n            <div class=\"settings-guide-item\"><span class=\"settings-guide-label\">Respawn Darurat (Pingsan)</span><span class=\"settings-guide-key\">R</span></div>\n          </div>\n          <div class=\"settings-cmd-note\">\n            Perintah Chat: <strong>/me [aksi]</strong> (aksi karakter), <strong>/do [situasi]</strong> (deskripsi lingkungan), <strong>/ooc [pesan]</strong> (obrolan luar karakter), <strong>/ann [info]</strong> (khusus Admin).\n          </div>\n        </div>\n      </div>\n\n      <!-- Tab 4: Papan Informasi Kebijakan Publik (Kebijakan Wali Kota Saat Ini) -->\n      <div class=\"settings-panel\" id=\"settings-panel-kebijakan\">\n        <div id=\"settings-policy-board\" style=\"display: flex; flex-direction: column; gap: 10px;\"></div>\n      </div>\n    </div>\n  </div>\n\n  <!-- Priangan Phone (HP Virtual Warga, Tombol P / Ikon HUD) -->\n  <aside class=\"priangan-phone-panel\" id=\"priangan-phone-panel\" aria-label=\"Priangan Phone\">\n    <div class=\"phone-statusbar\">\n      <div class=\"phone-status-meta\">\n        <span id=\"phone-status-time\">08:00 WIB · Pagi</span>\n        <span id=\"phone-status-signal\">Sinyal: 4G</span>\n      </div>\n      <button type=\"button\" class=\"phone-close-btn\" id=\"phone-close-btn\" aria-label=\"Tutup Priangan Phone\">✕</button>\n    </div>\n    <div class=\"phone-header-bar\">\n      <div>\n        <div class=\"phone-app-title\" id=\"phone-app-title\">Priangan Phone</div>\n        <div class=\"phone-app-sub\" id=\"phone-app-sub\">Pesan &amp; Komunitas Warga</div>\n      </div>\n    </div>\n    <div class=\"phone-body\" id=\"phone-body\"></div>\n    <nav class=\"phone-dock\" aria-label=\"Aplikasi Priangan Phone\">\n      <button type=\"button\" class=\"phone-dock-btn is-active\" data-phone-app=\"chat\"><span>💬</span><span>Pesan</span></button>\n      <button type=\"button\" class=\"phone-dock-btn\" data-phone-app=\"dispatch\"><span>🚨</span><span>Layanan</span></button>\n      <button type=\"button\" class=\"phone-dock-btn\" data-phone-app=\"mbanking\"><span>💳</span><span>M-Bank</span></button>\n      <button type=\"button\" class=\"phone-dock-btn\" data-phone-app=\"news\"><span>📰</span><span>News</span></button>\n      <button type=\"button\" class=\"phone-dock-btn\" data-phone-app=\"radio\"><span>📻</span><span>Radio</span></button>\n    </nav>\n  </aside>\n\n  <!-- Panel Radio Walkie-Talkie Frekuensi (CH 01 - CH 99, Berbasis PeerJS) -->\n  <aside class=\"walkie-panel\" id=\"walkie-panel\" aria-label=\"Radio Walkie-Talkie Frekuensi\">\n    <div class=\"walkie-head\">\n      <div>\n        <div style=\"font-size: 14px; font-weight: 800; color: #fde047;\">📻 Radio Walkie-Talkie</div>\n        <div style=\"font-size: 11px; color: #94a3b8;\">Frekuensi CH 01–05 Instansi · CH 06–99 Publik</div>\n      </div>\n      <button type=\"button\" class=\"phone-close-btn\" id=\"walkie-close-btn\" aria-label=\"Tutup Radio\">✕</button>\n    </div>\n    <div class=\"walkie-lcd\">\n      <div class=\"walkie-freq-row\">\n        <span class=\"walkie-freq-val\" id=\"walkie-freq-display\">OFF</span>\n        <span style=\"font-size: 11px; font-weight: 700;\" id=\"walkie-channel-badge\">Radio Mati</span>\n      </div>\n      <div style=\"font-size: 11.5px; color: #ecfccb;\" id=\"walkie-channel-desc\">Pilih frekuensi lalu nyalakan HT untuk terhubung lintas peta.</div>\n      <div style=\"font-size: 11px; color: #bef264;\" id=\"walkie-tx-status\">Siaga · 0 rekan di frekuensi</div>\n    </div>\n    <div class=\"walkie-tune-row\">\n      <button type=\"button\" class=\"walkie-step-btn\" id=\"walkie-ch-down\" aria-label=\"Turunkan frekuensi\">−</button>\n      <input type=\"number\" class=\"phone-input\" id=\"walkie-ch-input\" min=\"1\" max=\"99\" value=\"6\" style=\"text-align: center; font-weight: 800; font-variant-numeric: tabular-nums;\" aria-label=\"Nomor Frekuensi Radio\" />\n      <button type=\"button\" class=\"walkie-step-btn\" id=\"walkie-ch-up\" aria-label=\"Naikkan frekuensi\">+</button>\n      <button type=\"button\" class=\"btn-primary\" id=\"walkie-power-btn\" style=\"min-height: 40px; padding: 6px 12px;\">On / Set</button>\n    </div>\n    <select class=\"phone-select\" id=\"walkie-preset-select\" aria-label=\"Preset Saluran Radio\">\n      <option value=\"1\">CH 01 · Polres / Keamanan (On-Duty)</option>\n      <option value=\"2\">CH 02 · Medis RS / EMS (On-Duty)</option>\n      <option value=\"3\">CH 03 · Pemerintah / Wali Kota (On-Duty)</option>\n      <option value=\"4\">CH 04 · Dishub Patroli (On-Duty)</option>\n      <option value=\"5\">CH 05 · Bengkel Resmi (On-Duty)</option>\n      <option value=\"6\" selected>CH 06 · Publik Konvoi &amp; Komunitas</option>\n      <option value=\"10\">CH 10 · Ojek &amp; Taksi Priangan</option>\n      <option value=\"25\">CH 25 · Paguyuban Warga</option>\n    </select>\n    <button type=\"button\" class=\"walkie-ptt-btn\" id=\"walkie-ptt-btn\" disabled>🎙️ TAHAN UNTUK BICARA [N]</button>\n    <div id=\"walkie-listeners-list\" style=\"font-size: 11px; color: #cbd5e1; max-height: 82px; overflow-y: auto;\"></div>\n  </aside>\n\n  <div class=\"webgl-fallback\" id=\"webgl-fallback\">\n    <div>\n      <h2 style=\"font-size: 18px; margin-bottom: 8px;\">WebGL Tidak Tersedia</h2>\n      <p style=\"font-size: 14px; color: #cbd5e1;\">\n        Perangkat atau peramban Anda belum mengaktifkan dukungan grafis 3D WebGL.\n      </p>\n    </div>\n  </div>";

function mountPrianganUI() {
  let root = document.getElementById('priangan-ui-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'priangan-ui-root';
    document.body.appendChild(root);
  }
  if (root.dataset.mounted === '1') return root;
  root.innerHTML = PRIANGAN_UI_TEMPLATE;
  root.dataset.mounted = '1';
  return root;
}


function bindUiDomRefs() {
  hudNameText = document.getElementById('hud-name-text');
  hudHpText = document.getElementById('hud-hp-text');
  hudHpBar = document.getElementById('hud-hp-bar');
  hudHungerText = document.getElementById('hud-hunger-text');
  hudHungerBar = document.getElementById('hud-hunger-bar');
  hudThirstText = document.getElementById('hud-thirst-text');
  hudThirstBar = document.getElementById('hud-thirst-bar');
  hudStaminaText = document.getElementById('hud-stamina-text');
  hudStaminaBar = document.getElementById('hud-stamina-bar');
  hudCashText = document.getElementById('hud-cash-text');
  hudBankText = document.getElementById('hud-bank-text');
  hudJobText = document.getElementById('hud-job-text');
  hudOrgText = document.getElementById('hud-org-text');
  vehicleBadgeEl = document.getElementById('vehicle-badge');
  hudQuickBarEl = document.getElementById('hud-quick-bar');
  hudMenuToggleEl = document.getElementById('hud-menu-toggle');
  hudVoiceStatusChipEl = document.getElementById('hud-voice-status-chip');
  hudAudioUnlockBtnEl = document.getElementById('hud-audio-unlock-btn');
  hudVoiceDrawerStatusEl = document.getElementById('hud-voice-drawer-status');
  hudMenuDrawerEl = document.getElementById('hud-menu-drawer');
  qbtnSettingsEl = document.getElementById('qbtn-settings');
  qbtnOrgEl = document.getElementById('qbtn-org');
  qbtnPlayersEl = document.getElementById('qbtn-players');
  qbtnChatEl = document.getElementById('qbtn-chat');
  qbtnHideHudEl = document.getElementById('qbtn-hide-hud');
  qbtnTouchModeEl = document.getElementById('qbtn-touch-mode');
  qbtnInventoryEl = document.getElementById('qbtn-inventory');
  qbtnJobMenuEl = document.getElementById('qbtn-job-menu');
  qbtnVehicleEl = document.getElementById('qbtn-vehicle');
  qbtnTataRuangEl = document.getElementById('qbtn-tata-ruang');
  qbtnAdminEl = document.getElementById('qbtn-admin');
  navBannerEl = document.getElementById('nav-banner');
  navArrowEl = document.getElementById('nav-arrow');
  navLabelEl = document.getElementById('nav-label');
  navDistEl = document.getElementById('nav-dist');
  navCancelBtn = document.getElementById('nav-cancel-btn');
  interactPromptEl = document.getElementById('interact-prompt');
  toastStackEl = document.getElementById('toast-stack');
  shopModalEl = document.getElementById('shop-modal');
  shopCloseBtn = document.getElementById('shop-close-btn');
  shopCashText = document.getElementById('shop-cash-text');
  shopSlotsTextEl = document.getElementById('shop-slots-text');
  shopMenuListEl = document.getElementById('shop-menu-list');
  jobMenuModalEl = document.getElementById('job-menu-modal');
  jobMenuCloseBtn = document.getElementById('job-menu-close-btn');
  jobMenuCashTextEl = document.getElementById('job-menu-cash-text');
  jobMenuSlotsTextEl = document.getElementById('job-menu-slots-text');
  jobMenuBodyEl = document.getElementById('job-menu-body');
  selfServiceModalEl = document.getElementById('self-service-modal');
  selfServiceCloseBtn = document.getElementById('self-service-close-btn');
  selfServiceCashTextEl = document.getElementById('self-service-cash-text');
  selfServiceSlotsTextEl = document.getElementById('self-service-slots-text');
  selfServiceStatusBannerEl = document.getElementById('self-service-status-banner');
  selfServiceMenuListEl = document.getElementById('self-service-menu-list');
  offerPopupEl = document.getElementById('offer-popup');
  offerPopupMsgEl = document.getElementById('offer-popup-msg');
  offerPopupCashTextEl = document.getElementById('offer-popup-cash-text');
  offerPopupSplitNoteEl = document.getElementById('offer-popup-split-note');
  offerAcceptBtn = document.getElementById('offer-accept-btn');
  offerRejectBtn = document.getElementById('offer-reject-btn');
  inventoryModalEl = document.getElementById('inventory-modal');
  inventoryCloseBtn = document.getElementById('inventory-close-btn');
  inventorySlotsTextEl = document.getElementById('inventory-slots-text');
  inventoryCashTextEl = document.getElementById('inventory-cash-text');
  inventoryGridEl = document.getElementById('inventory-grid');
  inventorySelTitleEl = document.getElementById('inventory-sel-title');
  inventorySelDescEl = document.getElementById('inventory-sel-desc');
  inventorySelQtyEl = document.getElementById('inventory-sel-qty');
  inventoryActionRowEl = document.getElementById('inventory-action-row');
  invUseBtn = document.getElementById('inv-use-btn');
  invGiveBtn = document.getElementById('inv-give-btn');
  invDropBtn = document.getElementById('inv-drop-btn');
  inventoryDropConfirmEl = document.getElementById('inventory-drop-confirm');
  inventoryDropConfirmTextEl = document.getElementById('inventory-drop-confirm-text');
  invDropOneBtn = document.getElementById('inv-drop-one-btn');
  invDropAllBtn = document.getElementById('inv-drop-all-btn');
  invDropCancelBtn = document.getElementById('inv-drop-cancel-btn');
  warungModalEl = document.getElementById('warung-modal');
  warungCloseBtn = document.getElementById('warung-close-btn');
  warungCashTextEl = document.getElementById('warung-cash-text');
  warungSlotsTextEl = document.getElementById('warung-slots-text');
  warungMenuListEl = document.getElementById('warung-menu-list');
  atmModalEl = document.getElementById('atm-modal');
  atmCloseBtn = document.getElementById('atm-close-btn');
  atmCashText = document.getElementById('atm-cash-text');
  atmBankText = document.getElementById('atm-bank-text');
  policeRpModalEl = document.getElementById('police-rp-modal');
  policeRpCloseBtn = document.getElementById('police-rp-close-btn');
  policeRpTargetDescEl = document.getElementById('police-rp-target-desc');
  policeRpKtpBoxEl = document.getElementById('police-rp-ktp-box');
  ktpNameEl = document.getElementById('ktp-name');
  ktpUidEl = document.getElementById('ktp-uid');
  ktpOrgEl = document.getElementById('ktp-org');
  ktpJobEl = document.getElementById('ktp-job');
  ktpPaguyubanEl = document.getElementById('ktp-paguyuban');
  ktpPublicRepEl = document.getElementById('ktp-public-rep');
  ktpStreetRepEl = document.getElementById('ktp-street-rep');
  ktpSimEl = document.getElementById('ktp-sim');
  ktpStatusEl = document.getElementById('ktp-status');
  policeBtnKtpEl = document.getElementById('police-btn-ktp');
  policeBtnFineEl = document.getElementById('police-btn-fine');
  policeBtnNoSimFineEl = document.getElementById('police-btn-nosim-fine');
  policeBtnCuffEl = document.getElementById('police-btn-cuff');
  hudDutyChipEl = document.getElementById('hud-duty-chip');
  hudPolicyBannerEl = document.getElementById('hud-policy-banner');
  settingsPolicyBoardEl = document.getElementById('settings-policy-board');
  medicAlertBannerEl = document.getElementById('medic-alert-banner');
  medicAlertTextEl = document.getElementById('medic-alert-text');
  downedBannerEl = document.getElementById('downed-banner');
  downedTimerTextEl = document.getElementById('downed-timer-text');
  downedRespawnBtn = document.getElementById('downed-respawn-btn');
  cuffedBannerEl = document.getElementById('cuffed-banner');
  cuffedTimerTextEl = document.getElementById('cuffed-timer-text');
  jobCenterModalEl = document.getElementById('job-center-modal');
  jobCenterCloseBtn = document.getElementById('job-center-close-btn');
  jobCenterActiveText = document.getElementById('job-center-active-text');
  jobCenterListEl = document.getElementById('job-center-list');
  pengepulModalEl = document.getElementById('pengepul-modal');
  pengepulCloseBtn = document.getElementById('pengepul-close-btn');
  pengepulCashTextEl = document.getElementById('pengepul-cash-text');
  pengepulCountTextEl = document.getElementById('pengepul-count-text');
  pengepulItemsListEl = document.getElementById('pengepul-items-list');
  pengepulSellAllBtn = document.getElementById('pengepul-sell-all-btn');
  vehicleModalEl = document.getElementById('vehicle-modal');
  vehicleCloseBtn = document.getElementById('vehicle-close-btn');
  vehicleCashTextEl = document.getElementById('vehicle-cash-text');
  vehicleActiveTextEl = document.getElementById('vehicle-active-text');
  vehicleColorBarEl = document.getElementById('vehicle-color-bar');
  vehicleListEl = document.getElementById('vehicle-list');
  qbtnGpsEl = document.getElementById('qbtn-gps');
  gpsModalEl = document.getElementById('gps-modal');
  gpsCloseBtn = document.getElementById('gps-close-btn');
  gpsActiveTextEl = document.getElementById('gps-active-text');
  gpsCancelActiveBtn = document.getElementById('gps-cancel-active-btn');
  gpsListEl = document.getElementById('gps-list');
  publicInfoModalEl = document.getElementById('public-info-modal');
  publicInfoCloseBtn = document.getElementById('public-info-close-btn');
  publicInfoBodyEl = document.getElementById('public-info-body');
  qbtnHouseEl = document.getElementById('qbtn-house');
  qbtnTransferEl = document.getElementById('qbtn-transfer');
  qbtnVoiceEl = document.getElementById('qbtn-voice');
  houseModalEl = document.getElementById('house-modal');
  houseCloseBtn = document.getElementById('house-close-btn');
  houseCashTextEl = document.getElementById('house-cash-text');
  houseTreasuryTextEl = document.getElementById('house-treasury-text');
  houseVacantTextEl = document.getElementById('house-vacant-text');
  houseDetailCardEl = document.getElementById('house-detail-card');
  houseListEl = document.getElementById('house-list');
  transferModalEl = document.getElementById('transfer-modal');
  transferCloseBtn = document.getElementById('transfer-close-btn');
  transferCashTextEl = document.getElementById('transfer-cash-text');
  transferModeBadgeEl = document.getElementById('transfer-mode-badge');
  transferTabNearbyBtn = document.getElementById('transfer-tab-nearby');
  transferTabOnlineBtn = document.getElementById('transfer-tab-online');
  transferRecipientListEl = document.getElementById('transfer-recipient-list');
  transferFormEl = document.getElementById('transfer-form');
  transferSelectedLabelEl = document.getElementById('transfer-selected-label');
  transferAmountInputEl = document.getElementById('transfer-amount-input');
  transferSubmitBtn = document.getElementById('transfer-submit-btn');
  atmOpenTransferBtn = document.getElementById('atm-open-transfer-btn');
  playerListTransferBtn = document.getElementById('player-list-transfer-btn');
  adminHousingStatsTextEl = document.getElementById('admin-housing-stats-text');
  adminExpandHousingBtn = document.getElementById('admin-expand-housing-btn');
  adminTpLatestHouseBtn = document.getElementById('admin-tp-latest-house-btn');
  adminStatusTargetEl = document.getElementById('admin-status-target');
  adminStatusRefreshBtn = document.getElementById('admin-status-refresh-btn');
  adminPlayerUncuffBtn = document.getElementById('admin-player-uncuff-btn');
  adminPlayerUnstuckBtn = document.getElementById('admin-player-unstuck-btn');
  adminPlayerHealBtn = document.getElementById('admin-player-heal-btn');
  adminUncuffResetBtn = document.getElementById('admin-uncuff-reset-btn');
  adminGlobalResetCuffsBtn = document.getElementById('admin-global-reset-cuffs-btn');
  adminGlobalResetVehiclesBtn = document.getElementById('admin-global-reset-vehicles-btn');
  adminConfirmModalEl = document.getElementById('admin-confirm-modal');
  adminConfirmTitleEl = document.getElementById('admin-confirm-title');
  adminConfirmMsgEl = document.getElementById('admin-confirm-msg');
  adminConfirmOkBtn = document.getElementById('admin-confirm-ok-btn');
  adminConfirmCancelBtn = document.getElementById('admin-confirm-cancel-btn');
  settingsGpsBtn = document.getElementById('settings-gps-btn');
  fashionModalEl = document.getElementById('fashion-modal');
  fashionCloseBtn = document.getElementById('fashion-close-btn');
  fashionCashTextEl = document.getElementById('fashion-cash-text');
  fashionBankTextEl = document.getElementById('fashion-bank-text');
  fashionPreviewSummaryEl = document.getElementById('fashion-preview-summary');
  fashionResetPreviewBtn = document.getElementById('fashion-reset-preview-btn');
  fashionTabRowEl = document.getElementById('fashion-tab-row');
  fashionColorTargetRowEl = document.getElementById('fashion-color-target-row');
  fashionColorGridEl = document.getElementById('fashion-color-grid');
  fashionCatalogListEl = document.getElementById('fashion-catalog-list');
  wardrobeModalEl = document.getElementById('wardrobe-modal');
  wardrobeCloseBtn = document.getElementById('wardrobe-close-btn');
  wardrobeLocationTextEl = document.getElementById('wardrobe-location-text');
  wardrobeCountTextEl = document.getElementById('wardrobe-count-text');
  wardrobePresetsRowEl = document.getElementById('wardrobe-presets-row');
  wardrobeTabRowEl = document.getElementById('wardrobe-tab-row');
  wardrobeColorTargetRowEl = document.getElementById('wardrobe-color-target-row');
  wardrobeColorGridEl = document.getElementById('wardrobe-color-grid');
  wardrobeItemsListEl = document.getElementById('wardrobe-items-list');
  kitchenModalEl = document.getElementById('kitchen-modal');
  kitchenCloseBtn = document.getElementById('kitchen-close-btn');
  kitchenSlotsTextEl = document.getElementById('kitchen-slots-text');
  kitchenStaminaTextEl = document.getElementById('kitchen-stamina-text');
  kitchenRecipesListEl = document.getElementById('kitchen-recipes-list');
  stashModalEl = document.getElementById('stash-modal');
  stashCloseBtn = document.getElementById('stash-close-btn');
  stashInvCountTextEl = document.getElementById('stash-inv-count-text');
  stashBoxCountTextEl = document.getElementById('stash-box-count-text');
  stashInvListEl = document.getElementById('stash-inv-list');
  stashBoxListEl = document.getElementById('stash-box-list');
  paguyubanModalEl = document.getElementById('paguyuban-modal');
  paguyubanCloseBtn = document.getElementById('paguyuban-close-btn');
  pgySelfNameEl = document.getElementById('pgy-self-name');
  pgyNearbyCountEl = document.getElementById('pgy-nearby-count');
  pgyPublicRepEl = document.getElementById('pgy-public-rep');
  paguyubanModalBodyEl = document.getElementById('paguyuban-modal-body');
  blackmarketModalEl = document.getElementById('blackmarket-modal');
  blackmarketCloseBtn = document.getElementById('blackmarket-close-btn');
  bmCashTextEl = document.getElementById('blackmarket-cash-text');
  bmStreetRepTextEl = document.getElementById('blackmarket-rep-text');
  blackmarketListEl = document.getElementById('blackmarket-list');
  tataRuangModalEl = document.getElementById('tata-ruang-modal');
  tataRuangCloseBtn = document.getElementById('tata-ruang-close-btn');
  tataRuangBadgeEl = document.getElementById('tata-ruang-badge');
  tataRuangBadgePanelBtn = document.getElementById('tata-ruang-panel-open-btn');
  trTreasuryTextEl = document.getElementById('tr-treasury-text');
  trBlocksTextEl = document.getElementById('tr-blocks-text');
  trModeStatusTextEl = document.getElementById('tr-mode-status-text');
  trToggleModeBtn = document.getElementById('tr-toggle-mode-btn');
  trExpandHousingBtn = document.getElementById('tr-expand-housing-btn');
  trTpHousingBtn = document.getElementById('tr-tp-housing-btn');
  qbtnFullscreenEl = document.getElementById('qbtn-fullscreen');
  settingsModalEl = document.getElementById('settings-modal');
  settingsCloseBtn = document.getElementById('settings-close-btn');
  settingsFpsToggleBtn = document.getElementById('settings-fps-toggle');
  settingsNametagToggleBtn = document.getElementById('settings-nametag-toggle');
  settingsFullscreenToggleBtn = document.getElementById('settings-fullscreen-toggle');
  settingsSensRangeEl = document.getElementById('settings-sens-range');
  settingsSensValEl = document.getElementById('settings-sens-val');
  settingsAccEmailEl = document.getElementById('settings-acc-email');
  settingsAccUidEl = document.getElementById('settings-acc-uid');
  settingsAccRoleEl = document.getElementById('settings-acc-role');
  settingsUnstuckBtn = document.getElementById('settings-unstuck-btn');
  settingsResignBtn = document.getElementById('settings-resign-btn');
  settingsLogoutBtn = document.getElementById('settings-logout-btn');
  settingsSaweriaCopyBtn = document.getElementById('settings-saweria-copy-btn');
  resignConfirmModalEl = document.getElementById('resign-confirm-modal');
  resignConfirmMsgEl = document.getElementById('resign-confirm-msg');
  resignConfirmBtn = document.getElementById('resign-confirm-btn');
  resignCancelBtn = document.getElementById('resign-cancel-btn');
  plotModalEl = document.getElementById('plot-modal');
  plotCloseBtn = document.getElementById('plot-close-btn');
  plotTitleEl = document.getElementById('plot-modal-title');
  plotDescEl = document.getElementById('plot-modal-desc');
  plotStatusTextEl = document.getElementById('plot-status-text');
  plotTreasuryTextEl = document.getElementById('plot-treasury-text');
  plotActionsListEl = document.getElementById('plot-actions-list');
  angkotModalEl = document.getElementById('angkot-modal');
  angkotCloseBtn = document.getElementById('angkot-close-btn');
  angkotOriginTextEl = document.getElementById('angkot-origin-text');
  angkotFareCashTextEl = document.getElementById('angkot-fare-cash-text');
  angkotRoutesListEl = document.getElementById('angkot-routes-list');
  raceHudChipEl = document.getElementById('race-hud-chip');
  newbieGuideBoxEl = document.getElementById('newbie-guide-box');
  newbieGuideCloseBtn = document.getElementById('newbie-guide-close-btn');
  newbieGuideStepsEl = document.getElementById('newbie-guide-steps');
  qbtnGuideEl = document.getElementById('qbtn-guide');
  hudPhoneBtnEl = document.getElementById('hud-phone-btn');
  hudRadioBtnEl = document.getElementById('hud-radio-btn');
  prianganPhonePanelEl = document.getElementById('priangan-phone-panel');
  phoneCloseBtnEl = document.getElementById('phone-close-btn');
  phoneAppTitleEl = document.getElementById('phone-app-title');
  phoneAppSubEl = document.getElementById('phone-app-sub');
  phoneBodyEl = document.getElementById('phone-body');
  phoneStatusSignalEl = document.getElementById('phone-status-signal');
  phoneDockBtns = Array.from(document.querySelectorAll('.phone-dock-btn'));
  walkiePanelEl = document.getElementById('walkie-panel');
  walkieCloseBtnEl = document.getElementById('walkie-close-btn');
  walkieFreqDisplayEl = document.getElementById('walkie-freq-display');
  walkieChannelBadgeEl = document.getElementById('walkie-channel-badge');
  walkieChannelDescEl = document.getElementById('walkie-channel-desc');
  walkieTxStatusEl = document.getElementById('walkie-tx-status');
  walkieChDownBtn = document.getElementById('walkie-ch-down');
  walkieChUpBtn = document.getElementById('walkie-ch-up');
  walkieChInputEl = document.getElementById('walkie-ch-input');
  walkiePowerBtnEl = document.getElementById('walkie-power-btn');
  walkiePresetSelectEl = document.getElementById('walkie-preset-select');
  walkiePttBtnEl = document.getElementById('walkie-ptt-btn');
  walkieListenersListEl = document.getElementById('walkie-listeners-list');
  hudEmoteBtnEl = document.getElementById('hud-emote-btn');
  emotePickerPopEl = document.getElementById('emote-picker-pop');
  playerListCloseBtn = document.getElementById('player-list-close-btn');
  portraitHintCloseBtn = document.getElementById('portrait-hint-close');
  touchJoyBaseEl = document.getElementById('touch-joystick-base');
  touchJoyKnobEl = document.getElementById('touch-joystick-knob');
  touchBtnInteract = document.getElementById('touch-btn-interact');
  touchBtnScooter = document.getElementById('touch-btn-scooter');
  touchBtnSprint = document.getElementById('touch-btn-sprint');
  touchBtnJump = document.getElementById('touch-btn-jump');
  touchJumpLabelEl = document.getElementById('touch-jump-label');
  settingsAmbientToggleBtn = document.getElementById('settings-ambient-toggle');
  settingsAudioMuteBtn = document.getElementById('settings-audio-mute-btn');
  settingsSfxVolRangeEl = document.getElementById('settings-sfx-vol');
  settingsSfxVolValEl = document.getElementById('settings-sfx-vol-val');
  settingsAmbVolRangeEl = document.getElementById('settings-amb-vol');
  settingsAmbVolValEl = document.getElementById('settings-amb-vol-val');
}
// =========================================================================
// 8. INPUT KEYBOARD, MOTOR MATIC (F), ADMIN (F2), SETTINGS & KAMERA
// =========================================================================
const keys = Object.create(null);
let isPointerLocked = false;
let lastPointerUnlockAt = 0;
let isHudHidden = false;
const CAMERA_PITCH_MIN = -0.3;
const CAMERA_PITCH_MAX = 1.2;
let cameraYaw = 0.32;     // sudut horizontal kamera
let cameraPitch = 0.28;   // sudut vertikal kamera
const CAMERA_DIST = 6.2;
const MOUSE_SENSITIVITY = 0.0022;
let isModalOpen = false;
let isUIBlocking = false;
let isDraggingCamera = false;
let cameraDelta = { x: 0, y: 0 };
let lastModalClosedAtMs = 0;

function clampSafeCameraPitch(val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return 0.26;
  return THREE.MathUtils.clamp(num, CAMERA_PITCH_MIN, CAMERA_PITCH_MAX);
}

function isEventInsideUiModal(e) {
  const t = e && e.target;
  if (!t || typeof t.closest !== 'function') return false;
  return Boolean(t.closest(
    '.modal-backdrop, .modal-overlay, .dealer-overlay, .modal-card, .dealer-panel, .noticeboard-card, #noticeboard-modal, #dealer-modal, #char-studio-overlay, .player-list-overlay, .priangan-phone-panel, .walkie-panel, .ann-banner'
  ));
}

function resetCameraInputState({ restorePov = false } = {}) {
  isDraggingCamera = false;
  cameraDelta.x = 0;
  cameraDelta.y = 0;
  for (const k in keys) keys[k] = false;
  if (typeof resetTouchInputs === 'function') {
    resetTouchInputs();
  }
  if (!Number.isFinite(cameraYaw)) {
    cameraYaw = (typeof player !== 'undefined' && player?.root) ? player.root.rotation.y : 0;
  }
  cameraPitch = clampSafeCameraPitch(cameraPitch);
  if (restorePov && window.Priangan && typeof window.Priangan.restoreActiveCameraPov === 'function') {
    window.Priangan.restoreActiveCameraPov();
  }
}


let hudNameText = null;
let hudHpText = null;
let hudHpBar = null;
let hudHungerText = null;
let hudHungerBar = null;
let hudThirstText = null;
let hudThirstBar = null;
let hudStaminaText = null;
let hudStaminaBar = null;
let hudCashText = null;
let hudBankText = null;
let hudJobText = null;
let hudOrgText = null;
let vehicleBadgeEl = null;

let hudQuickBarEl = null;
let hudMenuToggleEl = null;
let hudVoiceStatusChipEl = null;
let hudAudioUnlockBtnEl = null;
let hudVoiceDrawerStatusEl = null;
let hudMenuDrawerEl = null;
let qbtnSettingsEl = null;
let qbtnOrgEl = null;
let qbtnPlayersEl = null;
let qbtnChatEl = null;
let qbtnHideHudEl = null;
let qbtnTouchModeEl = null;
let qbtnInventoryEl = null;
let qbtnJobMenuEl = null;
let qbtnVehicleEl = null;
let qbtnTataRuangEl = null;
let qbtnAdminEl = null;

let navBannerEl = null;
let navArrowEl = null;
let navLabelEl = null;
let navDistEl = null;
let navCancelBtn = null;

let interactPromptEl = null;
let toastStackEl = null;

let shopModalEl = null;
let shopCloseBtn = null;
let shopCashText = null;
let shopSlotsTextEl = null;
let shopMenuListEl = null;

let jobMenuModalEl = null;
let jobMenuCloseBtn = null;
let jobMenuCashTextEl = null;
let jobMenuSlotsTextEl = null;
let jobMenuBodyEl = null;

let selfServiceModalEl = null;
let selfServiceCloseBtn = null;
let selfServiceCashTextEl = null;
let selfServiceSlotsTextEl = null;
let selfServiceStatusBannerEl = null;
let selfServiceMenuListEl = null;

let offerPopupEl = null;
let offerPopupMsgEl = null;
let offerPopupCashTextEl = null;
let offerPopupSplitNoteEl = null;
let offerAcceptBtn = null;
let offerRejectBtn = null;

let inventoryModalEl = null;
let inventoryCloseBtn = null;
let inventorySlotsTextEl = null;
let inventoryCashTextEl = null;
let inventoryGridEl = null;
let inventorySelTitleEl = null;
let inventorySelDescEl = null;
let inventorySelQtyEl = null;
let inventoryActionRowEl = null;
let invUseBtn = null;
let invGiveBtn = null;
let invDropBtn = null;
let inventoryDropConfirmEl = null;
let inventoryDropConfirmTextEl = null;
let invDropOneBtn = null;
let invDropAllBtn = null;
let invDropCancelBtn = null;

let warungModalEl = null;
let warungCloseBtn = null;
let warungCashTextEl = null;
let warungSlotsTextEl = null;
let warungMenuListEl = null;

let atmModalEl = null;
let atmCloseBtn = null;
let atmCashText = null;
let atmBankText = null;

let policeRpModalEl = null;
let policeRpCloseBtn = null;
let policeRpTargetDescEl = null;
let policeRpKtpBoxEl = null;
let ktpNameEl = null;
let ktpUidEl = null;
let ktpOrgEl = null;
let ktpJobEl = null;
let ktpPaguyubanEl = null;
let ktpPublicRepEl = null;
let ktpStreetRepEl = null;
let ktpSimEl = null;
let ktpStatusEl = null;
let policeBtnKtpEl = null;
let policeBtnFineEl = null;
let policeBtnNoSimFineEl = null;
let policeBtnCuffEl = null;

let hudDutyChipEl = null;
let hudPolicyBannerEl = null;
let settingsPolicyBoardEl = null;
let medicAlertBannerEl = null;
let medicAlertTextEl = null;
let downedBannerEl = null;
let downedTimerTextEl = null;
let downedRespawnBtn = null;
let cuffedBannerEl = null;
let cuffedTimerTextEl = null;
let adminStatusTargetEl = null;
let adminStatusRefreshBtn = null;
let adminPlayerUncuffBtn = null;
let adminPlayerUnstuckBtn = null;
let adminPlayerHealBtn = null;
let adminUncuffResetBtn = null;
let adminGlobalResetCuffsBtn = null;
let adminGlobalResetVehiclesBtn = null;
let adminConfirmModalEl = null;
let adminConfirmTitleEl = null;
let adminConfirmMsgEl = null;
let adminConfirmOkBtn = null;
let adminConfirmCancelBtn = null;
let pendingAdminConfirmCallback = null;

let jobCenterModalEl = null;
let jobCenterCloseBtn = null;
let jobCenterActiveText = null;
let jobCenterListEl = null;

let pengepulModalEl = null;
let pengepulCloseBtn = null;
let pengepulCashTextEl = null;
let pengepulCountTextEl = null;
let pengepulItemsListEl = null;
let pengepulSellAllBtn = null;

let vehicleModalEl = null;
let vehicleCloseBtn = null;
let vehicleCashTextEl = null;
let vehicleActiveTextEl = null;
let vehicleColorBarEl = null;
let vehicleListEl = null;

let qbtnGpsEl = null;
let gpsModalEl = null;
let gpsCloseBtn = null;
let gpsActiveTextEl = null;
let gpsCancelActiveBtn = null;
let gpsListEl = null;

let publicInfoModalEl = null;
let publicInfoCloseBtn = null;
let publicInfoBodyEl = null;

let qbtnHouseEl = null;
let qbtnTransferEl = null;
let qbtnVoiceEl = null;
let houseModalEl = null;
let houseCloseBtn = null;
let houseCashTextEl = null;
let houseTreasuryTextEl = null;
let houseVacantTextEl = null;
let houseDetailCardEl = null;
let houseListEl = null;

let transferModalEl = null;
let transferCloseBtn = null;
let transferCashTextEl = null;
let transferModeBadgeEl = null;
let transferTabNearbyBtn = null;
let transferTabOnlineBtn = null;
let transferRecipientListEl = null;
let transferFormEl = null;
let transferSelectedLabelEl = null;
let transferAmountInputEl = null;
let transferSubmitBtn = null;
let atmOpenTransferBtn = null;
let playerListTransferBtn = null;

let adminHousingStatsTextEl = null;
let adminExpandHousingBtn = null;
let adminTpLatestHouseBtn = null;

let settingsGpsBtn = null;


let lastRenderedHp = -1;
let lastRenderedHunger = -1;
let lastRenderedThirst = -1;
let lastRenderedStamina = -1;
let lastRenderedCash = -1;
let lastRenderedBank = -1;
let lastRenderedJob = '__init__';
let lastRenderedOrg = '__init__';
let lastRenderedPlayerName = '__init__';
let isPhoneOpen = false;
let activePhoneApp = 'chat';
let isWalkieOpen = false;

function updateRpHud(force = false) {
  const hpInt = Math.ceil(rpState.hp);
  const hungerInt = Math.round(rpState.hunger);
  const thirstInt = Math.round(rpState.thirst);
  const staminaInt = Math.round(rpState.stamina ?? 100);
  const playerNameLabel = String(rpState.playerName || 'Warga').trim() || 'Warga';
  const activeJobTitle = rpState.activeJobId && JOB_MAP[rpState.activeJobId]
    ? JOB_MAP[rpState.activeJobId].shortTitle
    : 'Warga';
  const orgLabel = rpState.rankLevel >= 1 && rpState.rankTitle
    ? rpState.rankTitle
    : 'Warga Biasa';

  if (hudNameText && (force || playerNameLabel !== lastRenderedPlayerName)) {
    lastRenderedPlayerName = playerNameLabel;
    hudNameText.textContent = playerNameLabel;
  }

  if (force || hpInt !== lastRenderedHp) {
    lastRenderedHp = hpInt;
    hudHpText.textContent = `${hpInt}%`;
    hudHpBar.style.width = `${hpInt}%`;
    hudHpBar.classList.toggle('is-low', hpInt <= 35);
  }

  if (force || hungerInt !== lastRenderedHunger) {
    lastRenderedHunger = hungerInt;
    hudHungerText.textContent = `${hungerInt}%`;
    hudHungerBar.style.width = `${hungerInt}%`;
  }

  if (force || thirstInt !== lastRenderedThirst) {
    lastRenderedThirst = thirstInt;
    hudThirstText.textContent = `${thirstInt}%`;
    hudThirstBar.style.width = `${thirstInt}%`;
  }

  if (hudStaminaText && hudStaminaBar && (force || staminaInt !== lastRenderedStamina)) {
    lastRenderedStamina = staminaInt;
    hudStaminaText.textContent = `${staminaInt}%`;
    hudStaminaBar.style.width = `${staminaInt}%`;
  }

  if (force || rpState.cash !== lastRenderedCash) {
    lastRenderedCash = rpState.cash;
    const formattedCash = formatRupiah(rpState.cash);
    hudCashText.textContent = formattedCash;
    shopCashText.textContent = formattedCash;
    atmCashText.textContent = formattedCash;
    if (inventoryCashTextEl) inventoryCashTextEl.textContent = formattedCash;
    if (warungCashTextEl) warungCashTextEl.textContent = formattedCash;
    if (jobMenuCashTextEl) jobMenuCashTextEl.textContent = formattedCash;
    if (selfServiceCashTextEl) selfServiceCashTextEl.textContent = formattedCash;
    if (offerPopupCashTextEl) offerPopupCashTextEl.textContent = formattedCash;
    if (pengepulCashTextEl) pengepulCashTextEl.textContent = formattedCash;
    if (vehicleCashTextEl) vehicleCashTextEl.textContent = formattedCash;
    if (houseCashTextEl) houseCashTextEl.textContent = formattedCash;
    if (transferCashTextEl) transferCashTextEl.textContent = formattedCash;
    const dealerCashEl = document.getElementById('dealer-cash-val');
    if (dealerCashEl) dealerCashEl.textContent = formattedCash;
  }

  if (force || rpState.bank !== lastRenderedBank) {
    lastRenderedBank = rpState.bank;
    const formattedBank = formatRupiah(rpState.bank);
    hudBankText.textContent = formattedBank;
    atmBankText.textContent = formattedBank;
  }

  if (force || activeJobTitle !== lastRenderedJob) {
    lastRenderedJob = activeJobTitle;
    hudJobText.textContent = activeJobTitle;
    jobCenterActiveText.textContent = activeJobTitle;
  }

  if (force || orgLabel !== lastRenderedOrg) {
    lastRenderedOrg = orgLabel;
    hudOrgText.textContent = orgLabel;
  }

  if (qbtnJobMenuEl) {
    const hasWorkingRole = Boolean((rpState.activeJobId && JOB_MAP[rpState.activeJobId]) || (rpState.rankLevel >= 1 && rpState.orgId !== 'warga'));
    qbtnJobMenuEl.classList.toggle('has-job', hasWorkingRole);
  }

  hudJobText.classList.toggle('is-duty', Boolean(rpState.onDuty));
  if (hudDutyChipEl) {
    const nowTs = Date.now();
    const isCuffedNow = Number(rpState.cuffedUntil || 0) > nowTs;
    if (rpState.isDowned) {
      hudDutyChipEl.textContent = 'DARURAT · PINGSAN';
      hudDutyChipEl.className = 'hud-duty-chip is-visible is-alert';
    } else if (isCuffedNow) {
      const remCuff = Math.max(1, Math.ceil((rpState.cuffedUntil - nowTs) / 1000));
      hudDutyChipEl.textContent = `DIBORGOL · ${remCuff}d`;
      hudDutyChipEl.className = 'hud-duty-chip is-visible is-cuffed';
    } else if (rpState.onDuty) {
      const isGovSalaryRole = FORMAL_DEPT_IDS.includes(rpState.orgId) || (rpState.orgId === 'pemkot' && rpState.rankLevel >= 1);
      if (isGovSalaryRole && typeof dutySalaryElapsedMs === 'number') {
        const remSec = Math.max(1, Math.ceil((180000 - dutySalaryElapsedMs) / 1000));
        const mm = String(Math.floor(remSec / 60)).padStart(2, '0');
        const ss = String(remSec % 60).padStart(2, '0');
        hudDutyChipEl.textContent = `ON DUTY · Gaji ${mm}:${ss}`;
      } else {
        hudDutyChipEl.textContent = rpState.carryProp === 'box'
          ? 'ON DUTY · Membawa Kardus'
          : (rpState.carryProp === 'tray' ? 'ON DUTY · Membawa Nampan' : 'ON DUTY · Siap Tugas 3D');
      }
      hudDutyChipEl.className = 'hud-duty-chip is-visible';
    } else {
      hudDutyChipEl.className = 'hud-duty-chip';
      hudDutyChipEl.textContent = '';
    }
  }
  if (localRadioChannel >= 1 && localRadioChannel <= 5 && typeof enforceRadioChannelAccess === 'function') {
    enforceRadioChannelAccess();
  }
  if (isPhoneOpen && activePhoneApp === 'mbanking' && typeof renderPrianganPhoneBody === 'function') {
    renderPrianganPhoneBody();
  }
}

function showToast(message, isError = false) {
  const el = document.createElement('div');
  el.className = isError ? 'toast-item is-error' : 'toast-item';
  el.textContent = message;
  toastStackEl.appendChild(el);

  while (toastStackEl.children.length > 3) {
    toastStackEl.removeChild(toastStackEl.firstElementChild);
  }

  window.setTimeout(() => {
    if (el.parentNode) el.parentNode.removeChild(el);
  }, 2800);
}

// Status Pekerjaan Fisik Real-Time 3D, Duty & Waypoint (Nol Minigame Pop-Up)

function renderGpsModal() {
  if (!gpsListEl || !gpsActiveTextEl) return;
  if (navGuide) {
    const dist = Math.round(Math.hypot(player.root.position.x - navGuide.x, player.root.position.z - navGuide.z));
    gpsActiveTextEl.textContent = `GPS Aktif: ${navGuide.label} (${dist} m)`;
    if (gpsCancelActiveBtn) gpsCancelActiveBtn.style.display = 'inline-flex';
  } else {
    gpsActiveTextEl.textContent = 'GPS Saat Ini: Tidak ada tujuan aktif';
    if (gpsCancelActiveBtn) gpsCancelActiveBtn.style.display = 'none';
  }

  gpsListEl.innerHTML = '';
  const px = player.root.position.x;
  const pz = player.root.position.z;

  GPS_ZONE_DESTINATIONS.forEach((zone) => {
    const sec = document.createElement('div');
    sec.className = 'jm-section';
    const head = document.createElement('div');
    head.className = 'jm-section-head';
    const title = document.createElement('div');
    title.className = 'jm-section-title';
    title.textContent = zone.zoneTitle;
    head.appendChild(title);
    sec.appendChild(head);

    zone.items.forEach((loc) => {
      const dist = Math.round(Math.hypot(px - loc.x, pz - loc.z));
      const row = document.createElement('div');
      row.className = 'menu-row';

      const info = document.createElement('div');
      info.className = 'menu-info';
      const nm = document.createElement('div');
      nm.className = 'menu-name';
      nm.textContent = `${loc.name} · ${dist} m`;
      const desc = document.createElement('div');
      desc.className = 'menu-desc';
      desc.textContent = loc.desc;
      info.append(nm, desc);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-primary';
      btn.textContent = 'Arahkan GPS';
      btn.addEventListener('click', () => {
        navGuide = {
          x: loc.x,
          z: loc.z,
          label: loc.name,
          colorHex: loc.colorHex || 0x38bdf8,
          arrivalText: `📍 Anda telah tiba di ${loc.name}!`
        };
        closeModal();
        showToast(`GPS diarahkan ke ${loc.name} (${dist} m)!`);
      });

      row.append(info, btn);
      sec.appendChild(row);
    });
    gpsListEl.appendChild(sec);
  });
}

function renderPublicInfoModal() {
  if (!publicInfoBodyEl) return;
  publicInfoBodyEl.innerHTML = '';

  const policyWrap = document.createElement('div');
  renderPublicCityPolicyBoard(policyWrap);
  publicInfoBodyEl.appendChild(policyWrap);

  const newsGroup = document.createElement('div');
  newsGroup.className = 'settings-group';
  newsGroup.style.marginTop = '12px';

  const newsTitle = document.createElement('div');
  newsTitle.className = 'settings-group-title';
  newsTitle.textContent = '📰 Berita Jurnalis & Pengumuman Terkini Kota Priangan Baru';
  newsGroup.appendChild(newsTitle);

  if (recentCityNewsFeed.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'menu-desc';
    empty.textContent = publicInfoBoardState.latestNews;
    newsGroup.appendChild(empty);
  } else {
    recentCityNewsFeed.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'menu-row';
      const info = document.createElement('div');
      info.className = 'menu-info';
      const nm = document.createElement('div');
      nm.className = 'menu-name';
      nm.textContent = item.author;
      const desc = document.createElement('div');
      desc.className = 'menu-desc';
      desc.textContent = item.text;
      info.append(nm, desc);
      row.appendChild(info);
      newsGroup.appendChild(row);
    });
  }
  publicInfoBodyEl.appendChild(newsGroup);
}


let activeModal = null; // null | 'cart' | 'inventory' | 'warung' | 'job_menu' | 'self_service' | 'atm' | 'police_rp' | 'job_center' | 'admin' | 'org' | 'balaikota' | 'invite' | 'tata_ruang' | 'plot' | 'angkot' | 'fashion_shop' | 'wardrobe' | 'settings'
let activeWardrobeLabel = 'Lemari Pakaian Rumah';
let activePlotContext = null;
let activeHalteId = null;
let activeSelfServiceKioskId = null;
let selectedJobMenuTargetUid = null;
let pendingIncomingOffer = null;
let currentOfferListeningUid = null;
let myOfferUnsub = null;
let currentUserJobListeningUid = null;
let myUserJobUnsub = null;
const processedOfferIds = new Set();
let isTataRuangMode = false;
let nearestInteractable = null;
let savedCamYawBeforePreview = null;
let savedCamPitchBeforePreview = null;

let fashionModalEl = null;
let fashionCloseBtn = null;
let fashionCashTextEl = null;
let fashionBankTextEl = null;
let fashionPreviewSummaryEl = null;
let fashionResetPreviewBtn = null;
let fashionTabRowEl = null;
let fashionColorTargetRowEl = null;
let fashionColorGridEl = null;
let fashionCatalogListEl = null;

let wardrobeModalEl = null;
let wardrobeCloseBtn = null;
let wardrobeLocationTextEl = null;
let wardrobeCountTextEl = null;
let wardrobePresetsRowEl = null;
let wardrobeTabRowEl = null;
let wardrobeColorTargetRowEl = null;
let wardrobeColorGridEl = null;
let wardrobeItemsListEl = null;

let kitchenModalEl = null;
let kitchenCloseBtn = null;
let kitchenSlotsTextEl = null;
let kitchenStaminaTextEl = null;
let kitchenRecipesListEl = null;

let stashModalEl = null;
let stashCloseBtn = null;
let stashInvCountTextEl = null;
let stashBoxCountTextEl = null;
let stashInvListEl = null;
let stashBoxListEl = null;

let paguyubanModalEl = null;
let paguyubanCloseBtn = null;
let pgySelfNameEl = null;
let pgyNearbyCountEl = null;
let pgyPublicRepEl = null;
let paguyubanModalBodyEl = null;

let blackmarketModalEl = null;
let blackmarketCloseBtn = null;
let bmCashTextEl = null;
let bmStreetRepTextEl = null;
let blackmarketListEl = null;

let fashionActiveTab = 'tops';
let fashionColorTarget = 'top';
let wardrobeActiveTab = 'tops';
let wardrobeColorTarget = 'top';
let fashionPreviewState = {
  gender: rpState.gender,
  hairStyle: rpState.hairStyle,
  outfitId: rpState.outfitId,
  bottomId: rpState.bottomId,
  topColor: rpState.topColor,
  bottomColor: rpState.bottomColor,
  hijabColor: rpState.hijabColor,
  hatType: rpState.hatType
};

let tataRuangModalEl = null;
let tataRuangCloseBtn = null;
let tataRuangBadgeEl = null;
let tataRuangBadgePanelBtn = null;
let trTreasuryTextEl = null;
let trBlocksTextEl = null;
let trModeStatusTextEl = null;
let trToggleModeBtn = null;
let trExpandHousingBtn = null;
let trTpHousingBtn = null;

let qbtnFullscreenEl = null;
let settingsModalEl = null;
let settingsCloseBtn = null;
let settingsFpsToggleBtn = null;
let settingsNametagToggleBtn = null;
let settingsFullscreenToggleBtn = null;
let settingsSensRangeEl = null;
let settingsSensValEl = null;
let settingsAccEmailEl = null;
let settingsAccUidEl = null;
let settingsAccRoleEl = null;
let settingsUnstuckBtn = null;
let settingsResignBtn = null;
let settingsLogoutBtn = null;
let settingsSaweriaCopyBtn = null;

let resignConfirmModalEl = null;
let resignConfirmMsgEl = null;
let resignConfirmBtn = null;
let resignCancelBtn = null;
let pendingResignCallback = null;

let plotModalEl = null;
let plotCloseBtn = null;
let plotTitleEl = null;
let plotDescEl = null;
let plotStatusTextEl = null;
let plotTreasuryTextEl = null;
let plotActionsListEl = null;

let angkotModalEl = null;
let angkotCloseBtn = null;
let angkotOriginTextEl = null;
let angkotFareCashTextEl = null;
let angkotRoutesListEl = null;

function canUseTataRuang() {
  return Boolean(
    isAdmin ||
    (rpState.orgId === 'bidang_tatakota' && rpState.rankLevel >= 1) ||
    (rpState.orgId === 'pemkot' && rpState.rankLevel === 3)
  );
}

function applyTataRuangUiState() {
  const allowed = canUseTataRuang();
  if (!allowed) isTataRuangMode = false;
  document.querySelectorAll('.tata-ruang-only-ui').forEach((el) => {
    el.classList.toggle('is-authorized', allowed);
  });
  if (tataRuangBadgeEl) tataRuangBadgeEl.classList.toggle('is-visible', hasEnteredGame && allowed && isTataRuangMode);
  if (qbtnTataRuangEl) qbtnTataRuangEl.classList.toggle('is-active', allowed && isTataRuangMode);
}

function openModal(type, extra = null) {
  if (type === 'admin' && !isAdmin) return;
  if (type === 'balaikota') {
    activeBalaikotaTab = canGovernCityPolicy() ? 'govern' : 'public';
  }
  const allowedWhileDowned = type === 'settings' || type === 'invite' || type === 'admin' || type === 'noticeboard' || (type === 'police_rp' && extra?.selfView);
  if (rpState.isDowned && !allowedWhileDowned) {
    showToast('Anda sedang pingsan! Tunggu pertolongan EMS atau tekan [R] untuk Respawn.', true);
    return;
  }
  if ((type === 'tata_ruang' || type === 'urban_plot') && !canUseTataRuang()) {
    showToast('Akses Tata Ruang khusus Pegawai Bidang Tata Kota, Wali Kota, atau Admin.', true);
    return;
  }
  const resolvedModal = type === 'urban_plot'
    ? 'plot'
    : (type === 'self_service_kiosk' ? 'self_service' : type);
  if (typeof closeHudMenuDrawer === 'function') closeHudMenuDrawer();
  if (typeof isPhoneOpen !== 'undefined' && isPhoneOpen) setPrianganPhoneOpen(false);
  if (typeof isWalkieOpen !== 'undefined' && isWalkieOpen) toggleWalkiePanel(false);
  activeModal = resolvedModal;
  isModalOpen = true;
  isUIBlocking = true;
  document.body.classList.add('has-active-modal');
  isTabOpen = false;
  if (playerListOverlayEl) playerListOverlayEl.classList.remove('is-open');
  resetCameraInputState({ restorePov: false });
  isPointerLocked = false;
  if (document.pointerLockElement && document.exitPointerLock) {
    try { document.exitPointerLock(); } catch {}
  }
  updateRpHud(true);

  if (resolvedModal === 'fashion_shop' || resolvedModal === 'wardrobe') {
    if (savedCamYawBeforePreview === null) {
      savedCamYawBeforePreview = cameraYaw;
      savedCamPitchBeforePreview = cameraPitch;
    }
    if (player && player.root) {
      cameraYaw = player.root.rotation.y + 0.22;
    }
    cameraPitch = 0.16;
  }

  if (resolvedModal === 'police_rp' && extra?.targetUid) {
    activePoliceTargetUid = extra.targetUid;
    renderPoliceRpModal();
  } else if (resolvedModal === 'cart') {
    renderShopMenu();
  } else if (resolvedModal === 'inventory') {
    renderInventoryModal();
  } else if (resolvedModal === 'warung') {
    renderWarungModal();
  } else if (resolvedModal === 'job_menu') {
    renderJobMenuModal();
  } else if (resolvedModal === 'self_service') {
    activeSelfServiceKioskId = extra?.kioskId || activeSelfServiceKioskId || 'dinkes';
    renderSelfServiceModal();
  } else if (resolvedModal === 'job_center') {
    renderJobCenter();
  } else if (resolvedModal === 'pengepul') {
    renderPengepulModal();
  } else if (resolvedModal === 'vehicle') {
    if (typeof setDealerModalMode === 'function') setDealerModalMode(extra?.mode || 'dealer');
    renderVehicleModal();
  } else if (resolvedModal === 'house') {
    houseConfirmSellId = null;
    renderHouseModal(extra?.houseId || null);
  } else if (resolvedModal === 'transfer') {
    if (extra?.mode === 'nearby' || extra?.mode === 'online') {
      activeTransferMode = extra.mode;
    } else {
      activeTransferMode = getNearbyPlayersForTransfer(4.0).length > 0 ? 'nearby' : 'online';
    }
    if (extra?.targetUid && extra.targetUid !== myPlayerId) {
      selectedTransferTargetUid = extra.targetUid;
      selectedTransferTargetName = extra.targetName || '';
    }
    renderTransferModal();
  } else if (resolvedModal === 'gps') {
    renderGpsModal();
  } else if (resolvedModal === 'public_info') {
    renderPublicInfoModal();
  } else if (resolvedModal === 'admin') {
    renderAdminPanel();
    if (typeof fetchAdminUsersDirectory === 'function') {
      fetchAdminUsersDirectory(true).then(() => {
        if (activeModal === 'admin') renderAdminPanel();
      });
    }
  } else if (resolvedModal === 'org') {
    renderOrgModal();
  } else if (resolvedModal === 'balaikota') {
    renderBalaiKotaModal();
  } else if (resolvedModal === 'tata_ruang') {
    renderTataRuangModal();
  } else if (resolvedModal === 'plot' && extra?.plotId) {
    activePlotContext = extra;
    renderPlotModal();
  } else if (resolvedModal === 'angkot' && extra?.halteId) {
    activeHalteId = extra.halteId;
    renderAngkotModal();
  } else if (resolvedModal === 'fashion_shop') {
    resetFashionPreviewToCurrent();
    renderFashionModal();
  } else if (resolvedModal === 'wardrobe') {
    activeWardrobeLabel = extra?.label || 'Lemari Pakaian Rumah';
    renderWardrobeModal();
  } else if (resolvedModal === 'kitchen') {
    renderKitchenModal();
  } else if (resolvedModal === 'stash') {
    renderStashModal();
  } else if (resolvedModal === 'paguyuban') {
    if (typeof renderPaguyubanModal === 'function') renderPaguyubanModal();
  } else if (resolvedModal === 'blackmarket') {
    if (typeof renderBlackMarketModal === 'function') renderBlackMarketModal();
  } else if (resolvedModal === 'noticeboard') {
    if (typeof mountNoticeboardModalDom === 'function') mountNoticeboardModalDom();
    if (extra?.focusComposer && isAdmin) {
      activeNoticeboardTab = 'compose';
    } else {
      activeNoticeboardTab = 'archive';
    }
    if (typeof renderNoticeboardModal === 'function') renderNoticeboardModal();
    if (extra?.focusComposer && isAdmin) {
      window.setTimeout(() => {
        if (activeModal !== 'noticeboard') return;
        const titleEl = document.getElementById('nb-title-input');
        const bodyEl = document.getElementById('nb-body-input');
        if (titleEl) titleEl.focus();
        else if (bodyEl) bodyEl.focus();
      }, 60);
    }
  } else if (resolvedModal === 'settings') {
    if (typeof renderSettingsModal === 'function') renderSettingsModal();
  }

  if (shopModalEl) shopModalEl.classList.toggle('is-open', resolvedModal === 'cart');
  if (inventoryModalEl) inventoryModalEl.classList.toggle('is-open', resolvedModal === 'inventory');
  if (warungModalEl) warungModalEl.classList.toggle('is-open', resolvedModal === 'warung');
  if (jobMenuModalEl) jobMenuModalEl.classList.toggle('is-open', resolvedModal === 'job_menu');
  if (selfServiceModalEl) selfServiceModalEl.classList.toggle('is-open', resolvedModal === 'self_service');
  if (atmModalEl) atmModalEl.classList.toggle('is-open', resolvedModal === 'atm');
  if (transferModalEl) transferModalEl.classList.toggle('is-open', resolvedModal === 'transfer');
  if (policeRpModalEl) policeRpModalEl.classList.toggle('is-open', resolvedModal === 'police_rp');
  if (jobCenterModalEl) jobCenterModalEl.classList.toggle('is-open', resolvedModal === 'job_center');
  if (pengepulModalEl) pengepulModalEl.classList.toggle('is-open', resolvedModal === 'pengepul');
  if (resolvedModal === 'vehicle' && typeof renderDealerModal === 'function') {
    if (typeof setDealerModalMode === 'function') setDealerModalMode(extra?.mode || 'dealer');
    renderDealerModal();
  }
  const dealerModalEl = document.getElementById('dealer-modal');
  if (dealerModalEl) {
    dealerModalEl.classList.toggle('is-open', resolvedModal === 'vehicle');
    if (vehicleModalEl) vehicleModalEl.classList.remove('is-open');
  } else if (vehicleModalEl) {
    vehicleModalEl.classList.toggle('is-open', resolvedModal === 'vehicle');
  }
  if (houseModalEl) houseModalEl.classList.toggle('is-open', resolvedModal === 'house');
  if (gpsModalEl) gpsModalEl.classList.toggle('is-open', resolvedModal === 'gps');
  if (publicInfoModalEl) publicInfoModalEl.classList.toggle('is-open', resolvedModal === 'public_info');
  if (adminModalEl) adminModalEl.classList.toggle('is-open', resolvedModal === 'admin');
  if (orgModalEl) orgModalEl.classList.toggle('is-open', resolvedModal === 'org');
  if (balaikotaModalEl) balaikotaModalEl.classList.toggle('is-open', resolvedModal === 'balaikota');
  if (inviteModalEl) inviteModalEl.classList.toggle('is-open', resolvedModal === 'invite');
  if (tataRuangModalEl) tataRuangModalEl.classList.toggle('is-open', resolvedModal === 'tata_ruang');
  if (plotModalEl) plotModalEl.classList.toggle('is-open', resolvedModal === 'plot');
  if (angkotModalEl) angkotModalEl.classList.toggle('is-open', resolvedModal === 'angkot');
  if (fashionModalEl) fashionModalEl.classList.toggle('is-open', resolvedModal === 'fashion_shop');
  if (wardrobeModalEl) wardrobeModalEl.classList.toggle('is-open', resolvedModal === 'wardrobe');
  if (kitchenModalEl) kitchenModalEl.classList.toggle('is-open', resolvedModal === 'kitchen');
  if (stashModalEl) stashModalEl.classList.toggle('is-open', resolvedModal === 'stash');
  if (paguyubanModalEl) paguyubanModalEl.classList.toggle('is-open', resolvedModal === 'paguyuban');
  if (blackmarketModalEl) blackmarketModalEl.classList.toggle('is-open', resolvedModal === 'blackmarket');
  if (typeof setNoticeboardModalVisible === 'function') {
    setNoticeboardModalVisible(resolvedModal === 'noticeboard');
  }
  if (settingsModalEl) settingsModalEl.classList.toggle('is-open', resolvedModal === 'settings');
  if (qbtnInventoryEl) qbtnInventoryEl.classList.toggle('is-active', resolvedModal === 'inventory');
  if (qbtnJobMenuEl) qbtnJobMenuEl.classList.toggle('is-active', resolvedModal === 'job_menu');
  if (qbtnVehicleEl) qbtnVehicleEl.classList.toggle('is-active', resolvedModal === 'vehicle');
  if (qbtnHouseEl) qbtnHouseEl.classList.toggle('is-active', resolvedModal === 'house');
  if (qbtnTransferEl) qbtnTransferEl.classList.toggle('is-active', resolvedModal === 'transfer');
  if (qbtnGpsEl) qbtnGpsEl.classList.toggle('is-active', resolvedModal === 'gps');
  if (qbtnSettingsEl) qbtnSettingsEl.classList.toggle('is-active', resolvedModal === 'settings');
  if (interactPromptEl) interactPromptEl.classList.remove('is-visible');
  if (pointerHintEl) pointerHintEl.classList.add('is-hidden');
  if (crosshairEl) crosshairEl.classList.remove('is-visible');
}

function closeModal() {
  if (!activeModal) {
    isModalOpen = false;
    isUIBlocking = false;
    if (typeof setNoticeboardModalVisible === 'function') {
      setNoticeboardModalVisible(false);
    }
    resetCameraInputState({ restorePov: false });
    return;
  }
  const closingModal = activeModal;
  activeModal = null;
  isModalOpen = false;
  isUIBlocking = false;
  lastModalClosedAtMs = performance.now();
  document.body.classList.remove('has-active-modal');
  if (typeof setNoticeboardModalVisible === 'function') {
    setNoticeboardModalVisible(false);
  }
  if (closingModal === 'noticeboard' && typeof resetNoticeboardForm === 'function') {
    resetNoticeboardForm();
  }
  // Lepas fokus dari input/textarea modal agar tombol keyboard (WASD/F/V) langsung aktif kembali
  const activeEl = document.activeElement;
  if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.tagName === 'SELECT') && typeof activeEl.blur === 'function') {
    try { activeEl.blur(); } catch {}
  }
  activePoliceTargetUid = null;
  activeWardrobeLabel = 'Lemari Pakaian Rumah';
  activePlotContext = null;
  activeHalteId = null;
  activeSelfServiceKioskId = null;
  houseConfirmSellId = null;
  if (closingModal === 'invite' && typeof pendingOrgInvite !== 'undefined') {
    pendingOrgInvite = null;
  }
  if (closingModal === 'fashion_shop' || closingModal === 'wardrobe') {
    if (player) updateCharacterAppearance(player, rpState);
    if (savedCamYawBeforePreview !== null) {
      cameraYaw = Number.isFinite(savedCamYawBeforePreview) ? savedCamYawBeforePreview : cameraYaw;
      cameraPitch = clampSafeCameraPitch(savedCamPitchBeforePreview);
      savedCamYawBeforePreview = null;
      savedCamPitchBeforePreview = null;
    }
  }
  resetCameraInputState({ restorePov: true });
  if (shopModalEl) shopModalEl.classList.remove('is-open');
  if (inventoryModalEl) inventoryModalEl.classList.remove('is-open');
  if (warungModalEl) warungModalEl.classList.remove('is-open');
  if (jobMenuModalEl) jobMenuModalEl.classList.remove('is-open');
  if (selfServiceModalEl) selfServiceModalEl.classList.remove('is-open');
  if (atmModalEl) atmModalEl.classList.remove('is-open');
  if (transferModalEl) transferModalEl.classList.remove('is-open');
  if (policeRpModalEl) policeRpModalEl.classList.remove('is-open');
  if (jobCenterModalEl) jobCenterModalEl.classList.remove('is-open');
  if (pengepulModalEl) pengepulModalEl.classList.remove('is-open');
  if (vehicleModalEl) vehicleModalEl.classList.remove('is-open');
  const dealerModalElClose = document.getElementById('dealer-modal');
  if (dealerModalElClose) dealerModalElClose.classList.remove('is-open');
  if (houseModalEl) houseModalEl.classList.remove('is-open');
  if (gpsModalEl) gpsModalEl.classList.remove('is-open');
  if (publicInfoModalEl) publicInfoModalEl.classList.remove('is-open');
  if (adminModalEl) adminModalEl.classList.remove('is-open');
  if (typeof closeAdminConfirmModal === 'function') closeAdminConfirmModal();
  if (orgModalEl) orgModalEl.classList.remove('is-open');
  if (balaikotaModalEl) balaikotaModalEl.classList.remove('is-open');
  if (inviteModalEl) inviteModalEl.classList.remove('is-open');
  if (tataRuangModalEl) tataRuangModalEl.classList.remove('is-open');
  if (plotModalEl) plotModalEl.classList.remove('is-open');
  if (angkotModalEl) angkotModalEl.classList.remove('is-open');
  if (fashionModalEl) fashionModalEl.classList.remove('is-open');
  if (wardrobeModalEl) wardrobeModalEl.classList.remove('is-open');
  if (kitchenModalEl) kitchenModalEl.classList.remove('is-open');
  if (stashModalEl) stashModalEl.classList.remove('is-open');
  if (paguyubanModalEl) paguyubanModalEl.classList.remove('is-open');
  if (blackmarketModalEl) blackmarketModalEl.classList.remove('is-open');
  if (settingsModalEl) settingsModalEl.classList.remove('is-open');
  if (qbtnInventoryEl) qbtnInventoryEl.classList.remove('is-active');
  if (qbtnJobMenuEl) qbtnJobMenuEl.classList.remove('is-active');
  if (qbtnVehicleEl) qbtnVehicleEl.classList.remove('is-active');
  if (qbtnHouseEl) qbtnHouseEl.classList.remove('is-active');
  if (qbtnTransferEl) qbtnTransferEl.classList.remove('is-active');
  if (qbtnGpsEl) qbtnGpsEl.classList.remove('is-active');
  if (qbtnSettingsEl) qbtnSettingsEl.classList.remove('is-active');
  if (pointerHintEl) pointerHintEl.classList.toggle('is-hidden', isMobileTouchMode || isPointerLocked || !hasEnteredGame || isChatOpen);
  if (crosshairEl) crosshairEl.classList.toggle('is-visible', !isMobileTouchMode && isPointerLocked && hasEnteredGame && !isChatOpen);
}

// =========================================================================
// 7A-BIS. SISTEM TATA RUANG DINAMIS, KAVLING BUILDER & HALTE ANGKOT
// =========================================================================
function getTataRuangBudgetOrgId() {
  return ORG_CONFIG[rpState.orgId] && rpState.orgId === 'bidang_tatakota' ? 'bidang_tatakota' : 'pemkot';
}

function renderTataRuangModal() {
  const tataOrg = getOrgData(getTataRuangBudgetOrgId());
  trTreasuryTextEl.textContent = formatRupiah(tataOrg.treasury);
  trBlocksTextEl.textContent = `${cityConfig.totalHousingBlocks} Blok Perumahan`;
  trModeStatusTextEl.textContent = isTataRuangMode
    ? 'Mode Tata Ruang: AKTIF (Marker Kavling Terlihat)'
    : 'Mode Tata Ruang: NONAKTIF';
  trToggleModeBtn.textContent = isTataRuangMode
    ? 'Nonaktifkan Mode Tata Ruang'
    : 'Aktifkan Mode Tata Ruang';
  trToggleModeBtn.className = isTataRuangMode ? 'btn-gold' : 'btn-primary';
}


function renderPlotModal() {
  if (!activePlotContext) return;
  const { plotId, label } = activePlotContext;
  const plotData = urbanPlotsMap.get(plotId) || null;
  const bType = plotData?.buildingType || null;
  const currentDef = bType ? PLOT_BUILDING_DEFS[bType] : null;
  const tataOrg = getOrgData(getTataRuangBudgetOrgId());

  plotTitleEl.textContent = `Tata Ruang · ${label}`;
  plotDescEl.textContent = 'Pilih tipe rumah warga, taman komplek, atau pos ronda untuk dibangun di kavling perumahan.';
  plotStatusTextEl.textContent = currentDef ? currentDef.name : 'Kavling Kosong';
  plotTreasuryTextEl.textContent = formatRupiah(tataOrg.treasury);

  plotActionsListEl.innerHTML = '';

  const choices = ['rumah_minimalis', 'rumah_besar', 'taman', 'pos_ronda'];

  choices.forEach((cid) => {
    const def = PLOT_BUILDING_DEFS[cid];
    const row = document.createElement('div');
    row.className = 'menu-row';
    const info = document.createElement('div');
    info.className = 'menu-info';
    const nm = document.createElement('div');
    nm.className = 'menu-name';
    nm.textContent = def.name;
    const ds = document.createElement('div');
    ds.className = 'menu-effect';
    ds.textContent = def.desc;
    info.appendChild(nm);
    info.appendChild(ds);

    const act = document.createElement('div');
    act.className = 'menu-action';
    const priceEl = document.createElement('span');
    priceEl.className = 'menu-price';
    priceEl.textContent = `Biaya ${formatRupiah(def.cost)}`;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = bType === cid ? 'btn-secondary' : 'btn-primary';
    btn.disabled = bType === cid;
    btn.textContent = bType === cid ? 'Terbangun' : 'Bangun';
    btn.addEventListener('click', () => buildOnActivePlot(cid));
    act.appendChild(priceEl);
    act.appendChild(btn);
    row.appendChild(info);
    row.appendChild(act);
    plotActionsListEl.appendChild(row);
  });

  if (bType) {
    const ctrlRow = document.createElement('div');
    ctrlRow.className = 'admin-btn-grid';
    ctrlRow.style.marginTop = '10px';
    const rotBtn = document.createElement('button');
    rotBtn.type = 'button';
    rotBtn.className = 'btn-gold';
    rotBtn.textContent = 'Putar Arah (+90°)';
    rotBtn.addEventListener('click', rotateActivePlot);

    const clrBtn = document.createElement('button');
    clrBtn.type = 'button';
    clrBtn.className = 'btn-danger';
    clrBtn.textContent = 'Kosongkan Kavling';
    clrBtn.addEventListener('click', clearActivePlot);

    ctrlRow.appendChild(rotBtn);
    ctrlRow.appendChild(clrBtn);
    plotActionsListEl.appendChild(ctrlRow);
  }
}


function renderAngkotModal() {
  const stops = getAllHalteStops();
  const origin = stops.find((s) => s.id === activeHalteId) || stops[0];
  angkotOriginTextEl.textContent = origin ? origin.name : 'Halte Priangan Baru';
  angkotFareCashTextEl.textContent = `${formatRupiah(ANGKOT_FARE)} · ${formatRupiah(rpState.cash)}`;
  angkotRoutesListEl.innerHTML = '';

  const px = player.root.position.x;
  const pz = player.root.position.z;

  stops.forEach((stop) => {
    const isHere = stop.id === activeHalteId;
    const distM = Math.round(Math.hypot(stop.x - px, stop.z - pz));
    const row = document.createElement('div');
    row.className = 'menu-row';
    const info = document.createElement('div');
    info.className = 'menu-info';
    const nm = document.createElement('div');
    nm.className = 'menu-name';
    nm.textContent = stop.name;
    const sub = document.createElement('div');
    sub.className = 'menu-effect';
    sub.textContent = isHere ? 'Lokasi Anda saat ini' : `${stop.subtitle} · Jarak ${distM} m`;
    info.appendChild(nm);
    info.appendChild(sub);

    const act = document.createElement('div');
    act.className = 'menu-action';
    const goBtn = document.createElement('button');
    goBtn.type = 'button';
    goBtn.className = isHere ? 'btn-secondary' : 'btn-success';
    goBtn.disabled = isHere;
    goBtn.textContent = isHere ? 'Di Sini' : `Naik (${formatRupiah(ANGKOT_FARE)})`;
    goBtn.addEventListener('click', () => {
      if (isHere) return;
      if (rpState.cash < ANGKOT_FARE) {
        showToast(`Uang tunai tidak cukup! Ongkos Angkot ${formatRupiah(ANGKOT_FARE)}.`, true);
        return;
      }
      rpState.cash -= ANGKOT_FARE;
      saveRpState();
      updateRpHud(true);
      addOrgTreasury('pemkot', Math.round(ANGKOT_FARE * 0.1));
      closeModal();
      teleportLocalPlayerTo(stop.x, stop.y, stop.z, `${stop.name} (Angkot -${formatRupiah(ANGKOT_FARE)})`);
    });
    act.appendChild(goBtn);
    row.appendChild(info);
    row.appendChild(act);
    angkotRoutesListEl.appendChild(row);
  });
}

function openTataRuangPanelOrToggle() {
  if (!canUseTataRuang()) {
    showToast('Mode Tata Ruang khusus Pegawai Bidang Tata Kota, Wali Kota, atau Admin.', true);
    return;
  }
  if (activeModal === 'tata_ruang') {
    closeModal();
  } else if (!activeModal) {
    openModal('tata_ruang');
  }
}

function resetFashionPreviewToCurrent() {
  const curApp = extractAppearanceFromEntity(rpState);
  fashionPreviewState = {
    appearance: { ...curApp },
    gender: curApp.gender,
    hairStyle: curApp.hairStyle,
    skinColor: (SKIN_TONE_MAP[curApp.skinTone] && SKIN_TONE_MAP[curApp.skinTone].hex) || rpState.skinColor,
    glassesType: curApp.glasses || 'none',
    bagType: rpState.bagType || 'none',
    outfitId: rpState.outfitId,
    bottomId: rpState.bottomId,
    topColor: rpState.topColor,
    bottomColor: rpState.bottomColor,
    hijabColor: rpState.hijabColor,
    hatType: rpState.hatType
  };
  updateCharacterAppearance(player, fashionPreviewState);
}


function getFashionItemName(list, id) {
  const found = list.find((it) => it.id === id);
  return found ? found.name : id;
}

function buildColorPaletteButtons(containerEl, selectedHex, onSelect) {
  containerEl.innerHTML = '';
  FABRIC_COLORS.forEach((c) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'fabric-swatch-btn' + (c.hex === selectedHex ? ' is-selected' : '');
    btn.style.backgroundColor = c.hex;
    btn.title = c.label;
    btn.setAttribute('aria-label', c.label);
    btn.addEventListener('click', () => onSelect(c.hex, c.label));
    containerEl.appendChild(btn);
  });
}

function syncLegacyAppearanceMirrors(stateObj) {
  if (!stateObj) return;
  const app = typeof normalizeAppearance === 'function'
    ? normalizeAppearance(stateObj.appearance || stateObj, stateObj)
    : (stateObj.appearance || {});
  stateObj.appearance = app;
  stateObj.gender = app.gender;
  stateObj.hairStyle = app.hairStyle;
  stateObj.glassesType = app.glasses;
  const skEntry = (typeof SKIN_TONE_MAP !== 'undefined' && SKIN_TONE_MAP[app.skinTone]) || null;
  if (skEntry) stateObj.skinColor = skEntry.hex;
  return app;
}

function applyEquippedFashionChoice(category, itemId, customColors = null) {
  if (category === 'tops') rpState.outfitId = itemId;
  else if (category === 'bottoms') rpState.bottomId = itemId;
  else if (category === 'hats') rpState.hatType = itemId;
  else if (category === 'hair') {
    rpState.appearance = normalizeAppearance({
      ...(rpState.appearance || {}),
      gender: rpState.gender,
      hairStyle: itemId
    }, rpState);
    syncLegacyAppearanceMirrors(rpState);
  }
  if (customColors) {
    if (customColors.topColor) rpState.topColor = customColors.topColor;
    if (customColors.bottomColor) rpState.bottomColor = customColors.bottomColor;
    if (customColors.hijabColor) rpState.hijabColor = customColors.hijabColor;
    if (customColors.hairColor) {
      rpState.appearance = normalizeAppearance({
        ...(rpState.appearance || {}),
        gender: rpState.gender,
        hairColor: customColors.hairColor
      }, rpState);
      syncLegacyAppearanceMirrors(rpState);
    }
  }
  rpState.shirtColor = rpState.topColor;
  updateCharacterAppearance(player, rpState);
  saveRpState(true);
  updateRpHud(true);
  syncLocalPlayer(performance.now(), true);
}

function purchaseFashionItem(category, item) {
  const owned = isOutfitOwned(category, item.id, rpState.ownedOutfits);
  if (owned) {
    applyEquippedFashionChoice(category, item.id, {
      topColor: fashionPreviewState.topColor,
      bottomColor: fashionPreviewState.bottomColor,
      hijabColor: fashionPreviewState.hijabColor
    });
    showToast(`${item.name} dikenakan!`);
    renderFashionModal();
    return;
  }
  if (!spendPlayerMoney(item.price)) {
    showToast(`Saldo Tunai + Bank tidak cukup! Butuh ${formatRupiah(item.price)}.`, true);
    return;
  }
  const prefix = category === 'tops' ? 'top:' : (category === 'bottoms' ? 'bot:' : 'hat:');
  const key = `${prefix}${item.id}`;
  if (!rpState.ownedOutfits.includes(key)) {
    rpState.ownedOutfits.push(key);
  }

  if (item.price > 0) {
    const pasarShare = Math.round(item.price * 0.8);
    const pemkotShare = Math.max(0, item.price - pasarShare);
    if (pasarShare > 0) addBusinessTreasury('pasar_baru', pasarShare);
    if (pemkotShare > 0) addOrgTreasury('pemkot', pemkotShare);
  }

  applyEquippedFashionChoice(category, item.id, {
    topColor: fashionPreviewState.topColor,
    bottomColor: fashionPreviewState.bottomColor,
    hijabColor: fashionPreviewState.hijabColor
  });
  showToast(`Berhasil membeli & memakai ${item.name} (${formatRupiah(item.price)})!`);
  renderFashionModal();
}

function renderFashionModal() {
  fashionCashTextEl.textContent = formatRupiah(rpState.cash);
  fashionBankTextEl.textContent = formatRupiah(rpState.bank);

  fashionTabRowEl.querySelectorAll('[data-fashion-tab]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.fashionTab === fashionActiveTab);
  });
  fashionColorTargetRowEl.querySelectorAll('[data-color-target]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.colorTarget === fashionColorTarget);
  });

  const activeTargetHex = fashionColorTarget === 'hijab'
    ? fashionPreviewState.hijabColor
    : (fashionColorTarget === 'bottom' ? fashionPreviewState.bottomColor : fashionPreviewState.topColor);

  buildColorPaletteButtons(fashionColorGridEl, activeTargetHex, (hex) => {
    if (fashionColorTarget === 'hijab') fashionPreviewState.hijabColor = hex;
    else if (fashionColorTarget === 'bottom') fashionPreviewState.bottomColor = hex;
    else fashionPreviewState.topColor = hex;
    updateCharacterAppearance(player, fashionPreviewState);
    renderFashionModal();
  });

  const topLabel = getFashionItemName(FASHION_TOPS, fashionPreviewState.outfitId);
  const botLabel = getFashionItemName(FASHION_BOTTOMS, fashionPreviewState.bottomId);
  const hatLabel = getFashionItemName(FASHION_HATS, fashionPreviewState.hatType);
  fashionPreviewSummaryEl.textContent = `Preview: ${topLabel} · ${botLabel} · ${hatLabel}`;

  fashionCatalogListEl.innerHTML = '';

  if (fashionActiveTab === 'hair') {
    HAIR_OPTIONS.forEach((opt) => {
      const activeApp = extractAppearanceFromEntity(rpState);
      const previewApp = extractAppearanceFromEntity(fashionPreviewState);
      const isEquipped = activeApp.hairStyle === opt.id;
      const isPreviewing = previewApp.hairStyle === opt.id;
      const row = document.createElement('div');
      row.className = 'menu-row';

      const info = document.createElement('div');
      info.className = 'menu-info';
      const title = document.createElement('div');
      title.className = 'menu-name';
      title.textContent = `${opt.name}${isEquipped ? ' (Dipakai)' : ''}`;
      const desc = document.createElement('div');
      desc.className = 'menu-effect';
      desc.textContent = `${opt.desc} (Unisex)`;
      info.append(title, desc);

      const action = document.createElement('div');
      action.className = 'menu-action';
      const previewBtn = document.createElement('button');
      previewBtn.type = 'button';
      previewBtn.className = 'btn-secondary';
      previewBtn.style.padding = '6px 10px';
      previewBtn.style.fontSize = '12px';
      previewBtn.textContent = isPreviewing ? 'Preview Aktif' : 'Coba';
      previewBtn.addEventListener('click', () => {
        fashionPreviewState.hairStyle = opt.id;
        fashionPreviewState.appearance = normalizeAppearance({
          ...(fashionPreviewState.appearance || activeApp),
          hairStyle: opt.id
        }, fashionPreviewState);
        updateCharacterAppearance(player, fashionPreviewState);
        renderFashionModal();
      });

      const applyBtn = document.createElement('button');
      applyBtn.type = 'button';
      applyBtn.className = 'btn-primary';
      applyBtn.textContent = isEquipped ? 'Terapkan' : 'Pakai Gratis';
      applyBtn.addEventListener('click', () => {
        fashionPreviewState.hairStyle = opt.id;
        fashionPreviewState.appearance = normalizeAppearance({
          ...(fashionPreviewState.appearance || activeApp),
          hairStyle: opt.id
        }, fashionPreviewState);
        applyEquippedFashionChoice('hair', opt.id);
        showToast(`Gaya rambut diubah ke ${opt.name}!`);
        renderFashionModal();
      });

      action.append(previewBtn, applyBtn);
      row.append(info, action);
      fashionCatalogListEl.appendChild(row);
    });
    return;
  }

  const list = fashionActiveTab === 'tops'
    ? FASHION_TOPS
    : (fashionActiveTab === 'bottoms'
      ? FASHION_BOTTOMS.filter((b) => !b.wardrobeOnly)
      : FASHION_HATS);

  list.forEach((item) => {
    const owned = isOutfitOwned(fashionActiveTab, item.id, rpState.ownedOutfits);
    const isEquipped = (
      (fashionActiveTab === 'tops' && rpState.outfitId === item.id) ||
      (fashionActiveTab === 'bottoms' && rpState.bottomId === item.id) ||
      (fashionActiveTab === 'hats' && rpState.hatType === item.id)
    );
    const isPreviewing = (
      (fashionActiveTab === 'tops' && fashionPreviewState.outfitId === item.id) ||
      (fashionActiveTab === 'bottoms' && fashionPreviewState.bottomId === item.id) ||
      (fashionActiveTab === 'hats' && fashionPreviewState.hatType === item.id)
    );

    const row = document.createElement('div');
    row.className = 'menu-row';

    const info = document.createElement('div');
    info.className = 'menu-info';
    const nameEl = document.createElement('div');
    nameEl.className = 'menu-name';
    nameEl.textContent = `${item.name}${isEquipped ? ' (Dipakai)' : (owned ? ' · Dimiliki' : '')}`;
    const effEl = document.createElement('div');
    effEl.className = 'menu-effect';
    effEl.textContent = item.desc;
    info.append(nameEl, effEl);

    const action = document.createElement('div');
    action.className = 'menu-action';
    const priceEl = document.createElement('span');
    priceEl.className = 'menu-price';
    priceEl.textContent = owned ? (item.price === 0 ? 'Gratis' : 'Dimiliki') : formatRupiah(item.price);

    const previewBtn = document.createElement('button');
    previewBtn.type = 'button';
    previewBtn.className = 'btn-secondary';
    previewBtn.style.padding = '6px 10px';
    previewBtn.style.fontSize = '12px';
    previewBtn.textContent = isPreviewing ? 'Preview' : 'Coba';
    previewBtn.addEventListener('click', () => {
      if (fashionActiveTab === 'tops') fashionPreviewState.outfitId = item.id;
      else if (fashionActiveTab === 'bottoms') fashionPreviewState.bottomId = item.id;
      else fashionPreviewState.hatType = item.id;
      updateCharacterAppearance(player, fashionPreviewState);
      renderFashionModal();
    });

    const buyBtn = document.createElement('button');
    buyBtn.type = 'button';
    buyBtn.className = owned ? 'btn-success' : 'btn-primary';
    buyBtn.textContent = owned ? (isEquipped ? 'Pakai & Warna' : 'Pakai') : 'Beli & Pakai';
    buyBtn.addEventListener('click', () => {
      if (fashionActiveTab === 'tops') fashionPreviewState.outfitId = item.id;
      else if (fashionActiveTab === 'bottoms') fashionPreviewState.bottomId = item.id;
      else fashionPreviewState.hatType = item.id;
      purchaseFashionItem(fashionActiveTab, item);
    });

    action.append(priceEl, previewBtn, buyBtn);
    row.append(info, action);
    fashionCatalogListEl.appendChild(row);
  });
}

function applyWardrobeOutfitPreset(slotIdx) {
  if (!checkActionCooldown('wardrobe_preset', 700)) return;
  rpState.outfitPresets = normalizeOutfitPresets(rpState.outfitPresets);
  const preset = rpState.outfitPresets[slotIdx];
  if (!preset) return;
  rpState.outfitId = isOutfitOwned('tops', preset.outfitId, rpState.ownedOutfits) ? preset.outfitId : 'kaos';
  rpState.bottomId = isOutfitOwned('bottoms', preset.bottomId, rpState.ownedOutfits) ? preset.bottomId : 'default';
  rpState.hatType = isOutfitOwned('hats', preset.hatType, rpState.ownedOutfits) ? preset.hatType : 'none';
  rpState.topColor = preset.topColor;
  rpState.shirtColor = preset.topColor;
  rpState.bottomColor = preset.bottomColor;
  rpState.hijabColor = preset.hijabColor;
  const normGlasses = preset.glassesType === 'casual' ? 'square_thin' : (preset.glassesType || 'none');
  rpState.glassesType = normGlasses;
  rpState.appearance = normalizeAppearance({
    ...(rpState.appearance || {}),
    gender: rpState.gender,
    glasses: normGlasses
  }, rpState);
  rpState.bagType = preset.bagType || 'none';
  updateCharacterAppearance(player, rpState);
  saveRpState(true);
  syncLocalPlayer(performance.now(), true);
  showToast(`👔 Preset Pakaian "${preset.label}" dipakai!`);
  renderWardrobeModal();
}

function saveCurrentToOutfitPreset(slotIdx) {
  if (!checkActionCooldown('wardrobe_preset', 700)) return;
  rpState.outfitPresets = normalizeOutfitPresets(rpState.outfitPresets);
  const def = OUTFIT_PRESETS_DEFAULT[slotIdx] || { label: `Preset ${slotIdx + 1}` };
  rpState.outfitPresets[slotIdx] = {
    slot: slotIdx,
    label: def.label,
    saved: true,
    outfitId: rpState.outfitId,
    bottomId: rpState.bottomId,
    hatType: rpState.hatType,
    topColor: rpState.topColor,
    bottomColor: rpState.bottomColor,
    hijabColor: rpState.hijabColor,
    glassesType: rpState.glassesType || 'none',
    bagType: rpState.bagType || 'none'
  };
  saveRpState(true);
  showToast(`💾 Gaya saat ini disimpan ke Preset "${def.label}"!`);
  renderWardrobeModal();
}

function renderWardrobeModal() {
  wardrobeLocationTextEl.textContent = activeWardrobeLabel || 'Lemari Pakaian Rumah';
  const ownedCount = rpState.ownedOutfits.filter((k) => k !== 'top:kaos' && k !== 'bot:default' && k !== 'hat:none').length;
  wardrobeCountTextEl.textContent = `${ownedCount} Koleksi Dibeli`;

  if (wardrobePresetsRowEl) {
    rpState.outfitPresets = normalizeOutfitPresets(rpState.outfitPresets);
    wardrobePresetsRowEl.innerHTML = '';
    rpState.outfitPresets.forEach((p, idx) => {
      const card = document.createElement('div');
      card.className = 'preset-slot-card';
      const title = document.createElement('div');
      title.className = 'preset-slot-title';
      title.textContent = `Slot ${idx + 1}: ${p.label}`;
      const meta = document.createElement('div');
      meta.className = 'preset-slot-meta';
      meta.textContent = p.saved ? `Tersimpan (${p.outfitId})` : `Bawaan (${p.outfitId})`;
      const btns = document.createElement('div');
      btns.className = 'preset-slot-btns';
      const useBtn = document.createElement('button');
      useBtn.type = 'button';
      useBtn.className = 'btn-primary';
      useBtn.textContent = 'Pakai';
      useBtn.addEventListener('click', () => applyWardrobeOutfitPreset(idx));
      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'btn-secondary';
      saveBtn.textContent = 'Simpan';
      saveBtn.addEventListener('click', () => saveCurrentToOutfitPreset(idx));
      btns.append(useBtn, saveBtn);
      card.append(title, meta, btns);
      wardrobePresetsRowEl.appendChild(card);
    });
  }

  wardrobeTabRowEl.querySelectorAll('[data-wardrobe-tab]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.wardrobeTab === wardrobeActiveTab);
  });
  wardrobeColorTargetRowEl.querySelectorAll('[data-color-target]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.colorTarget === wardrobeColorTarget);
  });

  const currentApp = syncLegacyAppearanceMirrors(rpState);

  const activeTargetHex = wardrobeColorTarget === 'skin'
    ? ((SKIN_TONE_MAP[currentApp.skinTone] && SKIN_TONE_MAP[currentApp.skinTone].hex) || rpState.skinColor)
    : wardrobeColorTarget === 'hair'
    ? ((HAIR_COLOR_MAP[currentApp.hairColor] && HAIR_COLOR_MAP[currentApp.hairColor].hex) || '#1a1716')
    : wardrobeColorTarget === 'hijab'
    ? rpState.hijabColor
    : (wardrobeColorTarget === 'bottom' ? rpState.bottomColor : rpState.topColor);

  const applyWardrobeAppPatch = (patch, toastMsg) => {
    rpState.appearance = normalizeAppearance({ ...currentApp, ...patch }, rpState);
    syncLegacyAppearanceMirrors(rpState);
    updateCharacterAppearance(player, rpState);
    saveRpState(true);
    syncLocalPlayer(performance.now(), true);
    if (toastMsg) showToast(toastMsg);
    renderWardrobeModal();
  };

  if (wardrobeColorTarget === 'skin') {
    wardrobeColorGridEl.innerHTML = '';
    SKIN_TONES.forEach((tone) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fabric-swatch-btn' + (currentApp.skinTone === tone.id ? ' is-selected' : '');
      btn.style.backgroundColor = tone.hex;
      btn.title = tone.label;
      btn.setAttribute('aria-label', tone.label);
      btn.addEventListener('click', () => {
        applyWardrobeAppPatch({ skinTone: tone.id }, `Warna kulit diganti ke ${tone.label}.`);
      });
      wardrobeColorGridEl.appendChild(btn);
    });
  } else if (wardrobeColorTarget === 'hair') {
    wardrobeColorGridEl.innerHTML = '';
    HAIR_COLORS.forEach((hc) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fabric-swatch-btn' + (currentApp.hairColor === hc.id ? ' is-selected' : '');
      btn.style.backgroundColor = hc.hex;
      btn.title = hc.label;
      btn.setAttribute('aria-label', hc.label);
      btn.addEventListener('click', () => {
        applyWardrobeAppPatch({ hairColor: hc.id }, `Warna rambut diganti ke ${hc.label}.`);
      });
      wardrobeColorGridEl.appendChild(btn);
    });
  } else {
    buildColorPaletteButtons(wardrobeColorGridEl, activeTargetHex, (hex, label) => {
      if (wardrobeColorTarget === 'hijab') rpState.hijabColor = hex;
      else if (wardrobeColorTarget === 'bottom') rpState.bottomColor = hex;
      else rpState.topColor = hex;
      rpState.shirtColor = rpState.topColor;
      updateCharacterAppearance(player, rpState);
      saveRpState(true);
      syncLocalPlayer(performance.now(), true);
      showToast(`Warna ${wardrobeColorTarget === 'bottom' ? 'Bawahan' : 'Baju'} diganti ke ${label}.`);
      renderWardrobeModal();
    });
  }

  wardrobeItemsListEl.innerHTML = '';

  if (wardrobeActiveTab === 'face') {
    const preset = FACE_PRESETS[currentApp.gender] || FACE_PRESETS.male;

    // Header preview wajah 2D + tombol Acak Wajah
    const previewWrap = document.createElement('div');
    previewWrap.className = 'face-preview-header';
    const previewCanvas = document.createElement('canvas');
    previewCanvas.width = 256;
    previewCanvas.height = 256;
    previewCanvas.className = 'face-preview-canvas';
    previewCanvas.dataset.previewBg = '1';
    if (typeof window.Priangan?.drawFaceCanvas === 'function') {
      window.Priangan.drawFaceCanvas(previewCanvas, currentApp);
    }
    const meta = document.createElement('div');
    meta.className = 'face-preview-meta';
    const pTitle = document.createElement('div');
    pTitle.className = 'face-preview-title';
    pTitle.textContent = currentApp.gender === 'female' ? 'Wajah Perempuan' : 'Wajah Laki-laki';
    const pSub = document.createElement('div');
    pSub.className = 'face-preview-sub';
    const skLabel = (SKIN_TONE_MAP[currentApp.skinTone] && SKIN_TONE_MAP[currentApp.skinTone].label) || '';
    const hsObj = HEAD_SHAPES.find((s) => s.id === currentApp.headShape);
    pSub.textContent = `${skLabel} · ${hsObj ? hsObj.label : 'Oval'}`;
    const randBtn = document.createElement('button');
    randBtn.type = 'button';
    randBtn.className = 'btn-secondary randomize-btn';
    randBtn.textContent = '🎲 Acak Wajah';
    randBtn.addEventListener('click', () => {
      const nextRand = generateRandomAppearance(currentApp.gender, false, currentApp);
      applyWardrobeAppPatch(nextRand, '🎲 Wajah & gaya rambut diacak!');
    });
    meta.append(pTitle, pSub, randBtn);
    previewWrap.append(previewCanvas, meta);
    wardrobeItemsListEl.appendChild(previewWrap);

    const makeSection = (labelText) => {
      const sec = document.createElement('div');
      sec.className = 'wardrobe-face-section';
      const lbl = document.createElement('div');
      lbl.className = 'wardrobe-face-label';
      lbl.textContent = labelText;
      sec.appendChild(lbl);
      return sec;
    };

    // Gender (reset fitur wajah ke 0, pertahankan rambut/warna rambut/kulit/bentuk kepala/kacamata)
    const gSec = makeSection('Gender & Proporsi Tubuh');
    const gGrid = document.createElement('div');
    gGrid.className = 'gender-grid';
    [['male', 'Laki-laki'], ['female', 'Perempuan']].forEach(([gid, glabel]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'choice-pill-btn' + (currentApp.gender === gid ? ' is-selected' : '');
      b.textContent = glabel;
      b.addEventListener('click', () => {
        if (currentApp.gender === gid) return;
        applyWardrobeAppPatch({
          gender: gid,
          eyeStyle: 0,
          browStyle: 0,
          mouthStyle: 0,
          facialHair: 'none'
        }, `Gender diubah ke ${glabel}. Rambut & warna tetap dipertahankan.`);
      });
      gGrid.appendChild(b);
    });
    gSec.appendChild(gGrid);
    wardrobeItemsListEl.appendChild(gSec);

    // Warna Kulit (8 Nusantara)
    const skSec = makeSection('Warna Kulit (8 Pilihan Nusantara)');
    const skGrid = document.createElement('div');
    skGrid.className = 'fabric-palette-grid swatch-grid-8';
    SKIN_TONES.forEach((tone) => {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'fabric-swatch-btn' + (currentApp.skinTone === tone.id ? ' is-selected' : '');
      sw.style.backgroundColor = tone.hex;
      sw.title = tone.label;
      sw.addEventListener('click', () => applyWardrobeAppPatch({ skinTone: tone.id }));
      skGrid.appendChild(sw);
    });
    skSec.appendChild(skGrid);
    wardrobeItemsListEl.appendChild(skSec);

    // Bentuk Kepala (5)
    const hsSec = makeSection('Bentuk Kepala (5 Pilihan)');
    const hsRow = document.createElement('div');
    hsRow.className = 'choice-pill-row appearance-grid-compact';
    HEAD_SHAPES.forEach((s) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'choice-pill-btn' + (currentApp.headShape === s.id ? ' is-selected' : '');
      b.textContent = s.label;
      b.addEventListener('click', () => applyWardrobeAppPatch({ headShape: s.id }));
      hsRow.appendChild(b);
    });
    hsSec.appendChild(hsRow);
    wardrobeItemsListEl.appendChild(hsSec);

    // Mata, Alis, Mulut sesuai Gender
    const featSec = makeSection('Fitur Wajah (Sesuai Gender)');
    const pair = document.createElement('div');
    pair.className = 'appearance-select-pair';
    const buildSel = (items, currentVal, onChange) => {
      const sel = document.createElement('select');
      sel.className = 'appearance-select';
      items.forEach((it) => {
        const opt = document.createElement('option');
        opt.value = String(it.id);
        opt.textContent = it.label;
        if (String(it.id) === String(currentVal)) opt.selected = true;
        sel.appendChild(opt);
      });
      sel.addEventListener('change', () => onChange(Number(sel.value)));
      return sel;
    };
    const eyeBox = document.createElement('div');
    eyeBox.className = 'login-field';
    const eyeLbl = document.createElement('span');
    eyeLbl.className = 'login-label';
    eyeLbl.textContent = 'Gaya Mata (8)';
    eyeBox.append(eyeLbl, buildSel(preset.eyeStyle, currentApp.eyeStyle, (v) => applyWardrobeAppPatch({ eyeStyle: v })));
    const browBox = document.createElement('div');
    browBox.className = 'login-field';
    const browLbl = document.createElement('span');
    browLbl.className = 'login-label';
    browLbl.textContent = 'Gaya Alis (6)';
    browBox.append(browLbl, buildSel(preset.browStyle, currentApp.browStyle, (v) => applyWardrobeAppPatch({ browStyle: v })));
    pair.append(eyeBox, browBox);

    const pair2 = document.createElement('div');
    pair2.className = 'appearance-select-pair';
    const mouthBox = document.createElement('div');
    mouthBox.className = 'login-field';
    const mouthLbl = document.createElement('span');
    mouthLbl.className = 'login-label';
    mouthLbl.textContent = 'Mulut / Bibir (8)';
    mouthBox.append(mouthLbl, buildSel(preset.mouthStyle, currentApp.mouthStyle, (v) => applyWardrobeAppPatch({ mouthStyle: v })));
    const ecBox = document.createElement('div');
    ecBox.className = 'login-field';
    const ecLbl = document.createElement('span');
    ecLbl.className = 'login-label';
    ecLbl.textContent = 'Warna Mata (5)';
    const ecGrid = document.createElement('div');
    ecGrid.className = 'fabric-palette-grid swatch-grid-5';
    EYE_COLORS.forEach((ec) => {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'fabric-swatch-btn' + (currentApp.eyeColor === ec.id ? ' is-selected' : '');
      sw.style.backgroundColor = ec.hex;
      sw.title = ec.label;
      sw.addEventListener('click', () => applyWardrobeAppPatch({ eyeColor: ec.id }));
      ecGrid.appendChild(sw);
    });
    ecBox.append(ecLbl, ecGrid);
    pair2.append(mouthBox, ecBox);
    featSec.append(pair, pair2);
    wardrobeItemsListEl.appendChild(featSec);

    // Kumis / Jenggot (khusus Laki-laki)
    if (currentApp.gender === 'male') {
      const fhSec = makeSection('Kumis / Jenggot / Brewok');
      const fhRow = document.createElement('div');
      fhRow.className = 'choice-pill-row appearance-grid-compact';
      preset.facialHair.forEach((fh) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'choice-pill-btn' + (currentApp.facialHair === fh.id ? ' is-selected' : '');
        b.textContent = fh.label;
        b.addEventListener('click', () => applyWardrobeAppPatch({ facialHair: fh.id }));
        fhRow.appendChild(b);
      });
      fhSec.appendChild(fhRow);
      wardrobeItemsListEl.appendChild(fhSec);
    }
    return;
  }

  if (wardrobeActiveTab === 'accessories') {
    const makeAccHeader = (txt) => {
      const h = document.createElement('div');
      h.className = 'job-banner-note';
      h.textContent = txt;
      return h;
    };
    wardrobeItemsListEl.appendChild(makeAccHeader('👓 Kacamata Karakter — 5 Pilihan (Gratis di Lemari)'));
    GLASSES_OPTIONS.forEach((opt) => {
      const isEquipped = currentApp.glasses === opt.id;
      const row = document.createElement('div');
      row.className = 'menu-row';
      const info = document.createElement('div');
      info.className = 'menu-info';
      const nm = document.createElement('div');
      nm.className = 'menu-name';
      nm.textContent = `${opt.name}${isEquipped ? ' (Dipakai)' : ''}`;
      const ds = document.createElement('div');
      ds.className = 'menu-effect';
      ds.textContent = opt.desc;
      info.append(nm, ds);
      const action = document.createElement('div');
      action.className = 'menu-action';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = isEquipped ? 'btn-secondary' : 'btn-primary';
      btn.disabled = isEquipped;
      btn.textContent = isEquipped ? 'Aktif' : 'Pakai';
      btn.addEventListener('click', () => {
        applyWardrobeAppPatch({ glasses: opt.id }, `Aksesori ${opt.name} diterapkan.`);
      });
      action.appendChild(btn);
      row.append(info, action);
      wardrobeItemsListEl.appendChild(row);
    });

    wardrobeItemsListEl.appendChild(makeAccHeader('🎒 Tas Selempang Harian'));
    BAG_OPTIONS.forEach((opt) => {
      const isEquipped = (rpState.bagType || 'none') === opt.id;
      const row = document.createElement('div');
      row.className = 'menu-row';
      const info = document.createElement('div');
      info.className = 'menu-info';
      const nm = document.createElement('div');
      nm.className = 'menu-name';
      nm.textContent = `${opt.name}${isEquipped ? ' (Dipakai)' : ''}`;
      const ds = document.createElement('div');
      ds.className = 'menu-effect';
      ds.textContent = opt.desc;
      info.append(nm, ds);
      const action = document.createElement('div');
      action.className = 'menu-action';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = isEquipped ? 'btn-secondary' : 'btn-primary';
      btn.disabled = isEquipped;
      btn.textContent = isEquipped ? 'Aktif' : 'Pakai';
      btn.addEventListener('click', () => {
        rpState.bagType = opt.id;
        updateCharacterAppearance(player, rpState);
        saveRpState(true);
        syncLocalPlayer(performance.now(), true);
        showToast(`${opt.name} diterapkan.`);
        renderWardrobeModal();
      });
      action.appendChild(btn);
      row.append(info, action);
      wardrobeItemsListEl.appendChild(row);
    });
    return;
  }

  if (wardrobeActiveTab === 'hair') {
    const hcSec = document.createElement('div');
    hcSec.className = 'wardrobe-face-section';
    const hcLbl = document.createElement('div');
    hcLbl.className = 'wardrobe-face-label';
    hcLbl.textContent = 'Warna Rambut (10 Pilihan)';
    const hcGrid = document.createElement('div');
    hcGrid.className = 'fabric-palette-grid swatch-grid-5';
    HAIR_COLORS.forEach((hc) => {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'fabric-swatch-btn' + (currentApp.hairColor === hc.id ? ' is-selected' : '');
      sw.style.backgroundColor = hc.hex;
      sw.title = hc.label;
      sw.addEventListener('click', () => applyWardrobeAppPatch({ hairColor: hc.id }, `Warna rambut: ${hc.label}`));
      hcGrid.appendChild(sw);
    });
    hcSec.append(hcLbl, hcGrid);
    wardrobeItemsListEl.appendChild(hcSec);

    HAIR_OPTIONS.forEach((opt) => {
      const isEquipped = currentApp.hairStyle === opt.id;
      const row = document.createElement('div');
      row.className = 'menu-row';
      const info = document.createElement('div');
      info.className = 'menu-info';
      const nameEl = document.createElement('div');
      nameEl.className = 'menu-name';
      nameEl.textContent = `${opt.name}${isEquipped ? ' (Dipakai)' : ''}`;
      const descEl = document.createElement('div');
      descEl.className = 'menu-effect';
      descEl.textContent = `${opt.desc} (Unisex)`;
      info.append(nameEl, descEl);

      const action = document.createElement('div');
      action.className = 'menu-action';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = isEquipped ? 'btn-secondary' : 'btn-primary';
      btn.disabled = isEquipped;
      btn.textContent = isEquipped ? 'Aktif' : 'Pakai';
      btn.addEventListener('click', () => {
        applyWardrobeAppPatch({ hairStyle: opt.id }, `Gaya rambut diganti ke ${opt.name}.`);
      });
      action.appendChild(btn);
      row.append(info, action);
      wardrobeItemsListEl.appendChild(row);
    });
    return;
  }

  const sourceList = wardrobeActiveTab === 'tops'
    ? FASHION_TOPS
    : (wardrobeActiveTab === 'bottoms' ? FASHION_BOTTOMS : FASHION_HATS);
  const ownedList = sourceList.filter((it) => isOutfitOwned(wardrobeActiveTab, it.id, rpState.ownedOutfits));

  ownedList.forEach((item) => {
    const isEquipped = (
      (wardrobeActiveTab === 'tops' && rpState.outfitId === item.id) ||
      (wardrobeActiveTab === 'bottoms' && rpState.bottomId === item.id) ||
      (wardrobeActiveTab === 'hats' && rpState.hatType === item.id)
    );
    const row = document.createElement('div');
    row.className = 'menu-row';
    const info = document.createElement('div');
    info.className = 'menu-info';
    const nameEl = document.createElement('div');
    nameEl.className = 'menu-name';
    nameEl.textContent = `${item.name}${isEquipped ? ' (Dipakai)' : ''}`;
    const descEl = document.createElement('div');
    descEl.className = 'menu-effect';
    descEl.textContent = item.desc;
    info.append(nameEl, descEl);

    const action = document.createElement('div');
    action.className = 'menu-action';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = isEquipped ? 'btn-secondary' : 'btn-primary';
    btn.disabled = isEquipped;
    btn.textContent = isEquipped ? 'Dipakai' : 'Pakai Gratis';
    btn.addEventListener('click', () => {
      applyEquippedFashionChoice(wardrobeActiveTab, item.id);
      showToast(`${item.name} dikenakan dari lemari.`);
      renderWardrobeModal();
    });
    action.appendChild(btn);
    row.append(info, action);
    wardrobeItemsListEl.appendChild(row);
  });

  if (ownedList.length < sourceList.length) {
    const hint = document.createElement('div');
    hint.className = 'job-banner-note';
    hint.textContent = 'Ingin koleksi baru? Kunjungi Distro PASAR BARU FASHION untuk membeli baju, celana, rok, atau helm.';
    wardrobeItemsListEl.appendChild(hint);
  }
}

function renderKitchenModal() {
  if (!kitchenModalEl || !kitchenRecipesListEl) return;
  rpState.inventory = normalizeInventoryArray(rpState.inventory);
  if (kitchenSlotsTextEl) kitchenSlotsTextEl.textContent = `${rpState.inventory.length} / ${MAX_INVENTORY_SLOTS} Slot`;
  if (kitchenStaminaTextEl) kitchenStaminaTextEl.textContent = `${Math.round(rpState.stamina ?? 100)}%`;
  kitchenRecipesListEl.innerHTML = '';

  const tip = document.createElement('div');
  tip.className = 'job-banner-note';
  tip.textContent = '💡 Beli bahan mentah (Beras & Lauk, Biji Kopi Mentah, Susu Segar, Gula Aren) di Warung Mbah Priangan, atau gunakan ikan hasil memancing!';
  kitchenRecipesListEl.appendChild(tip);

  COOKING_RECIPES.forEach((recipe) => {
    const missingList = [];
    const reqLabels = recipe.ingredients.map((req) => {
      const itemDef = INVENTORY_ITEM_MAP.get(req.id);
      const ownedQty = rpState.inventory.find((x) => x.id === req.id)?.qty || 0;
      if (ownedQty < req.qty) missingList.push(itemDef?.name || req.id);
      return `${itemDef?.icon || '📦'} ${itemDef?.name || req.id} (${ownedQty}/${req.qty})`;
    });
    const canCook = missingList.length === 0;

    const row = document.createElement('div');
    row.className = 'menu-row';
    const info = document.createElement('div');
    info.className = 'menu-info';
    const nm = document.createElement('div');
    nm.className = 'menu-name';
    nm.textContent = `${recipe.icon} ${recipe.name}`;
    const eff = document.createElement('div');
    eff.className = 'menu-effect';
    eff.textContent = `${recipe.desc} · Bahan: ${reqLabels.join(', ')}`;
    info.append(nm, eff);

    const action = document.createElement('div');
    action.className = 'menu-action';
    const cookBtn = document.createElement('button');
    cookBtn.type = 'button';
    cookBtn.className = canCook ? 'btn-primary' : 'btn-secondary';
    cookBtn.disabled = !canCook;
    cookBtn.textContent = canCook ? 'Masak Sekarang' : 'Bahan Kurang';
    cookBtn.addEventListener('click', () => {
      if (!checkActionCooldown('cook_kitchen', 1200)) return;
      rpState.inventory = normalizeInventoryArray(rpState.inventory);
      for (const req of recipe.ingredients) {
        const owned = rpState.inventory.find((x) => x.id === req.id)?.qty || 0;
        if (owned < req.qty) {
          showToast('Bahan masakan di Tas [B] belum lengkap.', true);
          renderKitchenModal();
          return;
        }
      }
      const resultDef = INVENTORY_ITEM_MAP.get(recipe.resultId);
      if (!resultDef) return;
      const alreadyHasResult = rpState.inventory.some((x) => x.id === resultDef.id);
      const willFreeAnySlot = recipe.ingredients.some((req) => {
        const owned = rpState.inventory.find((x) => x.id === req.id)?.qty || 0;
        return owned === req.qty;
      });
      if (!alreadyHasResult && !willFreeAnySlot && rpState.inventory.length >= MAX_INVENTORY_SLOTS) {
        showToast(`Tas [B] penuh! Simpan barang ke Brankas Rumah terlebih dahulu.`, true);
        return;
      }
      recipe.ingredients.forEach((req) => removeItemFromInventory(req.id, req.qty));
      addItemToInventory(resultDef.id, resultDef.name, resultDef.icon, resultDef.category, 1);
      saveRpState(true);
      updateRpHud(true);
      if (typeof playSfxChime === 'function') playSfxChime('cook');
      showToast(`🍳 Berhasil memasak +1 ${resultDef.icon} ${resultDef.name}!`);
      renderKitchenModal();
    });
    action.appendChild(cookBtn);
    row.append(info, action);
    kitchenRecipesListEl.appendChild(row);
  });
}

function moveItemBetweenInventoryAndStash(direction, itemId, qtyMode = 1) {
  if (!checkActionCooldown('stash_move', 350, true)) return;
  rpState.inventory = normalizeInventoryArray(rpState.inventory);
  rpState.houseStash = normalizeInventoryArray(rpState.houseStash, MAX_STASH_SLOTS);
  const sourceArr = direction === 'to_stash' ? rpState.inventory : rpState.houseStash;
  const targetArr = direction === 'to_stash' ? rpState.houseStash : rpState.inventory;
  const targetMax = direction === 'to_stash' ? MAX_STASH_SLOTS : MAX_INVENTORY_SLOTS;

  const srcItem = sourceArr.find((it) => it.id === itemId);
  if (!srcItem || srcItem.qty <= 0) return;
  const moveQty = qtyMode === 'all' ? srcItem.qty : Math.min(srcItem.qty, Math.max(1, Number(qtyMode) || 1));

  const targetExisting = targetArr.find((it) => it.id === itemId);
  if (!targetExisting && targetArr.length >= targetMax) {
    showToast(
      direction === 'to_stash'
        ? `Brankas Rumah penuh (maksimal ${MAX_STASH_SLOTS} slot)!`
        : `Tas Warga penuh (maksimal ${MAX_INVENTORY_SLOTS} slot)!`,
      true
    );
    return;
  }

  if (targetExisting) {
    targetExisting.qty = Math.min(999, targetExisting.qty + moveQty);
  } else {
    targetArr.push({
      id: srcItem.id,
      name: srcItem.name,
      icon: srcItem.icon,
      category: srcItem.category,
      qty: moveQty
    });
  }

  srcItem.qty -= moveQty;
  if (srcItem.qty <= 0) {
    const idx = sourceArr.findIndex((it) => it.id === itemId);
    if (idx !== -1) sourceArr.splice(idx, 1);
  }

  saveRpState(true);
  updateRpHud(true);
  renderStashModal();
}

function renderStashModal() {
  if (!stashModalEl || !stashInvListEl || !stashBoxListEl) return;
  rpState.inventory = normalizeInventoryArray(rpState.inventory);
  rpState.houseStash = normalizeInventoryArray(rpState.houseStash, MAX_STASH_SLOTS);
  if (stashInvCountTextEl) stashInvCountTextEl.textContent = `${rpState.inventory.length} / ${MAX_INVENTORY_SLOTS} Slot`;
  if (stashBoxCountTextEl) stashBoxCountTextEl.textContent = `${rpState.houseStash.length} / ${MAX_STASH_SLOTS} Slot`;

  const fillSideList = (container, list, direction) => {
    container.innerHTML = '';
    if (list.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'job-banner-note';
      empty.textContent = direction === 'to_stash' ? 'Tas Warga kosong.' : 'Brankas penyimpanan rumah masih kosong.';
      container.appendChild(empty);
      return;
    }
    list.forEach((entry) => {
      const row = document.createElement('div');
      row.className = 'menu-row';
      const info = document.createElement('div');
      info.className = 'menu-info';
      const nm = document.createElement('div');
      nm.className = 'menu-name';
      nm.textContent = `${entry.icon} ${entry.name} (x${entry.qty})`;
      const ds = document.createElement('div');
      ds.className = 'menu-effect';
      ds.textContent = entry.category || 'Umum';
      info.append(nm, ds);

      const action = document.createElement('div');
      action.className = 'menu-action';
      const btn1 = document.createElement('button');
      btn1.type = 'button';
      btn1.className = 'btn-primary';
      btn1.textContent = direction === 'to_stash' ? 'Simpan 1' : 'Ambil 1';
      btn1.addEventListener('click', () => moveItemBetweenInventoryAndStash(direction, entry.id, 1));
      action.appendChild(btn1);
      if (entry.qty > 1) {
        const btnAll = document.createElement('button');
        btnAll.type = 'button';
        btnAll.className = 'btn-secondary';
        btnAll.textContent = 'Semua';
        btnAll.addEventListener('click', () => moveItemBetweenInventoryAndStash(direction, entry.id, 'all'));
        action.appendChild(btnAll);
      }
      row.append(info, action);
      container.appendChild(row);
    });
  };

  fillSideList(stashInvListEl, rpState.inventory, 'to_stash');
  fillSideList(stashBoxListEl, rpState.houseStash, 'to_inv');
}

function handleHomeBedRest() {
  if (!checkActionCooldown('home_bed_rest', 4000)) return;
  if (rpState.hp >= 100 && (rpState.stamina ?? 100) >= 100 && !rpState.isDowned) {
    showToast('🛏️ Energi dan darahmu sudah penuh 100%.');
    return;
  }
  rpState.hp = 100;
  rpState.stamina = 100;
  rpState.isDowned = false;
  downedElapsedSec = 0;
  saveRpState(true);
  updateRpHud(true);
  syncLocalPlayer(performance.now(), true);
  if (typeof playSfxChime === 'function') playSfxChime('rest');
  showLocalRpEmote('/me beristirahat sejenak di kasur rumah', 4200);
  showToast('🛏️ Istirahat di kasur selesai! HP & Stamina pulih 100% gratis.');
}


// =========================================================================
// 7A-BIN. PAGUYUBAN, PASAR GELAP, SIRKUIT BALAP, KTP & PANDUAN WARGA BARU
// =========================================================================
function getNearbyCitizensForPaguyuban(maxDist = 8.0) {
  const px = player.root.position.x;
  const py = player.root.position.y;
  const pz = player.root.position.z;
  const list = [{ uid: myPlayerId || 'local', name: rpState.playerName }];
  remotePlayers.forEach((entry, pid) => {
    if (!pid || pid === myPlayerId || !entry) return;
    if (!isSameWorldInstance(entry.interiorKey)) return;
    const pos = entry.rig.root.position;
    if (Math.abs(py - pos.y) > 2.6) return;
    if (Math.hypot(px - pos.x, pz - pos.z) <= maxDist) {
      list.push({ uid: pid, name: entry.lastData?.name || 'Warga' });
    }
  });
  return list;
}

function renderPaguyubanModal() {
  if (!paguyubanModalEl || !paguyubanModalBodyEl) return;
  const nearbyCitizens = getNearbyCitizensForPaguyuban(8.0);
  if (pgySelfNameEl) pgySelfNameEl.textContent = rpState.playerName;
  if (pgyNearbyCountEl) {
    pgyNearbyCountEl.textContent = `${nearbyCitizens.length} / 3 Warga`;
    pgyNearbyCountEl.style.color = nearbyCitizens.length >= 3 || isAdmin ? '#86efac' : '#fca5a5';
  }
  if (pgyPublicRepEl) pgyPublicRepEl.textContent = String(Math.max(0, Math.round(rpState.publicRep || 0)));

  paguyubanModalBodyEl.innerHTML = '';

  // 1) Kartu Status Keanggotaan atau Form Pendirian Paguyuban Baru
  const statusCard = document.createElement('div');
  statusCard.className = 'admin-section';
  if (rpState.paguyubanId && rpState.paguyubanName) {
    const title = document.createElement('div');
    title.className = 'admin-section-title';
    title.textContent = `Keanggotaan Aktif: ${rpState.paguyubanName}`;
    const desc = document.createElement('div');
    desc.className = 'menu-effect';
    desc.textContent = 'Saluran chat grup Paguyuban Anda otomatis tersedia di Priangan Phone [P] dan tercetak di KTP.';
    const leaveBtn = document.createElement('button');
    leaveBtn.type = 'button';
    leaveBtn.className = 'btn-danger';
    leaveBtn.style.marginTop = '8px';
    leaveBtn.textContent = 'Keluar dari Paguyuban';
    leaveBtn.addEventListener('click', () => {
      const oldPgyId = rpState.paguyubanId;
      const oldName = rpState.paguyubanName;
      rpState.paguyubanId = '';
      rpState.paguyubanName = '';
      if (isOnlineConnected && fbApi && fbDb && oldPgyId && myPlayerId) {
        fbApi.remove(fbApi.ref(fbDb, `paguyubans/${oldPgyId}/members/${myPlayerId}`)).catch(() => {});
      }
      saveRpState(true);
      syncUserProfileToFirebase(true);
      syncLocalPlayer(performance.now(), true);
      updateNewbieGuideUI();
      showToast(`Anda keluar dari paguyuban "${oldName}".`);
      renderPaguyubanModal();
    });
    statusCard.append(title, desc, leaveBtn);
  } else {
    const title = document.createElement('div');
    title.className = 'admin-section-title';
    title.textContent = 'Dirikan Paguyuban / Komunitas Warga Baru';
    const desc = document.createElement('div');
    desc.className = 'menu-effect';
    desc.textContent = 'Syarat: berkumpul minimal 3 warga di Balai Kota (< 8m) & biaya legalitas Rp 50.000 (masuk Kas Kota).';

    const form = document.createElement('form');
    form.className = 'admin-inline-form';
    form.style.marginTop = '8px';
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'admin-control-input';
    nameInput.maxLength = 28;
    nameInput.placeholder = 'Nama Paguyuban (mis. Komunitas Matic Priangan)';
    nameInput.required = true;
    const createBtn = document.createElement('button');
    createBtn.type = 'submit';
    createBtn.className = 'btn-gold';
    createBtn.textContent = 'Dirikan (Rp 50.000)';
    form.append(nameInput, createBtn);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!checkActionCooldown('create_paguyuban', 4000)) return;
      const pName = nameInput.value.trim().slice(0, 28);
      if (pName.length < 3) {
        showToast('Nama paguyuban minimal 3 huruf.', true);
        return;
      }
      const nearNow = getNearbyCitizensForPaguyuban(8.0);
      if (nearNow.length < 3 && !isAdmin) {
        showToast(`Butuh minimal 3 warga berkumpul di dekat meja (< 8m). Saat ini baru ${nearNow.length} warga.`, true);
        return;
      }
      const fee = 50000;
      if (rpState.cash < fee) {
        showToast(`Uang tunai tidak cukup untuk biaya legalitas Rp 50.000!`, true);
        return;
      }
      const slug = pName.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 18) || 'komunitas';
      const pgyId = `${slug}_${Date.now().toString(36).slice(-4)}`;
      const pgyRec = {
        id: pgyId,
        name: pName,
        founderUid: myPlayerId || 'local',
        founderName: rpState.playerName,
        createdAt: Date.now(),
        members: {
          [myPlayerId || 'local']: { name: rpState.playerName, role: 'Ketua Pendiri', joinedAt: Date.now() }
        }
      };

      rpState.cash -= fee;
      rpState.publicRep = Math.max(0, Math.round((rpState.publicRep || 0) + 5));
      rpState.paguyubanId = pgyId;
      rpState.paguyubanName = pName;
      paguyubansMap.set(pgyId, pgyRec);
      addOrgTreasury('pemkot', fee);
      if (isOnlineConnected && fbApi && fbDb) {
        fbApi.set(fbApi.ref(fbDb, `paguyubans/${pgyId}`), pgyRec).catch(() => {});
      }
      if (typeof attachCommunityChatGroup === 'function') {
        attachCommunityChatGroup(`paguyuban_${pgyId}`);
      }
      saveRpState(true);
      updateRpHud(true);
      syncUserProfileToFirebase(true);
      syncLocalPlayer(performance.now(), true);
      updateNewbieGuideUI();
      showToast(`🤝 Paguyuban "${pName}" resmi berdiri! +5 Reputasi Publik & Grup HP aktif.`);
      renderPaguyubanModal();
    });
    statusCard.append(title, desc, form);
  }
  paguyubanModalBodyEl.appendChild(statusCard);

  // 2) Donasi Sukarela ke Kas Kota (+Reputasi Publik)
  const donateCard = document.createElement('div');
  donateCard.className = 'admin-section';
  const dTitle = document.createElement('div');
  dTitle.className = 'admin-section-title';
  dTitle.textContent = 'Kontribusi Sukarela Kas Kota Priangan Baru';
  const dRow = document.createElement('div');
  dRow.className = 'menu-row';
  const dInfo = document.createElement('div');
  dInfo.className = 'menu-info';
  const dName = document.createElement('div');
  dName.className = 'menu-name';
  dName.textContent = 'Donasi Pembangunan Kota (+3 Reputasi Publik)';
  const dSub = document.createElement('div');
  dSub.className = 'menu-effect';
  dSub.textContent = 'Bantu kas kota untuk layanan publik & naikkan kelayakan calon pejabat kota (syarat >= 25 Rep).';
  dInfo.append(dName, dSub);
  const dAct = document.createElement('div');
  dAct.className = 'menu-action';
  const dBtn = document.createElement('button');
  dBtn.type = 'button';
  dBtn.className = 'btn-primary';
  dBtn.textContent = 'Sumbang Rp 25.000';
  dBtn.addEventListener('click', () => {
    if (!checkActionCooldown('donate_treasury', 10000)) return;
    const amt = 25000;
    if (rpState.cash < amt) {
      showToast('Uang tunai tidak cukup untuk berdonasi Rp 25.000.', true);
      return;
    }
    rpState.cash -= amt;
    rpState.publicRep = Math.max(0, Math.round((rpState.publicRep || 0) + 3));
    addOrgTreasury('pemkot', amt);
    saveRpState(true);
    updateRpHud(true);
    syncLocalPlayer(performance.now(), true);
    if (typeof playSfxChime === 'function') playSfxChime('cash');
    showToast('🏛️ Terima kasih! Donasi Rp 25.000 masuk ke Kas Kota (+3 Reputasi Publik).');
    renderPaguyubanModal();
  });
  dAct.appendChild(dBtn);
  dRow.append(dInfo, dAct);
  donateCard.append(dTitle, dRow);
  paguyubanModalBodyEl.appendChild(donateCard);

  // 3) Daftar Paguyuban Terdaftar di Kota
  const listCard = document.createElement('div');
  listCard.className = 'admin-section';
  const lTitle = document.createElement('div');
  lTitle.className = 'admin-section-title';
  lTitle.textContent = 'Daftar Paguyuban Warga Terdaftar';
  listCard.appendChild(lTitle);

  const allPgy = Array.from(paguyubansMap.values());
  if (allPgy.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'menu-effect';
    empty.textContent = 'Belum ada paguyuban terdaftar. Ajak 2 teman berkumpul untuk mendirikan yang pertama!';
    listCard.appendChild(empty);
  } else {
    allPgy.forEach((pgy) => {
      const row = document.createElement('div');
      row.className = 'menu-row';
      const info = document.createElement('div');
      info.className = 'menu-info';
      const nm = document.createElement('div');
      nm.className = 'menu-name';
      nm.textContent = `🤝 ${pgy.name}`;
      const memCount = pgy.members ? Object.keys(pgy.members).length : 1;
      const sub = document.createElement('div');
      sub.className = 'menu-effect';
      sub.textContent = `Pendiri: ${pgy.founderName || 'Warga'} · ${memCount} Anggota`;
      info.append(nm, sub);

      const act = document.createElement('div');
      act.className = 'menu-action';
      if (rpState.paguyubanId === pgy.id) {
        const tag = document.createElement('span');
        tag.className = 'player-job';
        tag.textContent = 'Anggota ✓';
        act.appendChild(tag);
      } else if (!rpState.paguyubanId) {
        const joinBtn = document.createElement('button');
        joinBtn.type = 'button';
        joinBtn.className = 'btn-primary';
        joinBtn.textContent = 'Gabung';
        joinBtn.addEventListener('click', () => {
          if (!checkActionCooldown('join_paguyuban', 2000)) return;
          rpState.paguyubanId = pgy.id;
          rpState.paguyubanName = pgy.name;
          if (isOnlineConnected && fbApi && fbDb && myPlayerId) {
            fbApi.set(fbApi.ref(fbDb, `paguyubans/${pgy.id}/members/${myPlayerId}`), {
              name: rpState.playerName,
              role: 'Anggota',
              joinedAt: Date.now()
            }).catch(() => {});
          }
          if (typeof attachCommunityChatGroup === 'function') {
            attachCommunityChatGroup(`paguyuban_${pgy.id}`);
          }
          saveRpState(true);
          syncUserProfileToFirebase(true);
          syncLocalPlayer(performance.now(), true);
          updateNewbieGuideUI();
          showToast(`🤝 Anda resmi bergabung dengan paguyuban "${pgy.name}"!`);
          renderPaguyubanModal();
        });
        act.appendChild(joinBtn);
      }
      row.append(info, act);
      listCard.appendChild(row);
    });
  }
  paguyubanModalBodyEl.appendChild(listCard);
}

function renderBlackMarketModal() {
  if (!blackmarketModalEl || !blackmarketListEl) return;
  if (bmCashTextEl) bmCashTextEl.textContent = formatRupiah(rpState.cash);
  if (bmStreetRepTextEl) bmStreetRepTextEl.textContent = String(Math.max(0, Math.round(rpState.streetRep || 0)));

  blackmarketListEl.innerHTML = '';
  BLACK_MARKET_CATALOG.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'menu-row';
    const info = document.createElement('div');
    info.className = 'menu-info';
    const nm = document.createElement('div');
    nm.className = 'menu-name';
    nm.textContent = `${item.icon} ${item.name}`;
    const eff = document.createElement('div');
    eff.className = 'menu-effect';
    eff.textContent = item.desc;
    info.append(nm, eff);

    const act = document.createElement('div');
    act.className = 'menu-action';
    const priceEl = document.createElement('span');
    priceEl.className = 'menu-price';
    priceEl.textContent = formatRupiah(item.price);
    const buyBtn = document.createElement('button');
    buyBtn.type = 'button';
    buyBtn.className = 'btn-gold';
    buyBtn.textContent = 'Beli';
    buyBtn.addEventListener('click', async () => {
      if (!checkActionCooldown('black_market_buy', 900)) return;
      if (rpState.cash < item.price) {
        showToast(`Uang tunai tidak cukup! Butuh ${formatRupiah(item.price)}.`, true);
        return;
      }
      const tx = typeof executeMoneyTransaction === 'function'
        ? await executeMoneyTransaction({ account: 'cash', delta: -item.price, reason: `black_market:${item.id}`, txKey: `bm_${item.id}`, cooldownMs: 800 })
        : { ok: (() => { rpState.cash -= item.price; return true; })() };
      if (!tx.ok) {
        showToast(`Uang tunai tidak cukup! Butuh ${formatRupiah(item.price)}.`, true);
        return;
      }
      const addRes = addItemToInventory(item.id, item.name, item.icon, item.category || 'Alat Gelap', 1);
      if (!addRes.ok) {
        if (typeof executeMoneyTransaction === 'function') {
          await executeMoneyTransaction({ account: 'cash', delta: item.price, reason: `black_market_refund:${item.id}` });
        } else {
          rpState.cash += item.price;
        }
        showToast(`Tas Warga penuh (${MAX_INVENTORY_SLOTS} slot)!`, true);
        return;
      }
      rpState.streetRep = Math.max(0, Math.round((rpState.streetRep || 0) + 1));
      saveRpState(false);
      updateRpHud(true);
      syncLocalPlayer(performance.now(), true);
      if (typeof playSfxChime === 'function') playSfxChime('cash');
      showToast(`🕶️ Membeli ${item.icon} ${item.name} (+1 Reputasi Jalanan)!`);
      renderBlackMarketModal();
    });
    act.append(priceEl, buyBtn);
    row.append(info, act);
    blackmarketListEl.appendChild(row);
  });
}

function openSelfKtpOverview() {
  openModal('police_rp', { targetUid: myPlayerId || 'local', selfView: true });
}

// --- SIRKUIT BALAP TIME TRIAL (LAP RINGAN + REPUTASI JALANAN) ---
let raceHudChipEl = null;
const CIRCUIT_CHECKPOINTS = [
  { x: -183.0, z: 2.0, label: 'Tikungan Barat-Utara (1/4)' },
  { x: -183.0, z: 54.0, label: 'Tikungan Barat-Selatan (2/4)' },
  { x: -133.0, z: 54.0, label: 'Tikungan Timur-Selatan (3/4)' },
  { x: -158.0, z: 1.0, label: 'Garis Finish Utama (4/4)' }
];
let activeCircuitRace = null;

function startOrCancelCircuitTimeTrial() {
  if (activeCircuitRace) {
    activeCircuitRace = null;
    sirkuitRaceBeaconGroup.visible = false;
    if (raceHudChipEl) raceHudChipEl.classList.remove('is-visible');
    showToast('🏁 Time Trial Sirkuit Priangan dibatalkan.');
    return;
  }
  if (!checkActionCooldown('sirkuit_race_start', 2000)) return;
  activeCircuitRace = {
    startedAtMs: performance.now(),
    cpIndex: 0
  };
  const cp = CIRCUIT_CHECKPOINTS[0];
  sirkuitRaceBeaconGroup.position.set(cp.x, 0.14, cp.z);
  sirkuitRaceBeaconGroup.visible = true;
  if (raceHudChipEl) {
    raceHudChipEl.textContent = `🏁 Time Trial Sirkuit · 0.0d · ${cp.label}`;
    raceHudChipEl.classList.add('is-visible');
  }
  if (typeof playSfxChime === 'function') playSfxChime('race');
  showToast('🏁 Balap Time Trial dimulai! Lewati 4 titik checkpoint berurutan (disarankan pakai motor).');
}

function updateCircuitRace() {
  if (!activeCircuitRace) return;
  if (!hasEnteredGame || rpState.isDowned || player.root.position.y < -50) {
    activeCircuitRace = null;
    sirkuitRaceBeaconGroup.visible = false;
    if (raceHudChipEl) raceHudChipEl.classList.remove('is-visible');
    return;
  }
  const cp = CIRCUIT_CHECKPOINTS[activeCircuitRace.cpIndex];
  const elapsedSec = Math.max(0, (performance.now() - activeCircuitRace.startedAtMs) / 1000);
  if (raceHudChipEl) {
    raceHudChipEl.textContent = `🏁 Time Trial Sirkuit · ${elapsedSec.toFixed(1)}d · ${cp.label}`;
  }
  const dist = Math.hypot(player.root.position.x - cp.x, player.root.position.z - cp.z);
  if (dist <= 6.5) {
    activeCircuitRace.cpIndex += 1;
    if (activeCircuitRace.cpIndex >= CIRCUIT_CHECKPOINTS.length) {
      const finalSec = elapsedSec.toFixed(1);
      activeCircuitRace = null;
      sirkuitRaceBeaconGroup.visible = false;
      if (raceHudChipEl) raceHudChipEl.classList.remove('is-visible');
      if (typeof playSfxChime === 'function') playSfxChime('race');
      if (checkActionCooldown('sirkuit_finish', 60000, true)) {
        awardJobEarnings(18000, `🏁 Finish Lap Sirkuit (${finalSec}d)`, { repKind: 'street', repAmount: 3 });
        showToast(`🏁 Finish Time Trial Sirkuit dalam ${finalSec} detik! +Rp 18.000 & +3 Reputasi Jalanan.`);
      } else {
        showToast(`🏁 Finish latihan Sirkuit dalam ${finalSec} detik! Hadiah tunai & reputasi tersedia lagi setelah jeda 1 menit.`);
      }
    } else {
      const nextCp = CIRCUIT_CHECKPOINTS[activeCircuitRace.cpIndex];
      sirkuitRaceBeaconGroup.position.set(nextCp.x, 0.14, nextCp.z);
      if (typeof playSfxChime === 'function') playSfxChime('phone');
      showToast(`✓ Checkpoint tercapai! Lanjut ke ${nextCp.label}.`);
    }
  }
}

function handleBackupMechanicRepair() {
  if (!checkActionCooldown('backup_mechanic', 3000)) return;
  if (rpState.scooterCondition >= 98) {
    showToast('🔧 Kondisi kendaraanmu sudah prima (100%)!');
    return;
  }
  const fee = 20000;
  if (rpState.cash < fee) {
    showToast(`Uang tunai tidak cukup untuk servis kilat Rp 20.000!`, true);
    return;
  }
  rpState.cash -= fee;
  rpState.scooterCondition = 100;
  addBusinessTreasury('bengkel', Math.round(fee * 0.6));
  saveRpState(true);
  updateRpHud(true);
  syncLocalPlayer(performance.now(), true);
  if (typeof playSfxChime === 'function') playSfxChime('cash');
  showToast('🔧 Montir Jaga berhasil memperbaiki kendaraanmu hingga kondisi 100%!');
}

// --- PANDUAN WARGA BARU (RINGKAS & BISA DITUTUP PERMANEN) ---
let newbieGuideBoxEl = null;
let newbieGuideCloseBtn = null;
let newbieGuideStepsEl = null;
let qbtnGuideEl = null;
let isNewbieGuideOpen = false;
let lastGuideStateKey = '';

function computeNewbieGuideMilestones() {
  const hasJobOrDuty = Boolean(rpState.onDuty || rpState.activeJobId || rpState.rankLevel >= 1);
  const hasFoodOrCook = Boolean(
    normalizeInventoryArray(rpState.inventory).some((it) => it.category === 'Konsumsi' || it.category === 'Masakan')
  );
  let hasOpenedPhone = false;
  try {
    hasOpenedPhone = localStorage.getItem('priangan_phone_used_v1') === '1';
  } catch {}
  const ownsHouse = Array.from(housesMap.values()).some((h) => h.ownerUid && myPlayerId && h.ownerUid === myPlayerId);
  const hasHouseOrPaguyuban = Boolean(rpState.paguyubanId || ownsHouse || currentInterior?.id === 'rumah_warga');
  return [
    { done: hasJobOrDuty, label: '1. Lamar & mulai kerja di Job Center [E]' },
    { done: hasFoodOrCook, label: '2. Beli jajanan / masak bekal di rumah' },
    { done: hasOpenedPhone, label: '3. Buka Priangan Phone [P] untuk layanan' },
    { done: hasHouseOrPaguyuban, label: '4. Kunjungi Rumah atau daftar Paguyuban' }
  ];
}

function updateNewbieGuideUI(forceRender = false) {
  if (!newbieGuideBoxEl || !newbieGuideStepsEl) return;
  const steps = computeNewbieGuideMilestones();
  const key = `${isNewbieGuideOpen}|${steps.map((s) => (s.done ? '1' : '0')).join('')}`;
  if (!forceRender && key === lastGuideStateKey) return;
  lastGuideStateKey = key;

  newbieGuideBoxEl.classList.toggle('is-visible', isNewbieGuideOpen);
  newbieGuideStepsEl.innerHTML = '';
  steps.forEach((st) => {
    const div = document.createElement('div');
    div.className = 'newbie-guide-step' + (st.done ? ' is-done' : '');
    const mark = document.createElement('span');
    mark.textContent = st.done ? '✅' : '⬜';
    const txt = document.createElement('span');
    txt.textContent = st.label;
    div.append(mark, txt);
    newbieGuideStepsEl.appendChild(div);
  });
}

function openNewbieGuide() {
  isNewbieGuideOpen = true;
  updateNewbieGuideUI(true);
}

function dismissNewbieGuide() {
  isNewbieGuideOpen = false;
  try {
    localStorage.setItem(NEWBIE_GUIDE_STORAGE_KEY, 'dismissed');
  } catch {}
  updateNewbieGuideUI(true);
}



function renderShopMenu() {
  rpState.inventory = normalizeInventoryArray(rpState.inventory);
  if (shopCashText) shopCashText.textContent = formatRupiah(rpState.cash);
  if (shopSlotsTextEl) shopSlotsTextEl.textContent = `${rpState.inventory.length} / ${MAX_INVENTORY_SLOTS} Slot`;
  shopMenuListEl.innerHTML = '';

  const taxRate = getEffectiveSalesTaxRate();
  if (taxRate === 12) {
    const warn = document.createElement('div');
    warn.className = 'job-banner-note';
    warn.style.borderColor = 'rgba(248, 113, 113, 0.55)';
    warn.style.color = '#fecaca';
    warn.textContent = '⚠️ Peringatan Inflasi: Pajak Belanja Darurat 12% aktif — harga barang naik sementara.';
    shopMenuListEl.appendChild(warn);
  }

  SHOP_MENU.forEach((item) => {
    const owned = rpState.inventory.find((inv) => inv.id === item.id);
    const pricing = applySalesTaxPrice(item.price);
    const row = document.createElement('div');
    row.className = 'menu-row';

    const info = document.createElement('div');
    info.className = 'menu-info';
    const nameEl = document.createElement('div');
    nameEl.className = 'menu-name';
    nameEl.textContent = `${item.icon} ${item.name}${owned ? ` (Di Tas: x${owned.qty})` : ''}`;
    const effEl = document.createElement('div');
    effEl.className = 'menu-effect';
    effEl.textContent = `${item.effectLabel}${pricing.taxRate > 0 ? ` · Pajak ${pricing.taxRate}% (+${formatRupiah(pricing.taxAmt)})` : ' · Bebas Pajak 0%'}`;
    info.appendChild(nameEl);
    info.appendChild(effEl);

    const action = document.createElement('div');
    action.className = 'menu-action';
    const priceEl = document.createElement('span');
    priceEl.className = 'menu-price';
    priceEl.textContent = formatRupiah(pricing.totalPrice);

    const buyBtn = document.createElement('button');
    buyBtn.type = 'button';
    buyBtn.className = 'btn-primary';
    buyBtn.textContent = 'Beli';
    buyBtn.addEventListener('click', () => buyShopItem(item.id));

    action.appendChild(priceEl);
    action.appendChild(buyBtn);
    row.appendChild(info);
    row.appendChild(action);
    shopMenuListEl.appendChild(row);
  });
}

function hasFormalJobAccess(job) {
  if (!job || !job.isFormal) return true;
  if (isAdmin) return true;
  if (rpState.orgId === job.requiredOrgId && rpState.rankLevel >= 1) return true;
  return false;
}

function hasFinancePanelAccess() {
  if (isAdmin) return true;
  if (rpState.orgId === 'pemkot' && rpState.rankLevel === 3) return true;
  if (rpState.orgId === 'bidang_keuangan' && rpState.rankLevel >= 2) return true;
  return rpState.orgId === 'bidang_keuangan' && rpState.rankLevel >= 1 && Boolean(rpState.financeAccess);
}

function renderPengepulModal() {
  if (!pengepulModalEl || !pengepulItemsListEl) return;
  rpState.inventory = normalizeInventoryArray(rpState.inventory);
  const harvestItems = rpState.inventory.filter((entry) => {
    const def = INVENTORY_ITEM_MAP.get(entry.id);
    return def && Number(def.sellPrice || 0) > 0;
  });
  const totalItems = harvestItems.reduce((sum, it) => sum + Number(it.qty || 0), 0);
  const totalValue = harvestItems.reduce((sum, it) => {
    const def = INVENTORY_ITEM_MAP.get(it.id);
    return sum + Number(it.qty || 0) * Number(def?.sellPrice || 0);
  }, 0);

  if (pengepulCashTextEl) pengepulCashTextEl.textContent = formatRupiah(rpState.cash);
  if (pengepulCountTextEl) pengepulCountTextEl.textContent = `${totalItems} Item (${formatRupiah(totalValue)})`;
  if (pengepulSellAllBtn) {
    pengepulSellAllBtn.disabled = totalItems <= 0;
    pengepulSellAllBtn.textContent = totalItems > 0
      ? `Jual Semua (${formatRupiah(totalValue)})`
      : 'Tidak Ada Hasil Ikan / Tambang';
  }

  pengepulItemsListEl.innerHTML = '';
  if (harvestItems.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'job-banner-note';
    empty.textContent = 'Tas Anda belum berisi ikan pancingan atau batu/bijih tambang. Bekerjalah sebagai Pemancing di Danau Taman atau Penambang di Bukit Tambang terlebih dahulu!';
    pengepulItemsListEl.appendChild(empty);
    return;
  }

  harvestItems.forEach((entry) => {
    const def = INVENTORY_ITEM_MAP.get(entry.id);
    const unitPrice = Number(def?.sellPrice || 0);
    const subtotal = unitPrice * Number(entry.qty || 0);
    const row = document.createElement('div');
    row.className = 'menu-row';

    const info = document.createElement('div');
    info.className = 'menu-info';
    const nm = document.createElement('div');
    nm.className = 'menu-name';
    nm.textContent = `${entry.icon} ${entry.name} (x${entry.qty})`;
    const eff = document.createElement('div');
    eff.className = 'menu-effect';
    eff.textContent = `Harga Satuan: ${formatRupiah(unitPrice)} · Total: ${formatRupiah(subtotal)}`;
    info.append(nm, eff);

    const action = document.createElement('div');
    action.className = 'menu-action';
    const sellBtn = document.createElement('button');
    sellBtn.type = 'button';
    sellBtn.className = 'btn-gold';
    sellBtn.textContent = `Jual Semua (${formatRupiah(subtotal)})`;
    sellBtn.addEventListener('click', () => {
      if (!removeItemFromInventory(entry.id, 'all')) return;
      awardJobEarnings(subtotal, `Menjual x${entry.qty} ${entry.name} ke Pengepul`);
      renderPengepulModal();
    });
    action.appendChild(sellBtn);
    row.append(info, action);
    pengepulItemsListEl.appendChild(row);
  });
}



function renderPoliceRpModal(isSelfView = false) {
  if (!activePoliceTargetUid) return;
  const isSelf = Boolean(isSelfView || activePoliceTargetUid === myPlayerId);
  const targetData = isSelf ? buildLocalSyncPayload() : onlinePlayersMap.get(activePoliceTargetUid);
  if (!targetData) {
    closeModal();
    showToast('Warga menjauh atau keluar dari kota.', true);
    return;
  }
  const secMeta = SECURITY_LEVEL_META[cityPolicyState.securityLevel] || SECURITY_LEVEL_META.normal;
  policeRpTargetDescEl.textContent = isSelf
    ? `Identitas Resmi KTP & Reputasi Anda · Status Kota: ${secMeta.shortLabel}`
    : `Target: ${targetData.name || 'Warga'} · Status Kota: ${secMeta.shortLabel}`;

  const populateKtpCard = (t, uidStr) => {
    const orgName = ORG_CONFIG[t.orgId]?.name || 'Warga Kota Priangan Baru';
    const cuffed = Number(t.cuffedUntil || 0) > Date.now();
    const downed = Boolean(t.isDowned) || Number(t.hp ?? 100) <= 0;
    ktpNameEl.textContent = t.name || 'Warga';
    ktpUidEl.textContent = String(uidStr || '-').slice(0, 14);
    ktpOrgEl.textContent = t.rankLevel >= 1 ? `${t.rankTitle || 'Staf'} (${orgName})` : 'Warga Sipil';
    ktpJobEl.textContent = `${t.job || 'Warga'}${t.onDuty ? ' [ON DUTY]' : ''}`;
    if (ktpPaguyubanEl) {
      ktpPaguyubanEl.textContent = t.paguyubanName ? `🤝 ${t.paguyubanName}` : 'Belum Bergabung';
    }
    if (ktpPublicRepEl) ktpPublicRepEl.textContent = String(Math.max(0, Math.round(Number(t.publicRep || 0))));
    if (ktpStreetRepEl) ktpStreetRepEl.textContent = String(Math.max(0, Math.round(Number(t.streetRep || 0))));
    if (ktpSimEl) {
      ktpSimEl.textContent = t.hasSim ? '✅ Punya Kartu SIM Resmi' : '❌ Tidak Punya SIM';
      ktpSimEl.style.color = t.hasSim ? '#86efac' : '#fca5a5';
    }
    ktpStatusEl.textContent = cuffed ? 'Diborgol Petugas' : (downed ? 'Kritis / Pingsan' : 'Normal / Tertib');
    policeRpKtpBoxEl.style.display = 'grid';
  };

  if (isSelf) {
    populateKtpCard(targetData, activePoliceTargetUid);
    policeBtnKtpEl.style.display = 'none';
    policeBtnFineEl.style.display = 'none';
    if (policeBtnNoSimFineEl) policeBtnNoSimFineEl.style.display = 'none';
    policeBtnCuffEl.style.display = 'none';
    return;
  }

  policeBtnKtpEl.style.display = 'inline-flex';
  policeBtnFineEl.style.display = 'inline-flex';
  policeBtnCuffEl.style.display = 'inline-flex';
  policeRpKtpBoxEl.style.display = 'none';
  const now = Date.now();
  const cdLeft = Math.max(0, Math.ceil(((policeActionCooldowns[activePoliceTargetUid] || 0) - now) / 1000));
  const fineAmt = Math.round(15000 * getAppliedFineMultiplier());
  const noSimFineAmt = Math.round(25000 * getAppliedFineMultiplier());
  const isSiagaOrEmergency = cityPolicyState.securityLevel === 'siaga' || cityPolicyState.securityLevel === 'darurat';
  const targetMissingSim = !Boolean(targetData.hasSim);

  const targetIsCuffed = Number(targetData.cuffedUntil || 0) > now || Boolean(targetData.isCuffed);
  policeBtnFineEl.disabled = cdLeft > 0;
  policeBtnCuffEl.disabled = !targetIsCuffed && cdLeft > 0;
  policeBtnFineEl.textContent = cdLeft > 0
    ? `Tilang (${cdLeft}d)`
    : `2. Beri Tilang (${formatRupiah(fineAmt)}${getAppliedFineMultiplier() > 1 ? ' · 1.5x Tertib' : ''})`;
  if (policeBtnNoSimFineEl) {
    policeBtnNoSimFineEl.style.display = isSiagaOrEmergency ? 'inline-flex' : 'none';
    policeBtnNoSimFineEl.disabled = cdLeft > 0 || !targetMissingSim;
    policeBtnNoSimFineEl.textContent = !targetMissingSim
      ? 'Warga Memiliki SIM Resmi'
      : (cdLeft > 0 ? `Denda Tanpa SIM (${cdLeft}d)` : `Denda Tidak Punya SIM (${formatRupiah(noSimFineAmt)})`);
  }
  policeBtnCuffEl.textContent = targetIsCuffed
    ? '3. Lepas Borgol'
    : (cdLeft > 0 ? `Borgol (${cdLeft}d)` : '3. Borgol 30 Detik');
}

function renderJobCenter() {
  jobCenterListEl.innerHTML = '';
  const canApplyNew = canTakeNewJob();
  if (hasActiveEmployment() || !canApplyNew) {
    const currentLabel = getCurrentHeldJobLabel() || getActiveJobDisplayTitle();
    const statusBar = document.createElement('div');
    statusBar.className = 'jm-role-banner';
    statusBar.style.marginBottom = '10px';
    const sLeft = document.createElement('div');
    const sTitle = document.createElement('div');
    sTitle.className = 'jm-role-title';
    sTitle.textContent = `Jabatan Aktif Saat Ini: ${currentLabel}`;
    const sSub = document.createElement('div');
    sSub.className = 'jm-role-sub';
    sSub.textContent = isPlayerGovernmentStaff()
      ? 'Aturan Anti-Monopoli: Pejabat & pegawai dinas dilarang merangkap pekerjaan lain. Silakan Mengundurkan Diri terlebih dahulu.'
      : 'Aturan 1 Pekerjaan: Mengundurkan diri terlebih dahulu jika ingin berpindah profesi/usaha.';
    sLeft.append(sTitle, sSub);
    const resignBtn = document.createElement('button');
    resignBtn.type = 'button';
    resignBtn.className = 'btn-danger';
    resignBtn.textContent = 'Mengundurkan Diri';
    resignBtn.addEventListener('click', () => openResignConfirmModal(() => renderJobCenter()));
    statusBar.append(sLeft, resignBtn);
    jobCenterListEl.appendChild(statusBar);
  }

  const categoryOrder = ['bebas', 'instansi', 'bisnis', 'kriminal'];
  categoryOrder.forEach((catId) => {
    const meta = JOB_CATEGORY_META[catId];
    const jobsInCat = JOB_CONFIG.filter((j) => j.category === catId);
    if (!meta || jobsInCat.length === 0) return;

    const catHead = document.createElement('div');
    catHead.className = `job-cat-header ${meta.className}`;
    catHead.textContent = meta.label;
    jobCenterListEl.appendChild(catHead);

    jobsInCat.forEach((job) => {
      const slotDef = SINGLE_SLOT_BY_JOB.get(job.id) || null;
      const occ = slotDef ? getSlotOccupancyInfo(slotDef.path) : null;
      const isCurrent = rpState.activeJobId === job.id || (Boolean(job.isFormal) && rpState.orgId === job.requiredOrgId && rpState.rankLevel >= 1);
      const isSlotFull = Boolean(occ && occ.isFull && !isCurrent);
      const isLockedByExistingJob = Boolean(!canApplyNew && !isCurrent);

      const row = document.createElement('div');
      row.className = 'menu-row';

      const info = document.createElement('div');
      info.className = 'menu-info';
      const nameEl = document.createElement('div');
      nameEl.className = 'menu-name';
      nameEl.textContent = job.title;
      if (occ) {
        const pill = document.createElement('span');
        pill.className = occ.isFull ? 'job-slot-pill is-full' : 'job-slot-pill is-open';
        pill.textContent = occ.isFull ? `Penuh ${occ.used}/${occ.maxSlots}` : `Slot ${occ.used}/${occ.maxSlots}`;
        nameEl.appendChild(pill);
      }

      const metaEl = document.createElement('div');
      metaEl.className = 'menu-effect';
      const holderNames = occ && occ.holders.length > 0
        ? ` · Aktif: ${occ.holders.map((h) => h.name).join(', ')}`
        : '';
      metaEl.textContent = `${job.locationLabel} · ${job.salarySummary}${holderNames}`;
      info.append(nameEl, metaEl);

      const action = document.createElement('div');
      action.className = 'menu-action';

      const navBtn = document.createElement('button');
      navBtn.type = 'button';
      navBtn.className = 'btn-secondary';
      navBtn.textContent = 'GPS Loker';
      navBtn.addEventListener('click', () => {
        setNavGuideToJob(job.id);
        closeModal();
      });

      const applyBtn = document.createElement('button');
      applyBtn.type = 'button';
      applyBtn.className = (isSlotFull || isLockedByExistingJob) ? 'btn-secondary' : 'btn-primary';
      if (isCurrent) {
        applyBtn.textContent = rpState.onDuty ? 'On Duty' : 'Aktif';
        applyBtn.disabled = true;
      } else if (isSlotFull) {
        applyBtn.textContent = 'Slot Penuh';
        applyBtn.disabled = true;
      } else if (isLockedByExistingJob) {
        applyBtn.textContent = 'Terkunci (Menjabat)';
        applyBtn.disabled = true;
      } else {
        applyBtn.textContent = slotDef ? `Lamar (${occ.used}/${occ.maxSlots})` : 'Lamar';
        applyBtn.disabled = false;
      }

      applyBtn.addEventListener('click', async () => {
        if (!canTakeNewJob()) {
          showToast(getSideJobLockMessage(), true);
          return;
        }
        if (slotDef) {
          const claimRes = await claimSingleSlot(slotDef, myPlayerId, rpState.playerName, false, slotDef.rankLevel);
          if (!claimRes.ok) {
            showToast(
              claimRes.reason === 'low_rep'
                ? `🔒 Jabatan ${slotDef.title} butuh Reputasi Publik minimal 25 (Anda: ${rpState.publicRep || 0}).`
                : claimRes.reason === 'occupied'
                ? `❌ Slot ${slotDef.title} sudah penuh (${claimRes.holderName || 'Warga Lain'}).`
                : `Gagal mendaftar ke ${slotDef.title}.`,
              true
            );
            renderJobCenter();
            return;
          }
          const rankTitle = getRankTitleForOrg(slotDef.orgId, slotDef.rankLevel);
          applyLocalMembership(slotDef.orgId, slotDef.rankLevel, rankTitle);
          rpState.activeJobId = job.id;
          syncCurrentUserDataFromState();
          saveRpState(true);
          updateRpHud(true);
          syncLocalPlayer(performance.now(), true);
          if (isOnlineConnected && fbApi && fbDb && myPlayerId) {
            fbApi.update(fbApi.ref(fbDb, `users/${myPlayerId}`), {
              job: getCurrentHeldJobLabel() || job.shortTitle,
              activeJobId: job.id,
              orgId: slotDef.orgId,
              rankLevel: slotDef.rankLevel,
              rankTitle
            }).catch(() => {});
          }
          setNavGuideToJob(job.id);
          showToast(`Selamat! Anda resmi menjabat sebagai ${job.shortTitle}. Datangi Pos Tugas [E] atau buka Menu Kerja [J].`);
          renderJobCenter();
          return;
        }
        const ok = await setActiveJob(job.id);
        if (!ok) return;
        setNavGuideToJob(job.id);
        showToast(`Berhasil melamar ${job.shortTitle}! Datangi Loker & tekan [E] untuk Mulai Shift.`);
        renderJobCenter();
      });

      action.append(navBtn, applyBtn);
      row.append(info, action);
      jobCenterListEl.appendChild(row);
    });
  });
}



function renderInventoryModal() {
  rpState.inventory = normalizeInventoryArray(rpState.inventory);
  const usedCount = rpState.inventory.length;
  inventorySlotsTextEl.textContent = `${usedCount} / ${MAX_INVENTORY_SLOTS} Slot`;
  inventoryCashTextEl.textContent = formatRupiah(rpState.cash);

  if (selectedInventoryItemId && !rpState.inventory.some((it) => it.id === selectedInventoryItemId)) {
    selectedInventoryItemId = null;
    isDropConfirmOpen = false;
  }

  inventoryGridEl.innerHTML = '';
  for (let i = 0; i < MAX_INVENTORY_SLOTS; i++) {
    const slotItem = rpState.inventory[i] || null;
    const btn = document.createElement('button');
    btn.type = 'button';

    if (slotItem) {
      const isSel = slotItem.id === selectedInventoryItemId;
      btn.className = 'inv-slot' + (isSel ? ' is-selected' : '');

      const badge = document.createElement('span');
      badge.className = 'inv-qty-badge';
      badge.textContent = `x${slotItem.qty}`;

      const iconEl = document.createElement('span');
      iconEl.className = 'inv-slot-icon';
      iconEl.textContent = slotItem.icon;

      const nameEl = document.createElement('span');
      nameEl.className = 'inv-slot-name';
      nameEl.textContent = slotItem.name;

      const catEl = document.createElement('span');
      catEl.className = 'inv-slot-cat';
      catEl.textContent = slotItem.category;

      btn.append(badge, iconEl, nameEl, catEl);
      btn.addEventListener('click', () => {
        selectedInventoryItemId = slotItem.id;
        isDropConfirmOpen = false;
        renderInventoryModal();
      });
    } else {
      btn.className = 'inv-slot is-empty';
      btn.disabled = true;
      const emptyIcon = document.createElement('span');
      emptyIcon.className = 'inv-slot-icon';
      emptyIcon.style.opacity = '0.35';
      emptyIcon.textContent = '·';
      const emptyTxt = document.createElement('span');
      emptyTxt.className = 'inv-slot-cat';
      emptyTxt.style.color = '#64748b';
      emptyTxt.textContent = 'Kosong';
      btn.append(emptyIcon, emptyTxt);
    }

    inventoryGridEl.appendChild(btn);
  }

  const selectedItem = selectedInventoryItemId
    ? rpState.inventory.find((it) => it.id === selectedInventoryItemId)
    : null;

  if (!selectedItem) {
    inventorySelTitleEl.textContent = usedCount === 0 ? 'Tas Warga masih kosong' : 'Pilih item di tas';
    inventorySelDescEl.textContent = usedCount === 0
      ? 'Kunjungi Warung Priangan Baru di tepi Alun-Alun dan tekan [E] untuk membeli perlengkapan.'
      : 'Klik salah satu slot item di atas untuk menggunakan, memberikan, atau membuangnya.';
    inventorySelQtyEl.textContent = '';
    inventoryActionRowEl.style.display = 'none';
    inventoryDropConfirmEl.classList.remove('is-visible');
    return;
  }

  const itemDef = INVENTORY_ITEM_MAP.get(selectedItem.id);
  const isPerm = Boolean(itemDef?.permanent);
  inventorySelTitleEl.textContent = `${selectedItem.icon} ${selectedItem.name}`;
  inventorySelDescEl.textContent = `${selectedItem.category} · ${isPerm ? 'Alat Permanen (tidak habis dipakai)' : (itemDef?.desc || 'Barang RP warga Priangan Baru.')}`;
  inventorySelQtyEl.textContent = `Stok: x${selectedItem.qty}`;
  inventoryActionRowEl.style.display = 'grid';

  inventoryDropConfirmEl.classList.toggle('is-visible', isDropConfirmOpen);
  if (isDropConfirmOpen) {
    inventoryDropConfirmTextEl.textContent = `Buang ${selectedItem.icon} ${selectedItem.name}?`;
    invDropAllBtn.style.display = selectedItem.qty > 1 ? 'inline-flex' : 'none';
  }
}

function renderWarungModal() {
  rpState.inventory = normalizeInventoryArray(rpState.inventory);
  warungCashTextEl.textContent = formatRupiah(rpState.cash);
  warungSlotsTextEl.textContent = `${rpState.inventory.length} / ${MAX_INVENTORY_SLOTS} Slot`;
  warungMenuListEl.innerHTML = '';

  const taxRate = getEffectiveSalesTaxRate();
  if (taxRate === 12) {
    const warn = document.createElement('div');
    warn.className = 'job-banner-note';
    warn.style.borderColor = 'rgba(248, 113, 113, 0.55)';
    warn.style.color = '#fecaca';
    warn.textContent = '⚠️ Peringatan Inflasi: Pajak Belanja Darurat 12% aktif — harga warung disesuaikan.';
    warungMenuListEl.appendChild(warn);
  }

  INVENTORY_ITEMS_CATALOG.filter((it) => it.warung).forEach((item) => {
    const owned = rpState.inventory.find((inv) => inv.id === item.id);
    const pricing = applySalesTaxPrice(item.price);
    const row = document.createElement('div');
    row.className = 'menu-row';

    const info = document.createElement('div');
    info.className = 'menu-info';
    const nm = document.createElement('div');
    nm.className = 'menu-name';
    nm.textContent = `${item.icon} ${item.name}${owned ? ` (Di Tas: x${owned.qty})` : ''}`;
    const eff = document.createElement('div');
    eff.className = 'menu-effect';
    eff.textContent = `${item.category} · ${item.desc}${pricing.taxRate > 0 ? ` · Pajak ${pricing.taxRate}%` : ' · Bebas Pajak 0%'}`;
    info.append(nm, eff);

    const action = document.createElement('div');
    action.className = 'menu-action';
    const priceEl = document.createElement('span');
    priceEl.className = 'menu-price';
    priceEl.textContent = formatRupiah(pricing.totalPrice);

    const buyBtn = document.createElement('button');
    buyBtn.type = 'button';
    buyBtn.className = 'btn-primary';
    buyBtn.textContent = 'Beli';
    buyBtn.addEventListener('click', () => buyWarungItem(item.id));

    const isConsumable = Number.isFinite(item.hungerDelta) || Number.isFinite(item.thirstDelta) || Number.isFinite(item.staminaDelta) || Number.isFinite(item.hpDelta);
    if (isConsumable) {
      const eatNowBtn = document.createElement('button');
      eatNowBtn.type = 'button';
      eatNowBtn.className = 'btn-gold';
      eatNowBtn.textContent = Number.isFinite(item.thirstDelta) && !Number.isFinite(item.hungerDelta) ? 'Minum' : 'Makan';
      eatNowBtn.addEventListener('click', () => buyWarungItem(item.id, true));
      action.append(priceEl, eatNowBtn, buyBtn);
    } else {
      action.append(priceEl, buyBtn);
    }
    row.append(info, action);
    warungMenuListEl.appendChild(row);
  });
}


let activeTransferMode = 'nearby';
let selectedTransferTargetUid = null;
let selectedTransferTargetName = '';
let isTransferInFlight = false;

function getNearbyPlayersForTransfer(maxRadius = 4.0) {
  const px = player.root.position.x;
  const py = player.root.position.y;
  const pz = player.root.position.z;
  const list = [];
  remotePlayers.forEach((entry, pid) => {
    if (!pid || pid === myPlayerId || !entry) return;
    if (!isSameWorldInstance(entry.interiorKey)) return;
    const pos = entry.rig.root.position;
    if (Math.abs(py - pos.y) > 2.4) return;
    const dist = Math.hypot(px - pos.x, pz - pos.z);
    if (dist < maxRadius) {
      const pOnline = onlinePlayersMap.get(pid);
      list.push({
        uid: pid,
        name: pOnline?.name || entry.lastData?.name || 'Warga',
        job: pOnline?.job || entry.lastData?.job || 'Warga',
        dist
      });
    }
  });
  list.sort((a, b) => a.dist - b.dist);
  return list;
}

function getOnlinePlayersForTransfer() {
  const px = player.root.position.x;
  const pz = player.root.position.z;
  const list = [];
  onlinePlayersMap.forEach((pData, pid) => {
    if (!pid || pid === myPlayerId || !pData) return;
    const remote = remotePlayers.get(pid);
    const dist = remote ? Math.hypot(px - remote.rig.root.position.x, pz - remote.rig.root.position.z) : null;
    list.push({
      uid: pid,
      name: pData.name || 'Warga',
      job: pData.job || 'Warga',
      dist
    });
  });
  list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  return list;
}

function updateSelectedTransferLabel() {
  if (!transferSelectedLabelEl) return;
  if (selectedTransferTargetUid && selectedTransferTargetUid !== myPlayerId) {
    const pInfo = onlinePlayersMap.get(selectedTransferTargetUid) || remotePlayers.get(selectedTransferTargetUid)?.lastData;
    const resolvedName = pInfo?.name || selectedTransferTargetName || 'Warga';
    selectedTransferTargetName = resolvedName;
    transferSelectedLabelEl.textContent = `${resolvedName} (ID: ${selectedTransferTargetUid.slice(0, 8)}...)`;
  } else {
    transferSelectedLabelEl.textContent = 'Belum memilih penerima';
  }
}

function renderTransferModal() {
  if (!transferModalEl) return;
  if (transferCashTextEl) transferCashTextEl.textContent = formatRupiah(rpState.cash);

  const nearbyList = getNearbyPlayersForTransfer(4.0);
  const onlineList = getOnlinePlayersForTransfer();

  if (transferTabNearbyBtn) {
    transferTabNearbyBtn.classList.toggle('is-active', activeTransferMode === 'nearby');
    transferTabNearbyBtn.textContent = `🤝 Tatap Muka (< 4m) (${nearbyList.length})`;
  }
  if (transferTabOnlineBtn) {
    transferTabOnlineBtn.classList.toggle('is-active', activeTransferMode === 'online');
    transferTabOnlineBtn.textContent = `📱 Warga Online (m-Banking) (${onlineList.length})`;
  }
  if (transferModeBadgeEl) {
    transferModeBadgeEl.textContent = activeTransferMode === 'nearby'
      ? 'Mode Tatap Muka (< 4 meter)'
      : 'Mode m-Banking Jarak Jauh';
  }

  const activeList = activeTransferMode === 'nearby' ? nearbyList : onlineList;
  if (selectedTransferTargetUid && !activeList.some((it) => it.uid === selectedTransferTargetUid)) {
    if (activeTransferMode === 'nearby' && activeList.length > 0) {
      selectedTransferTargetUid = activeList[0].uid;
      selectedTransferTargetName = activeList[0].name;
    } else if (!onlinePlayersMap.has(selectedTransferTargetUid)) {
      selectedTransferTargetUid = null;
      selectedTransferTargetName = '';
    }
  } else if (!selectedTransferTargetUid && activeTransferMode === 'nearby' && activeList.length > 0) {
    selectedTransferTargetUid = activeList[0].uid;
    selectedTransferTargetName = activeList[0].name;
  }

  updateSelectedTransferLabel();

  if (!transferRecipientListEl) return;
  transferRecipientListEl.innerHTML = '';

  if (!isOnlineConnected) {
    const empty = document.createElement('div');
    empty.className = 'menu-row';
    const info = document.createElement('div');
    info.className = 'menu-info';
    const nm = document.createElement('div');
    nm.className = 'menu-name';
    nm.textContent = 'Mode Offline Solo';
    const eff = document.createElement('div');
    eff.className = 'menu-effect';
    eff.textContent = 'Transfer uang antar-player membutuhkan server multiplayer online.';
    info.append(nm, eff);
    empty.appendChild(info);
    transferRecipientListEl.appendChild(empty);
  } else if (activeList.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'menu-row';
    const info = document.createElement('div');
    info.className = 'menu-info';
    const nm = document.createElement('div');
    nm.className = 'menu-name';
    nm.textContent = activeTransferMode === 'nearby'
      ? 'Tidak ada warga dalam radius < 4 meter'
      : 'Belum ada warga lain yang online';
    const eff = document.createElement('div');
    eff.className = 'menu-effect';
    eff.textContent = activeTransferMode === 'nearby'
      ? 'Dekati warga lain (< 4m) atau pilih tab "Warga Online (m-Banking)" untuk transfer jarak jauh.'
      : 'Tunggu warga lain masuk ke Kota Priangan Baru.';
    info.append(nm, eff);
    empty.appendChild(info);
    transferRecipientListEl.appendChild(empty);
  } else {
    activeList.forEach((p) => {
      const row = document.createElement('div');
      row.className = 'menu-row';
      const isSelected = p.uid === selectedTransferTargetUid;
      if (isSelected) {
        row.style.borderColor = 'rgba(250, 204, 21, 0.65)';
        row.style.background = 'rgba(250, 204, 21, 0.09)';
      }

      const info = document.createElement('div');
      info.className = 'menu-info';
      const nm = document.createElement('div');
      nm.className = 'menu-name';
      nm.textContent = p.name;
      const eff = document.createElement('div');
      eff.className = 'menu-effect';
      const distText = Number.isFinite(p.dist) ? ` · Jarak ${p.dist.toFixed(1)}m` : ' · Online';
      eff.textContent = `${p.job}${distText}`;
      info.append(nm, eff);

      const acts = document.createElement('div');
      acts.className = 'menu-action';
      const pickBtn = document.createElement('button');
      pickBtn.type = 'button';
      pickBtn.className = isSelected ? 'btn-gold' : 'btn-primary';
      pickBtn.textContent = isSelected ? 'Dipilih ✓' : 'Pilih';
      pickBtn.addEventListener('click', () => {
        selectedTransferTargetUid = p.uid;
        selectedTransferTargetName = p.name;
        renderTransferModal();
      });
      acts.appendChild(pickBtn);
      row.append(info, acts);
      transferRecipientListEl.appendChild(row);
    });
  }

  if (transferSubmitBtn) {
    transferSubmitBtn.disabled = isTransferInFlight || !isOnlineConnected;
  }
}



// =========================================================================
// 7A-TER. UPDATE 2.0A: PRIANGAN PHONE & RADIO WALKIE-TALKIE (PEERJS + WEB AUDIO)
// =========================================================================
let hudPhoneBtnEl = null;
let hudRadioBtnEl = null;
let prianganPhonePanelEl = null;
let phoneCloseBtnEl = null;
let phoneAppTitleEl = null;
let phoneAppSubEl = null;
let phoneBodyEl = null;
let phoneStatusSignalEl = null;
let phoneDockBtns = null;

let walkiePanelEl = null;
let walkieCloseBtnEl = null;
let walkieFreqDisplayEl = null;
let walkieChannelBadgeEl = null;
let walkieChannelDescEl = null;
let walkieTxStatusEl = null;
let walkieChDownBtn = null;
let walkieChUpBtn = null;
let walkieChInputEl = null;
let walkiePowerBtnEl = null;
let walkiePresetSelectEl = null;
let walkiePttBtnEl = null;
let walkieListenersListEl = null;

let phoneChatMode = 'dm';
let phoneSelectedDmUid = '';
let phoneSelectedGroupId = 'paguyuban_warga';
const phoneDmMessages = [];
const seenPhoneDmKeys = new Set();
const phoneGroupMessagesMap = new Map();
const seenPhoneGroupKeys = new Set();
const phoneServiceDispatches = [];
const seenDispatchAlertKeys = new Set();
let lastServiceDispatchSentAt = 0;
const phoneNewsEntries = [];
const seenPhoneNewsKeys = new Set();
let mbankingHistoryCache = null;

const PHONE_GROUPS = [
  { id: 'paguyuban_warga', label: 'Paguyuban Warga Kota' },
  { id: 'komunitas_otomotif', label: 'Komunitas Otomotif & Touring' },
  { id: 'paguyuban_umkm', label: 'Paguyuban UMKM & Niaga' },
  { id: 'info_instansi', label: 'Koordinasi Instansi & Dinas' }
];

function getAllPhoneChatGroups() {
  const merged = [...PHONE_GROUPS];
  paguyubansMap.forEach((pgy, pid) => {
    if (!pid || !pgy?.name) return;
    const gid = `paguyuban_${pid}`;
    if (!merged.some((g) => g.id === gid)) {
      merged.push({ id: gid, label: `🤝 ${pgy.name}` });
    }
  });
  return merged;
}

const attachedCommunityGroups = new Set();
function attachCommunityChatGroup(groupId) {
  if (!fbApi || !fbDb || !groupId || attachedCommunityGroups.has(groupId)) return;
  attachedCommunityGroups.add(groupId);
  try {
    const gQuery = fbApi.query(fbApi.ref(fbDb, `community_chats/${groupId}`), fbApi.limitToLast(25));
    fbApi.onChildAdded(gQuery, (snap) => {
      const key = `${groupId}:${snap.key}`;
      const val = snap.val();
      if (!snap.key || !val || seenPhoneGroupKeys.has(key)) return;
      seenPhoneGroupKeys.add(key);
      const arr = phoneGroupMessagesMap.get(groupId) || [];
      arr.push({
        id: snap.key,
        groupId,
        senderId: String(val.senderId || ''),
        senderName: String(val.senderName || 'Warga').slice(0, 24),
        text: String(val.text || '').trim().slice(0, 160),
        createdAt: Number(val.createdAt || Date.now())
      });
      if (arr.length > 30) arr.shift();
      phoneGroupMessagesMap.set(groupId, arr);
      if (isPhoneOpen && activePhoneApp === 'chat' && phoneChatMode === 'group' && phoneSelectedGroupId === groupId) {
        renderPrianganPhoneBody();
      }
    }, () => {
      attachedCommunityGroups.delete(groupId);
    });
  } catch {
    attachedCommunityGroups.delete(groupId);
  }
}

const SERVICE_DISPATCH_TYPES = {
  ojek_taksi: { id: 'ojek_taksi', icon: '🛵', label: 'Ojek / Taksi', colorHex: 0xfacc15 },
  montir: { id: 'montir', icon: '🔧', label: 'Montir Bengkel', colorHex: 0xf97316 },
  medis: { id: 'medis', icon: '🚑', label: 'Medis RS', colorHex: 0xef4444 },
  polisi: { id: 'polisi', icon: '🚓', label: 'Polisi Polres', colorHex: 0x3b82f6 }
};

function getMBankingHistoryStorageKey() {
  return `priangan_mbank_hist_${myPlayerId || 'local'}`;
}

function getMBankingHistory() {
  if (Array.isArray(mbankingHistoryCache)) return mbankingHistoryCache;
  try {
    const raw = localStorage.getItem(getMBankingHistoryStorageKey());
    const parsed = raw ? JSON.parse(raw) : [];
    mbankingHistoryCache = Array.isArray(parsed) ? parsed.slice(0, 15) : [];
  } catch {
    mbankingHistoryCache = [];
  }
  return mbankingHistoryCache;
}

function recordMBankingHistory(direction, counterpartyName, amount, note = 'Transfer') {
  const list = getMBankingHistory();
  list.unshift({
    dir: direction === 'in' ? 'in' : 'out',
    name: String(counterpartyName || 'Warga').slice(0, 28),
    amount: Math.max(0, Math.round(Number(amount || 0))),
    note: String(note || 'Transfer').slice(0, 36),
    at: Date.now()
  });
  if (list.length > 15) list.length = 15;
  mbankingHistoryCache = list;
  try {
    localStorage.setItem(getMBankingHistoryStorageKey(), JSON.stringify(list));
  } catch {}
}

function doesPlayerMatchServiceDispatch(serviceId) {
  if (isAdmin) return true;
  if (!rpState.onDuty) return false;
  if (serviceId === 'ojek_taksi') {
    return rpState.activeJobId === 'ojol' || rpState.activeJobId === 'jurnalis_taksi' || rpState.orgId === 'jurnalis_taksi';
  }
  if (serviceId === 'montir') {
    return rpState.activeJobId === 'mekanik' || rpState.orgId === 'mekanik' || rpState.orgId === 'bengkel_pusat';
  }
  if (serviceId === 'medis') {
    return rpState.activeJobId === 'ems' || rpState.orgId === 'ems' || rpState.orgId === 'bidang_kesehatan';
  }
  if (serviceId === 'polisi') {
    return rpState.activeJobId === 'polres' || rpState.orgId === 'polres' || rpState.orgId === 'bidang_keamanan';
  }
  return false;
}

function findOnlinePlayerByNameOrUid(rawQuery) {
  const q = String(rawQuery || '').trim();
  if (!q) return null;
  if (onlinePlayersMap.has(q) && q !== myPlayerId) {
    return { uid: q, ...(onlinePlayersMap.get(q) || {}) };
  }
  const lower = q.toLowerCase();
  let found = null;
  onlinePlayersMap.forEach((p, uid) => {
    if (found || uid === myPlayerId) return;
    const pName = String(p?.name || '').trim().toLowerCase();
    if (pName === lower || pName.includes(lower) || uid.toLowerCase() === lower) {
      found = { uid, ...(p || {}) };
    }
  });
  return found;
}

function formatShortTimeHm(ts) {
  const d = new Date(Number(ts || Date.now()));
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function updatePhoneSignalBar() {
  if (!phoneStatusSignalEl) return;
  phoneStatusSignalEl.textContent = isOnlineConnected
    ? `Online · ${Math.max(1, onlinePlayersMap.size)} Warga`
    : 'Offline';
}

function setPrianganPhoneOpen(open, targetApp = null) {
  isPhoneOpen = Boolean(open);
  if (targetApp) activePhoneApp = targetApp;
  if (isPhoneOpen) {
    try { localStorage.setItem('priangan_phone_used_v1', '1'); } catch {}
    if (typeof updateNewbieGuideUI === 'function') updateNewbieGuideUI();
    closeHudMenuDrawer();
    if (!isMobileTouchMode && document.pointerLockElement === canvas && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch {}
    }
    updateDayNightCycle(true, Boolean(player && player.root && player.root.position.y < -100));
    updatePhoneSignalBar();
    renderPrianganPhoneBody();
  }
  if (prianganPhonePanelEl) prianganPhonePanelEl.classList.toggle('is-open', isPhoneOpen);
  if (hudPhoneBtnEl) hudPhoneBtnEl.classList.toggle('is-active', isPhoneOpen);
  if (pointerHintEl) pointerHintEl.classList.toggle('is-hidden', isMobileTouchMode || isPointerLocked || !hasEnteredGame || Boolean(activeModal) || isChatOpen || isPhoneOpen);
}

function togglePrianganPhone(targetApp = null) {
  if (!hasEnteredGame) return;
  if (isPhoneOpen && (!targetApp || targetApp === activePhoneApp)) {
    setPrianganPhoneOpen(false);
  } else {
    if (activeModal) closeModal();
    setPrianganPhoneOpen(true, targetApp || activePhoneApp);
  }
}

function renderPrianganPhoneBody() {
  if (!phoneBodyEl) return;
  phoneDockBtns.forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.phoneApp === activePhoneApp);
  });
  updatePhoneSignalBar();
  phoneBodyEl.innerHTML = '';

  if (activePhoneApp === 'chat') {
    if (phoneAppTitleEl) phoneAppTitleEl.textContent = '💬 Pesan & Komunitas';
    if (phoneAppSubEl) phoneAppSubEl.textContent = phoneChatMode === 'dm' ? 'Pesan Pribadi Antarwarga' : 'Saluran Grup Paguyuban';

    const seg = document.createElement('div');
    seg.className = 'phone-seg-row';
    const btnDm = document.createElement('button');
    btnDm.type = 'button';
    btnDm.className = `phone-seg-btn${phoneChatMode === 'dm' ? ' is-active' : ''}`;
    btnDm.textContent = 'Pesan Pribadi';
    btnDm.addEventListener('click', () => { phoneChatMode = 'dm'; renderPrianganPhoneBody(); });

    const btnGrp = document.createElement('button');
    btnGrp.type = 'button';
    btnGrp.className = `phone-seg-btn${phoneChatMode === 'group' ? ' is-active' : ''}`;
    btnGrp.textContent = 'Grup Paguyuban';
    btnGrp.addEventListener('click', () => { phoneChatMode = 'group'; renderPrianganPhoneBody(); });
    seg.append(btnDm, btnGrp);
    phoneBodyEl.appendChild(seg);

    if (phoneChatMode === 'dm') {
      const onlineTargets = [];
      onlinePlayersMap.forEach((p, uid) => {
        if (uid && uid !== myPlayerId) onlineTargets.push({ uid, name: p?.name || 'Warga' });
      });

      const targetCard = document.createElement('div');
      targetCard.className = 'phone-card';
      const sel = document.createElement('select');
      sel.className = 'phone-select';
      const defOpt = document.createElement('option');
      defOpt.value = '';
      defOpt.textContent = onlineTargets.length > 0 ? '-- Pilih Warga Online --' : '-- Belum ada warga lain online --';
      sel.appendChild(defOpt);
      onlineTargets.forEach((t) => {
        const opt = document.createElement('option');
        opt.value = t.uid;
        opt.textContent = `${t.name} (${t.uid.slice(0, 6)})`;
        if (t.uid === phoneSelectedDmUid) opt.selected = true;
        sel.appendChild(opt);
      });
      sel.addEventListener('change', () => {
        phoneSelectedDmUid = sel.value;
        renderPrianganPhoneBody();
      });

      const manualTarget = document.createElement('input');
      manualTarget.type = 'text';
      manualTarget.className = 'phone-input';
      manualTarget.placeholder = 'Atau ketik Nama / ID warga tujuan...';

      const msgList = document.createElement('div');
      msgList.className = 'phone-msg-list';
      const filtered = phoneDmMessages.filter((m) =>
        !phoneSelectedDmUid || m.peerUid === phoneSelectedDmUid || m.toUid === phoneSelectedDmUid || m.fromUid === phoneSelectedDmUid
      );
      if (filtered.length === 0) {
        const empty = document.createElement('div');
        empty.style.cssText = 'font-size: 11.5px; color: #94a3b8; text-align: center; padding: 12px 4px;';
        empty.textContent = 'Belum ada pesan pribadi. Pilih warga atau ketik nama/ID lalu kirim pesan.';
        msgList.appendChild(empty);
      } else {
        filtered.slice(-20).forEach((m) => {
          const item = document.createElement('div');
          item.className = `phone-msg-item${m.isMine ? ' is-mine' : ''}`;
          const meta = document.createElement('div');
          meta.className = 'phone-msg-meta';
          meta.textContent = `${m.isMine ? `Ke ${m.toName}` : `Dari ${m.fromName}`} · ${formatShortTimeHm(m.createdAt)}`;
          const body = document.createElement('div');
          body.textContent = m.text;
          item.append(meta, body);
          msgList.appendChild(item);
        });
      }

      const form = document.createElement('form');
      form.style.cssText = 'display: flex; gap: 6px;';
      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'phone-input';
      input.maxLength = 160;
      input.placeholder = 'Tulis pesan pribadi...';
      const sendBtn = document.createElement('button');
      sendBtn.type = 'submit';
      sendBtn.className = 'btn-primary';
      sendBtn.textContent = 'Kirim';
      form.append(input, sendBtn);

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const txt = input.value.trim().slice(0, 160);
        if (!txt) return;
        const manualQ = manualTarget.value.trim();
        const matched = manualQ ? findOnlinePlayerByNameOrUid(manualQ) : (phoneSelectedDmUid ? { uid: phoneSelectedDmUid, ...(onlinePlayersMap.get(phoneSelectedDmUid) || {}) } : null);
        const targetUid = matched?.uid || (manualQ && !manualQ.includes(' ') ? manualQ : '');
        if (!targetUid || targetUid === myPlayerId) {
          showToast('Pilih warga tujuan yang valid terlebih dahulu.', true);
          return;
        }
        const targetName = String(matched?.name || onlinePlayersMap.get(targetUid)?.name || manualQ || 'Warga').slice(0, 24);
        const nowTs = Date.now();
        const msgRec = {
          id: `dm_${nowTs}_${Math.random().toString(36).slice(2, 6)}`,
          fromUid: myPlayerId,
          fromName: rpState.playerName,
          toUid: targetUid,
          toName: targetName,
          peerUid: targetUid,
          text: txt,
          createdAt: nowTs,
          isMine: true
        };
        phoneDmMessages.push(msgRec);
        if (phoneDmMessages.length > 40) phoneDmMessages.shift();
        if (isOnlineConnected && fbApi && fbDb) {
          fbApi.push(fbApi.ref(fbDb, `private_messages/${targetUid}`), {
            fromUid: myPlayerId,
            fromName: rpState.playerName,
            toUid: targetUid,
            toName: targetName,
            text: txt,
            createdAt: nowTs
          }).catch(() => {});
        } else {
          showToast('Pesan tersimpan lokal (Mode Offline).');
        }
        phoneSelectedDmUid = targetUid;
        input.value = '';
        if (typeof playSfxChime === 'function') playSfxChime('phone');
        renderPrianganPhoneBody();
      });

      targetCard.append(sel, manualTarget, msgList, form);
      phoneBodyEl.appendChild(targetCard);
      msgList.scrollTop = msgList.scrollHeight;
    } else {
      const grpCard = document.createElement('div');
      grpCard.className = 'phone-card';
      const gSel = document.createElement('select');
      gSel.className = 'phone-select';
      const allGroups = getAllPhoneChatGroups();
      if (!allGroups.some((g) => g.id === phoneSelectedGroupId)) {
        phoneSelectedGroupId = allGroups[0]?.id || 'paguyuban_warga';
      }
      allGroups.forEach((g) => {
        const opt = document.createElement('option');
        opt.value = g.id;
        opt.textContent = g.label;
        if (g.id === phoneSelectedGroupId) opt.selected = true;
        gSel.appendChild(opt);
      });
      gSel.addEventListener('change', () => {
        phoneSelectedGroupId = gSel.value;
        renderPrianganPhoneBody();
      });

      const listEl = document.createElement('div');
      listEl.className = 'phone-msg-list';
      const msgs = phoneGroupMessagesMap.get(phoneSelectedGroupId) || [];
      if (msgs.length === 0) {
        const empty = document.createElement('div');
        empty.style.cssText = 'font-size: 11.5px; color: #94a3b8; text-align: center; padding: 12px 4px;';
        empty.textContent = 'Belum ada obrolan di grup paguyuban ini.';
        listEl.appendChild(empty);
      } else {
        msgs.slice(-24).forEach((m) => {
          const item = document.createElement('div');
          item.className = `phone-msg-item${m.senderId === myPlayerId ? ' is-mine' : ''}`;
          const meta = document.createElement('div');
          meta.className = 'phone-msg-meta';
          meta.textContent = `${m.senderName || 'Warga'} · ${formatShortTimeHm(m.createdAt)}`;
          const body = document.createElement('div');
          body.textContent = m.text;
          item.append(meta, body);
          listEl.appendChild(item);
        });
      }

      const gForm = document.createElement('form');
      gForm.style.cssText = 'display: flex; gap: 6px;';
      const gInput = document.createElement('input');
      gInput.type = 'text';
      gInput.className = 'phone-input';
      gInput.maxLength = 160;
      gInput.placeholder = 'Kirim ke grup paguyuban...';
      const gBtn = document.createElement('button');
      gBtn.type = 'submit';
      gBtn.className = 'btn-primary';
      gBtn.textContent = 'Kirim';
      gForm.append(gInput, gBtn);

      gForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const txt = gInput.value.trim().slice(0, 160);
        if (!txt) return;
        const payload = {
          groupId: phoneSelectedGroupId,
          senderId: myPlayerId || 'local',
          senderName: rpState.playerName,
          text: txt,
          createdAt: Date.now()
        };
        if (isOnlineConnected && fbApi && fbDb) {
          fbApi.push(fbApi.ref(fbDb, `community_chats/${phoneSelectedGroupId}`), payload).catch(() => {});
        } else {
          const arr = phoneGroupMessagesMap.get(phoneSelectedGroupId) || [];
          arr.push(payload);
          if (arr.length > 30) arr.shift();
          phoneGroupMessagesMap.set(phoneSelectedGroupId, arr);
        }
        gInput.value = '';
        renderPrianganPhoneBody();
      });

      grpCard.append(gSel, listEl, gForm);
      phoneBodyEl.appendChild(grpCard);
      listEl.scrollTop = listEl.scrollHeight;
    }
  } else if (activePhoneApp === 'dispatch') {
    if (phoneAppTitleEl) phoneAppTitleEl.textContent = '🚨 Layanan Kota & Darurat';
    if (phoneAppSubEl) phoneAppSubEl.textContent = 'Ketuk layanan untuk kirim titik GPS Anda ke petugas';

    const noteInput = document.createElement('input');
    noteInput.type = 'text';
    noteInput.className = 'phone-input';
    noteInput.maxLength = 80;
    noteInput.placeholder = 'Catatan lokasi singkat (opsional, mis. Depan Alun-Alun)';

    const grid = document.createElement('div');
    grid.className = 'phone-dispatch-grid';
    Object.values(SERVICE_DISPATCH_TYPES).forEach((svc) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'phone-dispatch-btn';
      const ic = document.createElement('span');
      ic.style.fontSize = '18px';
      ic.textContent = svc.icon;
      const lb = document.createElement('span');
      lb.textContent = svc.label;
      btn.append(ic, lb);
      btn.addEventListener('click', () => sendCitizenServiceDispatch(svc.id, noteInput.value));
      grid.appendChild(btn);
    });

    const callCard = document.createElement('div');
    callCard.className = 'phone-card';
    callCard.append(noteInput, grid);
    phoneBodyEl.appendChild(callCard);

    const feedCard = document.createElement('div');
    feedCard.className = 'phone-card';
    const feedTitle = document.createElement('div');
    feedTitle.style.cssText = 'font-size: 12px; font-weight: 800; color: #fde047;';
    feedTitle.textContent = 'Panggilan Masuk & Status Petugas';
    feedCard.appendChild(feedTitle);

    if (phoneServiceDispatches.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'font-size: 11.5px; color: #94a3b8;';
      empty.textContent = 'Belum ada panggilan layanan aktif.';
      feedCard.appendChild(empty);
    } else {
      phoneServiceDispatches.slice(0, 8).forEach((d) => {
        const svcMeta = SERVICE_DISPATCH_TYPES[d.serviceId] || { icon: '📍', label: 'Layanan', colorHex: 0x38bdf8 };
        const row = document.createElement('div');
        row.style.cssText = 'padding: 8px; border-radius: 8px; background: rgba(15, 23, 42, 0.72); border: 1px solid rgba(148,163,184,0.16); display: flex; flex-direction: column; gap: 5px;';
        const head = document.createElement('div');
        head.style.cssText = 'font-size: 12px; font-weight: 700; color: #f8fafc;';
        head.textContent = `${svcMeta.icon} ${svcMeta.label} · ${d.callerName || 'Warga'}`;
        const sub = document.createElement('div');
        sub.style.cssText = 'font-size: 11px; color: #cbd5e1;';
        const distM = (player && player.root)
          ? Math.round(Math.hypot(player.root.position.x - Number(d.x || 0), player.root.position.z - Number(d.z || 0)))
          : 0;
        sub.textContent = `${d.locationDesc || `Koordinat (${Math.round(d.x || 0)}, ${Math.round(d.z || 0)})`} · ${distM}m · ${formatShortTimeHm(d.createdAt)}${d.acceptedBy ? ` · Ditangani: ${d.acceptedBy}` : ''}`;
        row.append(head, sub);

        if (doesPlayerMatchServiceDispatch(d.serviceId) || d.callerUid === myPlayerId) {
          const actRow = document.createElement('div');
          actRow.style.cssText = 'display: flex; gap: 6px; margin-top: 2px;';
          const gpsBtn = document.createElement('button');
          gpsBtn.type = 'button';
          gpsBtn.className = 'btn-primary';
          gpsBtn.style.cssText = 'min-height: 32px; padding: 4px 10px; font-size: 11px; flex: 1;';
          gpsBtn.textContent = '📍 Arahkan GPS';
          gpsBtn.addEventListener('click', () => {
            navGuide = {
              x: Number(d.x || 0),
              z: Number(d.z || 0),
              label: `${svcMeta.label}: ${d.callerName || 'Warga'}`,
              colorHex: svcMeta.colorHex
            };
            showToast(`GPS diarahkan ke titik panggilan ${d.callerName || 'Warga'} (${distM}m).`);
          });
          actRow.appendChild(gpsBtn);

          if (doesPlayerMatchServiceDispatch(d.serviceId) && !d.acceptedBy && d.id) {
            const takeBtn = document.createElement('button');
            takeBtn.type = 'button';
            takeBtn.className = 'btn-gold';
            takeBtn.style.cssText = 'min-height: 32px; padding: 4px 10px; font-size: 11px;';
            takeBtn.textContent = '✓ Ambil';
            takeBtn.addEventListener('click', () => {
              d.acceptedBy = rpState.playerName;
              if (isOnlineConnected && fbApi && fbDb) {
                fbApi.update(fbApi.ref(fbDb, `service_dispatches/${d.id}`), {
                  acceptedBy: rpState.playerName,
                  acceptedUid: myPlayerId
                }).catch(() => {});
              }
              navGuide = {
                x: Number(d.x || 0),
                z: Number(d.z || 0),
                label: `${svcMeta.label}: ${d.callerName || 'Warga'}`,
                colorHex: svcMeta.colorHex
              };
              showToast(`Order ${svcMeta.label} diambil! GPS diarahkan ke ${d.callerName}.`);
              renderPrianganPhoneBody();
            });
            actRow.appendChild(takeBtn);
          }
          row.appendChild(actRow);
        }
        feedCard.appendChild(row);
      });
    }
    phoneBodyEl.appendChild(feedCard);
  } else if (activePhoneApp === 'mbanking') {
    if (phoneAppTitleEl) phoneAppTitleEl.textContent = '💳 M-Banking Priangan';
    if (phoneAppSubEl) phoneAppSubEl.textContent = 'Transfer jarak jauh & cek riwayat transaksi';

    const balCard = document.createElement('div');
    balCard.className = 'phone-card';
    const row1 = document.createElement('div');
    row1.style.cssText = 'display: flex; justify-content: space-between; font-size: 12.5px; font-variant-numeric: tabular-nums;';
    row1.innerHTML = '';
    const l1 = document.createElement('span');
    l1.textContent = 'Tunai (Dompet Transfer):';
    const v1 = document.createElement('strong');
    v1.style.color = '#86efac';
    v1.textContent = formatRupiah(rpState.cash);
    row1.append(l1, v1);

    const row2 = document.createElement('div');
    row2.style.cssText = 'display: flex; justify-content: space-between; font-size: 12.5px; font-variant-numeric: tabular-nums;';
    const l2 = document.createElement('span');
    l2.textContent = 'Saldo Bank / ATM:';
    const v2 = document.createElement('strong');
    v2.style.color = '#7dd3fc';
    v2.textContent = formatRupiah(rpState.bank);
    row2.append(l2, v2);
    balCard.append(row1, row2);
    phoneBodyEl.appendChild(balCard);

    const tfCard = document.createElement('form');
    tfCard.className = 'phone-card';
    const tfHead = document.createElement('div');
    tfHead.style.cssText = 'font-size: 12px; font-weight: 800; color: #fde047;';
    tfHead.textContent = 'Transfer Jarak Jauh Antarwarga';

    const rSel = document.createElement('select');
    rSel.className = 'phone-select';
    const rDef = document.createElement('option');
    rDef.value = '';
    rDef.textContent = '-- Pilih Warga Online --';
    rSel.appendChild(rDef);
    onlinePlayersMap.forEach((p, uid) => {
      if (!uid || uid === myPlayerId) return;
      const opt = document.createElement('option');
      opt.value = uid;
      opt.textContent = `${p?.name || 'Warga'} (${uid.slice(0, 6)})`;
      rSel.appendChild(opt);
    });

    const rManual = document.createElement('input');
    rManual.type = 'text';
    rManual.className = 'phone-input';
    rManual.placeholder = 'Atau ketik Nama / ID penerima...';

    const amtInput = document.createElement('input');
    amtInput.type = 'number';
    amtInput.className = 'phone-input';
    amtInput.min = '1';
    amtInput.step = '1';
    amtInput.inputMode = 'numeric';
    amtInput.placeholder = 'Nominal (harus > 0, mis. 25000)';
    amtInput.required = true;

    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = 'btn-primary';
    submitBtn.textContent = '💸 Kirim Transfer M-Banking';

    tfCard.append(tfHead, rSel, rManual, amtInput, submitBtn);
    tfCard.addEventListener('submit', async (e) => {
      e.preventDefault();
      const rawManual = rManual.value.trim();
      const matched = rawManual ? findOnlinePlayerByNameOrUid(rawManual) : null;
      const targetUid = matched?.uid || rSel.value || '';
      const rawAmt = String(amtInput.value || '').trim();
      if (!/^\d+$/.test(rawAmt) || Number(rawAmt) <= 0) {
        showToast('Nominal transfer M-Banking harus angka bulat lebih dari Rp 0.', true);
        return;
      }
      if (!targetUid) {
        showToast('Pilih warga penerima online atau masukkan Nama/ID warga yang sedang online.', true);
        return;
      }
      submitBtn.disabled = true;
      const ok = await executePlayerMoneyTransfer(targetUid, rawAmt);
      submitBtn.disabled = false;
      if (ok) {
        amtInput.value = '';
        renderPrianganPhoneBody();
      }
    });
    phoneBodyEl.appendChild(tfCard);

    const histCard = document.createElement('div');
    histCard.className = 'phone-card';
    const histHead = document.createElement('div');
    histHead.style.cssText = 'font-size: 12px; font-weight: 800; color: #cbd5e1;';
    histHead.textContent = 'Riwayat Transaksi Singkat';
    histCard.appendChild(histHead);

    const histList = getMBankingHistory();
    if (histList.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'font-size: 11.5px; color: #94a3b8;';
      empty.textContent = 'Belum ada riwayat transaksi M-Banking.';
      histCard.appendChild(empty);
    } else {
      histList.slice(0, 8).forEach((tx) => {
        const row = document.createElement('div');
        row.style.cssText = 'display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 11.5px; padding-bottom: 5px; border-bottom: 1px solid rgba(148,163,184,0.1); font-variant-numeric: tabular-nums;';
        const left = document.createElement('div');
        left.textContent = `${tx.dir === 'in' ? '⬇️ Dari' : '⬆️ Ke'} ${tx.name} · ${formatShortTimeHm(tx.at)}`;
        const right = document.createElement('strong');
        right.style.color = tx.dir === 'in' ? '#86efac' : '#fca5a5';
        right.textContent = `${tx.dir === 'in' ? '+' : '-'}${formatRupiah(tx.amount)}`;
        row.append(left, right);
        histCard.appendChild(row);
      });
    }
    phoneBodyEl.appendChild(histCard);
  } else if (activePhoneApp === 'news') {
    if (phoneAppTitleEl) phoneAppTitleEl.textContent = '📰 Priangan News';
    if (phoneAppSubEl) phoneAppSubEl.textContent = 'Info kota, tarif pajak & pengumuman Wali Kota';

    const cityCard = document.createElement('div');
    cityCard.className = 'phone-card';
    const mayorLine = document.createElement('div');
    mayorLine.style.cssText = 'font-size: 12px; color: #e2e8f0;';
    mayorLine.textContent = `Wali Kota Aktif: ${getActiveMayorDisplayName()}`;
    const taxLine = document.createElement('div');
    taxLine.style.cssText = 'font-size: 12px; color: #fde047; font-weight: 700;';
    const activeProgMeta = (typeof POLICY_PROGRAM_META !== 'undefined' && (POLICY_PROGRAM_META[cityPolicyState.priorityProgram] || POLICY_PROGRAM_META.none)) || null;
    taxLine.textContent = `Tarif Pajak Penjualan: ${getEffectiveSalesTaxRate()}% · Program: ${activeProgMeta?.shortName || activeProgMeta?.name || 'Reguler'}`;
    cityCard.append(mayorLine, taxLine);
    phoneBodyEl.appendChild(cityCard);

    if (canGovernCityPolicy()) {
      const pubForm = document.createElement('form');
      pubForm.className = 'phone-card';
      const pubTitle = document.createElement('div');
      pubTitle.style.cssText = 'font-size: 12px; font-weight: 800; color: #7dd3fc;';
      pubTitle.textContent = 'Terbitkan Berita / Event / Lowongan (Wali Kota)';
      const catSel = document.createElement('select');
      catSel.className = 'phone-select';
      ['Info Event Kota', 'Lowongan Instansi', 'Tarif Pajak & Kebijakan', 'Pengumuman Umum'].forEach((c) => {
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = c;
        catSel.appendChild(opt);
      });
      const bodyInp = document.createElement('textarea');
      bodyInp.className = 'phone-textarea';
      bodyInp.maxLength = 160;
      bodyInp.placeholder = 'Tulis informasi resmi untuk seluruh warga Priangan Baru...';
      bodyInp.required = true;
      const pubBtn = document.createElement('button');
      pubBtn.type = 'submit';
      pubBtn.className = 'btn-gold';
      pubBtn.textContent = '📢 Publikasikan ke Priangan News';
      pubForm.append(pubTitle, catSel, bodyInp, pubBtn);

      pubForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const cleanText = bodyInp.value.trim().slice(0, 160);
        if (!cleanText) return;
        const author = `${rpState.playerName} (Pemkot)`;
        const headline = `[${catSel.value}] ${cleanText}`;
        const payload = {
          category: catSel.value,
          text: headline,
          author,
          authorUid: myPlayerId || 'local',
          createdAt: Date.now()
        };
        if (isOnlineConnected && fbApi && fbDb) {
          fbApi.push(fbApi.ref(fbDb, 'priangan_news'), payload).catch(() => {});
          fbApi.push(fbApi.ref(fbDb, 'announcements'), {
            text: headline,
            adminName: author,
            adminUid: myPlayerId,
            createdAt: Date.now()
          }).catch(() => {});
        } else {
          phoneNewsEntries.unshift(payload);
          showServerAnnouncement(headline, author);
        }
        bodyInp.value = '';
        showToast('📰 Berita resmi diterbitkan ke Priangan News!');
        renderPrianganPhoneBody();
      });
      phoneBodyEl.appendChild(pubForm);
    }

    const feedCard = document.createElement('div');
    feedCard.className = 'phone-card';
    const feedHead = document.createElement('div');
    feedHead.style.cssText = 'font-size: 12px; font-weight: 800; color: #fde047;';
    feedHead.textContent = 'Papan Pengumuman Kota';
    feedCard.appendChild(feedHead);

    const combinedNews = [...phoneNewsEntries];
    recentCityNewsFeed.forEach((n) => {
      if (!combinedNews.some((x) => x.text === n.text && Math.abs((x.createdAt || 0) - (n.createdAt || 0)) < 5000)) {
        combinedNews.push(n);
      }
    });
    combinedNews.sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));

    if (combinedNews.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'font-size: 11.5px; color: #94a3b8;';
      empty.textContent = 'Belum ada berita kota terbaru.';
      feedCard.appendChild(empty);
    } else {
      combinedNews.slice(0, 10).forEach((item) => {
        const box = document.createElement('div');
        box.className = 'phone-msg-item';
        const meta = document.createElement('div');
        meta.className = 'phone-msg-meta';
        meta.textContent = `${item.author || 'Pemerintah Kota'} · ${formatShortTimeHm(item.createdAt)}`;
        const txt = document.createElement('div');
        txt.textContent = item.text;
        box.append(meta, txt);
        feedCard.appendChild(box);
      });
    }
    phoneBodyEl.appendChild(feedCard);
  } else if (activePhoneApp === 'radio') {
    if (phoneAppTitleEl) phoneAppTitleEl.textContent = '📻 Radio Walkie-Talkie';
    if (phoneAppSubEl) phoneAppSubEl.textContent = 'Frekuensi suara jarak jauh CH 01–99';

    const rCard = document.createElement('div');
    rCard.className = 'phone-card';
    const status = document.createElement('div');
    status.style.cssText = 'font-size: 12.5px; color: #e2e8f0;';
    status.textContent = localRadioChannel > 0
      ? `Terhubung ke CH ${String(localRadioChannel).padStart(2, '0')} (${getRadioChannelMeta(localRadioChannel).label})`
      : 'Radio Walkie-Talkie saat ini MATI.';
    const openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'btn-gold';
    openBtn.textContent = isWalkieOpen ? 'Tutup Panel Walkie-Talkie' : '📻 Buka Panel Walkie-Talkie';
    openBtn.addEventListener('click', () => {
      toggleWalkiePanel();
      renderPrianganPhoneBody();
    });
    rCard.append(status, openBtn);
    phoneBodyEl.appendChild(rCard);
  }
}

function sendCitizenServiceDispatch(serviceId, rawNote = '') {
  const now = Date.now();
  if (now - lastServiceDispatchSentAt < 15000) {
    const rem = Math.ceil((15000 - (now - lastServiceDispatchSentAt)) / 1000);
    showToast(`Tunggu ${rem} detik sebelum mengirim panggilan layanan berikutnya.`, true);
    return;
  }
  const svcMeta = SERVICE_DISPATCH_TYPES[serviceId];
  if (!svcMeta) return;
  lastServiceDispatchSentAt = now;

  const isInside = currentInterior !== null && currentInterior.returnPos;
  const gpsX = isInside ? Number(currentInterior.returnPos.x || 0) : Number(player?.root?.position?.x || 0);
  const gpsZ = isInside ? Number(currentInterior.returnPos.z || 0) : Number(player?.root?.position?.z || 0);
  const cleanNote = String(rawNote || '').trim().slice(0, 80);
  const locationDesc = isInside
    ? `Pintu ${currentInterior.name || 'Gedung'}${cleanNote ? ` · ${cleanNote}` : ''}`
    : (cleanNote || `Koordinat (${Math.round(gpsX)}, ${Math.round(gpsZ)})`);

  const payload = {
    id: `local_${now}`,
    serviceId,
    callerUid: myPlayerId || 'local',
    callerName: rpState.playerName,
    x: Math.round(gpsX * 100) / 100,
    z: Math.round(gpsZ * 100) / 100,
    locationDesc,
    acceptedBy: '',
    createdAt: now
  };

  if (isOnlineConnected && fbApi && fbDb) {
    fbApi.push(fbApi.ref(fbDb, 'service_dispatches'), payload).catch(() => {});
  } else {
    phoneServiceDispatches.unshift(payload);
    if (phoneServiceDispatches.length > 20) phoneServiceDispatches.length = 20;
  }
  showToast(`${svcMeta.icon} Panggilan ${svcMeta.label} & titik GPS dikirim ke petugas on-duty!`);
  if (typeof playSfxChime === 'function') playSfxChime('dispatch');
  if (isPhoneOpen && activePhoneApp === 'dispatch') renderPrianganPhoneBody();
}


let lastAmbientPulseAt = 0;
function getGameAudioCtx(tryResume = true) {
  if (window.PrianganAudio && typeof window.PrianganAudio.ensureContext === 'function') {
    return window.PrianganAudio.ensureContext(tryResume);
  }
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!radioToneCtx || radioToneCtx.state === 'closed') {
      radioToneCtx = new AudioCtx();
    }
    if (tryResume && radioToneCtx.state === 'suspended') {
      radioToneCtx.resume().catch(() => {});
    }
    return radioToneCtx;
  } catch {
    return null;
  }
}

function playRadioTone(kind = 'start') {
  if (window.PrianganAudio && typeof window.PrianganAudio.playRadioTone === 'function') {
    window.PrianganAudio.playRadioTone(kind);
    return;
  }
  try {
    const ctx = getGameAudioCtx(true);
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = kind === 'start' ? 'triangle' : 'sine';
    if (kind === 'start') {
      osc.frequency.setValueAtTime(1120, now);
      osc.frequency.setValueAtTime(1440, now + 0.032);
    } else {
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.setValueAtTime(720, now + 0.038);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  } catch {}
}

function playSfxChime(kind = 'phone') {
  if (window.PrianganAudio && typeof window.PrianganAudio.playChime === 'function') {
    window.PrianganAudio.playChime(kind);
    return;
  }
  try {
    const ctx = getGameAudioCtx(true);
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const notes = kind === 'dispatch'
      ? [660, 880, 1100]
      : kind === 'cash'
      ? [880, 1175]
      : kind === 'cook'
      ? [523, 659, 784]
      : kind === 'rest'
      ? [440, 554, 659]
      : kind === 'race'
      ? [587, 740, 880, 1175]
      : [784, 1046];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'dispatch' ? 'triangle' : 'sine';
      const t0 = now + idx * 0.065;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(kind === 'dispatch' ? 0.075 : 0.06, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.15);
    });
  } catch {}
}

function playNightAmbiencePulse() {
  // Ambient malam (angin + jangkrik) kini dikelola terpusat oleh js/audio.js
  if (window.PrianganAudio) return;
  const nowMs = Date.now();
  if (nowMs - lastAmbientPulseAt < 2800) return;
  lastAmbientPulseAt = nowMs;
  try {
    const ctx = getGameAudioCtx(false);
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    [0, 0.14].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(3400 + (Math.random() * 240), now + offset);
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.linearRampToValueAtTime(0.012, now + offset + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.12);
    });
  } catch {}
}

// --- MENU POSE / EMOTE NONGKRONG ---
let hudEmoteBtnEl = null;
let emotePickerPopEl = null;
let isEmotePickerOpen = false;

function setEmotePickerOpen(nextOpen) {
  isEmotePickerOpen = Boolean(nextOpen) && hasEnteredGame && !activeModal;
  if (emotePickerPopEl) emotePickerPopEl.classList.toggle('is-open', isEmotePickerOpen);
  if (hudEmoteBtnEl) hudEmoteBtnEl.setAttribute('aria-expanded', String(isEmotePickerOpen));
}

function selectLocalEmotePose(poseId) {
  const valid = EMOTE_POSES.find((p) => p.id === poseId) || EMOTE_POSES[0];
  localEmotePose = valid.id;
  if (emotePickerPopEl) {
    emotePickerPopEl.querySelectorAll('.emote-choice-btn').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.poseId === localEmotePose);
    });
  }
  if (hudEmoteBtnEl) {
    hudEmoteBtnEl.textContent = localEmotePose === 'none' ? '🕺 Pose' : `${valid.icon} ${valid.label.split(' ')[0]}`;
  }
  setEmotePickerOpen(false);
  syncLocalPlayer(performance.now(), true);
}




function hideOfferPopup() {
  pendingIncomingOffer = null;
  if (offerPopupEl) offerPopupEl.classList.remove('is-open');
}

function showOfferPopup(offerData) {
  if (!offerData || !offerPopupEl) return;
  pendingIncomingOffer = offerData;
  offerPopupMsgEl.textContent = '';
  const prefix = document.createTextNode(`📋 ${offerData.sellerName || 'Petugas'} (${offerData.sellerRoleLabel || 'Pekerja'}) menawarkan `);
  const titleStrong = document.createElement('strong');
  titleStrong.style.color = '#fde047';
  titleStrong.textContent = offerData.title || 'Layanan';
  const mid = document.createTextNode(' seharga ');
  const priceStrong = document.createElement('strong');
  priceStrong.style.color = '#4ade80';
  priceStrong.textContent = formatRupiah(Number(offerData.price || 0));
  const suffix = document.createTextNode('. Terima?');
  offerPopupMsgEl.append(prefix, titleStrong, mid, priceStrong, suffix);

  if (offerPopupCashTextEl) offerPopupCashTextEl.textContent = formatRupiah(rpState.cash);
  if (offerPopupSplitNoteEl) {
    offerPopupSplitNoteEl.textContent = offerData.revenueMode === 'gov_split'
      ? 'Pembagian Resmi: 75% Petugas · 25% Kas Instansi'
      : 'Layanan Langsung: 100% untuk Penyedia Jasa';
  }

  for (const k in keys) keys[k] = false;
  if (typeof resetTouchInputs === 'function') resetTouchInputs();
  if (document.pointerLockElement === canvas && document.exitPointerLock) {
    try { document.exitPointerLock(); } catch {}
  }
  if (offerPopupEl) offerPopupEl.classList.add('is-open');
}


function renderJobMenuModal() {
  rpState.inventory = normalizeInventoryArray(rpState.inventory);
  jobMenuCashTextEl.textContent = formatRupiah(rpState.cash);
  jobMenuSlotsTextEl.textContent = `${rpState.inventory.length} / ${MAX_INVENTORY_SLOTS} Slot`;
  jobMenuBodyEl.innerHTML = '';

  const role = getActivePlayerServiceRole();
  if (!role) {
    const emptyBanner = document.createElement('div');
    emptyBanner.className = 'job-banner-note';
    emptyBanner.textContent = 'Anda saat ini berstatus Warga Biasa dan belum memiliki pekerjaan aktif. Lamar pekerjaan di Bursa Kerja Alun-Alun atau tunggu pelantikan instansi kedinasan.';
    jobMenuBodyEl.appendChild(emptyBanner);

    const navRow = document.createElement('div');
    navRow.style.marginTop = '10px';
    navRow.style.display = 'flex';
    navRow.style.gap = '8px';
    const gotoBursaBtn = document.createElement('button');
    gotoBursaBtn.type = 'button';
    gotoBursaBtn.className = 'btn-primary';
    gotoBursaBtn.textContent = 'Arahkan GPS ke Bursa Kerja';
    gotoBursaBtn.addEventListener('click', () => {
      navGuide = {
        x: -13.5,
        z: -35.0,
        label: 'Bursa Kerja Terpadu (Balai Kota Utara)',
        colorHex: 0x38bdf8,
        arrivalText: 'Anda tiba di Bursa Kerja Terpadu Balai Kota! Tekan [E] untuk melamar pekerjaan.'
      };
      closeModal();
      showToast('GPS diarahkan ke Bursa Kerja Balai Kota Utara!');
    });
    navRow.appendChild(gotoBursaBtn);
    jobMenuBodyEl.appendChild(navRow);
    return;
  }

  // 1. Banner Status Jabatan & Tombol Shift / Misi NPC / Mengundurkan Diri
  const banner = document.createElement('div');
  banner.className = 'jm-role-banner';
  const bannerLeft = document.createElement('div');
  const rTitle = document.createElement('div');
  rTitle.className = 'jm-role-title';
  rTitle.textContent = role.roleName;
  const rSub = document.createElement('div');
  rSub.className = 'jm-role-sub';
  const splitLabel = role.revenueMode === 'gov_split'
    ? 'Pembagian Hasil Resmi: 75% Petugas · 25% Kas Instansi'
    : 'Usaha / Mandiri: 100% Pendapatan masuk ke Anda';
  rSub.textContent = `${rpState.onDuty ? 'Status: ON DUTY' : 'Status: Siap Bekerja'} · ${splitLabel}`;
  bannerLeft.append(rTitle, rSub);
  banner.appendChild(bannerLeft);

  const bannerActions = document.createElement('div');
  bannerActions.style.display = 'flex';
  bannerActions.style.gap = '6px';
  bannerActions.style.flexWrap = 'wrap';

  if (role.supportsNpcMission) {
    const resolvedMissionJobId = rpState.activeJobId && JOB_MAP[rpState.activeJobId]
      ? rpState.activeJobId
      : (JOB_MAP[role.id] ? role.id : null);
    if (resolvedMissionJobId) {
      const npcBtn = document.createElement('button');
      npcBtn.type = 'button';
      npcBtn.className = rpState.onDuty ? 'btn-gold' : 'btn-primary';
      npcBtn.textContent = rpState.onDuty ? 'Refresh / Lanjut Tugas' : 'Mulai Shift / Misi';
      npcBtn.addEventListener('click', () => {
        if (!rpState.onDuty) {
          toggleDutyStatus(resolvedMissionJobId);
        } else {
          startActiveDutyTask(resolvedMissionJobId);
        }
        closeModal();
      });
      bannerActions.appendChild(npcBtn);
    }
  }

  if (role.supportsPengepulNav) {
    const pengepulBtn = document.createElement('button');
    pengepulBtn.type = 'button';
    pengepulBtn.className = 'btn-secondary';
    pengepulBtn.textContent = 'GPS ke Pengepul Timur';
    pengepulBtn.addEventListener('click', () => {
      navGuide = {
        x: 91.5,
        z: 7.0,
        label: 'Pos Pengepul Hasil Alam (Zona Timur)',
        colorHex: 0xf59e0b,
        arrivalText: 'Anda tiba di Pos Pengepul Hasil Alam! Tekan [E] untuk menjual hasil pancingan & tambang.'
      };
      closeModal();
      showToast('GPS diarahkan ke Pos Pengepul Timur!');
    });
    bannerActions.appendChild(pengepulBtn);
  }

  if (role.hasDealerActions) {
    const showroomBtn = document.createElement('button');
    showroomBtn.type = 'button';
    showroomBtn.className = 'btn-gold';
    showroomBtn.textContent = 'Showroom & Garasi [G]';
    showroomBtn.addEventListener('click', () => openModal('vehicle'));
    bannerActions.appendChild(showroomBtn);
  }

  const resignBtn = document.createElement('button');
  resignBtn.type = 'button';
  resignBtn.className = 'btn-danger';
  resignBtn.textContent = 'Mengundurkan Diri';
  resignBtn.addEventListener('click', () => {
    openResignConfirmModal(() => renderJobMenuModal());
  });
  bannerActions.appendChild(resignBtn);

  banner.appendChild(bannerActions);
  jobMenuBodyEl.appendChild(banner);

  // 2. Bagian Gudang / Loker Kantor
  if (Array.isArray(role.lokerStock) && role.lokerStock.length > 0) {
    const lokerSec = document.createElement('div');
    lokerSec.className = 'jm-section';

    let nearestSpot = role.workplaceSpots[0];
    let minDist = Infinity;
    role.workplaceSpots.forEach((sp) => {
      const d = Math.hypot(player.root.position.x - sp.x, player.root.position.z - sp.z);
      if (d < minDist) {
        minDist = d;
        nearestSpot = sp;
      }
    });
    const isAtWorkplace = minDist <= 16.0 || isAdmin;

    const lHead = document.createElement('div');
    lHead.className = 'jm-section-head';
    const lTitle = document.createElement('div');
    lTitle.className = 'jm-section-title';
    lTitle.textContent = `📦 Gudang / Loker Kantor (${role.workplaceLabel})`;
    const lMeta = document.createElement('div');
    lMeta.className = 'jm-section-meta';
    lMeta.textContent = isAtWorkplace
      ? `Dalam jangkauan Loker (${Math.round(minDist)}m)`
      : `Jarak ke ${nearestSpot.label}: ${Math.round(minDist)}m (Wajib <= 16m)`;
    lHead.append(lTitle, lMeta);
    lokerSec.appendChild(lHead);

    if (!isAtWorkplace && nearestSpot) {
      const gpsRow = document.createElement('div');
      gpsRow.className = 'jm-target-bar';
      const txt = document.createElement('span');
      txt.textContent = `Datangi ${nearestSpot.label} untuk mengambil stok kerja ke Tas [B].`;
      const gpsBtn = document.createElement('button');
      gpsBtn.type = 'button';
      gpsBtn.className = 'btn-secondary';
      gpsBtn.textContent = 'Arahkan GPS ke Loker';
      gpsBtn.addEventListener('click', () => {
        navGuide = { x: nearestSpot.x, z: nearestSpot.z, label: nearestSpot.label, colorHex: 0x38bdf8 };
        closeModal();
        showToast(`GPS diarahkan ke ${nearestSpot.label}!`);
      });
      gpsRow.append(txt, gpsBtn);
      lokerSec.appendChild(gpsRow);
    }

    role.lokerStock.forEach((stockCfg) => {
      const def = INVENTORY_ITEM_MAP.get(stockCfg.itemId);
      if (!def) return;
      const ownedQty = getInventoryItemQty(def.id);
      const row = document.createElement('div');
      row.className = 'menu-row';

      const info = document.createElement('div');
      info.className = 'menu-info';
      const nm = document.createElement('div');
      nm.className = 'menu-name';
      nm.textContent = `${def.icon} ${stockCfg.label}`;
      const eff = document.createElement('div');
      eff.className = 'menu-effect';
      eff.textContent = `Di Tas [B]: x${ownedQty} · ${stockCfg.cost > 0 ? `Modal Kulakan ${formatRupiah(stockCfg.cost)}` : 'Gratis untuk Petugas'}`;
      info.append(nm, eff);

      const action = document.createElement('div');
      action.className = 'menu-action';
      const takeBtn = document.createElement('button');
      takeBtn.type = 'button';
      takeBtn.className = isAtWorkplace ? 'btn-primary' : 'btn-secondary';
      takeBtn.disabled = !isAtWorkplace;
      takeBtn.textContent = stockCfg.cost > 0 ? `Ambil (${formatRupiah(stockCfg.cost)})` : 'Ambil ke Tas';
      takeBtn.addEventListener('click', () => {
        if (!isAtWorkplace) {
          showToast(`Dekati ${nearestSpot.label} (< 16m) untuk mengambil stok.`, true);
          return;
        }
        const cost = Math.max(0, Number(stockCfg.cost || 0));
        if (cost > 0 && rpState.cash < cost) {
          showToast(`Uang tunai tidak cukup! Butuh modal ${formatRupiah(cost)}.`, true);
          return;
        }
        rpState.inventory = normalizeInventoryArray(rpState.inventory);
        const hasSlot = rpState.inventory.some((it) => it.id === def.id) || rpState.inventory.length < MAX_INVENTORY_SLOTS;
        if (!hasSlot) {
          showToast(`Tas Warga penuh (${MAX_INVENTORY_SLOTS} slot)!`, true);
          return;
        }
        if (cost > 0) {
          rpState.cash -= cost;
          if (role.bizId) addBusinessTreasury(role.bizId, Math.round(cost * 0.5));
        }
        const res = addItemToInventory(def.id, def.name, def.icon, def.category, stockCfg.qty || 1);
        if (!res.ok) {
          if (cost > 0) rpState.cash += cost;
          showToast(`Tas Warga penuh (${MAX_INVENTORY_SLOTS} slot)!`, true);
          return;
        }
        saveRpState(true);
        updateRpHud(true);
        showToast(`+${stockCfg.qty || 1} ${def.icon} ${def.name} diambil dari Loker ke Tas [B].`);
        renderJobMenuModal();
      });
      action.appendChild(takeBtn);
      row.append(info, action);
      lokerSec.appendChild(row);
    });

    jobMenuBodyEl.appendChild(lokerSec);
  }

  // 3. Penawaran Produk / Layanan Antar-Pemain (< 4 meter)
  const nearby = getNearbyCitizensForOffer(4.0);
  if (!selectedJobMenuTargetUid || !nearby.some((n) => n.uid === selectedJobMenuTargetUid)) {
    selectedJobMenuTargetUid = nearby.length > 0 ? nearby[0].uid : null;
  }

  if ((Array.isArray(role.offers) && role.offers.length > 0) || role.hasPoliceActions) {
    const offerSec = document.createElement('div');
    offerSec.className = 'jm-section';

    const oHead = document.createElement('div');
    oHead.className = 'jm-section-head';
    const oTitle = document.createElement('div');
    oTitle.className = 'jm-section-title';
    oTitle.textContent = '🤝 Layanan & Penawaran Langsung ke Warga (< 4 meter)';
    const oMeta = document.createElement('div');
    oMeta.className = 'jm-section-meta';
    oMeta.textContent = nearby.length > 0
      ? `${nearby.length} warga dalam jangkauan`
      : 'Tidak ada warga dalam radius < 4m';
    oHead.append(oTitle, oMeta);
    offerSec.appendChild(oHead);

    const targetBar = document.createElement('div');
    targetBar.className = 'jm-target-bar';
    const tLabel = document.createElement('span');
    tLabel.textContent = 'Warga Target:';
    const tSelect = document.createElement('select');
    if (nearby.length === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'Dekati warga lain (< 4 meter)...';
      tSelect.appendChild(opt);
      tSelect.disabled = true;
    } else {
      nearby.forEach((n) => {
        const opt = document.createElement('option');
        opt.value = n.uid;
        opt.textContent = `${n.name} (${n.dist.toFixed(1)}m)`;
        if (n.uid === selectedJobMenuTargetUid) opt.selected = true;
        tSelect.appendChild(opt);
      });
      tSelect.addEventListener('change', () => {
        selectedJobMenuTargetUid = tSelect.value;
      });
    }
    const refreshBtn = document.createElement('button');
    refreshBtn.type = 'button';
    refreshBtn.className = 'btn-secondary';
    refreshBtn.textContent = 'Scan Sekitar';
    refreshBtn.addEventListener('click', renderJobMenuModal);
    targetBar.append(tLabel, tSelect, refreshBtn);
    offerSec.appendChild(targetBar);

    (role.offers || []).forEach((offerDef) => {
      const policyPricing = resolveOfferPricingForPolicy(role.id, offerDef, false);
      const row = document.createElement('div');
      row.className = 'menu-row';

      const info = document.createElement('div');
      info.className = 'menu-info';
      const nm = document.createElement('div');
      nm.className = 'menu-name';
      const stockSuffix = offerDef.sellerStockItemId
        ? ` (Stok Anda: x${getInventoryItemQty(offerDef.sellerStockItemId)})`
        : '';
      nm.textContent = `${offerDef.label}${stockSuffix}`;
      const eff = document.createElement('div');
      eff.className = 'menu-effect';
      eff.textContent = policyPricing.note ? `${offerDef.desc} · ${policyPricing.note}` : offerDef.desc;
      info.append(nm, eff);

      const action = document.createElement('div');
      action.className = 'menu-action';

      let priceInputEl = null;
      if (!policyPricing.isFixedPolicyTariff && Number.isFinite(offerDef.customPriceMin) && Number.isFinite(offerDef.customPriceMax)) {
        priceInputEl = document.createElement('input');
        priceInputEl.type = 'number';
        priceInputEl.className = 'jm-price-input';
        priceInputEl.min = String(offerDef.customPriceMin);
        priceInputEl.max = String(offerDef.customPriceMax);
        priceInputEl.step = '1000';
        priceInputEl.value = String(policyPricing.citizenPay);
        action.appendChild(priceInputEl);
      } else {
        const pSpan = document.createElement('span');
        pSpan.className = 'menu-price';
        pSpan.textContent = policyPricing.citizenPay === 0 ? 'GRATIS' : formatRupiah(policyPricing.citizenPay);
        action.appendChild(pSpan);
      }

      const hasStock = !offerDef.sellerStockItemId || getInventoryItemQty(offerDef.sellerStockItemId) >= 1;
      const sendBtn = document.createElement('button');
      sendBtn.type = 'button';
      sendBtn.className = nearby.length > 0 && hasStock ? 'btn-primary' : 'btn-secondary';
      sendBtn.disabled = nearby.length === 0 || !hasStock;
      sendBtn.textContent = !hasStock ? 'Stok Kosong' : 'Tawarkan';
      sendBtn.addEventListener('click', () => {
        const uid = tSelect.value;
        const picked = nearby.find((n) => n.uid === uid);
        if (!picked) {
          showToast('Pilih warga target dalam jarak < 4 meter.', true);
          return;
        }
        const customVal = priceInputEl ? Number(priceInputEl.value) : null;
        sendPlayerOffer(picked.uid, picked.name, role, offerDef, customVal);
      });
      action.appendChild(sendBtn);
      row.append(info, action);
      offerSec.appendChild(row);
    });

    // Aksi Khusus Kepolisian / Satpol PP: Surat Tilang (Denda ke Kas Pemkot) + KTP + Borgol
    if (role.hasPoliceActions) {
      const fineMult = getAppliedFineMultiplier();
      const tilangRow = document.createElement('div');
      tilangRow.className = 'menu-row';
      const tInfo = document.createElement('div');
      tInfo.className = 'menu-info';
      const tilangStock = getInventoryItemQty('surat_tilang');
      const tName = document.createElement('div');
      tName.className = 'menu-name';
      tName.textContent = `🧾 Terbitkan Surat Tilang / Denda Pelanggaran (Stok Blangko: x${tilangStock})`;
      const tEff = document.createElement('div');
      tEff.className = 'menu-effect';
      tEff.textContent = fineMult > 1
        ? 'Denda Rp 25.000 - Rp 100.000 (x1.5 Program Tertib Lalu Lintas) langsung masuk ke Kas Kota.'
        : 'Denda Rp 25.000 - Rp 100.000 langsung masuk ke Kas Pemerintah Kota (cityTreasury).';
      tInfo.append(tName, tEff);

      const tAction = document.createElement('div');
      tAction.className = 'menu-action';
      const fineInput = document.createElement('input');
      fineInput.type = 'number';
      fineInput.className = 'jm-price-input';
      fineInput.min = '25000';
      fineInput.max = '100000';
      fineInput.step = '5000';
      fineInput.value = '50000';
      const fineBtn = document.createElement('button');
      fineBtn.type = 'button';
      fineBtn.className = nearby.length > 0 && tilangStock > 0 ? 'btn-danger' : 'btn-secondary';
      fineBtn.disabled = nearby.length === 0 || tilangStock <= 0;
      fineBtn.textContent = tilangStock <= 0 ? 'Butuh Blangko' : (fineMult > 1 ? 'Kirim Tilang (1.5x)' : 'Kirim Tilang');
      fineBtn.addEventListener('click', () => {
        const uid = tSelect.value;
        const picked = nearby.find((n) => n.uid === uid);
        if (!picked || !fbApi || !fbDb) {
          showToast('Penindakan tilang memerlukan warga target terdekat & koneksi Online.', true);
          return;
        }
        if (Date.now() < (policeActionCooldowns[picked.uid] || 0)) {
          const waitSec = Math.ceil(((policeActionCooldowns[picked.uid] || 0) - Date.now()) / 1000);
          showToast(`Tunggu cooldown ${waitSec} detik sebelum menilang warga yang sama.`, true);
          return;
        }
        if (!removeItemFromInventory('surat_tilang', 1)) {
          showToast('Ambil Blangko Surat Tilang di Loker Dinas Keamanan dahulu.', true);
          return;
        }
        const baseFine = THREE.MathUtils.clamp(Math.round(Number(fineInput.value || 50000)), 25000, 100000);
        const fineAmt = Math.round(baseFine * getAppliedFineMultiplier());
        policeActionCooldowns[picked.uid] = Date.now() + POLICE_COOLDOWN_MS;
        fbApi.push(fbApi.ref(fbDb, `admin_actions/${picked.uid}`), {
          type: 'fine',
          amount: fineAmt,
          by: `${rpState.rankTitle || 'Petugas Keamanan'} (${rpState.playerName})`,
          createdAt: Date.now()
        }).catch(() => {});
        addOrgTreasury('pemkot', fineAmt);
        awardJobEarnings(10000, `Surat Tilang ${formatRupiah(fineAmt)} ke ${picked.name} masuk Kas Kota`);
        renderJobMenuModal();
      });
      tAction.append(fineInput, fineBtn);
      tilangRow.append(tInfo, tAction);
      offerSec.appendChild(tilangRow);

      const quickPolRow = document.createElement('div');
      quickPolRow.className = 'jm-target-bar';
      const quickLbl = document.createElement('span');
      quickLbl.textContent = 'Panel Penertiban Cepat:';
      const openPolBtn = document.createElement('button');
      openPolBtn.type = 'button';
      openPolBtn.className = 'btn-secondary';
      openPolBtn.disabled = nearby.length === 0;
      openPolBtn.textContent = 'Periksa KTP / Borgol Warga';
      openPolBtn.addEventListener('click', () => {
        const uid = tSelect.value;
        if (!uid) return;
        openModal('police_rp', { targetUid: uid });
      });
      quickPolRow.append(quickLbl, openPolBtn);
      offerSec.appendChild(quickPolRow);
    }

    jobMenuBodyEl.appendChild(offerSec);
  }

  // 4. Kebijakan Kota (Khusus Balai Kota / Tata Kota / Keuangan / Admin)
  if (role.hasCityPolicyActions) {
    const policySec = document.createElement('div');
    policySec.className = 'jm-section';
    const pHead = document.createElement('div');
    pHead.className = 'jm-section-head';
    const pTitle = document.createElement('div');
    pTitle.className = 'jm-section-title';
    pTitle.textContent = '🏛️ Kebijakan Pemerintah Kota Priangan Baru';
    const activeProg = POLICY_PROGRAM_META[cityPolicyState.priorityProgram] || POLICY_PROGRAM_META.none;
    const activeSec = SECURITY_LEVEL_META[cityPolicyState.securityLevel] || SECURITY_LEVEL_META.normal;
    const pMeta = document.createElement('div');
    pMeta.className = 'jm-section-meta';
    pMeta.textContent = `Kas Kota: ${formatRupiah(getCityTreasuryBalance())} · Pajak: ${cityPolicyState.salesTax}% · ${activeProg.shortName} · ${activeSec.shortLabel}`;
    pHead.append(pTitle, pMeta);
    policySec.appendChild(pHead);

    const mayorMode = canGovernCityPolicy();
    const canAnnounceCity = mayorMode || rpState.orgId === 'pemkot' || (rpState.orgId === 'bidang_tatakota' && rpState.rankLevel >= 2);

    if (mayorMode) {
      const draft = { ...cityPolicyState };
      const makeCompactGroup = (labelText, options, currentVal, onPick) => {
        const wrap = document.createElement('div');
        wrap.style.marginTop = '6px';
        const lbl = document.createElement('div');
        lbl.className = 'menu-effect';
        lbl.style.fontWeight = '700';
        lbl.style.color = '#e2e8f0';
        lbl.textContent = labelText;
        const grid = document.createElement('div');
        grid.className = 'policy-seg-grid';
        const btns = [];
        const syncBtns = (val) => {
          btns.forEach(({ b, opt }) => {
            b.classList.remove('is-active', 'is-active-gold', 'is-active-green', 'is-active-red');
            if (opt.value === val) {
              b.classList.add(opt.activeClass || 'is-active');
            }
          });
        };
        options.forEach((opt) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'policy-opt-btn';
          b.textContent = opt.label;
          b.addEventListener('click', () => {
            onPick(opt.value);
            syncBtns(opt.value);
          });
          btns.push({ b, opt });
          grid.appendChild(b);
        });
        syncBtns(currentVal);
        wrap.append(lbl, grid);
        return wrap;
      };

      policySec.appendChild(makeCompactGroup(
        'Tarif Pajak Belanja (salesTax)',
        [
          { value: 0, label: '0% Bebas Pajak', activeClass: 'is-active-green' },
          { value: 5, label: '5% Normal', activeClass: 'is-active' },
          { value: 12, label: '12% Darurat', activeClass: 'is-active-red' }
        ],
        draft.salesTax,
        (v) => { draft.salesTax = v; }
      ));

      policySec.appendChild(makeCompactGroup(
        'Alokasi Skala Gaji Pegawai Negeri',
        [
          { value: 0.7, label: '70% Hemat', activeClass: 'is-active-gold' },
          { value: 1.0, label: '100% Standar', activeClass: 'is-active' },
          { value: 1.3, label: '130% Tunjangan', activeClass: 'is-active-green' }
        ],
        draft.salaryScale,
        (v) => { draft.salaryScale = v; }
      ));

      policySec.appendChild(makeCompactGroup(
        'Level Ketertiban & Keamanan Kota',
        [
          { value: 'normal', label: 'Hijau · Normal', activeClass: 'is-active-green' },
          { value: 'siaga', label: 'Kuning · Siaga', activeClass: 'is-active-gold' },
          { value: 'darurat', label: 'Merah · Darurat', activeClass: 'is-active-red' }
        ],
        draft.securityLevel,
        (v) => { draft.securityLevel = v; }
      ));

      policySec.appendChild(makeCompactGroup(
        'Standar Tarif Layanan Dinas',
        [
          { value: 'murah', label: 'Murah / Sosial', activeClass: 'is-active-green' },
          { value: 'standar', label: 'Standar', activeClass: 'is-active' },
          { value: 'komersial', label: 'Komersial', activeClass: 'is-active-gold' }
        ],
        draft.serviceTariff,
        (v) => { draft.serviceTariff = v; }
      ));

      const progWrap = document.createElement('div');
      progWrap.style.marginTop = '8px';
      const progLbl = document.createElement('div');
      progLbl.className = 'menu-effect';
      progLbl.style.fontWeight = '700';
      progLbl.style.color = '#e2e8f0';
      progLbl.textContent = 'Program Prioritas Kota (Pilih 1 Aktif)';
      const progSel = document.createElement('select');
      progSel.className = 'admin-control-input';
      progSel.style.width = '100%';
      progSel.style.marginTop = '4px';
      Object.values(POLICY_PROGRAM_META).forEach((pm) => {
        const opt = document.createElement('option');
        opt.value = pm.id;
        opt.textContent = `${pm.badge} — ${pm.name}`;
        progSel.appendChild(opt);
      });
      progSel.value = draft.priorityProgram;
      progSel.addEventListener('change', () => {
        draft.priorityProgram = progSel.value;
      });
      progWrap.append(progLbl, progSel);
      policySec.appendChild(progWrap);

      const actionRow = document.createElement('div');
      actionRow.className = 'policy-seg-grid two-col';
      actionRow.style.marginTop = '8px';
      const applyBtn = document.createElement('button');
      applyBtn.type = 'button';
      applyBtn.className = 'btn-gold';
      applyBtn.textContent = '🏛️ Terapkan Kebijakan Kota';
      applyBtn.addEventListener('click', async () => {
        applyBtn.disabled = true;
        await commitCityPolicyUpdate(draft);
        applyBtn.disabled = false;
      });
      const fullPanelBtn = document.createElement('button');
      fullPanelBtn.type = 'button';
      fullPanelBtn.className = 'btn-primary';
      fullPanelBtn.textContent = '🏛️ Buka Panel Balai Kota';
      fullPanelBtn.addEventListener('click', () => openModal('balaikota'));
      actionRow.append(applyBtn, fullPanelBtn);
      policySec.appendChild(actionRow);

      const bltWrap = document.createElement('div');
      bltWrap.style.marginTop = '8px';
      const onlineCount = Math.max(1, getOnlinePlayersListSnapshot().length);
      const bltLbl = document.createElement('div');
      bltLbl.className = 'menu-effect';
      bltLbl.textContent = `Cairkan BLT Cepat ke ${onlineCount} Warga Online (dari Kas Kota):`;
      const bltGrid = document.createElement('div');
      bltGrid.className = 'policy-seg-grid';
      [10000, 25000, 50000].forEach((amt) => {
        const bBtn = document.createElement('button');
        bBtn.type = 'button';
        bBtn.className = 'policy-opt-btn';
        bBtn.textContent = `💸 BLT ${formatRupiah(amt)}`;
        bBtn.addEventListener('click', async () => {
          bBtn.disabled = true;
          await disburseCitizensBlt(amt);
          bBtn.disabled = false;
        });
        bltGrid.appendChild(bBtn);
      });
      bltWrap.append(bltLbl, bltGrid);
      policySec.appendChild(bltWrap);
    } else {
      const infoBar = document.createElement('div');
      infoBar.className = 'menu-row';
      const infoTxt = document.createElement('div');
      infoTxt.className = 'menu-info';
      const nEl = document.createElement('div');
      nEl.className = 'menu-name';
      nEl.textContent = `Program Aktif: ${activeProg.name}`;
      const dEl = document.createElement('div');
      dEl.className = 'menu-effect';
      dEl.textContent = `Pengaturan kebijakan kota dikelola oleh Wali Kota Priangan Baru (Rank 3).`;
      infoTxt.append(nEl, dEl);
      const viewBoardBtn = document.createElement('button');
      viewBoardBtn.type = 'button';
      viewBoardBtn.className = 'btn-primary';
      viewBoardBtn.textContent = '📋 Lihat Papan Kebijakan';
      viewBoardBtn.addEventListener('click', () => {
        openModal('balaikota');
        activeBalaikotaTab = 'public';
        renderBalaiKotaModal();
      });
      infoBar.append(infoTxt, viewBoardBtn);
      policySec.appendChild(infoBar);
    }

    const annForm = document.createElement('form');
    annForm.className = 'admin-inline-form';
    annForm.style.marginTop = '8px';
    const annInput = document.createElement('input');
    annInput.type = 'text';
    annInput.className = 'admin-control-input';
    annInput.maxLength = 140;
    annInput.placeholder = 'Kirim Pengumuman Resmi Kota Priangan Baru...';
    annInput.disabled = !canAnnounceCity;
    const annSendBtn = document.createElement('button');
    annSendBtn.type = 'submit';
    annSendBtn.className = 'btn-primary';
    annSendBtn.disabled = !canAnnounceCity;
    annSendBtn.textContent = 'Siarkan Pengumuman Kota';
    annForm.append(annInput, annSendBtn);
    annForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!canAnnounceCity) return;
      const text = annInput.value.trim().slice(0, 140);
      if (!text) return;
      const senderTitle = `${rpState.rankTitle || 'Pemkot'} (${rpState.playerName})`;
      if (isOnlineConnected && fbApi && fbDb) {
        fbApi.push(fbApi.ref(fbDb, 'announcements'), {
          text,
          adminName: senderTitle,
          adminUid: myPlayerId,
          createdAt: Date.now()
        }).catch(() => {});
      } else {
        showServerAnnouncement(text, senderTitle);
        appendChatMessage({ type: 'ann', name: senderTitle, text, isAdmin: true });
      }
      annInput.value = '';
      showToast('Pengumuman Resmi Kota Priangan Baru disiarkan!');
    });
    policySec.appendChild(annForm);

    if (mayorMode) {
      const hExpWrap = document.createElement('div');
      hExpWrap.className = 'menu-row';
      hExpWrap.style.marginTop = '8px';
      const hInfo = document.createElement('div');
      hInfo.className = 'menu-info';
      const hTitle = document.createElement('div');
      hTitle.className = 'menu-name';
      hTitle.textContent = `🏗️ Pemekaran Perumahan (${housesMap.size} Unit · ${countVacantHouses()} Tersedia)`;
      const hDesc = document.createElement('div');
      hDesc.className = 'menu-effect';
      hDesc.textContent = `Tambah +2 unit rumah baru di Perumahan Griya Priangan (Biaya APBD ${formatRupiah(HOUSING_PAIR_BUILD_COST)}).`;
      hInfo.append(hTitle, hDesc);

      const hActs = document.createElement('div');
      hActs.className = 'menu-action';
      const expandBtn = document.createElement('button');
      expandBtn.type = 'button';
      expandBtn.className = getCityTreasuryBalance() >= HOUSING_PAIR_BUILD_COST ? 'btn-gold' : 'btn-secondary';
      expandBtn.disabled = getCityTreasuryBalance() < HOUSING_PAIR_BUILD_COST;
      expandBtn.textContent = `🏗️ Mekarkan (+2 Unit · ${formatRupiah(HOUSING_PAIR_BUILD_COST)})`;
      expandBtn.addEventListener('click', async () => {
        expandBtn.disabled = true;
        await expandHousingUnits(2, { mode: 'manual', freeForAdmin: false });
        expandBtn.disabled = false;
      });
      hActs.appendChild(expandBtn);
      hExpWrap.append(hInfo, hActs);
      policySec.appendChild(hExpWrap);
    }

    jobMenuBodyEl.appendChild(policySec);
  }

  // 5. Siaran Berita Kota (Khusus Jurnalis Media & Sopir Taksi)
  if (role.hasNewsBroadcast) {
    const newsSec = document.createElement('div');
    newsSec.className = 'jm-section';
    const nHead = document.createElement('div');
    nHead.className = 'jm-section-head';
    const nTitle = document.createElement('div');
    nTitle.className = 'jm-section-title';
    nTitle.textContent = '📰 Meja Redaksi & Siaran Berita Kota Priangan Baru';
    const nMeta = document.createElement('div');
    nMeta.className = 'jm-section-meta';
    nMeta.textContent = 'Tampil langsung di banner kota & obrolan publik';
    nHead.append(nTitle, nMeta);
    newsSec.appendChild(nHead);

    const newsForm = document.createElement('form');
    newsForm.className = 'admin-inline-form';
    const newsInput = document.createElement('input');
    newsInput.type = 'text';
    newsInput.className = 'admin-control-input';
    newsInput.maxLength = 140;
    newsInput.placeholder = 'Tulis berita terkini [BERITA KOTA]...';
    const newsBtn = document.createElement('button');
    newsBtn.type = 'submit';
    newsBtn.className = 'btn-gold';
    newsBtn.textContent = 'Siarkan Berita';
    newsForm.append(newsInput, newsBtn);
    newsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = newsInput.value.trim().slice(0, 140);
      if (!text) return;
      const headline = `[BERITA KOTA] ${text}`;
      const reporterTitle = `Pers · ${rpState.playerName}`;
      if (isOnlineConnected && fbApi && fbDb) {
        fbApi.push(fbApi.ref(fbDb, 'announcements'), {
          text: headline,
          adminName: reporterTitle,
          adminUid: myPlayerId,
          createdAt: Date.now()
        }).catch(() => {});
      } else {
        showServerAnnouncement(headline, reporterTitle);
        appendChatMessage({ type: 'ann', name: reporterTitle, text: headline, isAdmin: false });
      }
      newsInput.value = '';
      awardJobEarnings(8000, 'Berita Kota berhasil disiarkan ke seluruh warga!');
    });
    newsSec.appendChild(newsForm);
    jobMenuBodyEl.appendChild(newsSec);
  }
}

const SELF_SERVICE_KIOSKS = {
  dinkes: {
    id: 'dinkes',
    title: 'Loket Layanan Mandiri Dinas Kesehatan / EMS',
    desc: 'Pembelian obat, Kotak P3K & perawatan darurat otomatis (Tarif 2x saat petugas EMS offline).',
    orgIds: ['ems', 'bidang_kesehatan'],
    jobIds: ['ems', 'bidang_kesehatan'],
    treasuryTarget: { kind: 'org', id: 'ems' },
    items: [
      { id: 'kiosk_dinkes_obat', label: 'Obat Pusing / Vitamin Energi', price: 30000, kind: 'item', itemId: 'obat_pusing', desc: 'Harga normal Rp 15.000 -> Tarif Mandiri 2x lipat.' },
      { id: 'kiosk_dinkes_p3k', label: 'Kotak P3K Resmi', price: 70000, kind: 'item', itemId: 'kotak_p3k', desc: 'Harga normal Rp 35.000 -> Tarif Mandiri 2x lipat.' },
      { id: 'kiosk_dinkes_heal', label: 'Perawatan Medis Otomatis (100% HP)', price: 50000, kind: 'service', serviceType: 'medic_heal', desc: 'Harga normal Rp 25.000 -> Tarif Mandiri 2x lipat.' }
    ]
  },
  dishub: {
    id: 'dishub',
    title: 'Loket Layanan Mandiri Dishub & Bengkel',
    desc: 'Penerbitan SIM, Toolkit & layanan derek otomatis (Tarif 2x saat petugas offline).',
    orgIds: ['mekanik'],
    jobIds: ['mekanik', 'dishub'],
    treasuryTarget: { kind: 'org', id: 'pemkot' },
    items: [
      { id: 'kiosk_dishub_sim', label: 'Kartu SIM / Izin Mengemudi Resmi', price: 100000, kind: 'item', itemId: 'kartu_sim', desc: 'Harga normal Rp 50.000 -> Tarif Mandiri 2x lipat.' },
      { id: 'kiosk_dishub_tool', label: 'Toolkit Darurat Jalan Raya', price: 90000, kind: 'item', itemId: 'toolkit', desc: 'Harga normal Rp 45.000 -> Tarif Mandiri 2x lipat.' },
      { id: 'kiosk_dishub_derek', label: 'Derek & Perbaikan Kendaraan Otomatis', price: 60000, kind: 'service', serviceType: 'repair_vehicle', desc: 'Harga normal Rp 30.000 -> Tarif Mandiri 2x lipat.' }
    ]
  },
  keamanan: {
    id: 'keamanan',
    title: 'Loket Layanan Mandiri Kepolisian (Polres)',
    desc: 'Pengurusan izin acara otomatis (Tarif 2x saat petugas Polres offline).',
    orgIds: ['polres', 'bidang_keamanan'],
    jobIds: ['polres', 'bidang_keamanan'],
    treasuryTarget: { kind: 'org', id: 'polres' },
    items: [
      { id: 'kiosk_pol_izin', label: 'Surat Izin Keramaian / Acara', price: 120000, kind: 'item', itemId: 'izin_keramaian', desc: 'Harga normal Rp 60.000 -> Tarif Mandiri 2x lipat.' }
    ]
  },
  bengkel: {
    id: 'bengkel',
    title: 'Loket Layanan Mandiri Bengkel Kota',
    desc: 'Servis kendaraan & suku cadang otomatis (Tarif 2x saat mekanik offline).',
    orgIds: ['mekanik', 'bengkel_pusat'],
    jobIds: ['mekanik', 'teknisi'],
    treasuryTarget: { kind: 'biz', id: 'bengkel' },
    items: [
      { id: 'kiosk_bkl_ban', label: 'Ban Cadangan / Oli Mesin', price: 70000, kind: 'item', itemId: 'ban_oli', desc: 'Harga normal Rp 35.000 -> Tarif Mandiri 2x lipat.' },
      { id: 'kiosk_bkl_servis', label: 'Servis & Tune-Up Otomatis (100%)', price: 80000, kind: 'service', serviceType: 'repair_vehicle', desc: 'Harga normal Rp 40.000 -> Tarif Mandiri 2x lipat.' }
    ]
  }
};

function getOnlineStaffForKiosk(kioskId) {
  const cfg = SELF_SERVICE_KIOSKS[kioskId];
  if (!cfg) return [];
  const staff = [];
  const checkPlayer = (uid, p) => {
    if (!p) return;
    const orgMatch = cfg.orgIds.includes(p.orgId) && Number(p.rankLevel || 0) >= 1;
    const jobMatch = cfg.jobIds.includes(p.activeJobId) && Boolean(p.onDuty);
    if (orgMatch || jobMatch) {
      staff.push({
        uid,
        name: p.name || 'Petugas',
        role: p.rankLevel >= 1 ? (p.rankTitle || 'Petugas') : (p.job || 'Petugas'),
        x: Number(p.x || 0),
        z: Number(p.z || 0)
      });
    }
  };

  onlinePlayersMap.forEach((pData, pid) => checkPlayer(pid, pData));
  if (!onlinePlayersMap.has(myPlayerId) && hasEnteredGame) {
    checkPlayer(myPlayerId, buildLocalSyncPayload());
  }
  return staff;
}

function renderSelfServiceModal() {
  const kioskId = activeSelfServiceKioskId || 'dinkes';
  const cfg = SELF_SERVICE_KIOSKS[kioskId] || SELF_SERVICE_KIOSKS.dinkes;
  rpState.inventory = normalizeInventoryArray(rpState.inventory);

  document.getElementById('self-service-title').textContent = `🏧 ${cfg.title}`;
  document.getElementById('self-service-desc').textContent = cfg.desc;
  selfServiceCashTextEl.textContent = formatRupiah(rpState.cash);
  selfServiceSlotsTextEl.textContent = `${rpState.inventory.length} / ${MAX_INVENTORY_SLOTS} Slot`;

  const onlineStaff = getOnlineStaffForKiosk(kioskId);
  const staffOnline = onlineStaff.length > 0;

  if (staffOnline) {
    const names = onlineStaff.slice(0, 3).map((s) => `${s.name} (${s.role})`).join(', ');
    selfServiceStatusBannerEl.className = 'kiosk-status-banner is-staff-online';
    selfServiceStatusBannerEl.textContent = `✅ Petugas Instansi Sedang Aktif Online: ${names}. Loket Mandiri dinonaktifkan — silakan temui petugas langsung untuk tarif normal (50% lebih hemat)!`;
  } else {
    selfServiceStatusBannerEl.className = 'kiosk-status-banner is-open-kiosk';
    selfServiceStatusBannerEl.textContent = '⚠️ Petugas instansi sedang Offline. Loket Mandiri aktif dengan tarif cadangan 2x lipat (100% masuk Kas Instansi / Usaha).';
  }

  selfServiceMenuListEl.innerHTML = '';
  cfg.items.forEach((item) => {
    const policyPricing = resolveOfferPricingForPolicy(kioskId, item, true);
    const effectivePrice = policyPricing.citizenPay;
    const row = document.createElement('div');
    row.className = 'menu-row';

    const info = document.createElement('div');
    info.className = 'menu-info';
    const nm = document.createElement('div');
    nm.className = 'menu-name';
    nm.textContent = item.label;
    const eff = document.createElement('div');
    eff.className = 'menu-effect';
    eff.textContent = policyPricing.note ? `${item.desc} · ${policyPricing.note}` : item.desc;
    info.append(nm, eff);

    const action = document.createElement('div');
    action.className = 'menu-action';
    const priceEl = document.createElement('span');
    priceEl.className = 'menu-price';
    priceEl.textContent = effectivePrice === 0 ? 'GRATIS' : formatRupiah(effectivePrice);

    const buyBtn = document.createElement('button');
    buyBtn.type = 'button';
    buyBtn.className = staffOnline ? 'btn-secondary' : 'btn-gold';
    buyBtn.disabled = staffOnline;
    buyBtn.textContent = staffOnline ? 'Temui Petugas' : (effectivePrice === 0 ? 'Ambil Gratis' : 'Bayar (2x)');
    buyBtn.addEventListener('click', () => {
      if (staffOnline) {
        showToast('Petugas sedang online! Silakan transaksi langsung melalui Menu Kerja [J] petugas.', true);
        return;
      }
      if (rpState.cash < effectivePrice) {
        showToast(`Uang tunai tidak cukup! Butuh ${formatRupiah(effectivePrice)}.`, true);
        return;
      }
      if (item.kind === 'item') {
        const def = INVENTORY_ITEM_MAP.get(item.itemId);
        if (!def) return;
        rpState.inventory = normalizeInventoryArray(rpState.inventory);
        const hasSlot = rpState.inventory.some((it) => it.id === def.id) || rpState.inventory.length < MAX_INVENTORY_SLOTS;
        if (!hasSlot) {
          showToast(`Tas Warga penuh (${MAX_INVENTORY_SLOTS} slot)!`, true);
          return;
        }
        rpState.cash -= effectivePrice;
        const res = addItemToInventory(def.id, def.name, def.icon, def.category, 1);
        if (!res.ok) {
          rpState.cash += effectivePrice;
          showToast(`Tas Warga penuh (${MAX_INVENTORY_SLOTS} slot)!`, true);
          return;
        }
        showToast(`${def.icon} ${def.name} dibeli via Loket Mandiri (${effectivePrice === 0 ? 'GRATIS' : formatRupiah(effectivePrice)}).`);
      } else if (item.serviceType === 'medic_heal') {
        rpState.cash -= effectivePrice;
        rpState.hp = 100;
        rpState.hunger = Math.max(rpState.hunger, 65);
        rpState.thirst = Math.max(rpState.thirst, 65);
        rpState.isDowned = false;
        downedElapsedSec = 0;
        syncLocalPlayer(performance.now(), true);
        showToast(`Perawatan Loket Mandiri selesai! Kesehatan 100% HP (${formatRupiah(effectivePrice)}).`);
      } else if (item.serviceType === 'repair_vehicle') {
        rpState.cash -= effectivePrice;
        rpState.scooterCondition = 100;
        syncLocalPlayer(performance.now(), true);
        showToast(`Motor Matic diperbaiki 100% lewat Loket Mandiri (${formatRupiah(effectivePrice)}).`);
      }

      let treasuryCredit = effectivePrice;
      if (policyPricing.subsidyPay > 0 && getCityTreasuryBalance() >= policyPricing.subsidyPay) {
        addOrgTreasury('pemkot', -policyPricing.subsidyPay);
        treasuryCredit += policyPricing.subsidyPay;
      }

      if (treasuryCredit > 0) {
        if (cfg.treasuryTarget?.kind === 'org') {
          addOrgTreasury(cfg.treasuryTarget.id, treasuryCredit);
        } else if (cfg.treasuryTarget?.kind === 'biz') {
          addBusinessTreasury(cfg.treasuryTarget.id, treasuryCredit);
        }
      }
      saveRpState(true);
      updateRpHud(true);
      renderSelfServiceModal();
    });

    action.append(priceEl, buyBtn);
    row.append(info, action);
    selfServiceMenuListEl.appendChild(row);
  });
}



function renderHouseModal(focusHouseId = null) {
  if (!houseListEl) return;
  const allHouses = getHousesSortedList();
  if (focusHouseId && housesMap.has(focusHouseId)) {
    activeHouseModalFocusId = focusHouseId;
  } else if (!activeHouseModalFocusId || !housesMap.has(activeHouseModalFocusId)) {
    const myFirst = allHouses.find((h) => h.ownerUid && h.ownerUid === myPlayerId);
    const firstFree = allHouses.find((h) => !h.ownerUid);
    activeHouseModalFocusId = myFirst?.id || firstFree?.id || allHouses[0]?.id || null;
  }

  if (houseCashTextEl) houseCashTextEl.textContent = formatRupiah(rpState.cash);
  if (houseTreasuryTextEl) houseTreasuryTextEl.textContent = formatRupiah(getCityTreasuryBalance());
  const vacantCount = countVacantHouses();
  if (houseVacantTextEl) houseVacantTextEl.textContent = `${vacantCount} / ${allHouses.length} Unit`;

  if (houseDetailCardEl) {
    houseDetailCardEl.innerHTML = '';
    const focusHouse = activeHouseModalFocusId ? housesMap.get(activeHouseModalFocusId) : null;
    if (focusHouse) {
      const isMine = Boolean(focusHouse.ownerUid && myPlayerId && focusHouse.ownerUid === myPlayerId);
      const isOwned = Boolean(focusHouse.ownerUid);

      const card = document.createElement('div');
      card.className = 'jm-role-banner';
      card.style.marginBottom = '10px';

      const info = document.createElement('div');
      const title = document.createElement('div');
      title.className = 'jm-role-title';
      title.textContent = `🏡 ${focusHouse.name}`;

      const sub = document.createElement('div');
      sub.className = 'jm-role-sub';
      const buybackPrice = Math.round(Number(focusHouse.price || 150000) * 0.70);
      sub.textContent = isMine
        ? `Status: Milik Anda · Lokasi: ${focusHouse.zoneName} · Buyback Kota: ${formatRupiah(buybackPrice)} (70%)`
        : isOwned
          ? `Status: Dimiliki ${focusHouse.ownerName || 'Warga'} · Lokasi: ${focusHouse.zoneName} · Harga: ${formatRupiah(focusHouse.price)}`
          : `Status: Tersedia untuk Dibeli · Lokasi: ${focusHouse.zoneName} · Harga: ${formatRupiah(focusHouse.price)} (100% masuk Kas Kota)`;
      info.append(title, sub);

      const actions = document.createElement('div');
      actions.style.display = 'flex';
      actions.style.gap = '6px';
      actions.style.flexWrap = 'wrap';

      if (!isOwned) {
        const buyBtn = document.createElement('button');
        buyBtn.type = 'button';
        buyBtn.className = rpState.cash >= focusHouse.price ? 'btn-gold' : 'btn-secondary';
        buyBtn.disabled = rpState.cash < focusHouse.price || houseActionPending;
        buyBtn.textContent = rpState.cash >= focusHouse.price
          ? `🏠 Beli Rumah (${formatRupiah(focusHouse.price)})`
          : `Uang Kurang (${formatRupiah(focusHouse.price)})`;
        buyBtn.addEventListener('click', () => buyHouseUnit(focusHouse.id));
        actions.appendChild(buyBtn);
      } else if (isMine) {
        const wardBtn = document.createElement('button');
        wardBtn.type = 'button';
        wardBtn.className = 'btn-primary';
        wardBtn.textContent = '👔 Buka Lemari Pakaian';
        wardBtn.addEventListener('click', () => {
          openModal('wardrobe', { label: `Lemari ${focusHouse.name}`, houseId: focusHouse.id });
        });
        actions.appendChild(wardBtn);

        if (houseConfirmSellId === focusHouse.id) {
          const confirmSellBtn = document.createElement('button');
          confirmSellBtn.type = 'button';
          confirmSellBtn.className = 'btn-danger';
          confirmSellBtn.disabled = houseActionPending;
          confirmSellBtn.textContent = `Konfirmasi Jual (${formatRupiah(buybackPrice)})`;
          confirmSellBtn.addEventListener('click', () => sellHouseUnit(focusHouse.id));

          const cancelSellBtn = document.createElement('button');
          cancelSellBtn.type = 'button';
          cancelSellBtn.className = 'btn-secondary';
          cancelSellBtn.textContent = 'Batal';
          cancelSellBtn.addEventListener('click', () => {
            houseConfirmSellId = null;
            renderHouseModal(focusHouse.id);
          });
          actions.append(confirmSellBtn, cancelSellBtn);
        } else {
          const sellBtn = document.createElement('button');
          sellBtn.type = 'button';
          sellBtn.className = 'btn-danger';
          sellBtn.textContent = `💸 Jual ke Kota (${formatRupiah(buybackPrice)})`;
          sellBtn.addEventListener('click', () => {
            houseConfirmSellId = focusHouse.id;
            renderHouseModal(focusHouse.id);
          });
          actions.appendChild(sellBtn);
        }
      }

      const gpsBtn = document.createElement('button');
      gpsBtn.type = 'button';
      gpsBtn.className = 'btn-secondary';
      gpsBtn.textContent = '📍 Arahkan GPS';
      gpsBtn.addEventListener('click', () => {
        const front = localToWorldXZ(focusHouse.x, focusHouse.z, Number(focusHouse.rotY || 0), 0, 9.3);
        navGuide = {
          x: front.x,
          z: front.z,
          label: focusHouse.name,
          colorHex: isMine ? 0xfacc15 : (isOwned ? 0x38bdf8 : 0x22c55e),
          arrivalText: `🏡 Anda tiba di depan ${focusHouse.name}!`
        };
        closeModal();
        showToast(`GPS diarahkan ke ${focusHouse.name}!`);
      });
      actions.appendChild(gpsBtn);

      card.append(info, actions);
      houseDetailCardEl.appendChild(card);
    }
  }

  houseListEl.innerHTML = '';
  const grouped = new Map();
  allHouses.forEach((h) => {
    const zName = h.zoneName || 'Kawasan Perumahan';
    if (!grouped.has(zName)) grouped.set(zName, []);
    grouped.get(zName).push(h);
  });

  grouped.forEach((units, zoneName) => {
    const sec = document.createElement('div');
    sec.className = 'jm-section';
    const head = document.createElement('div');
    head.className = 'jm-section-head';
    const zTitle = document.createElement('div');
    zTitle.className = 'jm-section-title';
    zTitle.textContent = `🏘️ ${zoneName}`;
    const freeInZone = units.filter((u) => !u.ownerUid).length;
    const zMeta = document.createElement('div');
    zMeta.className = 'jm-section-meta';
    zMeta.textContent = `${freeInZone} / ${units.length} Tersedia`;
    head.append(zTitle, zMeta);
    sec.appendChild(head);

    units.forEach((h) => {
      const isMine = Boolean(h.ownerUid && myPlayerId && h.ownerUid === myPlayerId);
      const isOwned = Boolean(h.ownerUid);
      const row = document.createElement('div');
      row.className = 'menu-row';
      if (h.id === activeHouseModalFocusId) {
        row.style.borderColor = 'rgba(250, 204, 21, 0.55)';
        row.style.background = 'rgba(250, 204, 21, 0.08)';
      }

      const info = document.createElement('div');
      info.className = 'menu-info';
      const nm = document.createElement('div');
      nm.className = 'menu-name';
      nm.textContent = `${isMine ? '⭐ ' : isOwned ? '🔒 ' : '🟢 '}${h.name}`;
      const eff = document.createElement('div');
      eff.className = 'menu-effect';
      eff.textContent = isMine
        ? `Milik Anda · Harga Beli ${formatRupiah(h.price)}`
        : isOwned
          ? `Milik ${h.ownerName || 'Warga'} · Harga ${formatRupiah(h.price)}`
          : `Tersedia · Harga ${formatRupiah(h.price)}`;
      info.append(nm, eff);

      const acts = document.createElement('div');
      acts.className = 'menu-action';

      const selectBtn = document.createElement('button');
      selectBtn.type = 'button';
      selectBtn.className = h.id === activeHouseModalFocusId ? 'btn-gold' : 'btn-secondary';
      selectBtn.textContent = h.id === activeHouseModalFocusId ? 'Dipilih' : 'Detail';
      selectBtn.addEventListener('click', () => {
        houseConfirmSellId = null;
        renderHouseModal(h.id);
      });
      acts.appendChild(selectBtn);

      if (!isOwned) {
        const qBuyBtn = document.createElement('button');
        qBuyBtn.type = 'button';
        qBuyBtn.className = rpState.cash >= h.price ? 'btn-primary' : 'btn-secondary';
        qBuyBtn.disabled = rpState.cash < h.price || houseActionPending;
        qBuyBtn.textContent = 'Beli';
        qBuyBtn.addEventListener('click', () => buyHouseUnit(h.id));
        acts.appendChild(qBuyBtn);
      }

      const qGpsBtn = document.createElement('button');
      qGpsBtn.type = 'button';
      qGpsBtn.className = 'btn-secondary';
      qGpsBtn.textContent = 'GPS';
      qGpsBtn.addEventListener('click', () => {
        const front = localToWorldXZ(h.x, h.z, Number(h.rotY || 0), 0, 9.3);
        navGuide = {
          x: front.x,
          z: front.z,
          label: h.name,
          colorHex: isMine ? 0xfacc15 : (isOwned ? 0x38bdf8 : 0x22c55e),
          arrivalText: `🏡 Anda tiba di depan ${h.name}!`
        };
        closeModal();
        showToast(`GPS diarahkan ke ${h.name}!`);
      });
      acts.appendChild(qGpsBtn);

      row.append(info, acts);
      sec.appendChild(row);
    });
    houseListEl.appendChild(sec);
  });
}


function applyAdminUiState() {
  document.querySelectorAll('.admin-only-ui').forEach((el) => {
    el.classList.toggle('is-admin', isAdmin);
  });
  flyBadgeEl.classList.toggle('is-visible', isAdmin && isFlyMode);
  adminFlyBtn.textContent = isFlyMode
    ? 'Mode Terbang / Noclip: ON'
    : 'Mode Terbang / Noclip: OFF';
  const csAdminWrap = document.getElementById('cs-admin-target-wrap');
  if (csAdminWrap) csAdminWrap.classList.toggle('is-visible', Boolean(isAdmin));
  const adminCharBtn = document.getElementById('admin-open-char-studio-btn');
  if (adminCharBtn) adminCharBtn.style.display = isAdmin ? '' : 'none';
  const adminMegafonBtn = document.getElementById('hud-admin-megafon-btn');
  if (adminMegafonBtn) adminMegafonBtn.classList.toggle('is-admin', Boolean(isAdmin));
  const adminAnnCard = document.getElementById('admin-open-ann-card');
  if (adminAnnCard) adminAnnCard.style.display = isAdmin ? 'flex' : 'none';
  if (typeof updateChatChannelUI === 'function') updateChatChannelUI();
  if (activeModal === 'noticeboard' && typeof renderNoticeboardModal === 'function') renderNoticeboardModal();
  applyTataRuangUiState();
}

function updateNetworkBadge() {
  if (!isFirebaseConfigured() || (!isOnlineConnected && !fbDb)) {
    networkBadgeEl.classList.remove('is-online');
    networkBadgeEl.textContent = 'Status: Offline Mode (Isi Config Firebase untuk Online)';
    if (typeof updatePhoneSignalBar === 'function') updatePhoneSignalBar();
    return;
  }
  if (!isOnlineConnected) {
    networkBadgeEl.classList.remove('is-online');
    networkBadgeEl.textContent = 'Status: Menghubungkan ke Server Priangan Baru...';
    if (typeof updatePhoneSignalBar === 'function') updatePhoneSignalBar();
    return;
  }
  networkBadgeEl.classList.add('is-online');
  const roleSuffix = isAdmin ? ' · [ADMIN]' : '';
  networkBadgeEl.textContent = `Status: Online · ${Math.max(1, onlinePlayersMap.size)} Warga${roleSuffix}`;
  if (typeof updatePhoneSignalBar === 'function') updatePhoneSignalBar();
}

const ANN_POPUP_DURATION_MS = 7000;

function hideServerAnnouncement() {
  if (annHideTimer) {
    window.clearTimeout(annHideTimer);
    annHideTimer = null;
  }
  if (annBannerEl) {
    annBannerEl.classList.remove('is-visible');
  }
  const progFill = document.getElementById('ann-progress-fill');
  if (progFill) progFill.classList.remove('is-running');
}

function showServerAnnouncement(text, adminName = 'Admin', opts = {}) {
  const cleanText = String(text || '').trim();
  if (!cleanText) return;
  const cleanTitle = String(opts?.title || '').trim();
  const cleanSender = String(adminName || 'Admin').trim() || 'Admin';
  recordPublicCityAnnouncement(cleanTitle ? `${cleanTitle} — ${cleanText}` : cleanText, cleanSender);

  if (typeof mountFloatingAnnouncementBannerDom === 'function') {
    mountFloatingAnnouncementBannerDom();
  }
  if (!annBannerEl) return;

  const senderEl = document.getElementById('ann-popup-sender');
  const titleEl = document.getElementById('ann-title');
  const textEl = document.getElementById('ann-text');
  const progFill = document.getElementById('ann-progress-fill');

  if (senderEl) senderEl.textContent = `Oleh: ${cleanSender}`;
  if (titleEl) {
    titleEl.textContent = cleanTitle;
  }
  if (textEl) textEl.textContent = cleanText;

  annBannerEl.style.setProperty('--ann-duration', `${ANN_POPUP_DURATION_MS}ms`);
  annBannerEl.classList.add('is-visible');
  if (window.PrianganAudio && typeof window.PrianganAudio.playAnnouncementChime === 'function') {
    window.PrianganAudio.playAnnouncementChime();
  }

  // Restart animasi progress bar durasi tampil secara halus
  if (progFill) {
    progFill.classList.remove('is-running');
    void progFill.offsetWidth;
    progFill.classList.add('is-running');
  }

  if (annHideTimer) window.clearTimeout(annHideTimer);
  annHideTimer = window.setTimeout(() => {
    hideServerAnnouncement();
  }, ANN_POPUP_DURATION_MS);
}

function refreshPlayerListUI() {
  const entries = [];
  onlinePlayersMap.forEach((pData, pid) => {
    entries.push({ id: pid, ...pData });
  });

  if (!onlinePlayersMap.has(myPlayerId)) {
    entries.unshift({
      id: myPlayerId,
      name: rpState.playerName,
      shirtColor: rpState.shirtColor,
      job: getLocalJobLabel(),
      orgId: rpState.orgId,
      rankLevel: rpState.rankLevel,
      rankTitle: rpState.rankTitle,
      isDriving,
      vehicleType: normalizeVehicleType(rpState.vehicleType),
      activeVehicleId: rpState.activeVehicleId,
      isAdmin
    });
  }

  entries.sort((a, b) => {
    if (a.id === myPlayerId) return -1;
    if (b.id === myPlayerId) return 1;
    if (Boolean(b.isAdmin) !== Boolean(a.isAdmin)) return b.isAdmin ? 1 : -1;
    if ((b.rankLevel || 0) !== (a.rankLevel || 0)) return (b.rankLevel || 0) - (a.rankLevel || 0);
    return (a.name || '').localeCompare(b.name || '');
  });

  const modeLabel = isOnlineConnected ? 'Online Multiplayer' : 'Offline Solo';
  playerListMetaEl.textContent = `${entries.length} Warga · ${modeLabel}`;

  playerListBodyEl.innerHTML = '';
  entries.forEach((p) => {
    const row = document.createElement('div');
    row.className = 'player-row';

    const left = document.createElement('div');
    left.className = 'player-id-wrap';

    const dot = document.createElement('span');
    dot.className = 'player-dot';
    dot.style.backgroundColor = /^#[0-9a-fA-F]{6}$/.test(p.shirtColor || '') ? p.shirtColor : '#1f5f8b';
    left.appendChild(dot);

    if (p.isAdmin) {
      const badge = document.createElement('span');
      badge.className = 'chat-admin-badge';
      badge.textContent = 'ADMIN';
      left.appendChild(badge);
    }

    if (Number(p.rankLevel || 0) >= 1 && p.rankTitle) {
      const rBadge = document.createElement('span');
      rBadge.className = 'chat-rank-badge' + (Number(p.rankLevel) >= 2 ? ' is-boss' : '');
      rBadge.textContent = p.rankTitle;
      left.appendChild(rBadge);
    }

    const nameEl = document.createElement('span');
    nameEl.className = 'player-name';
    const suffix = p.id === myPlayerId ? ' (Anda)' : '';
    nameEl.textContent = `${p.name || 'Warga'}${suffix}`;
    left.appendChild(nameEl);

    const rightWrap = document.createElement('div');
    rightWrap.className = 'player-row-right';

    const jobEl = document.createElement('span');
    jobEl.className = 'player-job';
    const resolvedVeh = resolveVehicleTypeAndColor(p);
    const driveTag = p.isDriving ? ` · ${getVehicleTypeLabel(resolvedVeh.vehicleType)}` : '';
    jobEl.textContent = `${p.job || 'Warga'}${driveTag}`;
    rightWrap.appendChild(jobEl);

    if (p.id !== myPlayerId) {
      const tfBtn = document.createElement('button');
      tfBtn.type = 'button';
      tfBtn.className = 'btn-gold';
      tfBtn.style.padding = '4px 8px';
      tfBtn.style.fontSize = '11px';
      tfBtn.textContent = '💸 Transfer';
      tfBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        isTabOpen = false;
        playerListOverlayEl.classList.remove('is-open');
        openModal('transfer', { mode: 'online', targetUid: p.id, targetName: p.name || 'Warga' });
      });
      rightWrap.appendChild(tfBtn);
    }

    row.appendChild(left);
    row.appendChild(rightWrap);
    playerListBodyEl.appendChild(row);
  });
}

function updateChatChannelUI() {
  if (chatBoxEl) {
    chatBoxEl.classList.remove('is-admin-composer', 'is-typing');
    chatBoxEl.style.display = 'none';
  }
  if (isChatOpen) {
    closeChatInput(false);
  }
  if (qbtnChatEl) {
    qbtnChatEl.title = 'Papan Pengumuman Kota';
    qbtnChatEl.setAttribute('aria-label', 'Buka Papan Pengumuman Kota');
    const lbl = qbtnChatEl.querySelector('.qbtn-label');
    if (lbl) lbl.textContent = 'Pengumuman';
  }
}

function clearAnnouncementFeedDom() {
  // Kotak feed sudut dihapus; tidak ada DOM feed sudut untuk dibersihkan
}

function appendChatMessage(_msgData, _msgKey = null) {
  // Kotak chat permanen dihapus — pengumuman tampil via Pop-Up Banner & Modal Papan Pengumuman
  return;
}

function parseRpChatInput(rawInput) {
  const trimmed = String(rawInput || '').trim().slice(0, 500);
  if (!trimmed) return null;

  if (/^\/ann\s+/i.test(trimmed)) {
    const text = trimmed.replace(/^\/ann\s+/i, '').trim();
    return text ? { type: 'ann', channel: 'global', text } : null;
  }
  if (/^\/me\s+/i.test(trimmed)) {
    const text = trimmed.replace(/^\/me\s+/i, '').trim();
    return text ? { type: 'me', channel: 'ic', text } : null;
  }
  if (/^\/do\s+/i.test(trimmed)) {
    const text = trimmed.replace(/^\/do\s+/i, '').trim();
    return text ? { type: 'do', channel: 'ic', text } : null;
  }
  if (/^\/(ooc|b)\s+/i.test(trimmed)) {
    const text = trimmed.replace(/^\/(ooc|b)\s+/i, '').trim();
    return text ? { type: 'global', channel: 'global', text } : null;
  }
  return {
    type: 'ic',
    channel: 'ic',
    text: trimmed
  };
}

let isPruningChatMessages = false;
async function pruneOldChatMessages() {
  if (!isOnlineConnected || !fbApi || !fbDb || isPruningChatMessages) return;
  isPruningChatMessages = true;
  try {
    const chatRef = fbApi.ref(fbDb, 'chatMessages');
    const snap = await fbApi.get(chatRef);
    const val = snap.val();
    if (!val || typeof val !== 'object') return;
    const keys = Object.keys(val).sort();
    if (keys.length <= MAX_CHAT_HISTORY_DB) return;
    const excessCount = keys.length - MAX_CHAT_HISTORY_DB;
    const removeUpdates = {};
    for (let i = 0; i < excessCount; i++) {
      removeUpdates[keys[i]] = null;
    }
    await fbApi.update(chatRef, removeUpdates);
  } catch {
    // Abaikan jika gagal pruning sementara
  } finally {
    isPruningChatMessages = false;
  }
}

function sendRpChatMessage(rawInput, fromFeedInput = false) {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) return false;

  // Input dari kotak Feed Pengumuman pojok kiri bawah hanya diperbolehkan untuk Admin
  if (fromFeedInput) {
    if (!isAdmin) {
      showToast('Feed Pengumuman bersifat Read-Only untuk warga biasa.', true);
      return false;
    }
    const cleanAnnText = trimmed.replace(/^\/ann\s+/i, '').trim().slice(0, 500);
    if (!cleanAnnText) return false;
    if (window.Priangan && typeof window.Priangan.publishCityAnnouncement === 'function') {
      window.Priangan.publishCityAnnouncement({ title: '', text: cleanAnnText });
    }
    return true;
  }

  const parsed = parseRpChatInput(trimmed);
  if (!parsed) return false;

  if (parsed.type === 'ann') {
    if (!isAdmin) {
      showToast('Perintah /ann hanya tersedia untuk Admin!', true);
      return false;
    }
    if (window.Priangan && typeof window.Priangan.publishCityAnnouncement === 'function') {
      window.Priangan.publishCityAnnouncement({ title: '', text: parsed.text });
    }
    return true;
  }

  // Pemanggilan internal (mis. aksi item/layanan '/me ...') hanya memicu bubble 3D di atas karakter, TIDAK masuk Feed Pengumuman
  if (parsed.type === 'ic' || parsed.type === 'me') {
    const bubbleDisp = parsed.type === 'me' ? `/me ${parsed.text}` : parsed.text;
    showLocalRpEmote(bubbleDisp, 5000);
  }

  if (isOnlineConnected && fbApi && fbDb) {
    const payload = {
      senderId: myPlayerId,
      name: rpState.playerName,
      isAdmin: Boolean(isAdmin),
      orgId: rpState.orgId,
      rankLevel: rpState.rankLevel,
      rankTitle: rpState.rankLevel >= 1 ? rpState.rankTitle : getLocalJobLabel(),
      channel: parsed.channel,
      type: parsed.type,
      text: parsed.text,
      x: Number(player.root.position.x.toFixed(2)),
      y: Number(player.root.position.y.toFixed(2)),
      z: Number(player.root.position.z.toFixed(2)),
      createdAt: Date.now()
    };
    const chatMessagesRef = fbApi.ref(fbDb, 'chatMessages');
    fbApi.push(chatMessagesRef, payload)
      .then(() => {
        pruneOldChatMessages();
      })
      .catch(() => {});
  }
  return true;
}

let isChatHiddenByUser = false;
function toggleChatVisibility() {
  if (activeModal === 'noticeboard') closeModal();
  else openModal('noticeboard');
}

function openChatInput() {
  // Kotak chat permanen dihapus — Admin menggunakan form Megafon / Papan Pengumuman
  if (isAdmin && !activeModal) {
    openModal('noticeboard', { focusComposer: true });
  }
}

function closeChatInput(tryRelock = false) {
  if (!isChatOpen) return;
  isChatOpen = false;
  document.body.classList.remove('is-chat-typing');
  if (chatInputEl) {
    chatInputEl.value = '';
    chatInputEl.blur();
  }
  if (chatBoxEl) chatBoxEl.classList.remove('is-typing');
  if (tryRelock && !isMobileTouchMode && !activeModal && hasEnteredGame && canvas && canvas.requestPointerLock) {
    try {
      const pLock = canvas.requestPointerLock();
      if (pLock && typeof pLock.catch === 'function') pLock.catch(() => {});
    } catch {
      // Abaikan jika browser menolak lock otomatis
    }
  }
  if (pointerHintEl) pointerHintEl.classList.toggle('is-hidden', isMobileTouchMode || isPointerLocked || !hasEnteredGame || Boolean(activeModal));
  if (crosshairEl) crosshairEl.classList.toggle('is-visible', !isMobileTouchMode && isPointerLocked && hasEnteredGame && !activeModal);
}



function renderOrgModal() {
  const myOrgCfg = ORG_CONFIG[rpState.orgId] || ORG_CONFIG.warga;
  const myOrgData = getOrgData(rpState.orgId);
  const isLeader = rpState.rankLevel >= 2 && rpState.orgId !== 'warga';
  const isTopBoss = rpState.rankLevel === 3 && rpState.orgId !== 'warga';
  const canManageFinance = hasFinancePanelAccess();

  orgSelfSummaryEl.textContent = rpState.rankLevel >= 1
    ? `${rpState.rankTitle} · ${myOrgCfg.name}`
    : 'Status: Warga Biasa (Belum Tergabung Instansi)';
  orgLeaveBtn.style.display = rpState.rankLevel >= 1 ? 'inline-block' : 'none';
  orgModalDescEl.textContent = canManageFinance
    ? `Manajemen Keuangan Daerah & Organisasi · Kas Daerah: ${formatRupiah(getOrgData('pemkot').treasury)}`
    : isLeader
    ? `Manajemen Pimpinan ${myOrgCfg.name} · Kas: ${formatRupiah(myOrgData.treasury)}`
    : 'Daftar instansi, dinas pemerintahan, dan pimpinan aktif di Kota Priangan Baru.';

  orgModalBodyEl.innerHTML = '';
  const allPlayers = getOnlinePlayersListSnapshot();

  if (canManageFinance) {
    const pemkotData = getOrgData('pemkot');
    const canDisburse = pemkotData.financeDisburseApproved !== false || isAdmin || (rpState.orgId === 'pemkot' && rpState.rankLevel === 3);

    const finPanelSec = document.createElement('div');
    finPanelSec.className = 'admin-section';
    finPanelSec.style.marginTop = '4px';
    finPanelSec.style.borderColor = 'rgba(250, 204, 21, 0.45)';

    const fpTitle = document.createElement('div');
    fpTitle.className = 'admin-section-title';
    fpTitle.textContent = 'Manajemen Keuangan Daerah (Bidang Keuangan)';
    finPanelSec.appendChild(fpTitle);

    const kasBar = document.createElement('div');
    kasBar.className = 'modal-balance-bar';
    kasBar.style.marginBottom = '10px';
    const kasLbl = document.createElement('span');
    kasLbl.className = 'money-label';
    kasLbl.textContent = `Kas Daerah Pemkot (Pajak ${pemkotData.taxRate ?? 5}% · Persetujuan Wali Kota: ${pemkotData.financeDisburseApproved !== false ? 'Disetujui' : 'Ditahan'})`;
    const kasVal = document.createElement('span');
    kasVal.className = 'money-amount';
    kasVal.textContent = formatRupiah(pemkotData.treasury);
    kasBar.appendChild(kasLbl);
    kasBar.appendChild(kasVal);
    finPanelSec.appendChild(kasBar);

    // 1. Daftar Usaha Warga (businesses) & Tarik Retribusi Usaha
    const bizHeader = document.createElement('div');
    bizHeader.style.display = 'flex';
    bizHeader.style.justifyContent = 'space-between';
    bizHeader.style.alignItems = 'center';
    bizHeader.style.gap = '8px';
    bizHeader.style.marginBottom = '6px';
    const bizLbl = document.createElement('div');
    bizLbl.className = 'menu-effect';
    bizLbl.style.fontWeight = '700';
    bizLbl.style.color = '#fde047';
    bizLbl.textContent = 'Daftar Usaha Warga & Penarikan Retribusi Pajak';
    const collectAllBtn = document.createElement('button');
    collectAllBtn.type = 'button';
    collectAllBtn.className = 'btn-gold';
    collectAllBtn.textContent = 'Tarik Semua Retribusi';
    collectAllBtn.addEventListener('click', async () => {
      let totalCollected = 0;
      let count = 0;
      for (const bid of BUSINESS_IDS) {
        const res = await collectBusinessTax(bid);
        if (res.ok) {
          totalCollected += res.taxAmt;
          count += 1;
        }
      }
      if (count > 0) {
        showToast(`Retribusi dari ${count} usaha (${formatRupiah(totalCollected)}) masuk ke Kas Daerah!`);
        renderOrgModal();
      } else {
        showToast('Semua usaha berstatus lunas (tunggu siklus pajak berikutnya 30 detik).', true);
      }
    });
    bizHeader.appendChild(bizLbl);
    bizHeader.appendChild(collectAllBtn);
    finPanelSec.appendChild(bizHeader);

    BUSINESS_IDS.forEach((bid) => {
      const biz = businessesMap.get(bid);
      if (!biz) return;
      const elapsedTaxSec = Math.floor((Date.now() - Number(biz.lastTaxAt || 0)) / 1000);
      const isPaidRecently = elapsedTaxSec < 30;
      const row = document.createElement('div');
      row.className = 'menu-row';
      const info = document.createElement('div');
      info.className = 'menu-info';
      const nm = document.createElement('div');
      nm.className = 'menu-name';
      nm.textContent = `${biz.name} (${biz.sector})`;
      const meta = document.createElement('div');
      meta.className = 'menu-effect';
      meta.textContent = `Kas Usaha: ${formatRupiah(biz.treasury)} · Status: ${isPaidRecently ? `Lunas (Siklus ${30 - elapsedTaxSec}d)` : `Belum Bayar (${formatRupiah(biz.taxDue)})`}`;
      info.appendChild(nm);
      info.appendChild(meta);

      const acts = document.createElement('div');
      acts.className = 'menu-action';
      const taxBtn = document.createElement('button');
      taxBtn.type = 'button';
      taxBtn.className = isPaidRecently ? 'btn-secondary' : 'btn-primary';
      taxBtn.disabled = isPaidRecently || biz.treasury < biz.taxDue;
      taxBtn.textContent = isPaidRecently ? 'Lunas' : `Tarik ${formatRupiah(biz.taxDue)}`;
      taxBtn.addEventListener('click', async () => {
        const res = await collectBusinessTax(bid);
        if (res.ok) {
          showToast(`Retribusi ${formatRupiah(res.taxAmt)} dari ${biz.name} masuk Kas Daerah!`);
          renderOrgModal();
        } else if (res.reason === 'cooldown') {
          showToast('Pajak usaha ini baru saja dilunasi.', true);
        } else {
          showToast('Kas usaha belum mencukupi untuk ditarik retribusi.', true);
        }
      });
      acts.appendChild(taxBtn);
      row.appendChild(info);
      row.appendChild(acts);
      finPanelSec.appendChild(row);
    });

    // 2. Cairkan Gaji / Bantuan Sosial dari Kas Daerah ke Bank Warga atau Kas Dinas Lain
    const disTitle = document.createElement('div');
    disTitle.className = 'menu-effect';
    disTitle.style.fontWeight = '700';
    disTitle.style.color = '#93c5fd';
    disTitle.style.marginTop = '10px';
    disTitle.style.marginBottom = '6px';
    disTitle.textContent = 'Cairkan Gaji / Bantuan Sosial (Dari Kas Daerah)';
    finPanelSec.appendChild(disTitle);

    const disForm = document.createElement('form');
    disForm.className = 'admin-inline-form';
    const disTarget = document.createElement('select');
    disTarget.className = 'admin-control-input';

    ['polres', 'ems', 'mekanik', 'pemkot'].forEach((did) => {
      const opt = document.createElement('option');
      opt.value = `org:${did}`;
      opt.textContent = `Kas Dinas: ${ORG_CONFIG[did].name}`;
      disTarget.appendChild(opt);
    });
    allPlayers.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = `bank:${p.id}`;
      opt.textContent = `Bank Warga: ${p.name || 'Warga'}${p.id === myPlayerId ? ' (Anda)' : ''}`;
      disTarget.appendChild(opt);
    });

    const disAmt = document.createElement('input');
    disAmt.type = 'number';
    disAmt.className = 'admin-control-input';
    disAmt.min = '5000';
    disAmt.max = '5000000';
    disAmt.step = '5000';
    disAmt.value = '25000';
    const disBtn = document.createElement('button');
    disBtn.type = 'submit';
    disBtn.className = 'btn-gold';
    disBtn.disabled = !canDisburse;
    disBtn.textContent = canDisburse ? 'Cairkan Dana' : 'Menunggu Izin Wali Kota';
    disForm.appendChild(disTarget);
    disForm.appendChild(disAmt);
    disForm.appendChild(disBtn);
    disForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!canDisburse) {
        showToast('Pencairan dana Kas Daerah sedang ditahan oleh Wali Kota.', true);
        return;
      }
      const amt = Math.round(Number(disAmt.value || 0));
      if (!Number.isFinite(amt) || amt < 1000 || amt > pemkotData.treasury) {
        showToast('Nominal tidak valid atau Kas Daerah tidak mencukupi.', true);
        return;
      }
      const ok = await addOrgTreasury('pemkot', -amt);
      if (!ok) {
        showToast('Saldo Kas Daerah tidak mencukupi.', true);
        return;
      }
      const sel = disTarget.value;
      if (sel.startsWith('org:')) {
        const targetOrg = sel.slice(4);
        await addOrgTreasury(targetOrg, amt);
        showToast(`Anggaran ${formatRupiah(amt)} dicairkan ke ${ORG_CONFIG[targetOrg].name}!`);
      } else if (sel.startsWith('bank:')) {
        const targetPid = sel.slice(5);
        if (targetPid === myPlayerId) {
          rpState.bank += amt;
          saveRpState();
          updateRpHud(true);
          showToast(`Dana ${formatRupiah(amt)} masuk ke rekening bank Anda.`);
        } else if (fbApi && fbDb) {
          fbApi.push(fbApi.ref(fbDb, `admin_actions/${targetPid}`), {
            type: 'give_bank',
            amount: amt,
            by: `${rpState.rankTitle} (${rpState.playerName})`,
            createdAt: Date.now()
          }).catch(() => {});
          showToast(`Gaji/Bansos ${formatRupiah(amt)} ditransfer ke rekening bank warga!`);
        }
      }
      renderOrgModal();
    });
    finPanelSec.appendChild(disForm);

    // 3. Rekrut & Berhentikan Staf Keuangan + Kelola Akses Keuangan
    const canManageFinStaff = (rpState.orgId === 'bidang_keuangan' && rpState.rankLevel >= 2)
      || (rpState.orgId === 'pemkot' && rpState.rankLevel === 3)
      || isAdmin;
    if (canManageFinStaff) {
      const staffTitle = document.createElement('div');
      staffTitle.className = 'menu-effect';
      staffTitle.style.fontWeight = '700';
      staffTitle.style.color = '#86efac';
      staffTitle.style.marginTop = '10px';
      staffTitle.style.marginBottom = '6px';
      staffTitle.textContent = 'Rekrut & Kelola Staf Bidang Keuangan';
      finPanelSec.appendChild(staffTitle);

      const finStaff = allPlayers.filter((p) => p.orgId === 'bidang_keuangan' && Number(p.rankLevel || 0) >= 1);
      finStaff.forEach((m) => {
        const row = document.createElement('div');
        row.className = 'menu-row';
        const info = document.createElement('div');
        info.className = 'menu-info';
        const nm = document.createElement('div');
        nm.className = 'menu-name';
        nm.textContent = `${m.name || 'Staf Keuangan'}${m.id === myPlayerId ? ' (Anda)' : ''}`;
        const rk = document.createElement('div');
        rk.className = 'menu-effect';
        const hasAcc = Number(m.rankLevel || 0) >= 2 || Boolean(m.financeAccess);
        rk.textContent = `${m.rankTitle || 'Staf Keuangan'} · Akses Panel Keuangan: ${hasAcc ? 'Aktif' : 'Terbatas'}`;
        info.appendChild(nm);
        info.appendChild(rk);

        const acts = document.createElement('div');
        acts.className = 'menu-action';
        if (m.id !== myPlayerId && Number(m.rankLevel || 0) < 3) {
          if (Number(m.rankLevel || 0) === 1) {
            const accBtn = document.createElement('button');
            accBtn.type = 'button';
            accBtn.className = hasAcc ? 'btn-secondary' : 'btn-gold';
            accBtn.textContent = hasAcc ? 'Cabut Akses' : 'Beri Akses';
            accBtn.addEventListener('click', async () => {
              await sendFinanceAccessAssignment(m.id, !hasAcc);
              showToast(!hasAcc ? `${m.name} kini diberi akses Panel Keuangan.` : `Akses Panel Keuangan ${m.name} dicabut.`);
              renderOrgModal();
            });
            acts.appendChild(accBtn);
          }
          const fireBtn = document.createElement('button');
          fireBtn.type = 'button';
          fireBtn.className = 'btn-danger';
          fireBtn.textContent = 'Berhentikan';
          fireBtn.addEventListener('click', async () => {
            await sendOrgAssignment(m.id, 'warga', 0);
            showToast(`${m.name} diberhentikan dari Bidang Keuangan.`);
            renderOrgModal();
          });
          acts.appendChild(fireBtn);
        }
        row.appendChild(info);
        row.appendChild(acts);
        finPanelSec.appendChild(row);
      });

      const hireCandidates = allPlayers.filter((p) => p.id !== myPlayerId && p.orgId !== 'bidang_keuangan' && Number(p.rankLevel || 0) < 3);
      if (hireCandidates.length > 0) {
        const hireForm = document.createElement('form');
        hireForm.className = 'admin-inline-form';
        hireForm.style.marginTop = '8px';
        const hireSel = document.createElement('select');
        hireSel.className = 'admin-control-input';
        hireCandidates.forEach((c) => {
          const opt = document.createElement('option');
          opt.value = c.id;
          opt.textContent = `${c.name || 'Warga'} (${c.rankLevel >= 1 ? c.rankTitle : 'Warga Biasa'})`;
          hireSel.appendChild(opt);
        });
        const hireBtn = document.createElement('button');
        hireBtn.type = 'submit';
        hireBtn.className = 'btn-success';
        hireBtn.textContent = 'Angkat Staf Keuangan';
        hireForm.appendChild(hireSel);
        hireForm.appendChild(hireBtn);
        hireForm.addEventListener('submit', async (e) => {
          e.preventDefault();
          const tid = hireSel.value;
          if (!tid) return;
          const ok = await sendOrgAssignment(tid, 'bidang_keuangan', 1);
          if (ok) {
            const td = onlinePlayersMap.get(tid);
            showToast(`${td?.name || 'Warga'} resmi diangkat menjadi Staf Keuangan!`);
            renderOrgModal();
          } else {
            showToast('Gagal mengangkat Staf Keuangan (periksa koneksi Firebase).', true);
          }
        });
        finPanelSec.appendChild(hireForm);
      }
    }

    orgModalBodyEl.appendChild(finPanelSec);
  }

  if (isLeader) {
    // 1. Kelola Kas & Gaji Bonus Perusahaan
    const financeSec = document.createElement('div');
    financeSec.className = 'admin-section';
    financeSec.style.marginTop = '4px';

    const finTitle = document.createElement('div');
    finTitle.className = 'admin-section-title';
    finTitle.textContent = `Kas & Bonus ${myOrgCfg.name} (Kas: ${formatRupiah(myOrgData.treasury)} · Bonus Tugas: ${formatRupiah(myOrgData.salaryBonus)})`;
    financeSec.appendChild(finTitle);

    const depositForm = document.createElement('form');
    depositForm.className = 'admin-inline-form';
    const depInput = document.createElement('input');
    depInput.type = 'number';
    depInput.className = 'admin-control-input';
    depInput.min = '5000';
    depInput.max = '10000000';
    depInput.step = '5000';
    depInput.value = '50000';
    const depBtn = document.createElement('button');
    depBtn.type = 'submit';
    depBtn.className = 'btn-primary';
    depBtn.textContent = 'Setor Modal ke Kas';
    depositForm.appendChild(depInput);
    depositForm.appendChild(depBtn);
    depositForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const amt = Math.round(Number(depInput.value || 0));
      if (!Number.isFinite(amt) || amt < 1000 || amt > rpState.cash) {
        showToast('Nominal tidak valid atau uang tunai Anda tidak cukup.', true);
        return;
      }
      const ok = await addOrgTreasury(rpState.orgId, amt);
      if (!ok) {
        showToast('Gagal menyetor modal ke kas perusahaan.', true);
        return;
      }
      rpState.cash -= amt;
      saveRpState();
      updateRpHud(true);
      showToast(`Berhasil setor modal ${formatRupiah(amt)} ke ${myOrgCfg.name}!`);
      renderOrgModal();
    });
    financeSec.appendChild(depositForm);

    const bonusForm = document.createElement('form');
    bonusForm.className = 'admin-inline-form';
    bonusForm.style.marginTop = '8px';
    const bonusInput = document.createElement('input');
    bonusInput.type = 'number';
    bonusInput.className = 'admin-control-input';
    bonusInput.min = '1000';
    bonusInput.max = '1000000';
    bonusInput.step = '5000';
    bonusInput.value = '25000';
    const bonusBtn = document.createElement('button');
    bonusBtn.type = 'submit';
    bonusBtn.className = 'btn-gold';
    bonusBtn.textContent = 'Bagikan Bonus Anggota Online';
    bonusForm.appendChild(bonusInput);
    bonusForm.appendChild(bonusBtn);
    bonusForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const perMember = Math.round(Number(bonusInput.value || 0));
      const members = allPlayers.filter((p) => p.orgId === rpState.orgId && Number(p.rankLevel || 0) >= 1);
      if (!Number.isFinite(perMember) || perMember < 1000) {
        showToast('Masukkan nominal bonus minimal Rp 1.000.', true);
        return;
      }
      if (members.length === 0) {
        showToast('Tidak ada anggota online untuk menerima bonus.', true);
        return;
      }
      const totalCost = perMember * members.length;
      if (myOrgData.treasury < totalCost) {
        showToast(`Kas kurang! Butuh ${formatRupiah(totalCost)} untuk ${members.length} anggota.`, true);
        return;
      }
      const ok = await addOrgTreasury(rpState.orgId, -totalCost);
      if (!ok) {
        showToast('Kas perusahaan tidak mencukupi.', true);
        return;
      }
      members.forEach((m) => {
        if (m.id === myPlayerId) {
          rpState.cash += perMember;
          saveRpState();
          updateRpHud(true);
        } else if (fbApi && fbDb) {
          fbApi.push(fbApi.ref(fbDb, `admin_actions/${m.id}`), {
            type: 'give_money',
            amount: perMember,
            by: `${rpState.rankTitle} ${rpState.playerName}`,
            createdAt: Date.now()
          }).catch(() => {});
        }
      });
      showToast(`Bonus ${formatRupiah(perMember)} dibagikan ke ${members.length} anggota!`);
      renderOrgModal();
    });
    financeSec.appendChild(bonusForm);

    if (isTopBoss) {
      const salaryForm = document.createElement('form');
      salaryForm.className = 'admin-inline-form';
      salaryForm.style.marginTop = '8px';
      const salInput = document.createElement('input');
      salInput.type = 'number';
      salInput.className = 'admin-control-input';
      salInput.min = '0';
      salInput.max = '100000';
      salInput.step = '1000';
      salInput.value = String(myOrgData.salaryBonus || 0);
      const salBtn = document.createElement('button');
      salBtn.type = 'submit';
      salBtn.className = 'btn-secondary';
      salBtn.textContent = 'Atur Bonus Gaji / Tugas';
      salaryForm.appendChild(salInput);
      salaryForm.appendChild(salBtn);
      salaryForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = THREE.MathUtils.clamp(Math.round(Number(salInput.value || 0)), 0, 100000);
        myOrgData.salaryBonus = val;
        if (isOnlineConnected && fbApi && fbDb) {
          fbApi.update(fbApi.ref(fbDb, `organizations/${rpState.orgId}`), { salaryBonus: val }).catch(() => {});
        }
        showToast(`Bonus gaji per tugas diatur ke ${formatRupiah(val)}.`);
        renderOrgModal();
      });
      financeSec.appendChild(salaryForm);
    }
    orgModalBodyEl.appendChild(financeSec);

    // 2. Anggota Organisasi Saat Ini (Pecat / Promosi)
    const membersSec = document.createElement('div');
    membersSec.className = 'admin-section';
    const memTitle = document.createElement('div');
    memTitle.className = 'admin-section-title';
    memTitle.textContent = `Anggota ${myOrgCfg.name} Online`;
    membersSec.appendChild(memTitle);

    const orgMembers = allPlayers.filter((p) => p.orgId === rpState.orgId && Number(p.rankLevel || 0) >= 1);
    orgMembers.forEach((m) => {
      const row = document.createElement('div');
      row.className = 'menu-row';
      const info = document.createElement('div');
      info.className = 'menu-info';
      const nm = document.createElement('div');
      nm.className = 'menu-name';
      nm.textContent = `${m.name || 'Warga'}${m.id === myPlayerId ? ' (Anda)' : ''}`;
      const rk = document.createElement('div');
      rk.className = 'menu-effect';
      rk.textContent = `${m.rankTitle || getRankTitleForOrg(rpState.orgId, m.rankLevel)} · Rank ${m.rankLevel}`;
      info.appendChild(nm);
      info.appendChild(rk);

      const acts = document.createElement('div');
      acts.className = 'menu-action';
      if (m.id !== myPlayerId && Number(m.rankLevel || 0) < rpState.rankLevel) {
        if (isTopBoss && Number(m.rankLevel) === 1) {
          const promBtn = document.createElement('button');
          promBtn.type = 'button';
          promBtn.className = 'btn-primary';
          promBtn.textContent = 'Naikkan Rank 2';
          promBtn.addEventListener('click', () => {
            sendOrgAssignment(m.id, rpState.orgId, 2);
            showToast(`${m.name} diangkat menjadi ${getRankTitleForOrg(rpState.orgId, 2)}!`);
            renderOrgModal();
          });
          acts.appendChild(promBtn);
        }
        const fireBtn = document.createElement('button');
        fireBtn.type = 'button';
        fireBtn.className = 'btn-danger';
        fireBtn.textContent = 'Pecat';
        fireBtn.addEventListener('click', () => {
          sendOrgAssignment(m.id, 'warga', 0);
          showToast(`${m.name} diberhentikan dari ${myOrgCfg.name}.`);
          renderOrgModal();
        });
        acts.appendChild(fireBtn);
      } else {
        const tag = document.createElement('span');
        tag.className = 'player-job';
        tag.textContent = `Rank ${m.rankLevel}`;
        acts.appendChild(tag);
      }
      row.appendChild(info);
      row.appendChild(acts);
      membersSec.appendChild(row);
    });
    orgModalBodyEl.appendChild(membersSec);

    // 3. Rekrut Warga Online
    const recruitSec = document.createElement('div');
    recruitSec.className = 'admin-section';
    const recTitle = document.createElement('div');
    recTitle.className = 'admin-section-title';
    recTitle.textContent = 'Rekrut Warga Online';
    recruitSec.appendChild(recTitle);

    const candidates = allPlayers.filter((p) => p.id !== myPlayerId && p.orgId !== rpState.orgId && Number(p.rankLevel || 0) < 3);
    if (candidates.length === 0) {
      const emptyNote = document.createElement('div');
      emptyNote.className = 'menu-effect';
      emptyNote.textContent = 'Belum ada warga lain yang tersedia untuk direkrut saat ini.';
      recruitSec.appendChild(emptyNote);
    } else {
      candidates.forEach((c) => {
        const row = document.createElement('div');
        row.className = 'menu-row';
        const info = document.createElement('div');
        info.className = 'menu-info';
        const nm = document.createElement('div');
        nm.className = 'menu-name';
        nm.textContent = c.name || 'Warga';
        const sub = document.createElement('div');
        sub.className = 'menu-effect';
        sub.textContent = c.rankLevel >= 1 ? `Saat ini: ${c.rankTitle}` : 'Warga Biasa';
        info.appendChild(nm);
        info.appendChild(sub);

        const acts = document.createElement('div');
        acts.className = 'menu-action';
        const sendInvite = (lvl) => {
          if (!isOnlineConnected || !fbApi || !fbDb) {
            showToast('Rekrutmen membutuhkan koneksi Online Firebase.', true);
            return;
          }
          fbApi.push(fbApi.ref(fbDb, `admin_actions/${c.id}`), {
            type: 'org_invite',
            orgId: rpState.orgId,
            rankLevel: lvl,
            rankTitle: getRankTitleForOrg(rpState.orgId, lvl),
            by: `${rpState.rankTitle} ${rpState.playerName}`,
            createdAt: Date.now()
          }).then(() => {
            showToast(`Undangan Rank ${lvl} dikirim ke ${c.name}!`);
          }).catch(() => {
            showToast('Gagal mengirim undangan rekrutmen.', true);
          });
        };

        const r1Btn = document.createElement('button');
        r1Btn.type = 'button';
        r1Btn.className = 'btn-success';
        r1Btn.textContent = 'Rekrut (Rank 1)';
        r1Btn.addEventListener('click', () => sendInvite(1));
        acts.appendChild(r1Btn);

        if (isTopBoss) {
          const r2Btn = document.createElement('button');
          r2Btn.type = 'button';
          r2Btn.className = 'btn-primary';
          r2Btn.textContent = 'Manajer (Rank 2)';
          r2Btn.addEventListener('click', () => sendInvite(2));
          acts.appendChild(r2Btn);
        }

        row.appendChild(info);
        row.appendChild(acts);
        recruitSec.appendChild(row);
      });
    }
    orgModalBodyEl.appendChild(recruitSec);
  }

  // Daftar Instansi & Pimpinan Kota Priangan Baru (Selalu tampil untuk Warga Biasa & Ringkasan untuk Bos)
  const dirSec = document.createElement('div');
  dirSec.className = 'admin-section';
  if (!isLeader) dirSec.style.marginTop = '4px';
  const dirTitle = document.createElement('div');
  dirTitle.className = 'admin-section-title';
  dirTitle.textContent = 'Daftar Instansi & Pimpinan Kota Priangan Baru';
  dirSec.appendChild(dirTitle);

  ORG_LIST.forEach((oid) => {
    const cfg = ORG_CONFIG[oid];
    const oData = getOrgData(oid);
    const slotDef = SINGLE_SLOT_BY_ORG.get(oid);
    const occ = slotDef ? getSlotOccupancyInfo(slotDef.path) : null;
    const holders = occ ? occ.holders : [];
    const memberCount = allPlayers.filter((p) => p.orgId === oid && Number(p.rankLevel || 0) >= 1).length;

    const row = document.createElement('div');
    row.className = 'menu-row';
    const info = document.createElement('div');
    info.className = 'menu-info';
    const nm = document.createElement('div');
    nm.className = 'menu-name';
    nm.textContent = occ ? `${cfg.name} (Slot ${occ.used}/${occ.maxSlots})` : cfg.name;
    const meta = document.createElement('div');
    meta.className = 'menu-effect';
    const holderDesc = holders.length > 0
      ? holders.map((h) => {
        const onl = h.uid === myPlayerId || onlinePlayersMap.has(h.uid);
        return `${h.name} (${onl ? 'Online' : formatSlotLastSeenLabel(h.lastSeen)})`;
      }).join(', ')
      : 'Slot Kosong';
    meta.textContent = `Pemegang Slot: ${holderDesc} · ${memberCount} Online`;
    info.appendChild(nm);
    info.appendChild(meta);

    const right = document.createElement('div');
    right.className = 'menu-action';
    const kasEl = document.createElement('span');
    kasEl.className = 'menu-price';
    kasEl.textContent = `Kas ${formatRupiah(oData.treasury)}`;
    right.appendChild(kasEl);

    row.appendChild(info);
    row.appendChild(right);
    dirSec.appendChild(row);
  });
  orgModalBodyEl.appendChild(dirSec);
}


function openResignConfirmModal(onAfterResign = null) {
  if (!hasActiveEmployment()) {
    showToast('Saat ini Anda sudah berstatus Warga Sipil.', true);
    return;
  }
  pendingResignCallback = typeof onAfterResign === 'function' ? onAfterResign : null;
  const currLabel = getCurrentHeldJobLabel() || rpState.rankTitle || 'Pekerjaan Aktif';
  resignConfirmMsgEl.textContent = `Apakah Anda yakin ingin mengundurkan diri dari jabatan "${currLabel}"? Status Anda di database akan kembali menjadi Warga Sipil dan slot jabatan akan dibuka untuk warga lain.`;
  for (const k in keys) keys[k] = false;
  if (typeof resetTouchInputs === 'function') resetTouchInputs();
  resignConfirmModalEl.classList.add('is-open');
}

function closeResignConfirmModal() {
  pendingResignCallback = null;
  if (resignConfirmModalEl) resignConfirmModalEl.classList.remove('is-open');
}

function openAdminConfirmModal(title, message, onConfirm) {
  if (!isAdmin || !adminConfirmModalEl) return;
  pendingAdminConfirmCallback = typeof onConfirm === 'function' ? onConfirm : null;
  if (adminConfirmTitleEl) adminConfirmTitleEl.textContent = title || 'Konfirmasi Reset Global Admin';
  if (adminConfirmMsgEl) adminConfirmMsgEl.textContent = message || 'Apakah Anda yakin ingin melanjutkan?';
  for (const k in keys) keys[k] = false;
  if (typeof resetTouchInputs === 'function') resetTouchInputs();
  adminConfirmModalEl.classList.add('is-open');
}

function closeAdminConfirmModal() {
  pendingAdminConfirmCallback = null;
  if (adminConfirmModalEl) adminConfirmModalEl.classList.remove('is-open');
}

// Panel Pemerintahan Kota / Balai Kota (Tombol E di Balai Kota)
function renderBalaiKotaModal() {
  const pemkot = getOrgData('pemkot');
  const progMeta = POLICY_PROGRAM_META[cityPolicyState.priorityProgram] || POLICY_PROGRAM_META.none;
  const secMeta = SECURITY_LEVEL_META[cityPolicyState.securityLevel] || SECURITY_LEVEL_META.normal;
  bkTreasuryTextEl.textContent = formatRupiah(getCityTreasuryBalance());
  bkTaxTextEl.textContent = `${cityPolicyState.salesTax}%`;
  if (bkProgramTextEl) {
    bkProgramTextEl.textContent = `${progMeta.shortName} · ${secMeta.shortLabel}`;
    bkProgramTextEl.style.color = cityPolicyState.securityLevel === 'darurat'
      ? '#fca5a5'
      : (cityPolicyState.securityLevel === 'siaga' ? '#fde047' : '#86efac');
  }

  if (bkTabsEl) {
    bkTabsEl.querySelectorAll('[data-bk-tab]').forEach((btn) => {
      const isAct = btn.dataset.bkTab === activeBalaikotaTab;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });
  }

  balaikotaModalBodyEl.innerHTML = '';

  if (activeBalaikotaTab === 'public') {
    renderPublicCityPolicyBoard(balaikotaModalBodyEl);
    return;
  }

  const canGovern = canGovernCityPolicy();
  const allPlayers = getOnlinePlayersListSnapshot();

  if (!canGovern) {
    const note = document.createElement('div');
    note.className = 'job-banner-note';
    const noteMsg = document.createElement('div');
    noteMsg.textContent = `Anda masuk sebagai ${rpState.rankTitle || 'Warga Sipil'}. Pengaturan kebijakan fiskal, program prioritas, ketertiban kota, dan pencairan BLT khusus Wali Kota Priangan Baru (Rank 3) atau Admin.`;
    const switchBtn = document.createElement('button');
    switchBtn.type = 'button';
    switchBtn.className = 'btn-primary';
    switchBtn.style.marginTop = '8px';
    switchBtn.textContent = '📋 Buka Tab Kebijakan Wali Kota Saat Ini';
    switchBtn.addEventListener('click', () => {
      activeBalaikotaTab = 'public';
      renderBalaiKotaModal();
    });
    note.append(noteMsg, switchBtn);
    balaikotaModalBodyEl.appendChild(note);

    const pubWrap = document.createElement('div');
    pubWrap.style.marginTop = '10px';
    renderPublicCityPolicyBoard(pubWrap);
    balaikotaModalBodyEl.appendChild(pubWrap);
    return;
  }

  const draftPolicy = { ...cityPolicyState };
  const previewTariffEl = document.createElement('div');
  const updateTariffPreview = () => {
    const basePrices = (SERVICE_TARIFF_META[draftPolicy.serviceTariff] || SERVICE_TARIFF_META.standar).prices;
    const simP = draftPolicy.priorityProgram === 'tertib' ? Math.round(basePrices.kartu_sim * 0.7) : basePrices.kartu_sim;
    const acaraP = basePrices.izin_keramaian;
    previewTariffEl.textContent = `Simulasi Tarif Dokumen: Kartu SIM ${formatRupiah(simP)}${draftPolicy.priorityProgram === 'tertib' ? ' (Diskon 30%)' : ''} · Izin Keramaian ${formatRupiah(acaraP)}`;
  };

  const makeSegSelector = (labelText, helperText, options, getVal, setVal) => {
    const block = document.createElement('div');
    block.style.marginTop = '10px';
    const lbl = document.createElement('div');
    lbl.className = 'menu-name';
    lbl.style.fontSize = '12.5px';
    lbl.textContent = labelText;
    const sub = document.createElement('div');
    sub.className = 'menu-effect';
    sub.textContent = helperText;
    const grid = document.createElement('div');
    grid.className = 'policy-seg-grid';
    const items = [];
    const refresh = () => {
      const cur = getVal();
      items.forEach(({ b, opt }) => {
        b.classList.remove('is-active', 'is-active-gold', 'is-active-green', 'is-active-red');
        if (opt.value === cur) {
          b.classList.add(opt.activeClass || 'is-active');
        }
      });
    };
    options.forEach((opt) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'policy-opt-btn';
      b.textContent = opt.label;
      b.addEventListener('click', () => {
        setVal(opt.value);
        refresh();
        updateTariffPreview();
      });
      items.push({ b, opt });
      grid.appendChild(b);
    });
    refresh();
    block.append(lbl, sub, grid);
    return block;
  };

  // Pilar 1: Kebijakan Fiskal & Anggaran (Keuangan Kota)
  const pilar1Sec = document.createElement('div');
  pilar1Sec.className = 'admin-section';
  pilar1Sec.style.marginTop = '4px';
  const p1Title = document.createElement('div');
  p1Title.className = 'admin-section-title';
  p1Title.textContent = '1. Pilar Kebijakan Fiskal & Anggaran (Keuangan Kota)';
  pilar1Sec.appendChild(p1Title);

  pilar1Sec.appendChild(makeSegSelector(
    'Tarif Pajak Transaksi & Belanja (salesTax)',
    'Otomatis memungut pajak belanja toko/warung dan menyetorkannya ke Kas Kota.',
    [
      { value: 0, label: '0% (Bebas Pajak)', activeClass: 'is-active-green' },
      { value: 5, label: '5% (Tarif Normal)', activeClass: 'is-active' },
      { value: 12, label: '12% (Pajak Darurat)', activeClass: 'is-active-red' }
    ],
    () => draftPolicy.salesTax,
    (v) => { draftPolicy.salesTax = v; }
  ));

  pilar1Sec.appendChild(makeSegSelector(
    'Alokasi Skala Gaji Pegawai Negeri (salaryScale)',
    'Mengatur gaji berkala seluruh pegawai dinas pemerintahan yang dibayar dari Kas Kota.',
    [
      { value: 0.7, label: '70% (Penghematan)', activeClass: 'is-active-gold' },
      { value: 1.0, label: '100% (Standar)', activeClass: 'is-active' },
      { value: 1.3, label: '130% (Tunjangan Penuh)', activeClass: 'is-active-green' }
    ],
    () => draftPolicy.salaryScale,
    (v) => { draftPolicy.salaryScale = v; }
  ));
  balaikotaModalBodyEl.appendChild(pilar1Sec);

  // Pilar 2: Program Prioritas Kota (Pilih 1 Aktif)
  const pilar2Sec = document.createElement('div');
  pilar2Sec.className = 'admin-section';
  const p2Title = document.createElement('div');
  p2Title.className = 'admin-section-title';
  p2Title.textContent = '2. Pilar Program Prioritas Kota (Pilih 1 Aktif)';
  pilar2Sec.appendChild(p2Title);

  const progGrid = document.createElement('div');
  progGrid.style.display = 'grid';
  progGrid.style.gridTemplateColumns = '1fr';
  progGrid.style.gap = '6px';
  const progCards = [];
  const refreshProgCards = () => {
    progCards.forEach(({ card, id }) => {
      card.classList.toggle('is-active', draftPolicy.priorityProgram === id);
    });
  };
  ['none', 'sehat', 'umkm', 'tertib', 'festival'].forEach((pid) => {
    const pm = POLICY_PROGRAM_META[pid];
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'policy-program-card';
    const t = document.createElement('div');
    t.className = 'policy-program-title';
    t.textContent = `${pm.badge} · ${pm.name}`;
    const d = document.createElement('div');
    d.className = 'policy-program-desc';
    d.textContent = pm.desc;
    card.append(t, d);
    card.addEventListener('click', () => {
      draftPolicy.priorityProgram = pid;
      refreshProgCards();
      updateTariffPreview();
    });
    progCards.push({ card, id: pid });
    progGrid.appendChild(card);
  });
  refreshProgCards();
  pilar2Sec.appendChild(progGrid);
  balaikotaModalBodyEl.appendChild(pilar2Sec);

  // Pilar 3: Ketertiban Kota & Standar Tarif Layanan Dinas
  const pilar3Sec = document.createElement('div');
  pilar3Sec.className = 'admin-section';
  const p3Title = document.createElement('div');
  p3Title.className = 'admin-section-title';
  p3Title.textContent = '3. Pilar Ketertiban & Standar Tarif Layanan Dinas';
  pilar3Sec.appendChild(p3Title);

  pilar3Sec.appendChild(makeSegSelector(
    'Level Keamanan & Ketertiban Kota (securityLevel)',
    'Siaga mengaktifkan razia KTP/SIM; Darurat mengaktifkan status siaga penuh aparat kota.',
    [
      { value: 'normal', label: 'Hijau (Normal)', activeClass: 'is-active-green' },
      { value: 'siaga', label: 'Kuning (Siaga Patroli)', activeClass: 'is-active-gold' },
      { value: 'darurat', label: 'Merah (Darurat Kota)', activeClass: 'is-active-red' }
    ],
    () => draftPolicy.securityLevel,
    (v) => { draftPolicy.securityLevel = v; }
  ));

  pilar3Sec.appendChild(makeSegSelector(
    'Standar Tarif Layanan Dokumen Resmi (serviceTariff)',
    'Mengunci harga resmi Kartu SIM & Izin Keramaian di seluruh petugas & loket.',
    [
      { value: 'murah', label: 'Tarif Murah / Sosial', activeClass: 'is-active-green' },
      { value: 'standar', label: 'Tarif Standar', activeClass: 'is-active' },
      { value: 'komersial', label: 'Tarif Komersial', activeClass: 'is-active-gold' }
    ],
    () => draftPolicy.serviceTariff,
    (v) => { draftPolicy.serviceTariff = v; }
  ));

  previewTariffEl.className = 'menu-effect';
  previewTariffEl.style.marginTop = '8px';
  previewTariffEl.style.color = '#fde68a';
  updateTariffPreview();
  pilar3Sec.appendChild(previewTariffEl);

  const commitBtn = document.createElement('button');
  commitBtn.type = 'button';
  commitBtn.className = 'btn-gold';
  commitBtn.style.width = '100%';
  commitBtn.style.marginTop = '10px';
  commitBtn.textContent = '🏛️ Terapkan & Siarkan Kebijakan Kota Priangan Baru';
  commitBtn.addEventListener('click', async () => {
    commitBtn.disabled = true;
    await commitCityPolicyUpdate(draftPolicy);
    commitBtn.disabled = false;
  });
  pilar3Sec.appendChild(commitBtn);
  balaikotaModalBodyEl.appendChild(pilar3Sec);

  // Pilar 4A: Eksekusi Bantuan Tunai Warga (BLT) dari Kas Kota
  const bltSec = document.createElement('div');
  bltSec.className = 'admin-section';
  const bltTitle = document.createElement('div');
  bltTitle.className = 'admin-section-title';
  bltTitle.textContent = '4. Bantuan Tunai Warga (BLT) dari Kas Kota';
  bltSec.appendChild(bltTitle);

  let selectedBltAmt = 25000;
  const bltSummaryEl = document.createElement('div');
  bltSummaryEl.className = 'menu-effect';
  bltSummaryEl.style.marginTop = '6px';
  const refreshBltSummary = () => {
    const cnt = Math.max(1, allPlayers.length);
    bltSummaryEl.textContent = `Target: ${cnt} warga online × ${formatRupiah(selectedBltAmt)} = Total ${formatRupiah(cnt * selectedBltAmt)} (Saldo Kas: ${formatRupiah(getCityTreasuryBalance())})`;
  };
  bltSec.appendChild(makeSegSelector(
    'Pilih Nominal BLT per Warga Online',
    'Dana langsung didebet dari Kas Kota (cityTreasury) dan dikirim ke seluruh warga yang online.',
    [
      { value: 10000, label: 'Rp 10.000 / warga', activeClass: 'is-active-green' },
      { value: 25000, label: 'Rp 25.000 / warga', activeClass: 'is-active' },
      { value: 50000, label: 'Rp 50.000 / warga', activeClass: 'is-active-gold' }
    ],
    () => selectedBltAmt,
    (v) => {
      selectedBltAmt = v;
      refreshBltSummary();
    }
  ));
  refreshBltSummary();
  bltSec.appendChild(bltSummaryEl);

  const bltDisburseBtn = document.createElement('button');
  bltDisburseBtn.type = 'button';
  bltDisburseBtn.className = 'btn-primary';
  bltDisburseBtn.style.width = '100%';
  bltDisburseBtn.style.marginTop = '8px';
  bltDisburseBtn.textContent = '💸 Cairkan Bantuan Tunai Warga (BLT)';
  bltDisburseBtn.addEventListener('click', async () => {
    bltDisburseBtn.disabled = true;
    await disburseCitizensBlt(selectedBltAmt);
    bltDisburseBtn.disabled = false;
  });
  bltSec.appendChild(bltDisburseBtn);
  balaikotaModalBodyEl.appendChild(bltSec);

  // 4B. Pencairan Dana Kas Daerah (APBD) ke Warga atau Instansi Spesifik
  const grantSec = document.createElement('div');
  grantSec.className = 'admin-section';
  const grantTitle = document.createElement('div');
  grantTitle.className = 'admin-section-title';
  grantTitle.textContent = 'Cairkan Dana Kas Daerah (Subsidi Instansi / Event)';
  grantSec.appendChild(grantTitle);

  const grantForm = document.createElement('form');
  grantForm.className = 'admin-inline-form';
  const grantTarget = document.createElement('select');
  grantTarget.className = 'admin-control-input';

  ORG_LIST.filter((oid) => oid !== 'pemkot').forEach((oid) => {
    const opt = document.createElement('option');
    opt.value = `org:${oid}`;
    opt.textContent = `Instansi: ${ORG_CONFIG[oid].name}`;
    grantTarget.appendChild(opt);
  });
  allPlayers.forEach((p) => {
    const opt = document.createElement('option');
    opt.value = `player:${p.id}`;
    opt.textContent = `Warga: ${p.name || 'Warga'}${p.id === myPlayerId ? ' (Anda)' : ''}`;
    grantTarget.appendChild(opt);
  });

  const grantAmt = document.createElement('input');
  grantAmt.type = 'number';
  grantAmt.className = 'admin-control-input';
  grantAmt.min = '5000';
  grantAmt.max = '5000000';
  grantAmt.step = '5000';
  grantAmt.value = '50000';
  const grantBtn = document.createElement('button');
  grantBtn.type = 'submit';
  grantBtn.className = 'btn-primary';
  grantBtn.textContent = 'Cairkan APBD';
  grantForm.appendChild(grantTarget);
  grantForm.appendChild(grantAmt);
  grantForm.appendChild(grantBtn);

  grantForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const amt = Math.round(Number(grantAmt.value || 0));
    if (!Number.isFinite(amt) || amt < 1000 || amt > getCityTreasuryBalance()) {
      showToast('Nominal tidak valid atau Kas Daerah tidak mencukupi.', true);
      return;
    }
    const ok = await addOrgTreasury('pemkot', -amt);
    if (!ok) {
      showToast('Saldo APBD tidak cukup untuk pencairan ini.', true);
      return;
    }

    const sel = grantTarget.value;
    if (sel.startsWith('org:')) {
      const targetOrg = sel.slice(4);
      await addOrgTreasury(targetOrg, amt);
      showToast(`Dana APBD ${formatRupiah(amt)} dicairkan ke ${ORG_CONFIG[targetOrg].name}!`);
    } else if (sel.startsWith('player:')) {
      const targetPid = sel.slice(7);
      if (targetPid === myPlayerId) {
        rpState.cash += amt;
        saveRpState();
        updateRpHud(true);
        showToast(`Dana APBD ${formatRupiah(amt)} diterima.`);
      } else if (fbApi && fbDb) {
        fbApi.push(fbApi.ref(fbDb, `admin_actions/${targetPid}`), {
          type: 'give_money',
          amount: amt,
          by: `Pemkot (${rpState.playerName})`,
          createdAt: Date.now()
        }).catch(() => {});
        showToast(`Dana APBD ${formatRupiah(amt)} dicairkan ke warga terpilih!`);
      }
    }
    renderBalaiKotaModal();
  });
  grantSec.appendChild(grantForm);
  balaikotaModalBodyEl.appendChild(grantSec);

  // 4B-BIS. Pemekaran Kawasan Perumahan Tanpa Batas (Biaya APBD Rp 100.000 per +2 Unit)
  const houseExpSec = document.createElement('div');
  houseExpSec.className = 'admin-section';
  const houseExpTitle = document.createElement('div');
  houseExpTitle.className = 'admin-section-title';
  houseExpTitle.textContent = '🏗️ Pemekaran Klaster Perumahan Tanpa Batas (Perumahan Griya Priangan)';
  houseExpSec.appendChild(houseExpTitle);

  const houseExpInfo = document.createElement('div');
  houseExpInfo.className = 'menu-effect';
  houseExpInfo.style.marginBottom = '8px';
  const totalH = getHousesSortedList().length;
  const freeH = countVacantHouses();
  houseExpInfo.textContent = `Total Unit Terbangun: ${totalH} Rumah · Tersedia: ${freeH} Unit · Pemekaran otomatis +4 unit aktif saat stok rumah habis (100% hasil penjualan masuk Kas Kota).`;
  houseExpSec.appendChild(houseExpInfo);

  const houseExpBtns = document.createElement('div');
  houseExpBtns.className = 'policy-seg-grid two-col';
  const bkExpandBtn = document.createElement('button');
  bkExpandBtn.type = 'button';
  bkExpandBtn.className = getCityTreasuryBalance() >= HOUSING_PAIR_BUILD_COST ? 'btn-gold' : 'btn-secondary';
  bkExpandBtn.disabled = getCityTreasuryBalance() < HOUSING_PAIR_BUILD_COST;
  bkExpandBtn.textContent = `🏗️ Mekarkan Kawasan Perumahan (+2 Unit Baru · ${formatRupiah(HOUSING_PAIR_BUILD_COST)})`;
  bkExpandBtn.addEventListener('click', async () => {
    bkExpandBtn.disabled = true;
    await expandHousingUnits(2, { mode: 'manual', freeForAdmin: false });
    bkExpandBtn.disabled = false;
  });
  const bkViewHousesBtn = document.createElement('button');
  bkViewHousesBtn.type = 'button';
  bkViewHousesBtn.className = 'btn-primary';
  bkViewHousesBtn.textContent = '🏠 Buka Daftar Semua Unit Rumah';
  bkViewHousesBtn.addEventListener('click', () => openModal('house'));
  houseExpBtns.append(bkExpandBtn, bkViewHousesBtn);
  houseExpSec.appendChild(houseExpBtns);
  balaikotaModalBodyEl.appendChild(houseExpSec);

  // 4C. Pelantikan Kepala Bidang Pemerintahan (4 Bidang Resmi termasuk Bidang Keuangan)
  const deptSec = document.createElement('div');
  deptSec.className = 'admin-section';
  const deptTitle = document.createElement('div');
  deptTitle.className = 'admin-section-title';
  deptTitle.textContent = 'Pelantikan Kepala Bidang Pemerintahan (4 Dinas Resmi)';
  deptSec.appendChild(deptTitle);

  const deptForm = document.createElement('form');
  deptForm.className = 'admin-inline-form';
  const deptPlayerSel = document.createElement('select');
  deptPlayerSel.className = 'admin-control-input';
  allPlayers.forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = `${p.name || 'Warga'}${p.id === myPlayerId ? ' (Anda)' : ''} · ${p.rankTitle || 'Warga'}`;
    deptPlayerSel.appendChild(opt);
  });

  const deptRoleSel = document.createElement('select');
  deptRoleSel.className = 'admin-control-input';
  [
    { id: 'polres', label: 'Kepolisian / Polres (Slot 3)', rank: 2 },
    { id: 'ems', label: 'Dinas Kesehatan / EMS (Slot 3)', rank: 2 },
    { id: 'mekanik', label: 'Mekanik Bengkel Kota (Slot 3)', rank: 2 },
    { id: 'pemkot', label: 'Sekretaris Kota Pemkot', rank: 2 }
  ].forEach((d) => {
    const opt = document.createElement('option');
    opt.value = d.id;
    opt.dataset.rank = String(d.rank);
    opt.textContent = d.label;
    deptRoleSel.appendChild(opt);
  });

  const deptBtn = document.createElement('button');
  deptBtn.type = 'submit';
  deptBtn.className = 'btn-gold';
  deptBtn.textContent = 'Lantik Petugas Dinas';
  deptForm.appendChild(deptPlayerSel);
  deptForm.appendChild(deptRoleSel);
  deptForm.appendChild(deptBtn);
  deptForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const targetPid = deptPlayerSel.value || myPlayerId;
    const deptId = deptRoleSel.value;
    const selectedOpt = deptRoleSel.options[deptRoleSel.selectedIndex];
    const assignRank = Number(selectedOpt?.dataset?.rank || 2);
    if (!ORG_CONFIG[deptId]) return;
    const ok = await sendOrgAssignment(targetPid, deptId, assignRank);
    if (ok) {
      const td = targetPid === myPlayerId ? { name: rpState.playerName } : onlinePlayersMap.get(targetPid);
      showToast(`${td?.name || 'Warga'} dilantik menjadi ${getRankTitleForOrg(deptId, assignRank)}!`);
      renderBalaiKotaModal();
    }
  });
  deptSec.appendChild(deptForm);

  const approvalRow = document.createElement('div');
  approvalRow.className = 'menu-row';
  approvalRow.style.marginTop = '8px';
  const appInfo = document.createElement('div');
  appInfo.className = 'menu-info';
  const appNm = document.createElement('div');
  appNm.className = 'menu-name';
  appNm.textContent = 'Persetujuan Pencairan Kas Daerah (Bidang Keuangan)';
  const appSub = document.createElement('div');
  appSub.className = 'menu-effect';
  const isApproved = pemkot.financeDisburseApproved !== false;
  appSub.textContent = isApproved
    ? 'Aktif: Kepala Bidang Keuangan diizinkan mencairkan gaji/bansos dari Kas Daerah.'
    : 'Ditahan: Pencairan Kas Daerah oleh Bidang Keuangan sementara dinonaktifkan.';
  appInfo.appendChild(appNm);
  appInfo.appendChild(appSub);
  const appBtn = document.createElement('button');
  appBtn.type = 'button';
  appBtn.className = isApproved ? 'btn-primary' : 'btn-danger';
  appBtn.textContent = isApproved ? 'Izin: AKTIF' : 'Izin: DITAHAN';
  appBtn.addEventListener('click', () => {
    const nextApp = !isApproved;
    pemkot.financeDisburseApproved = nextApp;
    if (isOnlineConnected && fbApi && fbDb) {
      fbApi.update(fbApi.ref(fbDb, 'organizations/pemkot'), { financeDisburseApproved: nextApp }).catch(() => {});
    }
    showToast(nextApp
      ? 'Persetujuan pencairan Kas Daerah diaktifkan.'
      : 'Persetujuan pencairan Kas Daerah ditahan oleh Wali Kota.');
    renderBalaiKotaModal();
  });
  approvalRow.appendChild(appInfo);
  approvalRow.appendChild(appBtn);
  deptSec.appendChild(approvalRow);
  balaikotaModalBodyEl.appendChild(deptSec);

  // 5. Angkat / Turunkan Pangkat Anggota Pemkot
  const staffSec = document.createElement('div');
  staffSec.className = 'admin-section';
  const staffTitle = document.createElement('div');
  staffTitle.className = 'admin-section-title';
  staffTitle.textContent = 'Kelola Pangkat Anggota Pemkot Online';
  staffSec.appendChild(staffTitle);

  const pemkotStaff = allPlayers.filter((p) => p.orgId === 'pemkot' && p.id !== myPlayerId && Number(p.rankLevel || 0) < 3);
  if (pemkotStaff.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'menu-effect';
    empty.textContent = 'Belum ada staf Pemkot lain yang online. Rekrut anggota melalui menu Organisasi [O].';
    staffSec.appendChild(empty);
  } else {
    pemkotStaff.forEach((m) => {
      const row = document.createElement('div');
      row.className = 'menu-row';
      const info = document.createElement('div');
      info.className = 'menu-info';
      const nm = document.createElement('div');
      nm.className = 'menu-name';
      nm.textContent = m.name || 'Staf Pemkot';
      const rk = document.createElement('div');
      rk.className = 'menu-effect';
      rk.textContent = `${m.rankTitle || 'Staf'} (Rank ${m.rankLevel})`;
      info.appendChild(nm);
      info.appendChild(rk);

      const acts = document.createElement('div');
      acts.className = 'menu-action';
      const toggleRankBtn = document.createElement('button');
      toggleRankBtn.type = 'button';
      toggleRankBtn.className = 'btn-primary';
      const nextLvl = Number(m.rankLevel) >= 2 ? 1 : 2;
      toggleRankBtn.textContent = nextLvl === 2 ? 'Angkat Kadis' : 'Turunkan Staf';
      toggleRankBtn.addEventListener('click', () => {
        sendOrgAssignment(m.id, 'pemkot', nextLvl);
        showToast(`${m.name} kini menjabat sebagai ${getRankTitleForOrg('pemkot', nextLvl)}.`);
        renderBalaiKotaModal();
      });

      const kickBtn = document.createElement('button');
      kickBtn.type = 'button';
      kickBtn.className = 'btn-danger';
      kickBtn.textContent = 'Berhentikan';
      kickBtn.addEventListener('click', () => {
        sendOrgAssignment(m.id, 'warga', 0);
        showToast(`${m.name} diberhentikan dari Pemkot Priangan Baru.`);
        renderBalaiKotaModal();
      });

      acts.appendChild(toggleRankBtn);
      acts.appendChild(kickBtn);
      row.appendChild(info);
      row.appendChild(acts);
      staffSec.appendChild(row);
    });
  }
  balaikotaModalBodyEl.appendChild(staffSec);
}

// Fitur Panel Kontrol Admin (F2)
function teleportLocalPlayerTo(x, y, z, label) {
  if (isDriving) toggleScooterMount();
  player.root.position.set(x, y, z);
  velocityY = 0;
  isGrounded = y <= getGroundHeight(x, z, y) + 0.05;
  syncLocalPlayer(performance.now(), true);
  showToast(`Teleportasi ke ${label}`);
}

function renderAdminPanel() {
  if (!isAdmin) return;
  applyAdminUiState();

  // Update pilihan target Spawn Money, Beri Item & Tetapkan Pimpinan Kota / Bos
  const prevTarget = adminMoneyTargetEl.value || myPlayerId;
  const prevItemTarget = adminItemTargetEl ? (adminItemTargetEl.value || myPlayerId) : myPlayerId;
  const prevItemId = adminItemSelectEl && adminItemSelectEl.value ? adminItemSelectEl.value : INVENTORY_ITEMS_CATALOG[0].id;
  const prevLeaderTarget = adminLeaderTargetEl.value || myPlayerId;
  const prevStatusTarget = adminStatusTargetEl ? (adminStatusTargetEl.value || myPlayerId) : myPlayerId;
  adminMoneyTargetEl.innerHTML = '';
  if (adminItemTargetEl) adminItemTargetEl.innerHTML = '';
  if (adminItemSelectEl) adminItemSelectEl.innerHTML = '';
  adminLeaderTargetEl.innerHTML = '';
  if (adminStatusTargetEl) adminStatusTargetEl.innerHTML = '';

  const selfOpt = document.createElement('option');
  selfOpt.value = myPlayerId;
  selfOpt.textContent = `${rpState.playerName} (Diri Sendiri · ${rpState.rankTitle})`;
  adminMoneyTargetEl.appendChild(selfOpt);
  if (adminItemTargetEl) adminItemTargetEl.appendChild(selfOpt.cloneNode(true));
  adminLeaderTargetEl.appendChild(selfOpt.cloneNode(true));
  if (adminStatusTargetEl) adminStatusTargetEl.appendChild(selfOpt.cloneNode(true));

  onlinePlayersMap.forEach((pData, pid) => {
    if (pid === myPlayerId) return;
    const opt = document.createElement('option');
    opt.value = pid;
    const roleTag = Number(pData.rankLevel || 0) >= 1 && pData.rankTitle ? pData.rankTitle : (pData.job || 'Warga');
    const cuffTag = (Number(pData.cuffedUntil || 0) > Date.now() || Boolean(pData.isCuffed)) ? ' · DIBORGOL' : '';
    opt.textContent = `${pData.name || 'Warga'} (${roleTag}${cuffTag})`;
    adminMoneyTargetEl.appendChild(opt);
    if (adminItemTargetEl) adminItemTargetEl.appendChild(opt.cloneNode(true));
    adminLeaderTargetEl.appendChild(opt.cloneNode(true));
    if (adminStatusTargetEl) adminStatusTargetEl.appendChild(opt.cloneNode(true));
  });
  if ([...adminMoneyTargetEl.options].some((o) => o.value === prevTarget)) {
    adminMoneyTargetEl.value = prevTarget;
  }
  if (adminStatusTargetEl) {
    const addedStatusUids = new Set();
    const appendStatusOpt = (uid, label) => {
      if (!uid || addedStatusUids.has(uid)) return;
      addedStatusUids.add(uid);
      const o = document.createElement('option');
      o.value = uid;
      o.textContent = label;
      adminStatusTargetEl.appendChild(o);
    };
    appendStatusOpt(myPlayerId, `${rpState.playerName} (Diri Sendiri · ONLINE)`);
    onlinePlayersMap.forEach((pData, pid) => {
      if (pid === myPlayerId) return;
      const roleTag = Number(pData.rankLevel || 0) >= 1 && pData.rankTitle ? pData.rankTitle : (pData.job || 'Warga');
      const cuffTag = (Number(pData.cuffedUntil || 0) > Date.now() || Boolean(pData.isCuffed)) ? ' · DIBORGOL' : '';
      appendStatusOpt(pid, `${pData.name || 'Warga'} (${roleTag}${cuffTag}) [ONLINE]`);
    });
    if (typeof adminUsersDirectoryCache !== 'undefined' && adminUsersDirectoryCache) {
      const offlineRows = [];
      adminUsersDirectoryCache.forEach((uData, uid) => {
        if (uid === myPlayerId || onlinePlayersMap.has(uid)) return;
        const roleTag = Number(uData.rankLevel || 0) >= 1 && uData.rankTitle ? uData.rankTitle : (uData.job || 'Warga');
        const cuffTag = (Number(uData.cuffedUntil || 0) > Date.now() || Boolean(uData.isCuffed)) ? ' · DIBORGOL' : '';
        offlineRows.push({ uid, name: uData.name || 'Warga', label: `${uData.name || 'Warga'} (${roleTag}${cuffTag}) [OFFLINE]` });
      });
      offlineRows.sort((a, b) => a.name.localeCompare(b.name, 'id'));
      offlineRows.forEach((r) => appendStatusOpt(r.uid, r.label));
    }
    if ([...adminStatusTargetEl.options].some((o) => o.value === prevStatusTarget)) {
      adminStatusTargetEl.value = prevStatusTarget;
    }
  }
  if (adminItemTargetEl && [...adminItemTargetEl.options].some((o) => o.value === prevItemTarget)) {
    adminItemTargetEl.value = prevItemTarget;
  }
  if (adminItemSelectEl) {
    INVENTORY_ITEMS_CATALOG.forEach((it) => {
      const iOpt = document.createElement('option');
      iOpt.value = it.id;
      iOpt.textContent = `${it.icon} ${it.name} (${it.category})`;
      adminItemSelectEl.appendChild(iOpt);
    });
    if ([...adminItemSelectEl.options].some((o) => o.value === prevItemId)) {
      adminItemSelectEl.value = prevItemId;
    }
  }
  if ([...adminLeaderTargetEl.options].some((o) => o.value === prevLeaderTarget)) {
    adminLeaderTargetEl.value = prevLeaderTarget;
  }

  // Update daftar Slot Jabatan & Usaha Terbatas Permanen (Single & Multi-Slot)
  if (adminSlotsListEl) {
    adminSlotsListEl.innerHTML = '';
    SINGLE_SLOT_DEFS.forEach((def) => {
      const occ = getSlotOccupancyInfo(def.path);
      const row = document.createElement('div');
      row.className = 'player-row';

      const info = document.createElement('div');
      info.className = 'menu-info';
      const titleEl = document.createElement('div');
      titleEl.className = 'menu-name';
      titleEl.textContent = `${def.title} (${occ.used}/${occ.maxSlots})`;

      const subEl = document.createElement('div');
      subEl.className = 'menu-effect';
      if (occ.holders.length > 0) {
        subEl.textContent = occ.holders.map((h) => {
          const isOnlineNow = h.uid === myPlayerId || onlinePlayersMap.has(h.uid);
          return `${h.name} [${isOnlineNow ? 'ONLINE' : formatSlotLastSeenLabel(h.lastSeen)}]`;
        }).join(' · ');
        subEl.style.color = '#86efac';
      } else {
        subEl.textContent = `Slot Kosong (0/${occ.maxSlots} · Tersedia)`;
      }
      info.appendChild(titleEl);
      info.appendChild(subEl);

      const acts = document.createElement('div');
      acts.className = 'menu-action';
      if (occ.holders.length > 0) {
        occ.holders.forEach((h) => {
          const clearBtn = document.createElement('button');
          clearBtn.type = 'button';
          clearBtn.className = 'btn-danger';
          clearBtn.textContent = occ.holders.length > 1 ? `Pecat ${h.name.slice(0, 12)}` : 'Kosongkan / Pecat';
          clearBtn.addEventListener('click', () => vacateSingleSlotByAdmin(def.path, h.uid));
          acts.appendChild(clearBtn);
        });
      } else {
        const availTag = document.createElement('span');
        availTag.className = 'player-job';
        availTag.textContent = 'Kosong';
        acts.appendChild(availTag);
      }

      row.appendChild(info);
      row.appendChild(acts);
      adminSlotsListEl.appendChild(row);
    });
  }

  // Update daftar kelola pemain online
  adminPlayerListEl.innerHTML = '';
  const entries = [];
  onlinePlayersMap.forEach((pData, pid) => entries.push({ id: pid, ...pData }));
  if (!onlinePlayersMap.has(myPlayerId)) {
    entries.unshift({
      id: myPlayerId,
      name: rpState.playerName,
      shirtColor: rpState.shirtColor,
      job: getLocalJobLabel(),
      orgId: rpState.orgId,
      rankLevel: rpState.rankLevel,
      activeJobId: rpState.activeJobId,
      isAdmin
    });
  }

  entries.forEach((p) => {
    const row = document.createElement('div');
    row.className = 'player-row';

    const left = document.createElement('div');
    left.className = 'player-id-wrap';
    const dot = document.createElement('span');
    dot.className = 'player-dot';
    dot.style.backgroundColor = /^#[0-9a-fA-F]{6}$/.test(p.shirtColor || '') ? p.shirtColor : '#1f5f8b';
    left.appendChild(dot);

    if (p.isAdmin) {
      const b = document.createElement('span');
      b.className = 'chat-admin-badge';
      b.textContent = 'ADMIN';
      left.appendChild(b);
    }

    const nameEl = document.createElement('span');
    nameEl.className = 'player-name';
    nameEl.textContent = `${p.name || 'Warga'}${p.id === myPlayerId ? ' (Anda)' : ''}`;
    left.appendChild(nameEl);

    const actions = document.createElement('div');
    actions.className = 'menu-action';

    const playerIsCuffed = Number(p.cuffedUntil || 0) > Date.now() || Boolean(p.isCuffed);
    if (playerIsCuffed) {
      const uncuffRowBtn = document.createElement('button');
      uncuffRowBtn.type = 'button';
      uncuffRowBtn.className = 'btn-gold';
      uncuffRowBtn.textContent = 'Lepas Borgol';
      uncuffRowBtn.addEventListener('click', async () => {
        await adminUncuffOrResetPlayer(p.id, { fullReset: true });
        showToast(`Borgol & status ${p.name || 'Warga'} berhasil dibersihkan di Firebase!`);
        renderAdminPanel();
      });
      actions.appendChild(uncuffRowBtn);
    }

    const playerHasJob = (Number(p.rankLevel || 0) >= 1 && p.orgId && p.orgId !== 'warga') || Boolean(p.activeJobId);
    if (playerHasJob) {
      const resetJobBtn = document.createElement('button');
      resetJobBtn.type = 'button';
      resetJobBtn.className = 'btn-danger';
      resetJobBtn.textContent = 'Pecat Jabatan';
      resetJobBtn.addEventListener('click', async () => {
        await sendOrgAssignment(p.id, 'warga', 0, { clearJob: true, allowReplaceExisting: true });
        showToast(`Jabatan ${p.name || 'Warga'} telah di-reset ke Warga Sipil.`);
        renderAdminPanel();
      });
      actions.appendChild(resetJobBtn);
    }

    if (p.id !== myPlayerId) {
      const tpBtn = document.createElement('button');
      tpBtn.type = 'button';
      tpBtn.className = 'btn-secondary';
      tpBtn.textContent = 'Teleport';
      tpBtn.addEventListener('click', () => {
        const tx = Number.isFinite(p.x) ? p.x + 1.2 : 0;
        const ty = Number.isFinite(p.y) ? p.y : 0.14;
        const tz = Number.isFinite(p.z) ? p.z + 1.2 : 18.2;
        teleportLocalPlayerTo(tx, ty, tz, p.name || 'Pemain');
        closeModal();
      });

      const kickBtn = document.createElement('button');
      kickBtn.type = 'button';
      kickBtn.className = 'btn-danger';
      kickBtn.textContent = 'Kick';
      kickBtn.addEventListener('click', () => {
        if (!fbApi || !fbDb) return;
        fbApi.push(fbApi.ref(fbDb, `admin_actions/${p.id}`), {
          type: 'kick',
          by: rpState.playerName,
          createdAt: Date.now()
        }).catch(() => {});
        fbApi.remove(fbApi.ref(fbDb, `players/${p.id}`)).catch(() => {});
        onlinePlayersMap.delete(p.id);
        removeRemotePlayer(p.id);
        showToast(`${p.name || 'Warga'} telah di-kick dari server.`);
        renderAdminPanel();
      });

      actions.appendChild(tpBtn);
      actions.appendChild(kickBtn);
    } else {
      const youTag = document.createElement('span');
      youTag.className = 'player-job';
      youTag.textContent = p.job || 'Warga Sipil';
      actions.appendChild(youTag);
    }

    row.appendChild(left);
    row.appendChild(actions);
    adminPlayerListEl.appendChild(row);
  });

  if (adminHousingStatsTextEl) {
    const sortedH = getHousesSortedList();
    const vacantH = countVacantHouses();
    const latestH = sortedH[sortedH.length - 1];
    adminHousingStatsTextEl.textContent = `${sortedH.length} Total Unit (${vacantH} Tersedia · Terbaru: ${latestH ? latestH.zoneName : 'Griya Priangan'})`;
  }
}

const ADMIN_TELEPORTS = {
  alun: { x: 0, y: 0.16, z: 10.0, label: 'Pusat (Alun-Alun Priangan Baru)' },
  utara: { x: 0.0, y: 0.14, z: -33.0, label: 'Utara (Balai Kota, Polres, EMS & Bengkel)' },
  timur: { x: 75.0, y: 0.14, z: 0.0, label: 'Timur (Warung, Dealer, Gudang & Pengepul)' },
  selatan_barat: { x: -60.0, y: 0.14, z: 34.0, label: 'Selatan-Barat (Danau & Bukit Tambang)' },
  penadah: { x: -22.0, y: 0.14, z: 68.5, label: 'Gang Penadah (Chop Shop)' },
  balaikota: { x: 0.0, y: 0.14, z: -34.0, label: 'Balai Kota Priangan Baru' }
};


let playerListCloseBtn = null;
let portraitHintCloseBtn = null;

let touchJoyBaseEl = null;
let touchJoyKnobEl = null;
let touchBtnInteract = null;
let touchBtnScooter = null;
let touchBtnSprint = null;
let touchBtnJump = null;
let touchJumpLabelEl = null;

let joyPointerId = null;
let joyForward = 0; // -1 mundur .. +1 maju
let joyStrafe = 0;  // -1 kiri .. +1 kanan
let camDragPointerId = null;
let camLastX = 0;
let camLastY = 0;
let touchSprintActive = false;
let touchJumpHeld = false;

function updateOrientationClass() {
  document.body.classList.toggle('is-portrait', window.innerHeight > window.innerWidth);
}

function updateTouchButtonLabels() {
  const sprintSpan = touchBtnSprint ? touchBtnSprint.querySelector('span') : null;
  if (isDriving) {
    if (sprintSpan) sprintSpan.textContent = touchSprintActive ? 'Gas ON' : 'Gas';
    if (touchJumpLabelEl) touchJumpLabelEl.textContent = 'Rem';
  } else {
    if (sprintSpan) sprintSpan.textContent = touchSprintActive ? 'Lari ON' : 'Lari';
    if (touchJumpLabelEl) touchJumpLabelEl.textContent = 'Lompat';
  }
}

function resetTouchInputs() {
  joyPointerId = null;
  joyForward = 0;
  joyStrafe = 0;
  camDragPointerId = null;
  isDraggingCamera = false;
  cameraDelta.x = 0;
  cameraDelta.y = 0;
  touchJumpHeld = false;
  if (touchBtnJump) touchBtnJump.classList.remove('is-pressed');
  if (touchJoyKnobEl) touchJoyKnobEl.style.transform = 'translate3d(0px, 0px, 0px)';
  if (typeof resetDriveTouchState === 'function') resetDriveTouchState();
  const mdrv = document.getElementById('mobile-driving-controls');
  if (mdrv) mdrv.querySelectorAll('.mdrv-btn.is-pressed').forEach((b) => b.classList.remove('is-pressed'));
}

function applyTouchModeUI() {
  document.body.classList.toggle('is-touch-mode', isMobileTouchMode);
  if (qbtnTouchModeEl) {
    qbtnTouchModeEl.classList.toggle('is-active', isMobileTouchMode);
    qbtnTouchModeEl.textContent = isMobileTouchMode ? 'Mode HP: ON' : 'Mode HP';
    qbtnTouchModeEl.setAttribute('aria-pressed', String(isMobileTouchMode));
  }
  updateRendererPixelRatio();
  updateOrientationClass();
  updateTouchButtonLabels();
  updateInteriorExitHudButton();

  if (isMobileTouchMode) {
    if (document.pointerLockElement === canvas && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch {}
    }
    if (pointerHintEl) pointerHintEl.classList.add('is-hidden');
    if (crosshairEl) crosshairEl.classList.remove('is-visible');
  } else {
    resetTouchInputs();
    touchSprintActive = false;
    if (touchBtnSprint) {
      touchBtnSprint.classList.remove('is-active');
      touchBtnSprint.setAttribute('aria-pressed', 'false');
    }
    if (pointerHintEl) pointerHintEl.classList.toggle('is-hidden', isPointerLocked || !hasEnteredGame || Boolean(activeModal) || isChatOpen);
    if (crosshairEl) crosshairEl.classList.toggle('is-visible', isPointerLocked && hasEnteredGame && !activeModal && !isChatOpen);
  }
}

function getFullscreenElement() {
  return document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement || null;
}

function lockLandscapeIfTouch() {
  if (!isMobileTouchMode && !isTouchHardware) return;
  try {
    if (screen.orientation && typeof screen.orientation.lock === 'function') {
      screen.orientation.lock('landscape').catch(() => {});
    }
  } catch {
    // Abaikan jika browser/perangkat tidak mendukung lock orientasi
  }
}

function updateFullscreenUI() {
  const isFs = Boolean(getFullscreenElement());
  if (qbtnFullscreenEl) {
    qbtnFullscreenEl.textContent = isFs ? '🗗 Keluar Fullscreen' : '⛶ Layar Penuh';
    qbtnFullscreenEl.classList.toggle('is-active', isFs);
    qbtnFullscreenEl.setAttribute('aria-pressed', String(isFs));
    qbtnFullscreenEl.title = isFs ? 'Keluar dari Layar Penuh' : 'Masuk Layar Penuh (Fullscreen)';
  }
  if (settingsFullscreenToggleBtn) {
    settingsFullscreenToggleBtn.textContent = isFs ? '🗗 Keluar' : '⛶ Fullscreen';
    settingsFullscreenToggleBtn.classList.toggle('is-on', isFs);
    settingsFullscreenToggleBtn.setAttribute('aria-pressed', String(isFs));
  }
}

function enterFullscreen() {
  try {
    if (!getFullscreenElement()) {
      const el = document.documentElement;
      const req =
        el.requestFullscreen ||
        el.webkitRequestFullscreen ||
        el.mozRequestFullScreen ||
        el.msRequestFullscreen;
      if (typeof req === 'function') {
        const res = req.call(el);
        if (res && typeof res.then === 'function') {
          res.then(() => {
            lockLandscapeIfTouch();
            updateFullscreenUI();
            syncViewportAndRendererSize();
          }).catch(() => {});
        }
      }
    }
  } catch {
    // Abaikan jika peramban membatasi fullscreen otomatis
  }
  lockLandscapeIfTouch();
  updateFullscreenUI();
}

function exitFullscreen() {
  try {
    const exitFn =
      document.exitFullscreen ||
      document.webkitExitFullscreen ||
      document.mozCancelFullScreen ||
      document.msExitFullscreen;
    if (typeof exitFn === 'function') {
      const res = exitFn.call(document);
      if (res && typeof res.catch === 'function') res.catch(() => {});
    }
  } catch {
    // Abaikan
  }
}

function toggleFullscreen() {
  if (getFullscreenElement()) {
    exitFullscreen();
  } else {
    enterFullscreen();
  }
}

function toggleHudVisibility(forceState = null) {
  isHudHidden = forceState === null ? !isHudHidden : Boolean(forceState);
  document.body.classList.toggle('is-hud-hidden', isHudHidden);
  qbtnHideHudEl.classList.toggle('is-active', isHudHidden);
  const labelEl = qbtnHideHudEl.querySelector('.qbtn-label');
  if (labelEl) {
    labelEl.textContent = isHudHidden ? 'Tampilkan HUD' : 'Sembunyi HUD';
  }
}

let settingsAmbientToggleBtn = null;
let settingsAudioMuteBtn = null;
let settingsSfxVolRangeEl = null;
let settingsSfxVolValEl = null;
let settingsAmbVolRangeEl = null;
let settingsAmbVolValEl = null;

function renderSettingsAudioControls() {
  const muted = Boolean(gameSettings.audioMuted);
  const sfxPct = Math.round(Math.min(1, Math.max(0, Number(gameSettings.sfxVolume ?? 0.7))) * 100);
  const ambPct = Math.round(Math.min(1, Math.max(0, Number(gameSettings.ambientVolume ?? 0.45))) * 100);

  if (settingsAudioMuteBtn) {
    settingsAudioMuteBtn.classList.toggle('is-on', !muted);
    settingsAudioMuteBtn.innerHTML = muted
      ? '<span aria-hidden="true">🔇</span> Mute'
      : '<span aria-hidden="true">🔊</span> Aktif';
    settingsAudioMuteBtn.setAttribute('aria-pressed', String(muted));
  }
  if (settingsSfxVolRangeEl) {
    settingsSfxVolRangeEl.value = String(sfxPct);
    settingsSfxVolRangeEl.disabled = muted;
  }
  if (settingsSfxVolValEl) {
    settingsSfxVolValEl.textContent = muted ? '0%' : `${sfxPct}%`;
  }
  if (settingsAmbVolRangeEl) {
    settingsAmbVolRangeEl.value = String(ambPct);
    settingsAmbVolRangeEl.disabled = muted;
  }
  if (settingsAmbVolValEl) {
    settingsAmbVolValEl.textContent = muted ? '0%' : `${ambPct}%`;
  }
}

function renderSettingsModal() {
  document.querySelectorAll('#settings-quality-group [data-quality]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.quality === gameSettings.quality);
  });
  settingsFpsToggleBtn.classList.toggle('is-on', gameSettings.showFps);
  settingsFpsToggleBtn.textContent = gameSettings.showFps ? 'ON' : 'OFF';
  settingsFpsToggleBtn.setAttribute('aria-pressed', String(gameSettings.showFps));

  settingsNametagToggleBtn.classList.toggle('is-on', gameSettings.showNametags);
  settingsNametagToggleBtn.textContent = gameSettings.showNametags ? 'ON' : 'OFF';
  settingsNametagToggleBtn.setAttribute('aria-pressed', String(gameSettings.showNametags));

  if (settingsAmbientToggleBtn) {
    const ambOn = gameSettings.ambientAudio !== false;
    settingsAmbientToggleBtn.classList.toggle('is-on', ambOn);
    settingsAmbientToggleBtn.textContent = ambOn ? 'ON' : 'OFF';
    settingsAmbientToggleBtn.setAttribute('aria-pressed', String(ambOn));
  }
  renderSettingsAudioControls();

  updateFullscreenUI();

  settingsSensRangeEl.value = String(gameSettings.sensitivity);
  settingsSensValEl.textContent = `${gameSettings.sensitivity.toFixed(1)}x`;

  document.querySelectorAll('#settings-touch-group [data-touch-mode]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.touchMode === gameSettings.touchMode);
  });
  document.querySelectorAll('#settings-cam-group [data-cam-pos]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.camPos === gameSettings.cameraPos);
  });

  const emailLabel = loggedInAccountMeta?.email && loggedInAccountMeta.email !== '-'
    ? `${loggedInAccountMeta.email} (${loggedInAccountMeta.provider})`
    : rpState.playerName;
  settingsAccEmailEl.textContent = emailLabel;
  settingsAccUidEl.textContent = myPlayerId || '-';
  const heldJob = getCurrentHeldJobLabel();
  settingsAccRoleEl.textContent = `${isAdmin ? '[ADMIN] ' : ''}${heldJob || 'Warga Sipil'}`;
  if (settingsResignBtn) {
    const isEmployed = hasActiveEmployment();
    settingsResignBtn.disabled = !isEmployed;
    settingsResignBtn.style.display = isEmployed ? 'inline-flex' : 'none';
  }
  if (settingsPolicyBoardEl) {
    renderPublicCityPolicyBoard(settingsPolicyBoardEl);
  }
}

function applyGameSettings() {
  const preset = QUALITY_PRESETS[gameSettings.quality] || QUALITY_PRESETS.medium;
  if (window.Priangan && typeof window.Priangan.applyWorldGraphicsQuality === 'function') {
    window.Priangan.applyWorldGraphicsQuality(gameSettings.quality);
  } else {
    updateRendererPixelRatio();
    if (scene && scene.fog) {
      if ('density' in scene.fog && typeof preset.fogDensity === 'number') {
        scene.fog.density = preset.fogDensity;
      } else {
        scene.fog.near = preset.fogNear;
        scene.fog.far = preset.fogFar;
      }
    }
    activeChunkCullRadiusSq = preset.cullRadius * preset.cullRadius;
  }
  if (typeof syncHudGraphicsPopover === 'function') syncHudGraphicsPopover();

  fpsCounterEl.classList.toggle('is-visible', gameSettings.showFps);

  remotePlayers.forEach((entry) => {
    if (entry.tagSprite) entry.tagSprite.visible = gameSettings.showNametags;
  });

  const nextTouch = resolveTouchModeFromSetting();
  if (nextTouch !== isMobileTouchMode) {
    isMobileTouchMode = nextTouch;
  }
  applyTouchModeUI();
  if (window.PrianganAudio && typeof window.PrianganAudio.applySettings === 'function') {
    window.PrianganAudio.applySettings({
      muted: Boolean(gameSettings.audioMuted),
      sfxVolume: Number(gameSettings.sfxVolume ?? 0.7),
      ambientVolume: Number(gameSettings.ambientVolume ?? 0.45)
    });
  }
  saveGameSettings();
  if (activeModal === 'settings') renderSettingsModal();
}

let isHudMenuOpen = false;
function setHudMenuOpen(nextOpen) {
  isHudMenuOpen = Boolean(nextOpen);
  document.body.classList.toggle('is-menu-open', isHudMenuOpen);
  if (hudMenuToggleEl) {
    hudMenuToggleEl.setAttribute('aria-expanded', String(isHudMenuOpen));
  }
}

function closeHudMenuDrawer() {
  if (isHudMenuOpen) setHudMenuOpen(false);
}

function updateJoystickFromClientPoint(clientX, clientY) {
  const rect = touchJoyBaseEl.getBoundingClientRect();
  const cx = rect.left + rect.width * 0.5;
  const cy = rect.top + rect.height * 0.5;
  const maxRadius = rect.width * 0.38;
  let dx = clientX - cx;
  let dy = clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > maxRadius && dist > 0) {
    const scale = maxRadius / dist;
    dx *= scale;
    dy *= scale;
  }
  touchJoyKnobEl.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0px)`;
  const normX = dx / maxRadius;
  const normY = -dy / maxRadius;
  const deadzone = 0.14;
  joyStrafe = Math.abs(normX) < deadzone ? 0 : normX;
  joyForward = Math.abs(normY) < deadzone ? 0 : normY;
}

function handlePointerEnd(e) {
  if (!e || e.pointerId === undefined || e.pointerId === joyPointerId) {
    joyPointerId = null;
    joyForward = 0;
    joyStrafe = 0;
    if (touchJoyKnobEl) touchJoyKnobEl.style.transform = 'translate3d(0px, 0px, 0px)';
  }
  if (!e || e.pointerId === undefined || e.pointerId === camDragPointerId) {
    camDragPointerId = null;
    isDraggingCamera = false;
    cameraDelta.x = 0;
    cameraDelta.y = 0;
  }
}

function releaseTouchJump(e) {
  if (e) e.stopPropagation();
  touchJumpHeld = false;
  touchBtnJump.classList.remove('is-pressed');
}


function initVoiceAndUi() {
  bindUiDomRefs();
  if (typeof injectHudGraphicsButton === 'function') injectHudGraphicsButton();
  if (typeof mountFloatingAnnouncementBannerDom === 'function') mountFloatingAnnouncementBannerDom();
  if (typeof injectAnnouncementHudButtons === 'function') injectAnnouncementHudButtons();
  if (typeof mountNoticeboardModalDom === 'function') mountNoticeboardModalDom();
  if (typeof mountDealerModalDom === 'function') mountDealerModalDom();
  if (typeof mountDrivingHudDom === 'function') mountDrivingHudDom();
  if (typeof injectCharacterStudioButtons === 'function') injectCharacterStudioButtons();
  if (typeof mountCharacterStudioDom === 'function') mountCharacterStudioDom();
  if (crimeAlertNavBtn) {
    crimeAlertNavBtn.addEventListener('click', () => {
      if (!lastCrimeAlertCoords) return;
      navGuide = {
        x: lastCrimeAlertCoords.x,
        z: lastCrimeAlertCoords.z,
        label: `TKP: ${lastCrimeAlertCoords.desc}`,
        colorHex: 0xef4444
      };
      showToast(`GPS Polres diarahkan ke TKP (${lastCrimeAlertCoords.desc})!`);
    });
  }

  if (navCancelBtn) navCancelBtn.addEventListener('click', () => {
    activeMission = null;
    navGuide = null;
    if (player && typeof updateCharacterAppearance === 'function') updateCharacterAppearance(player, rpState);
    if (activeWaypointGroup) activeWaypointGroup.visible = false;
    if (playerWaypointArrow) playerWaypointArrow.visible = false;
    if (navBannerEl) navBannerEl.classList.remove('is-visible');
    showToast('Navigasi / misi dibatalkan.');
  });

  if (tataRuangBadgePanelBtn) tataRuangBadgePanelBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!activeModal) openModal('tata_ruang');
  });
  if (trToggleModeBtn) trToggleModeBtn.addEventListener('click', () => {
    if (!canUseTataRuang()) return;
    isTataRuangMode = !isTataRuangMode;
    applyTataRuangUiState();
    renderTataRuangModal();
    showToast(isTataRuangMode
      ? 'Mode Tata Ruang AKTIF! Dekati kavling dan tekan [E] untuk membangun.'
      : 'Mode Tata Ruang dimatikan.');
    if (isTataRuangMode) closeModal();
  });
  if (trExpandHousingBtn) trExpandHousingBtn.addEventListener('click', () => expandCityBlock());
  if (trTpHousingBtn) trTpHousingBtn.addEventListener('click', () => {
    const targetX = 112 + (cityConfig.totalHousingBlocks - 1) * 64 + 8;
    closeModal();
    teleportLocalPlayerTo(targetX, 0.14, 42.5, `Perumahan Blok ${getHousingBlockLabel(cityConfig.totalHousingBlocks - 1)}`);
  });

  if (newbieGuideCloseBtn) {
    newbieGuideCloseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dismissNewbieGuide();
    });
  }
  if (qbtnGuideEl) {
    qbtnGuideEl.addEventListener('click', (e) => {
      e.stopPropagation();
      isNewbieGuideOpen = !isNewbieGuideOpen;
      updateNewbieGuideUI(true);
    });
  }
  
  if (fashionTabRowEl) fashionTabRowEl.querySelectorAll('[data-fashion-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      fashionActiveTab = btn.dataset.fashionTab;
      if (fashionActiveTab === 'bottoms') fashionColorTarget = 'bottom';
      else if (fashionActiveTab === 'hair') fashionColorTarget = 'top';
      else if (fashionActiveTab === 'tops') fashionColorTarget = 'top';
      renderFashionModal();
    });
  });
  
  if (fashionColorTargetRowEl) fashionColorTargetRowEl.querySelectorAll('[data-color-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      fashionColorTarget = btn.dataset.colorTarget;
      renderFashionModal();
    });
  });
  
  if (fashionResetPreviewBtn) fashionResetPreviewBtn.addEventListener('click', () => {
    resetFashionPreviewToCurrent();
    renderFashionModal();
    showToast('Preview dikembalikan ke pakaian yang sedang dipakai.');
  });
  
  if (wardrobeTabRowEl) wardrobeTabRowEl.querySelectorAll('[data-wardrobe-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      wardrobeActiveTab = btn.dataset.wardrobeTab;
      if (wardrobeActiveTab === 'bottoms') wardrobeColorTarget = 'bottom';
      else if (wardrobeActiveTab === 'hair') wardrobeColorTarget = 'hair';
      else if (wardrobeActiveTab === 'face') wardrobeColorTarget = 'skin';
      else if (wardrobeActiveTab === 'tops') wardrobeColorTarget = 'top';
      renderWardrobeModal();
    });
  });
  
  if (wardrobeColorTargetRowEl) wardrobeColorTargetRowEl.querySelectorAll('[data-color-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      wardrobeColorTarget = btn.dataset.colorTarget;
      renderWardrobeModal();
    });
  });

  if (pengepulSellAllBtn) {
    pengepulSellAllBtn.addEventListener('click', () => {
      rpState.inventory = normalizeInventoryArray(rpState.inventory);
      const harvestItems = rpState.inventory.filter((entry) => {
        const def = INVENTORY_ITEM_MAP.get(entry.id);
        return def && Number(def.sellPrice || 0) > 0;
      });
      if (harvestItems.length === 0) return;
      let totalPayout = 0;
      let totalCount = 0;
      harvestItems.forEach((entry) => {
        const def = INVENTORY_ITEM_MAP.get(entry.id);
        totalCount += Number(entry.qty || 0);
        totalPayout += Number(entry.qty || 0) * Number(def?.sellPrice || 0);
        removeItemFromInventory(entry.id, 'all');
      });
      if (totalPayout > 0) {
        awardJobEarnings(totalPayout, `Pengepul membeli ${totalCount} hasil ikan & tambang`);
      }
      renderPengepulModal();
    });
  }

  if (policeBtnKtpEl) policeBtnKtpEl.addEventListener('click', () => {
    if (!activePoliceTargetUid) return;
    const t = activePoliceTargetUid === myPlayerId ? buildLocalSyncPayload() : onlinePlayersMap.get(activePoliceTargetUid);
    if (!t) return;
    const orgName = ORG_CONFIG[t.orgId]?.name || 'Warga Kota Priangan Baru';
    const cuffed = Number(t.cuffedUntil || 0) > Date.now();
    const downed = Boolean(t.isDowned) || Number(t.hp ?? 100) <= 0;
    if (ktpNameEl) ktpNameEl.textContent = t.name || 'Warga';
    if (ktpUidEl) ktpUidEl.textContent = activePoliceTargetUid.slice(0, 14);
    if (ktpOrgEl) ktpOrgEl.textContent = t.rankLevel >= 1 ? `${t.rankTitle || 'Staf'} (${orgName})` : 'Warga Sipil';
    if (ktpJobEl) ktpJobEl.textContent = `${t.job || 'Warga'}${t.onDuty ? ' [ON DUTY]' : ''}`;
    if (ktpPaguyubanEl) {
      ktpPaguyubanEl.textContent = t.paguyubanName ? `🤝 ${t.paguyubanName}` : 'Belum Bergabung';
    }
    if (ktpPublicRepEl) ktpPublicRepEl.textContent = String(Math.max(0, Math.round(Number(t.publicRep || 0))));
    if (ktpStreetRepEl) ktpStreetRepEl.textContent = String(Math.max(0, Math.round(Number(t.streetRep || 0))));
    if (ktpSimEl) {
      ktpSimEl.textContent = t.hasSim ? '✅ Punya Kartu SIM Resmi' : '❌ Tidak Punya SIM';
      ktpSimEl.style.color = t.hasSim ? '#86efac' : '#fca5a5';
    }
    if (ktpStatusEl) ktpStatusEl.textContent = cuffed ? 'Diborgol Petugas' : (downed ? 'Kritis / Pingsan' : 'Normal / Tertib');
    if (policeRpKtpBoxEl) policeRpKtpBoxEl.style.display = 'grid';
    showToast(`Identitas KTP & SIM ${t.name || 'Warga'} berhasil diperiksa.`);
  });
  
  if (policeBtnFineEl) policeBtnFineEl.addEventListener('click', () => {
    if (!activePoliceTargetUid || !fbApi || !fbDb) return;
    if (Date.now() < (policeActionCooldowns[activePoliceTargetUid] || 0)) return;
    const t = onlinePlayersMap.get(activePoliceTargetUid);
    if (!t) return;
    const fineAmt = Math.round(15000 * getAppliedFineMultiplier());
    policeActionCooldowns[activePoliceTargetUid] = Date.now() + POLICE_COOLDOWN_MS;
    fbApi.push(fbApi.ref(fbDb, `admin_actions/${activePoliceTargetUid}`), {
      type: 'fine',
      amount: fineAmt,
      by: `${rpState.rankTitle || 'Petugas'} (${rpState.playerName})`,
      createdAt: Date.now()
    }).catch(() => {});
    addOrgTreasury('pemkot', fineAmt);
    awardJobEarnings(5000, `Tilang ${formatRupiah(fineAmt)} kepada ${t.name || 'Warga'} masuk Kas Kota`);
    renderPoliceRpModal();
  });
  
  if (policeBtnNoSimFineEl) {
    policeBtnNoSimFineEl.addEventListener('click', () => {
      if (!activePoliceTargetUid || !fbApi || !fbDb) return;
      if (cityPolicyState.securityLevel !== 'siaga' && cityPolicyState.securityLevel !== 'darurat') {
        showToast('Denda administratif tanpa SIM aktif saat Status Siaga Patroli atau Darurat Kota.', true);
        return;
      }
      if (Date.now() < (policeActionCooldowns[activePoliceTargetUid] || 0)) return;
      const t = onlinePlayersMap.get(activePoliceTargetUid);
      if (!t || t.hasSim) {
        showToast('Warga sudah memiliki Kartu SIM resmi.', true);
        return;
      }
      const noSimFineAmt = Math.round(25000 * getAppliedFineMultiplier());
      policeActionCooldowns[activePoliceTargetUid] = Date.now() + POLICE_COOLDOWN_MS;
      fbApi.push(fbApi.ref(fbDb, `admin_actions/${activePoliceTargetUid}`), {
        type: 'fine',
        amount: noSimFineAmt,
        by: `Razia SIM · ${rpState.rankTitle || 'Petugas'} (${rpState.playerName})`,
        createdAt: Date.now()
      }).catch(() => {});
      addOrgTreasury('pemkot', noSimFineAmt);
      awardJobEarnings(7500, `Denda Tanpa SIM ${formatRupiah(noSimFineAmt)} ke ${t.name || 'Warga'} masuk Kas Kota`);
      renderPoliceRpModal();
    });
  }
  
  if (policeBtnCuffEl) policeBtnCuffEl.addEventListener('click', async () => {
    if (!activePoliceTargetUid || !fbApi || !fbDb) return;
    const t = onlinePlayersMap.get(activePoliceTargetUid);
    if (!t) return;
    const targetIsCuffed = Number(t.cuffedUntil || 0) > Date.now() || Boolean(t.isCuffed);
    if (targetIsCuffed) {
      await clearPlayerCuffStatusInFirebase(activePoliceTargetUid, {
        fullReset: false,
        by: `${rpState.rankTitle || 'Petugas'} (${rpState.playerName})`
      });
      showToast(`Borgol ${t.name || 'Warga'} telah dilepas dan disinkronkan ke Firebase!`);
      renderPoliceRpModal();
      return;
    }
    if (Date.now() < (policeActionCooldowns[activePoliceTargetUid] || 0)) return;
    policeActionCooldowns[activePoliceTargetUid] = Date.now() + POLICE_COOLDOWN_MS;
    fbApi.push(fbApi.ref(fbDb, `admin_actions/${activePoliceTargetUid}`), {
      type: 'cuff',
      durationMs: 30000,
      by: `${rpState.rankTitle || 'Petugas'} (${rpState.playerName})`,
      createdAt: Date.now()
    }).catch(() => {});
    showToast(`${t.name || 'Warga'} diborgol selama 30 detik!`);
    renderPoliceRpModal();
  });

  renderShopMenu();
  updateRpHud(true);

  if (invUseBtn) invUseBtn.addEventListener('click', () => {
    if (!selectedInventoryItemId) return;
    const entry = rpState.inventory.find((it) => it.id === selectedInventoryItemId);
    if (!entry) return;
    const def = INVENTORY_ITEM_MAP.get(entry.id);
    const actionPhrase = def?.rpAction || `menggunakan ${entry.name}`;
    const bubbleText = `* ${actionPhrase} *`;
  
    if (def && Number.isFinite(def.repairVehicleDelta)) {
      const hasActiveVeh = Boolean(!rpState.vehicleStored && scooter?.root?.visible);
      const distSqScooter = (hasActiveVeh && player?.root && scooter?.root)
        ? (Math.pow(player.root.position.x - scooter.root.position.x, 2) + Math.pow(player.root.position.z - scooter.root.position.z, 2))
        : Infinity;
      if (!hasActiveVeh) {
        showToast('Keluarkan kendaraan dari Garasi Kota terlebih dahulu untuk melakukan perbaikan.', true);
        return;
      }
      if (!isDriving && distSqScooter > 5.0 * 5.0) {
        showToast('Dekati kendaraan Anda (< 5 meter) untuk menggunakan Ban Cadangan / Oli Mesin.', true);
        return;
      }
      rpState.scooterCondition = THREE.MathUtils.clamp(rpState.scooterCondition + Number(def.repairVehicleDelta || 0), 0, 100);
      syncLocalPlayer(performance.now(), true);
    }
  
    if (!def?.permanent) {
      removeItemFromInventory(entry.id, 1);
    }
    if (typeof cancelLocalEmotePose === 'function') cancelLocalEmotePose(false);
    if (def && (Number.isFinite(def.hpDelta) || Number.isFinite(def.hungerDelta) || Number.isFinite(def.thirstDelta) || Number.isFinite(def.staminaDelta))) {
      if (Number.isFinite(def.hpDelta)) {
        rpState.hp = THREE.MathUtils.clamp(rpState.hp + Number(def.hpDelta || 0), 1, 100);
        if (rpState.isDowned && Number(def.hpDelta) >= 40) {
          rpState.isDowned = false;
          downedElapsedSec = 0;
          syncLocalPlayer(performance.now(), true);
        }
      }
      if (Number.isFinite(def.hungerDelta)) {
        rpState.hunger = THREE.MathUtils.clamp(rpState.hunger + Number(def.hungerDelta || 0), 0, 100);
      }
      if (Number.isFinite(def.thirstDelta)) {
        rpState.thirst = THREE.MathUtils.clamp(rpState.thirst + Number(def.thirstDelta || 0), 0, 100);
      }
      if (Number.isFinite(def.staminaDelta)) {
        rpState.stamina = THREE.MathUtils.clamp((rpState.stamina ?? 100) + Number(def.staminaDelta || 0), 0, 100);
      }
      saveRpState(true);
      updateRpHud(true);
    } else if (def && Number.isFinite(def.repairVehicleDelta)) {
      saveRpState(true);
      updateRpHud(true);
    }
    showLocalRpEmote(bubbleText, 3800);
    sendRpChatMessage(`/me ${actionPhrase.charAt(0).toLowerCase()}${actionPhrase.slice(1)}`);
    showToast(`${entry.icon} ${actionPhrase}`);
    isDropConfirmOpen = false;
    renderInventoryModal();
  });
  
  if (invGiveBtn) invGiveBtn.addEventListener('click', () => {
    if (!selectedInventoryItemId) return;
    const entry = rpState.inventory.find((it) => it.id === selectedInventoryItemId);
    if (!entry) return;
    const nearest = getNearestOtherPlayerForGift(4.0);
    if (!nearest) {
      showToast('Tidak ada warga lain dalam jarak < 4 meter di dekat Anda.', true);
      return;
    }
    if (!isOnlineConnected || !fbApi || !fbDb) {
      showToast('Fitur kirim item ke warga memerlukan koneksi Online Firebase.', true);
      return;
    }
    if (!removeItemFromInventory(entry.id, 1)) return;
  
    fbApi.push(fbApi.ref(fbDb, `admin_actions/${nearest.id}`), {
      type: 'give_item',
      itemId: entry.id,
      qty: 1,
      by: rpState.playerName,
      createdAt: Date.now()
    }).catch(() => {});
  
    const giverAction = `memberikan 1x ${entry.name} ke ${nearest.name}`;
    showLocalRpEmote(`* Memberikan ${entry.name} *`, 3200);
    sendRpChatMessage(`/me ${giverAction}`);
    showToast(`Anda memberikan 1x ${entry.icon} ${entry.name} kepada ${nearest.name}!`);
    isDropConfirmOpen = false;
    renderInventoryModal();
  });
  
  if (invDropBtn) invDropBtn.addEventListener('click', () => {
    if (!selectedInventoryItemId) return;
    isDropConfirmOpen = !isDropConfirmOpen;
    renderInventoryModal();
  });
  
  if (invDropOneBtn) invDropOneBtn.addEventListener('click', () => {
    if (!selectedInventoryItemId) return;
    const entry = rpState.inventory.find((it) => it.id === selectedInventoryItemId);
    if (!entry) return;
    removeItemFromInventory(entry.id, 1);
    isDropConfirmOpen = false;
    showToast(`Membuang 1x ${entry.icon} ${entry.name} dari Tas Warga.`);
    renderInventoryModal();
  });
  
  if (invDropAllBtn) invDropAllBtn.addEventListener('click', () => {
    if (!selectedInventoryItemId) return;
    const entry = rpState.inventory.find((it) => it.id === selectedInventoryItemId);
    if (!entry) return;
    removeItemFromInventory(entry.id, 'all');
    isDropConfirmOpen = false;
    showToast(`Membuang seluruh stok ${entry.icon} ${entry.name} dari Tas Warga.`);
    renderInventoryModal();
  });
  
  if (invDropCancelBtn) invDropCancelBtn.addEventListener('click', () => {
    isDropConfirmOpen = false;
    renderInventoryModal();
  });
  
  if (shopCloseBtn) shopCloseBtn.addEventListener('click', closeModal);
  if (inventoryCloseBtn) inventoryCloseBtn.addEventListener('click', closeModal);
  if (warungCloseBtn) warungCloseBtn.addEventListener('click', closeModal);
  if (jobMenuCloseBtn) jobMenuCloseBtn.addEventListener('click', closeModal);
  if (selfServiceCloseBtn) selfServiceCloseBtn.addEventListener('click', closeModal);
  if (atmCloseBtn) atmCloseBtn.addEventListener('click', closeModal);
  if (policeRpCloseBtn) policeRpCloseBtn.addEventListener('click', closeModal);
  if (jobCenterCloseBtn) jobCenterCloseBtn.addEventListener('click', closeModal);
  if (pengepulCloseBtn) pengepulCloseBtn.addEventListener('click', closeModal);
  if (vehicleCloseBtn) vehicleCloseBtn.addEventListener('click', closeModal);
  if (houseCloseBtn) houseCloseBtn.addEventListener('click', closeModal);
  if (transferCloseBtn) transferCloseBtn.addEventListener('click', closeModal);
  if (atmOpenTransferBtn) {
    atmOpenTransferBtn.addEventListener('click', () => {
      openModal('transfer', { mode: 'online' });
    });
  }
  if (playerListTransferBtn) {
    playerListTransferBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      isTabOpen = false;
      if (playerListOverlayEl) playerListOverlayEl.classList.remove('is-open');
      openModal('transfer', { mode: 'online' });
    });
  }
  if (gpsCloseBtn) gpsCloseBtn.addEventListener('click', closeModal);
  if (publicInfoCloseBtn) publicInfoCloseBtn.addEventListener('click', closeModal);
  if (gpsCancelActiveBtn) {
    gpsCancelActiveBtn.addEventListener('click', () => {
      navGuide = null;
      renderGpsModal();
      showToast('Penunjuk arah GPS dibatalkan.');
    });
  }
  const adminCloseBtn = document.getElementById('admin-close-btn');
  if (adminCloseBtn) adminCloseBtn.addEventListener('click', closeModal);
  const orgCloseBtn = document.getElementById('org-close-btn');
  if (orgCloseBtn) orgCloseBtn.addEventListener('click', closeModal);
  const balaikotaCloseBtn = document.getElementById('balaikota-close-btn');
  if (balaikotaCloseBtn) balaikotaCloseBtn.addEventListener('click', closeModal);
  if (tataRuangCloseBtn) tataRuangCloseBtn.addEventListener('click', closeModal);
  if (plotCloseBtn) plotCloseBtn.addEventListener('click', closeModal);
  if (angkotCloseBtn) angkotCloseBtn.addEventListener('click', closeModal);
  if (fashionCloseBtn) fashionCloseBtn.addEventListener('click', closeModal);
  if (wardrobeCloseBtn) wardrobeCloseBtn.addEventListener('click', closeModal);
  if (kitchenCloseBtn) kitchenCloseBtn.addEventListener('click', closeModal);
  if (stashCloseBtn) stashCloseBtn.addEventListener('click', closeModal);
  if (paguyubanCloseBtn) paguyubanCloseBtn.addEventListener('click', closeModal);
  if (blackmarketCloseBtn) blackmarketCloseBtn.addEventListener('click', closeModal);
  if (settingsCloseBtn) settingsCloseBtn.addEventListener('click', closeModal);
  
  // =========================================================================
  // 7A-QUAT. SISTEM TRANSFER UANG ANTAR-PLAYER (TATAP MUKA < 4M & M-BANKING)
  // =========================================================================

  if (transferTabNearbyBtn) {
    transferTabNearbyBtn.addEventListener('click', () => {
      activeTransferMode = 'nearby';
      renderTransferModal();
    });
  }
  if (transferTabOnlineBtn) {
    transferTabOnlineBtn.addEventListener('click', () => {
      activeTransferMode = 'online';
      renderTransferModal();
    });
  }
  if (transferModalEl) {
    transferModalEl.querySelectorAll('[data-transfer-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-transfer-preset') || '';
        if (transferAmountInputEl) {
          transferAmountInputEl.value = val;
          transferAmountInputEl.focus();
        }
      });
    });
  }
  if (transferFormEl) {
    transferFormEl.addEventListener('submit', async (e) => {
      e.preventDefault();
      await executePlayerMoneyTransfer(selectedTransferTargetUid, transferAmountInputEl?.value || '');
    });
  }

  updateVoiceHudButton();

  window.addEventListener('pointerdown', handleFirstGameAudioGesture, { passive: true });
  window.addEventListener('touchstart', handleFirstGameAudioGesture, { passive: true });
  window.addEventListener('keydown', handleFirstGameAudioGesture, { passive: true });

  window.addEventListener('beforeunload', () => {
    if (voicePeerInstance) {
      try { voicePeerInstance.destroy(); } catch {}
      voicePeerInstance = null;
    }
    if (typeof radioPeerInstance !== 'undefined' && radioPeerInstance) {
      try { radioPeerInstance.destroy(); } catch {}
      radioPeerInstance = null;
    }
    if (silentOscillatorNode) {
      try { silentOscillatorNode.stop(); } catch {}
      silentOscillatorNode = null;
    }
    if (localVoiceStream) {
      localVoiceStream.getTracks().forEach((t) => {
        try { t.stop(); } catch {}
      });
    }
  });

  if (emotePickerPopEl) {
    emotePickerPopEl.innerHTML = '';
    EMOTE_POSES.forEach((pose) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'emote-choice-btn' + (pose.id === localEmotePose ? ' is-active' : '');
      btn.dataset.poseId = pose.id;
      const lblSpan = document.createElement('span');
      lblSpan.textContent = `${pose.icon} ${pose.label}`;
      btn.appendChild(lblSpan);
      if (pose.keyHint) {
        const keyBadge = document.createElement('kbd');
        keyBadge.className = 'emote-key-hint';
        keyBadge.textContent = pose.keyHint;
        btn.appendChild(keyBadge);
      }
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectLocalEmotePose(pose.id);
      });
      emotePickerPopEl.appendChild(btn);
    });
  }
  
  if (hudEmoteBtnEl) {
    hudEmoteBtnEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!hasEnteredGame || activeModal) return;
      setEmotePickerOpen(!isEmotePickerOpen);
    });
  }
  
  document.addEventListener('pointerdown', (e) => {
    if (!isEmotePickerOpen) return;
    if (
      (hudEmoteBtnEl && hudEmoteBtnEl.contains(e.target)) ||
      (emotePickerPopEl && emotePickerPopEl.contains(e.target))
    ) return;
    setEmotePickerOpen(false);
  });
  
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && isEmotePickerOpen) {
      setEmotePickerOpen(false);
    }
  });

  if (hudPhoneBtnEl) hudPhoneBtnEl.addEventListener('click', (e) => { e.stopPropagation(); togglePrianganPhone(); });
  if (phoneCloseBtnEl) phoneCloseBtnEl.addEventListener('click', () => setPrianganPhoneOpen(false));
  phoneDockBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activePhoneApp = btn.dataset.phoneApp || 'chat';
      renderPrianganPhoneBody();
    });
  });
  
  if (hudRadioBtnEl) hudRadioBtnEl.addEventListener('click', (e) => { e.stopPropagation(); toggleWalkiePanel(); });
  if (walkieCloseBtnEl) walkieCloseBtnEl.addEventListener('click', () => toggleWalkiePanel(false));
  if (walkieChDownBtn) {
    walkieChDownBtn.addEventListener('click', () => {
      const cur = Math.max(1, Math.min(99, (Number(walkieChInputEl?.value) || 6) - 1));
      if (walkieChInputEl) walkieChInputEl.value = String(cur);
      if (localRadioChannel > 0) setRadioChannel(cur);
    });
  }
  if (walkieChUpBtn) {
    walkieChUpBtn.addEventListener('click', () => {
      const cur = Math.max(1, Math.min(99, (Number(walkieChInputEl?.value) || 6) + 1));
      if (walkieChInputEl) walkieChInputEl.value = String(cur);
      if (localRadioChannel > 0) setRadioChannel(cur);
    });
  }
  if (walkiePresetSelectEl) {
    walkiePresetSelectEl.addEventListener('change', () => {
      const val = Number(walkiePresetSelectEl.value || 6);
      if (walkieChInputEl) walkieChInputEl.value = String(val);
      if (localRadioChannel > 0) setRadioChannel(val);
    });
  }
  if (walkiePowerBtnEl) {
    walkiePowerBtnEl.addEventListener('click', () => {
      if (localRadioChannel > 0) {
        setRadioChannel(0);
        playRadioTone('end');
      } else {
        setRadioChannel(Number(walkieChInputEl?.value || 6));
      }
    });
  }
  if (walkiePttBtnEl) {
    walkiePttBtnEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      setRadioTransmitActive(true);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => {
      walkiePttBtnEl.addEventListener(ev, () => setRadioTransmitActive(false));
    });
  }
  
  [
    shopModalEl,
    inventoryModalEl,
    warungModalEl,
    jobMenuModalEl,
    selfServiceModalEl,
    atmModalEl,
    transferModalEl,
    policeRpModalEl,
    jobCenterModalEl,
    pengepulModalEl,
    vehicleModalEl,
    houseModalEl,
    gpsModalEl,
    publicInfoModalEl,
    adminModalEl,
    orgModalEl,
    balaikotaModalEl,
    tataRuangModalEl,
    plotModalEl,
    angkotModalEl,
    fashionModalEl,
    wardrobeModalEl,
    kitchenModalEl,
    stashModalEl,
    paguyubanModalEl,
    blackmarketModalEl,
    settingsModalEl
  ].filter(Boolean).forEach((modal) => {
    modal.addEventListener('pointerdown', (e) => {
      modal._backdropDownTarget = e.target;
    });
    modal.addEventListener('click', (e) => {
      const startedOnBackdrop = modal._backdropDownTarget === undefined || modal._backdropDownTarget === modal;
      modal._backdropDownTarget = null;
      if (e.target === modal && startedOnBackdrop) closeModal();
    });
  });

  if (offerAcceptBtn) offerAcceptBtn.addEventListener('click', async () => {
    const offer = pendingIncomingOffer;
    if (!offer || !offer.offerId) return;
    if (processedOfferIds.has(offer.offerId)) {
      hideOfferPopup();
      return;
    }
    const price = Math.max(0, Math.round(Number(offer.price || 0)));
    if (rpState.cash < price) {
      showToast(`Uang tunai tidak cukup! Butuh ${formatRupiah(price)}.`, true);
      return;
    }
  
    let itemDef = null;
    if (offer.kind === 'item') {
      itemDef = INVENTORY_ITEM_MAP.get(offer.itemId);
      if (!itemDef) {
        showToast('Item penawaran tidak ditemukan di katalog.', true);
        return;
      }
      rpState.inventory = normalizeInventoryArray(rpState.inventory);
      const alreadyHas = rpState.inventory.some((it) => it.id === itemDef.id);
      if (!alreadyHas && rpState.inventory.length >= MAX_INVENTORY_SLOTS) {
        showToast(`Tas Warga penuh (${MAX_INVENTORY_SLOTS} slot)! Kosongkan 1 slot terlebih dahulu.`, true);
        return;
      }
    }
  
    processedOfferIds.add(offer.offerId);
    hideOfferPopup();
    if (fbApi && fbDb && myPlayerId) {
      fbApi.remove(fbApi.ref(fbDb, `offers/${myPlayerId}`)).catch(() => {});
    }
  
    if (typeof executeMoneyTransaction === 'function') {
      const tx = await executeMoneyTransaction({
        account: 'cash',
        delta: -price,
        reason: `offer_accept:${offer.offerId}`,
        txKey: `offer_${offer.offerId}`,
        cooldownMs: 1200
      });
      if (!tx.ok) {
        showToast(`Uang tunai tidak cukup! Butuh ${formatRupiah(price)}.`, true);
        return;
      }
    } else {
      rpState.cash -= price;
    }
    if (offer.kind === 'item' && itemDef) {
      const res = addItemToInventory(itemDef.id, itemDef.name, itemDef.icon, itemDef.category, Number(offer.qty || 1));
      if (!res.ok) {
        if (typeof executeMoneyTransaction === 'function') {
          await executeMoneyTransaction({ account: 'cash', delta: price, reason: `offer_refund:${offer.offerId}` });
        } else {
          rpState.cash += price;
        }
        showToast(`Tas Warga penuh (${MAX_INVENTORY_SLOTS} slot)! Transaksi dibatalkan.`, true);
        return;
      }
      showToast(`Membayar ${formatRupiah(price)} · ${itemDef.icon} ${itemDef.name} masuk ke Tas [B]!`);
    } else if (offer.serviceType === 'medic_heal') {
      rpState.hp = 100;
      rpState.hunger = Math.max(rpState.hunger, 65);
      rpState.thirst = Math.max(rpState.thirst, 65);
      rpState.isDowned = false;
      downedElapsedSec = 0;
      syncLocalPlayer(performance.now(), true);
      showToast(`Layanan Dinkes selesai! Kesehatan pulih ke 100% HP (${formatRupiah(price)}).`);
    } else if (offer.serviceType === 'repair_vehicle') {
      rpState.scooterCondition = 100;
      syncLocalPlayer(performance.now(), true);
      showToast(`Perbaikan selesai! Kondisi Motor Matic Anda kini 100% (${formatRupiah(price)}).`);
    } else if (offer.serviceType === 'ojol_ride') {
      showToast(`Menyetujui tarif layanan antar ${offer.sellerName} sebesar ${formatRupiah(price)}!`);
    }
  
    saveRpState(true);
    updateRpHud(true);
  
    const isGovSplit = offer.revenueMode === 'gov_split' && offer.orgId && ORG_CONFIG[offer.orgId];
    let subsidyCovered = 0;
    const requestedSubsidy = Math.max(0, Math.round(Number(offer.subsidyPay || 0)));
    if (requestedSubsidy > 0 && getCityTreasuryBalance() >= requestedSubsidy) {
      const subOk = await addOrgTreasury('pemkot', -requestedSubsidy);
      if (subOk) subsidyCovered = requestedSubsidy;
    }
    const totalGrossRevenue = price + subsidyCovered;
    let sellerShare = isGovSplit ? Math.round(totalGrossRevenue * 0.75) : totalGrossRevenue;
    const orgShare = isGovSplit ? Math.max(0, totalGrossRevenue - sellerShare) : 0;
  
    if (orgShare > 0 && offer.orgId) {
      addOrgTreasury(offer.orgId, orgShare);
    }
  
    let bonusTag = '';
    if (cityPolicyState.priorityProgram === 'sehat' && (offer.orgId === 'ems' || offer.orgId === 'bidang_kesehatan')) {
      const medIncentive = 10000;
      if (getCityTreasuryBalance() >= medIncentive) {
        addOrgTreasury('pemkot', -medIncentive);
        sellerShare += medIncentive;
        bonusTag = 'Insentif Priangan Sehat +Rp 10.000';
      }
    } else if (cityPolicyState.priorityProgram === 'umkm' && (offer.revenueMode === 'self_100' || isFreelanceOrUmkmRole(null, offer.bizId, offer.orgId))) {
      const umkmBonus = Math.round(price * 0.25);
      if (umkmBonus > 0) {
        if (getCityTreasuryBalance() >= umkmBonus) {
          addOrgTreasury('pemkot', -umkmBonus);
        }
        sellerShare += umkmBonus;
        bonusTag = 'Bonus Subsidi UMKM +25%';
      }
    }
  
    if (fbApi && fbDb && offer.sellerUid) {
      fbApi.push(fbApi.ref(fbDb, `admin_actions/${offer.sellerUid}`), {
        type: 'offer_payout',
        offerId: offer.offerId,
        amount: sellerShare,
        orgShare,
        orgId: offer.orgId || null,
        bonusTag,
        itemTitle: offer.title || 'Layanan',
        stockItemId: offer.stockItemId || null,
        buyerName: rpState.playerName,
        createdAt: Date.now()
      }).catch(() => {});
    }
    sendRpChatMessage(`/me menerima layanan "${offer.title}" dari ${offer.sellerName} (${formatRupiah(price)})`);
  });
  
  if (offerRejectBtn) offerRejectBtn.addEventListener('click', () => {
    const offer = pendingIncomingOffer;
    if (offer && offer.offerId) {
      processedOfferIds.add(offer.offerId);
    }
    hideOfferPopup();
    if (fbApi && fbDb && myPlayerId) {
      fbApi.remove(fbApi.ref(fbDb, `offers/${myPlayerId}`)).catch(() => {});
      if (offer && offer.sellerUid) {
        fbApi.push(fbApi.ref(fbDb, `admin_actions/${offer.sellerUid}`), {
          type: 'offer_declined',
          itemTitle: offer.title || 'Layanan',
          buyerName: rpState.playerName,
          createdAt: Date.now()
        }).catch(() => {});
      }
    }
    showToast('Penawaran ditolak.');
  });

  if (atmModalEl) atmModalEl.querySelectorAll('[data-atm-action]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!checkActionCooldown('atm_tx', 900)) return;
      const action = btn.getAttribute('data-atm-action');
      const amount = Number(btn.getAttribute('data-amount') || 0);
      if (action === 'withdraw') {
        const res = typeof transferBetweenCashAndBank === 'function'
          ? await transferBetweenCashAndBank('withdraw', amount)
          : { ok: rpState.bank >= amount };
        if (!res.ok) {
          showToast('Saldo bank tidak cukup!', true);
          return;
        }
        if (typeof transferBetweenCashAndBank !== 'function') {
          rpState.bank -= amount;
          rpState.cash += amount;
          saveRpState();
        }
        updateRpHud(true);
        if (typeof playSfxChime === 'function') playSfxChime('cash');
        showToast(`Berhasil tarik tunai ${formatRupiah(amount)}!`);
      } else if (action === 'deposit') {
        const res = typeof transferBetweenCashAndBank === 'function'
          ? await transferBetweenCashAndBank('deposit', amount)
          : { ok: rpState.cash >= amount };
        if (!res.ok) {
          showToast('Uang tunai tidak cukup!', true);
          return;
        }
        if (typeof transferBetweenCashAndBank !== 'function') {
          rpState.cash -= amount;
          rpState.bank += amount;
          saveRpState();
        }
        updateRpHud(true);
        if (typeof playSfxChime === 'function') playSfxChime('cash');
        showToast(`Berhasil setor tunai ${formatRupiah(amount)}!`);
      }
    });
  });
  
  window.addEventListener('beforeunload', () => {
    const lp = typeof captureCurrentLastPos === 'function' ? captureCurrentLastPos() : rpState.lastPos;
    rpState.vehicleStored = true;
    saveRpState(false);
    if (fbApi && fbDb && myPlayerId) {
      const unloadPatch = { vehicleStored: true };
      if (lp) unloadPatch.lastPos = lp;
      try {
        Promise.resolve(fbApi.update(fbApi.ref(fbDb, `users/${myPlayerId}`), unloadPatch)).catch(() => {});
      } catch {
        // Abaikan saat tab ditutup
      }
    }
    if (fbApi && isOnlineConnected) {
      if (myPlayerRef) {
        try {
          Promise.resolve(fbApi.remove(myPlayerRef)).catch(() => {});
        } catch {
          // Abaikan saat tab ditutup
        }
      }
      if (myVehicleRef) {
        try {
          Promise.resolve(fbApi.remove(myVehicleRef)).catch(() => {});
        } catch {
          // Abaikan saat tab ditutup
        }
      }
    }
  });

  if (chatChIcBtn) {
    chatChIcBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      activeChatChannel = 'ic';
      updateChatChannelUI();
      if (isChatOpen && chatInputEl) chatInputEl.focus();
    });
  }
  if (chatChGlobalBtn) {
    chatChGlobalBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      activeChatChannel = 'global';
      updateChatChannelUI();
      if (isChatOpen && chatInputEl) chatInputEl.focus();
    });
  }
  updateChatChannelUI();

  if (chatFormEl) chatFormEl.addEventListener('submit', (e) => {
    e.preventDefault();
    sendRpChatMessage(chatInputEl ? chatInputEl.value : '', true);
    closeChatInput(true);
  });
  
  if (chatInputEl) chatInputEl.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.code === 'Tab') {
      e.preventDefault();
      return;
    }
    if (e.code === 'Escape') {
      e.preventDefault();
      closeChatInput(false);
    }
  });

  if (resignCancelBtn) resignCancelBtn.addEventListener('click', closeResignConfirmModal);
  if (resignConfirmModalEl) {
    resignConfirmModalEl.addEventListener('pointerdown', (e) => {
      resignConfirmModalEl._backdropDownTarget = e.target;
    });
    resignConfirmModalEl.addEventListener('click', (e) => {
      const startedOnBackdrop = resignConfirmModalEl._backdropDownTarget === undefined || resignConfirmModalEl._backdropDownTarget === resignConfirmModalEl;
      resignConfirmModalEl._backdropDownTarget = null;
      if (e.target === resignConfirmModalEl && startedOnBackdrop) closeResignConfirmModal();
    });
  }
  if (resignConfirmBtn) resignConfirmBtn.addEventListener('click', async () => {
    const cb = pendingResignCallback;
    closeResignConfirmModal();
    await performPlayerResign();
    if (cb) cb();
  });
  
  if (orgLeaveBtn) orgLeaveBtn.addEventListener('click', () => {
    if (!hasActiveEmployment()) return;
    openResignConfirmModal(() => renderOrgModal());
  });
  
  if (bkTabsEl) {
    bkTabsEl.querySelectorAll('[data-bk-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeBalaikotaTab = btn.dataset.bkTab === 'public' ? 'public' : 'govern';
        renderBalaiKotaModal();
      });
    });
  }

  if (adminMoneyFormEl) adminMoneyFormEl.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const targetId = adminMoneyTargetEl.value || myPlayerId;
    const amount = Math.round(Number(adminMoneyAmountEl.value || 0));
    if (!Number.isFinite(amount) || amount < 1000 || amount > 10000000) {
      showToast('Masukkan nominal antara Rp 1.000 - Rp 10.000.000.', true);
      return;
    }
  
    if (targetId === myPlayerId) {
      rpState.cash += amount;
      saveRpState();
      updateRpHud(true);
      showToast(`Saldo tunai bertambah +${formatRupiah(amount)}!`);
    } else if (isOnlineConnected && fbApi && fbDb) {
      fbApi.push(fbApi.ref(fbDb, `admin_actions/${targetId}`), {
        type: 'give_money',
        amount,
        by: rpState.playerName,
        createdAt: Date.now()
      }).then(() => {
        showToast(`Mengirim +${formatRupiah(amount)} ke pemain terpilih!`);
      }).catch(() => {
        showToast('Gagal mengirim uang ke pemain.', true);
      });
    }
  });
  
  if (adminGiveItemFormEl) {
    adminGiveItemFormEl.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!isAdmin) return;
      const targetId = adminItemTargetEl?.value || myPlayerId;
      const itemId = adminItemSelectEl?.value || '';
      const itemDef = INVENTORY_ITEM_MAP.get(itemId);
      const qty = THREE.MathUtils.clamp(Math.floor(Number(adminItemQtyEl?.value || 1)), 1, 50);
      if (!itemDef) return;
  
      if (targetId === myPlayerId) {
        const res = addItemToInventory(itemDef.id, itemDef.name, itemDef.icon, itemDef.category, qty);
        if (res.ok) {
          showToast(`Menambahkan ${qty}x ${itemDef.icon} ${itemDef.name} ke Tas Warga Anda.`);
        } else {
          showToast(`Tas Warga penuh (maksimal ${MAX_INVENTORY_SLOTS} slot)!`, true);
        }
      } else if (isOnlineConnected && fbApi && fbDb) {
        fbApi.push(fbApi.ref(fbDb, `admin_actions/${targetId}`), {
          type: 'give_item',
          itemId: itemDef.id,
          qty,
          by: `Admin (${rpState.playerName})`,
          createdAt: Date.now()
        }).then(() => {
          showToast(`Mengirim ${qty}x ${itemDef.icon} ${itemDef.name} ke pemain terpilih!`);
        }).catch(() => {
          showToast('Gagal mengirim item ke pemain.', true);
        });
      }
    });
  }

  if (adminAppointBtn && adminAppointOrgSelectEl) {
    adminAppointBtn.addEventListener('click', () => {
      appointSelectedOrgFromAdmin(adminAppointOrgSelectEl.value);
    });
  }
  
  if (adminModalEl) {
    adminModalEl.querySelectorAll('[data-appoint-org]').forEach((btn) => {
      btn.addEventListener('click', () => {
        appointSelectedOrgFromAdmin(btn.getAttribute('data-appoint-org'));
      });
    });
    adminModalEl.querySelectorAll('[data-tp-loc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!isAdmin) return;
        const loc = ADMIN_TELEPORTS[btn.getAttribute('data-tp-loc')];
        if (!loc) return;
        teleportLocalPlayerTo(loc.x, loc.y, loc.z, loc.label);
        closeModal();
      });
    });
  }
  
  if (adminHealBtn) adminHealBtn.addEventListener('click', async () => {
    if (!isAdmin) return;
    rpState.hp = 100;
    rpState.hunger = 100;
    rpState.thirst = 100;
    rpState.isDowned = false;
    rpState.cuffedUntil = 0;
    rpState.isCuffed = false;
    downedElapsedSec = 0;
    if (typeof clearPlayerCuffStatusInFirebase === 'function') {
      await clearPlayerCuffStatusInFirebase(myPlayerId, { fullReset: true, by: `Admin (${rpState.playerName})` });
    } else {
      saveRpState();
      updateRpHud(true);
      syncLocalPlayer(performance.now(), true);
    }
    showToast('Status HP, Hunger, Thirst dipulihkan 100% & status borgol dibersihkan!');
  });

  if (adminStatusRefreshBtn) adminStatusRefreshBtn.addEventListener('click', async () => {
    if (!isAdmin) return;
    adminStatusRefreshBtn.disabled = true;
    adminStatusRefreshBtn.textContent = 'Memuat...';
    const list = typeof fetchAdminUsersDirectory === 'function' ? await fetchAdminUsersDirectory(true) : [];
    adminStatusRefreshBtn.disabled = false;
    adminStatusRefreshBtn.textContent = 'Muat Akun';
    renderAdminPanel();
    showToast(`Daftar akun diperbarui (${list.length} akun di database).`);
  });

  if (adminPlayerUncuffBtn) adminPlayerUncuffBtn.addEventListener('click', async () => {
    if (!isAdmin) return;
    const targetId = (adminStatusTargetEl && adminStatusTargetEl.value) || myPlayerId;
    if (!targetId) return;
    const name = typeof getAdminPlayerLabel === 'function' ? getAdminPlayerLabel(targetId) : 'Pemain';
    const ok = await adminUncuffPlayer(targetId);
    if (ok) {
      showToast(`Borgol ${name} berhasil dilepas (isCuffed = false).`);
    } else {
      showToast(`Gagal melepas borgol ${name}.`, true);
    }
    renderAdminPanel();
  });

  if (adminPlayerUnstuckBtn) adminPlayerUnstuckBtn.addEventListener('click', async () => {
    if (!isAdmin) return;
    const targetId = (adminStatusTargetEl && adminStatusTargetEl.value) || myPlayerId;
    if (!targetId) return;
    const name = typeof getAdminPlayerLabel === 'function' ? getAdminPlayerLabel(targetId) : 'Pemain';
    const ok = await adminResetPlayerPosition(targetId);
    if (ok) {
      showToast(`Posisi ${name} berhasil di-reset ke Alun-Alun!`);
    } else {
      showToast(`Gagal mereset posisi ${name}.`, true);
    }
    renderAdminPanel();
  });

  if (adminPlayerHealBtn) adminPlayerHealBtn.addEventListener('click', async () => {
    if (!isAdmin) return;
    const targetId = (adminStatusTargetEl && adminStatusTargetEl.value) || myPlayerId;
    if (!targetId) return;
    const name = typeof getAdminPlayerLabel === 'function' ? getAdminPlayerLabel(targetId) : 'Pemain';
    const ok = await adminHealRevivePlayer(targetId);
    if (ok) {
      showToast(`Kondisi ${name} dipulihkan ke 100%!`);
    } else {
      showToast(`Gagal memulihkan kondisi ${name}.`, true);
    }
    renderAdminPanel();
  });

  if (adminUncuffResetBtn) adminUncuffResetBtn.addEventListener('click', async () => {
    if (!isAdmin) return;
    const targetId = (adminStatusTargetEl && adminStatusTargetEl.value) || myPlayerId;
    if (!targetId) return;
    const name = typeof getAdminPlayerLabel === 'function' ? getAdminPlayerLabel(targetId) : 'Pemain';
    const ok = await adminUncuffOrResetPlayer(targetId, { fullReset: true });
    if (ok) {
      showToast(`Status ${name} berhasil di-reset!`);
    } else {
      showToast('Gagal mereset status pemain di Firebase.', true);
    }
    renderAdminPanel();
  });

  if (adminGlobalResetCuffsBtn) adminGlobalResetCuffsBtn.addEventListener('click', () => {
    if (!isAdmin) return;
    openAdminConfirmModal(
      '⚠️ Reset Semua Borgol Warga',
      'Apakah Anda yakin ingin membersihkan status borgol (isCuffed = false) untuk SELURUH pemain yang tercatat di database serta menghapus antrean borgol lama?',
      async () => {
        const res = await adminResetAllCuffsGlobal();
        if (res && res.ok) {
          showToast(`Semua borgol warga (${res.count} akun) berhasil di-reset!`);
        } else {
          showToast('Gagal mereset borgol global di Firebase.', true);
        }
        renderAdminPanel();
      }
    );
  });

  if (adminGlobalResetVehiclesBtn) adminGlobalResetVehiclesBtn.addEventListener('click', () => {
    if (!isAdmin) return;
    openAdminConfirmModal(
      '⚠️ Reset Kendaraan Aktif ke Garasi',
      'Apakah Anda yakin ingin menghapus SELURUH kendaraan aktif yang terparkir/nyangkut di jalan dan mengembalikannya ke status stored di Garasi Kota?',
      async () => {
        const res = await adminResetAllActiveVehiclesGlobal();
        if (res && res.ok) {
          showToast(`Semua kendaraan aktif (${res.count}) dikembalikan ke Garasi Kota!`);
        } else {
          showToast('Gagal mereset kendaraan aktif di Firebase.', true);
        }
        renderAdminPanel();
      }
    );
  });

  if (adminConfirmCancelBtn) adminConfirmCancelBtn.addEventListener('click', closeAdminConfirmModal);
  if (adminConfirmModalEl) {
    adminConfirmModalEl.addEventListener('pointerdown', (e) => {
      adminConfirmModalEl._backdropDownTarget = e.target;
    });
    adminConfirmModalEl.addEventListener('click', (e) => {
      const startedOnBackdrop = adminConfirmModalEl._backdropDownTarget === undefined || adminConfirmModalEl._backdropDownTarget === adminConfirmModalEl;
      adminConfirmModalEl._backdropDownTarget = null;
      if (e.target === adminConfirmModalEl && startedOnBackdrop) closeAdminConfirmModal();
    });
  }
  if (adminConfirmOkBtn) adminConfirmOkBtn.addEventListener('click', async () => {
    const cb = pendingAdminConfirmCallback;
    closeAdminConfirmModal();
    if (!isAdmin || !cb) return;
    await cb();
  });
  
  if (adminFlyBtn) adminFlyBtn.addEventListener('click', () => {
    if (!isAdmin) return;
    isFlyMode = !isFlyMode;
    if (isFlyMode && isDriving) toggleScooterMount();
    if (player && player.root) {
      if (!isFlyMode) {
        const gY = getGroundHeight(player.root.position.x, player.root.position.z);
        if (player.root.position.y < gY) player.root.position.y = gY;
        velocityY = 0;
        if (player.shadowDisc) player.shadowDisc.visible = true;
      } else {
        if (player.shadowDisc) player.shadowDisc.visible = false;
      }
    }
    applyAdminUiState();
    showToast(isFlyMode ? 'Mode Terbang / Noclip AKTIF!' : 'Mode Terbang dimatikan.');
  });
  
  if (adminExpandHousingBtn) {
    adminExpandHousingBtn.addEventListener('click', async () => {
      if (!isAdmin) return;
      adminExpandHousingBtn.disabled = true;
      await expandHousingUnits(2, { mode: 'manual', freeForAdmin: true });
      adminExpandHousingBtn.disabled = false;
    });
  }
  
  if (adminTpLatestHouseBtn) {
    adminTpLatestHouseBtn.addEventListener('click', () => {
      if (!isAdmin) return;
      const sortedH = getHousesSortedList();
      const latest = sortedH[sortedH.length - 1];
      if (!latest) return;
      const front = localToWorldXZ(latest.x, latest.z, Number(latest.rotY || 0), 0, 9.6);
      teleportLocalPlayerTo(front.x, 0.16, front.z, latest.name);
      closeModal();
    });
  }
  
  // Sistem Autentikasi Akun Permanen (Google & Email/Password + users/{uid})

  applyGameSettings();
  updateFullscreenUI();
  updateCityPolicyHudBanner();
  updatePublicInfoBoardCanvas();
  
  // Tab Pengaturan
  document.querySelectorAll('#settings-modal .settings-tab-btn[data-settings-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tabId = btn.dataset.settingsTab;
      if (!tabId) return;
      document.querySelectorAll('#settings-modal .settings-tab-btn[data-settings-tab]').forEach((b) => {
        const active = b.dataset.settingsTab === tabId;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('.settings-panel').forEach((p) => {
        p.classList.toggle('is-active', p.id === `settings-panel-${tabId}`);
      });
    });
  });
  
  document.querySelectorAll('#settings-quality-group [data-quality]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const q = btn.dataset.quality;
      if (!QUALITY_PRESETS[q]) return;
      gameSettings.quality = q;
      applyGameSettings();
    });
  });
  
  if (settingsFpsToggleBtn) settingsFpsToggleBtn.addEventListener('click', () => {
    gameSettings.showFps = !gameSettings.showFps;
    applyGameSettings();
  });
  
  if (settingsNametagToggleBtn) settingsNametagToggleBtn.addEventListener('click', () => {
    gameSettings.showNametags = !gameSettings.showNametags;
    applyGameSettings();
  });
  
  if (settingsAmbientToggleBtn) {
    settingsAmbientToggleBtn.addEventListener('click', () => {
      gameSettings.ambientAudio = !(gameSettings.ambientAudio !== false);
      gameSettings.ambientVolume = gameSettings.ambientAudio ? (gameSettings.ambientVolume > 0.01 ? gameSettings.ambientVolume : 0.45) : 0;
      if (gameSettings.ambientAudio && typeof getGameAudioCtx === 'function') {
        getGameAudioCtx(true);
      }
      applyGameSettings();
    });
  }

  if (settingsAudioMuteBtn) {
    settingsAudioMuteBtn.addEventListener('click', () => {
      gameSettings.audioMuted = !Boolean(gameSettings.audioMuted);
      if (!gameSettings.audioMuted && window.PrianganAudio) {
        window.PrianganAudio.unlock();
      }
      applyGameSettings();
      if (!gameSettings.audioMuted && window.PrianganAudio) {
        window.PrianganAudio.playUiClick();
      }
    });
  }

  if (settingsSfxVolRangeEl) {
    settingsSfxVolRangeEl.addEventListener('input', () => {
      const pct = Math.min(100, Math.max(0, Math.round(Number(settingsSfxVolRangeEl.value) || 0)));
      gameSettings.sfxVolume = pct / 100;
      if (pct > 0 && gameSettings.audioMuted) gameSettings.audioMuted = false;
      renderSettingsAudioControls();
      if (window.PrianganAudio) {
        window.PrianganAudio.unlock();
        window.PrianganAudio.applySettings({
          muted: Boolean(gameSettings.audioMuted),
          sfxVolume: gameSettings.sfxVolume
        });
      }
      saveGameSettings();
    });
    settingsSfxVolRangeEl.addEventListener('change', () => {
      if (window.PrianganAudio && gameSettings.sfxVolume > 0.01 && !gameSettings.audioMuted) {
        window.PrianganAudio.playUiClick();
      }
    });
  }

  if (settingsAmbVolRangeEl) {
    settingsAmbVolRangeEl.addEventListener('input', () => {
      const pct = Math.min(100, Math.max(0, Math.round(Number(settingsAmbVolRangeEl.value) || 0)));
      gameSettings.ambientVolume = pct / 100;
      gameSettings.ambientAudio = pct > 0;
      if (pct > 0 && gameSettings.audioMuted) gameSettings.audioMuted = false;
      renderSettingsAudioControls();
      if (window.PrianganAudio) {
        window.PrianganAudio.unlock();
        window.PrianganAudio.applySettings({
          muted: Boolean(gameSettings.audioMuted),
          ambientVolume: gameSettings.ambientVolume
        });
      }
      saveGameSettings();
    });
  }
  
  if (settingsFullscreenToggleBtn) {
    settingsFullscreenToggleBtn.addEventListener('click', () => {
      toggleFullscreen();
    });
  }
  
  if (qbtnFullscreenEl) {
    qbtnFullscreenEl.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFullscreen();
    });
  }
  
  if (settingsSensRangeEl) settingsSensRangeEl.addEventListener('input', () => {
    gameSettings.sensitivity = Math.min(2.5, Math.max(0.2, Number(settingsSensRangeEl.value) || 1.0));
    if (settingsSensValEl) settingsSensValEl.textContent = `${gameSettings.sensitivity.toFixed(1)}x`;
    saveGameSettings();
  });
  
  document.querySelectorAll('#settings-touch-group [data-touch-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.touchMode;
      if (!['auto', 'on', 'off'].includes(mode)) return;
      gameSettings.touchMode = mode;
      applyGameSettings();
    });
  });
  
  document.querySelectorAll('#settings-cam-group [data-cam-pos]').forEach((btn) => {
    btn.addEventListener('click', () => {
      gameSettings.cameraPos = btn.dataset.camPos === 'far' ? 'far' : 'normal';
      applyGameSettings();
    });
  });
  
  if (settingsUnstuckBtn) settingsUnstuckBtn.addEventListener('click', () => {
    if (isDriving) toggleScooterMount();
    if (player && player.root) player.root.position.set(0, 0.14, 18.2);
    velocityY = 0;
    isGrounded = true;
    closeModal();
    syncLocalPlayer(performance.now(), true);
    showToast('Posisi karakter dikembalikan ke Alun-Alun Priangan Baru.');
  });
  
  if (settingsResignBtn) {
    settingsResignBtn.addEventListener('click', () => {
      openResignConfirmModal(() => renderSettingsModal());
    });
  }
  
  if (settingsLogoutBtn) settingsLogoutBtn.addEventListener('click', () => {
    handleLogout('');
  });
  
  const settingsSelfKtpBtn = document.getElementById('settings-self-ktp-btn');
  if (settingsSelfKtpBtn) {
    settingsSelfKtpBtn.addEventListener('click', () => {
      openSelfKtpOverview();
    });
  }
  const settingsOpenGuideBtn = document.getElementById('settings-open-guide-btn');
  if (settingsOpenGuideBtn) {
    settingsOpenGuideBtn.addEventListener('click', () => {
      closeModal();
      openNewbieGuide();
    });
  }
  
  if (settingsSaweriaCopyBtn) {
    settingsSaweriaCopyBtn.addEventListener('click', async () => {
      const saweriaUrl = 'https://saweria.co/zainalarip';
      let copied = false;
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
          await navigator.clipboard.writeText(saweriaUrl);
          copied = true;
        } catch {
          copied = false;
        }
      }
      if (!copied) {
        try {
          const tempInput = document.createElement('textarea');
          tempInput.value = saweriaUrl;
          tempInput.setAttribute('readonly', '');
          tempInput.style.position = 'fixed';
          tempInput.style.left = '-9999px';
          document.body.appendChild(tempInput);
          tempInput.select();
          copied = document.execCommand('copy');
          document.body.removeChild(tempInput);
        } catch {
          copied = false;
        }
      }
      if (copied) {
        showToast('Link Saweria berhasil disalin!');
      } else {
        showToast('Gagal menyalin link Saweria.', true);
      }
    });
  }

  if (hudMenuToggleEl) {
    hudMenuToggleEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (activeModal) return;
      setHudMenuOpen(!isHudMenuOpen);
    });
  }
  
  if (hudMenuDrawerEl) {
    hudMenuDrawerEl.addEventListener('click', (e) => {
      const clickedItem = e.target && e.target.closest ? e.target.closest('button') : null;
      if (clickedItem) {
        window.setTimeout(() => closeHudMenuDrawer(), 0);
      }
    });
  }
  
  document.addEventListener('pointerdown', (e) => {
    if (!isHudMenuOpen) return;
    if (hudQuickBarEl && e.target && hudQuickBarEl.contains(e.target)) return;
    closeHudMenuDrawer();
  });
  
  // Bilah Menu Kota Pojok Kiri Atas
  if (qbtnSettingsEl) qbtnSettingsEl.addEventListener('click', (e) => {
    e.stopPropagation();
    if (activeModal === 'settings') closeModal();
    else if (!activeModal) openModal('settings');
  });
  
  if (qbtnOrgEl) qbtnOrgEl.addEventListener('click', (e) => {
    e.stopPropagation();
    if (activeModal === 'org') closeModal();
    else if (!activeModal) openModal('org');
  });
  
  if (qbtnPlayersEl) qbtnPlayersEl.addEventListener('click', (e) => {
    e.stopPropagation();
    if (activeModal) return;
    isTabOpen = !isTabOpen;
    if (isTabOpen) refreshPlayerListUI();
    if (playerListOverlayEl) playerListOverlayEl.classList.toggle('is-open', isTabOpen);
  });
  
  if (qbtnChatEl) qbtnChatEl.addEventListener('click', (e) => {
    e.stopPropagation();
    if (activeModal === 'noticeboard') closeModal();
    else openModal('noticeboard');
  });
  
  if (qbtnHideHudEl) qbtnHideHudEl.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleHudVisibility();
  });
  
  if (qbtnTouchModeEl) {
    qbtnTouchModeEl.addEventListener('click', (e) => {
      e.stopPropagation();
      const nextOn = !isMobileTouchMode;
      gameSettings.touchMode = nextOn ? 'on' : 'off';
      applyGameSettings();
    });
  }
  
  if (qbtnInventoryEl) qbtnInventoryEl.addEventListener('click', (e) => {
    e.stopPropagation();
    if (activeModal === 'inventory') closeModal();
    else if (!activeModal) openModal('inventory');
  });
  
  if (qbtnJobMenuEl) {
    qbtnJobMenuEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (activeModal === 'job_menu') closeModal();
      else if (!activeModal) openModal('job_menu');
    });
  }
  
  if (qbtnVehicleEl) {
    qbtnVehicleEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (activeModal === 'vehicle') closeModal();
      else if (!activeModal) openModal('vehicle');
    });
  }
  
  if (qbtnHouseEl) {
    qbtnHouseEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (activeModal === 'house') closeModal();
      else if (!activeModal) openModal('house');
    });
  }
  
  if (qbtnTransferEl) {
    qbtnTransferEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (activeModal === 'transfer') closeModal();
      else if (!activeModal) {
        const nearbyList = getNearbyPlayersForTransfer(4.0);
        openModal('transfer', { mode: nearbyList.length > 0 ? 'nearby' : 'online' });
      }
    });
  }
  
  if (qbtnVoiceEl) {
    qbtnVoiceEl.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleVoiceMic();
    });
  }
  
  if (hudAudioUnlockBtnEl) {
    hudAudioUnlockBtnEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (typeof getGameAudioCtx === 'function') getGameAudioCtx(true);
      unlockRemoteVoiceAudio(true);
    });
  }
  
  if (qbtnGpsEl) {
    qbtnGpsEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (activeModal === 'gps') closeModal();
      else if (!activeModal) openModal('gps');
    });
  }
  
  if (settingsGpsBtn) {
    settingsGpsBtn.addEventListener('click', () => {
      openModal('gps');
    });
  }
  
  if (qbtnTataRuangEl) qbtnTataRuangEl.addEventListener('click', (e) => {
    e.stopPropagation();
    openTataRuangPanelOrToggle();
  });
  
  if (qbtnAdminEl) qbtnAdminEl.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!isAdmin) return;
    if (activeModal === 'admin') closeModal();
    else if (!activeModal) openModal('admin');
  });
  
  // Kotak chat permanen dihapus — tidak lagi membuka input chat di sudut layar
  
  if (chatCloseBtn) chatCloseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeChatInput(false);
  });
  
  if (portraitHintCloseBtn) portraitHintCloseBtn.addEventListener('click', () => {
    document.body.classList.add('portrait-hint-dismissed');
  });
  
  if (playerListCloseBtn) playerListCloseBtn.addEventListener('click', () => {
    isTabOpen = false;
    if (playerListOverlayEl) playerListOverlayEl.classList.remove('is-open');
  });
  
  if (playerListOverlayEl) {
    playerListOverlayEl.addEventListener('pointerdown', (e) => {
      playerListOverlayEl._backdropDownTarget = e.target;
    });
    playerListOverlayEl.addEventListener('click', (e) => {
      const startedOnBackdrop = playerListOverlayEl._backdropDownTarget === undefined || playerListOverlayEl._backdropDownTarget === playerListOverlayEl;
      playerListOverlayEl._backdropDownTarget = null;
      if (e.target === playerListOverlayEl && startedOnBackdrop) {
        isTabOpen = false;
        playerListOverlayEl.classList.remove('is-open');
      }
    });
  }

  // Auto-switch Mode HP: otomatis aktif saat layar disentuh (abaikan sentuhan di dalam modal agar tidak mengganggu kontrol PC touchscreen)
  window.addEventListener('touchstart', (e) => {
    if (isModalOpen || isUIBlocking || activeModal || isEventInsideUiModal(e)) return;
    if (e.target && e.target.closest && e.target.closest('#qbtn-touch-mode, #settings-touch-group')) return;
    if (!isMobileTouchMode) {
      isMobileTouchMode = true;
      gameSettings.touchMode = 'auto';
      applyTouchModeUI();
      saveGameSettings();
      if (activeModal === 'settings') {
        window.requestAnimationFrame(() => {
          if (activeModal === 'settings') renderSettingsModal();
        });
      }
    }
  }, { passive: true, capture: true });
  
  if (touchJoyBaseEl) touchJoyBaseEl.addEventListener('pointerdown', (e) => {
    if (!isMobileTouchMode || !hasEnteredGame || isModalOpen || isUIBlocking || activeModal || isChatOpen || isEventInsideUiModal(e)) return;
    e.preventDefault();
    e.stopPropagation();
    joyPointerId = e.pointerId;
    updateJoystickFromClientPoint(e.clientX, e.clientY);
  });
  
  if (canvas) canvas.addEventListener('pointerdown', (e) => {
    if (!isMobileTouchMode || !hasEnteredGame || isModalOpen || isUIBlocking || activeModal || isChatOpen || isEventInsideUiModal(e)) return;
    if (camDragPointerId !== null || e.pointerId === joyPointerId) return;
    e.preventDefault();
    camDragPointerId = e.pointerId;
    isDraggingCamera = true;
    camLastX = e.clientX;
    camLastY = e.clientY;
    cameraDelta.x = 0;
    cameraDelta.y = 0;
  });
  
  window.addEventListener('pointermove', (e) => {
    if (isModalOpen || isUIBlocking || activeModal || isChatOpen) {
      if (isDraggingCamera || camDragPointerId !== null || joyPointerId !== null) {
        resetCameraInputState({ restorePov: false });
      }
      return;
    }
    if (e.pointerId === joyPointerId) {
      updateJoystickFromClientPoint(e.clientX, e.clientY);
    } else if (e.pointerId === camDragPointerId && isMobileTouchMode && hasEnteredGame) {
      const dx = THREE.MathUtils.clamp(e.clientX - camLastX, -120, 120);
      const dy = THREE.MathUtils.clamp(e.clientY - camLastY, -120, 120);
      camLastX = e.clientX;
      camLastY = e.clientY;
      cameraDelta.x = dx;
      cameraDelta.y = dy;
      const sens = gameSettings.sensitivity;
      cameraYaw -= dx * 0.0055 * sens;
      cameraPitch = clampSafeCameraPitch(cameraPitch + dy * 0.0045 * sens);
      if (window.Priangan) window.Priangan.lastCamInputMs = performance.now();
    }
  });

  // Capture-phase agar pointerup / touchend yang terjadi di dalam area modal tetap selalu melepas state drag kamera
  window.addEventListener('pointerup', handlePointerEnd, { capture: true, passive: true });
  window.addEventListener('pointercancel', handlePointerEnd, { capture: true, passive: true });
  window.addEventListener('touchend', (e) => {
    if (isModalOpen || isUIBlocking || activeModal || !e.touches || e.touches.length === 0) {
      handlePointerEnd(null);
    }
  }, { capture: true, passive: true });
  window.addEventListener('touchcancel', (e) => {
    if (isModalOpen || isUIBlocking || activeModal || !e.touches || e.touches.length === 0) {
      handlePointerEnd(null);
    }
  }, { capture: true, passive: true });
  window.addEventListener('wheel', (e) => {
    if (isModalOpen || isUIBlocking || activeModal || isEventInsideUiModal(e)) {
      return;
    }
  }, { passive: true });
  
  if (touchBtnSprint) touchBtnSprint.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    touchSprintActive = !touchSprintActive;
    touchBtnSprint.classList.toggle('is-active', touchSprintActive);
    touchBtnSprint.setAttribute('aria-pressed', String(touchSprintActive));
    updateTouchButtonLabels();
  });
  
  if (touchBtnJump) touchBtnJump.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    touchJumpHeld = true;
    touchBtnJump.classList.add('is-pressed');
  });

  if (touchBtnJump) {
    touchBtnJump.addEventListener('pointerup', releaseTouchJump);
    touchBtnJump.addEventListener('pointercancel', releaseTouchJump);
  }
  
  if (touchBtnInteract) touchBtnInteract.addEventListener('click', (e) => {
    e.stopPropagation();
    if (typeof handleUnifiedContextAction === 'function') handleUnifiedContextAction();
    else triggerPrimaryInteraction();
  });
  
  if (touchBtnScooter) touchBtnScooter.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleScooterMount();
    updateTouchButtonLabels();
  });
  
  window.addEventListener('keydown', (e) => {
    if (isCharStudioOpen) {
      if (e.code === 'Escape') {
        e.preventDefault();
        closeCharacterStudio();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        charStudioTargetYaw -= 0.24;
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        charStudioTargetYaw += 0.24;
      }
      return;
    }
    if (!hasEnteredGame) return;
  
    if (isChatOpen) {
      if (e.code === 'Escape') {
        e.preventDefault();
        closeChatInput(false);
      }
      return;
    }
  
    const activeTag = e.target && e.target.tagName ? e.target.tagName : '';
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') {
      if (e.code === 'Escape') {
        e.preventDefault();
        e.target.blur();
      }
      return;
    }
  
    if (e.code === 'F2' && !e.repeat && isAdmin) {
      e.preventDefault();
      if (activeModal === 'admin') {
        closeModal();
      } else {
        openModal('admin');
      }
      return;
    }
  
    if (e.code === 'Tab') {
      e.preventDefault();
      if (!activeModal && !isTabOpen) {
        isTabOpen = true;
        refreshPlayerListUI();
        playerListOverlayEl.classList.add('is-open');
      }
      return;
    }
  
    if (e.code === 'Escape') {
      if (adminConfirmModalEl && adminConfirmModalEl.classList.contains('is-open')) {
        closeAdminConfirmModal();
      } else if (resignConfirmModalEl && resignConfirmModalEl.classList.contains('is-open')) {
        closeResignConfirmModal();
      } else if (isEmotePickerOpen) {
        setEmotePickerOpen(false);
      } else if (isHudMenuOpen) {
        closeHudMenuDrawer();
      } else if (isTabOpen) {
        isTabOpen = false;
        if (playerListOverlayEl) playerListOverlayEl.classList.remove('is-open');
      } else if (activeModal) {
        closeModal();
      } else if (isPhoneOpen) {
        setPrianganPhoneOpen(false);
      } else if (isWalkieOpen) {
        toggleWalkiePanel(false);
      } else if (!isPointerLocked && (performance.now() - lastPointerUnlockAt) > 150 && !e.repeat) {
        openModal('settings');
      }
      return;
    }
  
    if (e.code === 'KeyP' && !e.repeat) {
      e.preventDefault();
      togglePrianganPhone();
      return;
    }
  
    if (e.code === 'KeyN' && !e.repeat && !activeModal) {
      e.preventDefault();
      setRadioTransmitActive(true);
      return;
    }
  
    // Kotak chat permanen dihapus — tidak ada shortcut Enter/T untuk membuka input sudut layar
  
    if (e.code === 'KeyO' && !e.repeat) {
      e.preventDefault();
      if (activeModal === 'org') {
        closeModal();
      } else if (!activeModal) {
        openModal('org');
      }
      return;
    }
  
    if (e.code === 'KeyB' && !e.repeat) {
      e.preventDefault();
      if (e.shiftKey) {
        openTataRuangPanelOrToggle();
      } else if (activeModal === 'inventory') {
        closeModal();
      } else if (!activeModal) {
        openModal('inventory');
      }
      return;
    }
  
    if (e.code === 'KeyJ' && !e.repeat) {
      e.preventDefault();
      if (activeModal === 'job_menu') {
        closeModal();
      } else if (!activeModal) {
        openModal('job_menu');
      }
      return;
    }
  
    if (e.code === 'KeyG' && !e.repeat) {
      e.preventDefault();
      if (activeModal === 'vehicle') {
        closeModal();
      } else if (!activeModal) {
        const nearGar = Boolean(window.Priangan?.isPlayerNearGarage?.());
        openModal('vehicle', { mode: nearGar ? 'garage' : 'dealer' });
      }
      return;
    }
  
    if (e.code === 'KeyK' && !e.repeat) {
      e.preventDefault();
      if (activeModal === 'transfer') {
        closeModal();
      } else if (!activeModal) {
        const nearbyList = getNearbyPlayersForTransfer(4.0);
        openModal('transfer', { mode: nearbyList.length > 0 ? 'nearby' : 'online' });
      }
      return;
    }
  
    if (e.code === 'KeyM' && !e.repeat) {
      e.preventDefault();
      if (activeModal === 'gps') {
        closeModal();
      } else if (!activeModal) {
        openModal('gps');
      }
      return;
    }
  
    if (e.code === 'KeyF' && !e.repeat) {
      if (typeof handleUnifiedContextAction === 'function') {
        handleUnifiedContextAction();
      } else {
        toggleScooterMount();
        updateTouchButtonLabels();
      }
      return;
    }

    // Hotkey Desktop Emote & Animasi Nongkrong (1=Duduk, 2=Melambai, 3=Tepuk/Senang, 4=Normal)
    if (!e.repeat && !activeModal && !isChatOpen && !(typeof isCharStudioOpen !== 'undefined' && isCharStudioOpen)) {
      const emoteKeyMap = { Digit1: 'sit', Digit2: 'wave', Digit3: 'cheer', Digit4: 'none' };
      if (emoteKeyMap[e.code]) {
        selectLocalEmotePose(emoteKeyMap[e.code]);
        return;
      }
    }
  
    if (e.code === 'KeyE' && !e.repeat) {
      triggerPrimaryInteraction();
      return;
    }
  
    if (e.code === 'KeyX' && !e.repeat && !activeModal && currentInterior !== null) {
      e.preventDefault();
      teleportExitInterior();
      return;
    }
  
    if (e.code === 'KeyR' && !e.repeat && !activeModal) {
      performEmergencyRespawn();
      return;
    }
  
    if (e.code === 'KeyL' && !e.repeat && !activeModal && isDriving) {
      e.preventDefault();
      if (typeof toggleLocalHeadlights === 'function') toggleLocalHeadlights();
      return;
    }

    if (e.code === 'KeyH' && !e.repeat && !activeModal) {
      if (isDriving) {
        if (typeof playVehicleHorn === 'function') playVehicleHorn();
      } else {
        toggleHudVisibility();
      }
      return;
    }
  
    if (e.code === 'KeyV' && !e.repeat && !activeModal) {
      e.preventDefault();
      if (isDriving && typeof window.cycleDriveCameraMode === 'function') {
        window.cycleDriveCameraMode();
      } else {
        handleVoiceKeyDown();
      }
      return;
    }
  
    if (activeModal) return;
  
    // Auto-switch Mode HP: otomatis nonaktif saat pemain menekan tombol gerak keyboard (WASD / Panah)
    if (
      isMobileTouchMode &&
      (e.code === 'KeyW' || e.code === 'KeyA' || e.code === 'KeyS' || e.code === 'KeyD' ||
        e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'ArrowLeft' || e.code === 'ArrowRight')
    ) {
      isMobileTouchMode = false;
      gameSettings.touchMode = 'auto';
      applyTouchModeUI();
      saveGameSettings();
      if (activeModal === 'settings') renderSettingsModal();
    }
  
    keys[e.code] = true;
    if (e.code === 'Space') {
      e.preventDefault();
    }
  });
  
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Tab') {
      isTabOpen = false;
      if (playerListOverlayEl) playerListOverlayEl.classList.remove('is-open');
    }
    if (e.code === 'KeyV') {
      handleVoiceKeyUp();
    }
    if (e.code === 'KeyN') {
      setRadioTransmitActive(false);
    }
    keys[e.code] = false;
  });
  
  window.addEventListener('blur', () => {
    isPointerLocked = false;
    resetCameraInputState({ restorePov: false });
    handleVoiceKeyUp(true);
    setRadioTransmitActive(false, true);
    isTabOpen = false;
    if (playerListOverlayEl) playerListOverlayEl.classList.remove('is-open');
  });
  
  if (canvas) canvas.addEventListener('click', () => {
    closeHudMenuDrawer();
    if (isMobileTouchMode || !hasEnteredGame || isModalOpen || isUIBlocking || activeModal || isChatOpen) return;
    if ((performance.now() - lastModalClosedAtMs) < 160) return;
    if (!isPointerLocked && canvas.requestPointerLock) {
      try {
        const pLock = canvas.requestPointerLock();
        if (pLock && typeof pLock.catch === 'function') pLock.catch(() => {});
      } catch {}
    }
  });
  
  document.addEventListener('pointerlockchange', () => {
    const nextLocked = document.pointerLockElement === canvas;
    if (isPointerLocked && !nextLocked) {
      lastPointerUnlockAt = performance.now();
    }
    isPointerLocked = nextLocked && !isModalOpen && !activeModal;
    if (isPointerLocked && (isModalOpen || activeModal)) {
      isPointerLocked = false;
      if (document.exitPointerLock) {
        try { document.exitPointerLock(); } catch {}
      }
    }
    if (!isPointerLocked) {
      isDraggingCamera = false;
      cameraDelta.x = 0;
      cameraDelta.y = 0;
    }
    if (pointerHintEl) pointerHintEl.classList.toggle('is-hidden', isMobileTouchMode || isPointerLocked || !hasEnteredGame || Boolean(activeModal) || isChatOpen);
    if (crosshairEl) crosshairEl.classList.toggle('is-visible', !isMobileTouchMode && isPointerLocked && hasEnteredGame && !activeModal && !isChatOpen);
  });
  
  document.addEventListener('mousemove', (e) => {
    if (isMobileTouchMode || !hasEnteredGame || !isPointerLocked || isModalOpen || isUIBlocking || activeModal || isChatOpen || isEventInsideUiModal(e)) {
      return;
    }
    const mx = THREE.MathUtils.clamp(Number(e.movementX || 0), -120, 120);
    const my = THREE.MathUtils.clamp(Number(e.movementY || 0), -120, 120);
    cameraDelta.x = mx;
    cameraDelta.y = my;
    const sens = gameSettings.sensitivity;
    cameraYaw -= mx * MOUSE_SENSITIVITY * sens;
    cameraPitch = clampSafeCameraPitch(cameraPitch + my * MOUSE_SENSITIVITY * sens);
    if (window.Priangan) window.Priangan.lastCamInputMs = performance.now();
  });
}

// =========================================================================
// 11. CHARACTER STUDIO TURNTABLE (SMOOTH BLOCKY 3D + ADMIN REAL-TIME EDIT)
// =========================================================================
let isCharStudioOpen = false;
let charStudioEl = null;
let charStudioCanvas = null;
let charStudioRenderer = null;
let charStudioScene = null;
let charStudioCamera = null;
let charStudioRig = null;
let charStudioTurntable = null;
let charStudioRafId = null;
let charStudioResizeBound = null;
let charStudioYaw = 0.22;
let charStudioTargetYaw = 0.22;
let charStudioZoom = 3.55;
let charStudioTargetZoom = 3.55;
let charStudioClockLast = 0;
let charStudioTab = 'presets';
let charStudioSubTab = 'body';
let charStudioTargetUid = '';
let charStudioDraft = null;
let charStudioInitialSnapshot = null;
let charStudioDragging = false;
let charStudioLastPtrX = 0;
let charStudioPinchDist = null;
const charStudioActivePointers = new Map();

function cloneStudioState(src) {
  const safeApp = normalizeAppearance(src && src.appearance ? src.appearance : src, src);
  safeApp.headwear = 'none';
  if (safeApp.gender === 'female') safeApp.facialHair = 'none';
  const topDef = typeof FASHION_TOPS !== 'undefined' && FASHION_TOPS.some((t) => t.id === (src && src.outfitId))
    ? src.outfitId
    : 'kaos';
  const botDef = typeof FASHION_BOTTOMS !== 'undefined' && FASHION_BOTTOMS.some((b) => b.id === (src && src.bottomId))
    ? src.bottomId
    : 'default';
  const hatDef = typeof FASHION_HATS !== 'undefined' && FASHION_HATS.some((h) => h.id === (src && src.hatType))
    ? src.hatType
    : 'none';
  const bagDef = typeof BAG_OPTIONS !== 'undefined' && BAG_OPTIONS.some((b) => b.id === (src && src.bagType))
    ? src.bagType
    : 'none';
  const fallbackTop = (typeof DEFAULT_RP_STATE !== 'undefined' && DEFAULT_RP_STATE.topColor) || '#1e3a8a';
  const fallbackBot = (typeof DEFAULT_RP_STATE !== 'undefined' && DEFAULT_RP_STATE.bottomColor) || '#18181b';
  const fallbackShoe = (typeof DEFAULT_SHOE_COLOR !== 'undefined' ? DEFAULT_SHOE_COLOR : '#1e293b');
  return {
    appearance: { ...safeApp },
    outfitId: topDef,
    bottomId: botDef,
    hatType: hatDef,
    bagType: bagDef,
    topColor: String((src && (src.topColor || src.shirtColor)) || fallbackTop),
    bottomColor: String((src && src.bottomColor) || fallbackBot),
    shoeColor: String((src && src.shoeColor) || fallbackShoe)
  };
}

function buildStudioRigPayload(draft) {
  const safe = cloneStudioState(draft);
  const skinEntry = (typeof SKIN_TONE_MAP !== 'undefined' && SKIN_TONE_MAP[safe.appearance.skinTone]) || null;
  const skinHex = (skinEntry && skinEntry.hex) || '#ecc19e';
  return {
    appearance: { ...safe.appearance },
    gender: safe.appearance.gender,
    hairStyle: safe.appearance.hairStyle,
    glassesType: safe.appearance.glasses || 'none',
    skinColor: skinHex,
    outfitId: safe.outfitId,
    bottomId: safe.bottomId,
    hatType: safe.hatType,
    bagType: safe.bagType,
    topColor: safe.topColor,
    shirtColor: safe.topColor,
    bottomColor: safe.bottomColor,
    shoeColor: safe.shoeColor
  };
}

function studioSvgIcon(kind, key) {
  const s = 'width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  if (kind === 'head') {
    if (key === 'round') return `<svg ${s}><circle cx="12" cy="12" r="7.5"/></svg>`;
    if (key === 'oval') return `<svg ${s}><ellipse cx="12" cy="12" rx="6" ry="8"/></svg>`;
    if (key === 'square') return `<svg ${s}><rect x="5.5" y="5" width="13" height="14" rx="2.5"/></svg>`;
    if (key === 'heart') return `<svg ${s}><path d="M6 9.5C6 6.5 9 5 12 6.5C15 5 18 6.5 18 9.5C18 14.5 12 19 12 19C12 19 6 14.5 6 9.5Z"/></svg>`;
    return `<svg ${s}><polygon points="12,4 18.5,11 12,19.5 5.5,11"/></svg>`;
  }
  if (kind === 'hair') {
    if (key === 'bald') return `<svg ${s}><circle cx="12" cy="13" r="6.5"/><path d="M8 9.5c1.2-.8 2.5-1.2 4-1.2" opacity="0.5"/></svg>`;
    if (key === 'buzz') return `<svg ${s}><rect x="6" y="7" width="12" height="11" rx="4"/><path d="M6.5 10.5h11"/></svg>`;
    return `<svg ${s}><rect x="6" y="8" width="12" height="10" rx="3"/><path d="M5.5 10.5V7.5L9 5.5h6l3.5 2v3" fill="currentColor" fill-opacity="0.24"/></svg>`;
  }
  if (kind === 'glasses') {
    if (key === 'none') return `<svg ${s}><circle cx="12" cy="12" r="7" opacity="0.4"/><path d="M7 17L17 7"/></svg>`;
    if (key === 'round_vintage') return `<svg ${s}><circle cx="8" cy="12" r="3.4"/><circle cx="16" cy="12" r="3.4"/><path d="M11.4 12h1.2"/></svg>`;
    return `<svg ${s}><rect x="4" y="9" width="6.5" height="5" rx="1"/><rect x="13.5" y="9" width="6.5" height="5" rx="1"/><path d="M10.5 11.5h3"/></svg>`;
  }
  if (kind === 'top') {
    return `<svg ${s}><path d="M7 5l3 2h4l3-2 3 3-2 3-2-1v9H8v-9l-2 1-2-3 3-3z" fill="currentColor" fill-opacity="0.16"/></svg>`;
  }
  if (kind === 'bottom') {
    return `<svg ${s}><path d="M7 4h10l1 16h-4.5L12 11l-1.5 9H6L7 4z" fill="currentColor" fill-opacity="0.16"/></svg>`;
  }
  if (kind === 'bag') {
    if (key === 'none') return `<svg ${s}><circle cx="12" cy="12" r="7" opacity="0.4"/><path d="M7 17L17 7"/></svg>`;
    if (key === 'backpack') return `<svg ${s}><path d="M9 6V4.8A1.8 1.8 0 0 1 10.8 3h2.4A1.8 1.8 0 0 1 15 4.8V6"/><rect x="6" y="6" width="12" height="14" rx="2.5" fill="currentColor" fill-opacity="0.2"/><path d="M6 12h12"/><path d="M9.5 12v3h5v-3"/></svg>`;
    return `<svg ${s}><path d="M6 5l12 14"/><rect x="7" y="11" width="10" height="8" rx="2" fill="currentColor" fill-opacity="0.2"/></svg>`;
  }
  if (kind === 'hat') {
    if (key === 'none') return `<svg ${s}><circle cx="12" cy="12" r="7" opacity="0.4"/><path d="M7 17L17 7"/></svg>`;
    if (key === 'helmet') return `<svg ${s}><path d="M5 14a7 7 0 0 1 14 0v2H5v-2z" fill="currentColor" fill-opacity="0.2"/><path d="M12 11h6.5v3H12z"/></svg>`;
    return `<svg ${s}><path d="M6 13a6 6 0 0 1 12 0v2H6v-2z" fill="currentColor" fill-opacity="0.2"/><path d="M14 15h6"/></svg>`;
  }
  if (kind === 'preset') {
    return `<svg ${s}><rect x="7.5" y="4" width="9" height="8" rx="2" fill="currentColor" fill-opacity="0.2"/><rect x="6" y="13" width="12" height="7" rx="2" fill="currentColor" fill-opacity="0.14"/></svg>`;
  }
  if (kind === 'eye') {
    return `<svg ${s}><path d="M3 12s3.5-5 9-5 9 5 9 5-3.5 5-9 5-9-5-9-5z"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/></svg>`;
  }
  if (kind === 'brow') {
    return `<svg ${s}><path d="M4 13c2.5-3 5-3.5 7.5-1.5" stroke-width="2.4"/><path d="M20 13c-2.5-3-5-3.5-7.5-1.5" stroke-width="2.4"/></svg>`;
  }
  if (kind === 'mouth') {
    return `<svg ${s}><path d="M6.5 11.5c1.5 3.5 9.5 3.5 11 0" stroke-width="2.2"/></svg>`;
  }
  if (kind === 'facialHair') {
    if (key === 'none') return `<svg ${s}><circle cx="12" cy="12" r="7" opacity="0.4"/><path d="M7 17L17 7"/></svg>`;
    return `<svg ${s}><path d="M5.5 10c0 5.5 2.5 9 6.5 9s6.5-3.5 6.5-9" fill="currentColor" fill-opacity="0.2"/><path d="M8.5 12h7"/></svg>`;
  }
  return `<svg ${s}><circle cx="12" cy="12" r="6"/></svg>`;
}

function injectCharacterStudioButtons() {
  // 1) Tombol "Edit Karakter (Admin)" di HUD menu drawer — tampil hanya saat isAdmin === true
  const drawerEl = document.getElementById('hud-menu-drawer');
  if (drawerEl && !document.getElementById('qbtn-admin-char')) {
    const adminBtn = document.getElementById('qbtn-admin');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'qbtn is-admin-qbtn admin-only-ui' + (isAdmin ? ' is-admin' : '');
    btn.id = 'qbtn-admin-char';
    btn.title = 'Edit Karakter 3D (Admin)';
    btn.setAttribute('aria-label', 'Edit Karakter Admin');
    btn.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M4 20c1.5-4 5-6 8-6s6.5 2 8 6"></path></svg><span class="qbtn-label">Edit Karakter</span>';
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!isAdmin) return;
      openCharacterStudio({ targetUid: myPlayerId });
    });
    if (adminBtn && adminBtn.nextSibling) {
      drawerEl.insertBefore(btn, adminBtn.nextSibling);
    } else {
      drawerEl.appendChild(btn);
    }
  }

  // 2) Tombol "Edit Karakter Pemain (3D Studio)" di dalam Admin Panel [F2]
  const adminModal = document.getElementById('admin-modal');
  if (adminModal && !document.getElementById('admin-open-char-studio-btn')) {
    const modalHead = adminModal.querySelector('.modal-head');
    if (modalHead && modalHead.parentNode) {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;margin-bottom:12px;border-radius:10px;background:rgba(14,116,144,0.22);border:1px solid rgba(56,189,248,0.45);';
      wrap.innerHTML = '<div><div style="font-size:13px;font-weight:800;color:#e0f2fe;">Studio Karakter 3D (Admin Mode)</div><div style="font-size:11.5px;color:#94a3b8;">Ubah wajah, rambut, outfit &amp; warna pemain online secara real-time.</div></div><button type="button" class="btn-primary" id="admin-open-char-studio-btn" style="white-space:nowrap;padding:8px 14px;font-size:12px;font-weight:800;">Edit Karakter (Admin)</button>';
      modalHead.parentNode.insertBefore(wrap, modalHead.nextSibling);
      const openBtn = document.getElementById('admin-open-char-studio-btn');
      if (openBtn) {
        openBtn.addEventListener('click', () => {
          if (!isAdmin) return;
          openCharacterStudio({ targetUid: myPlayerId });
        });
      }
    }
  }

  // 2b) Tombol "Kirim Pengumuman Resmi (Pop-Up Global)" di dalam Admin Panel [F2]
  if (adminModal && !document.getElementById('admin-open-ann-btn')) {
    const modalHead = adminModal.querySelector('.modal-head');
    if (modalHead && modalHead.parentNode) {
      const annCard = document.createElement('div');
      annCard.id = 'admin-open-ann-card';
      annCard.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;margin-bottom:12px;border-radius:10px;background:rgba(120,53,15,0.28);border:1px solid rgba(250,204,21,0.48);';
      annCard.innerHTML = '<div><div style="font-size:13px;font-weight:800;color:#fef08a;">📢 Pengumuman Kota (Pop-Up Global)</div><div style="font-size:11.5px;color:#cbd5e1;">Kirim judul &amp; pesan resmi yang langsung meluncur di layar seluruh pemain online.</div></div><button type="button" class="btn-primary" id="admin-open-ann-btn" style="white-space:nowrap;padding:8px 14px;font-size:12px;font-weight:800;">Kirim Pengumuman</button>';
      modalHead.parentNode.insertBefore(annCard, modalHead.nextSibling);
      const annBtn = document.getElementById('admin-open-ann-btn');
      if (annBtn) {
        annBtn.addEventListener('click', () => {
          if (!isAdmin) return;
          openModal('noticeboard', { focusComposer: true });
        });
      }
    }
  }

  // 3) Tombol "Buka Studio 3D" di Lemari Pakaian (Wardrobe)
  const wardrobeModal = document.getElementById('wardrobe-modal');
  if (wardrobeModal && !document.getElementById('wardrobe-open-studio-btn')) {
    const modalHead = wardrobeModal.querySelector('.modal-head');
    if (modalHead && modalHead.parentNode) {
      const wWrap = document.createElement('div');
      wWrap.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;margin-bottom:12px;border-radius:10px;background:rgba(15,23,42,0.58);border:1px solid rgba(56,189,248,0.35);';
      wWrap.innerHTML = '<div><div style="font-size:13px;font-weight:800;color:#f8fafc;">Studio Turntable 3D</div><div style="font-size:11.5px;color:#94a3b8;">Kustomisasi wajah, 14 model rambut, outfit &amp; warna sepatu dengan kamera putar.</div></div><button type="button" class="btn-primary" id="wardrobe-open-studio-btn" style="white-space:nowrap;padding:8px 14px;font-size:12px;font-weight:800;">Buka Studio 3D</button>';
      modalHead.parentNode.insertBefore(wWrap, modalHead.nextSibling);
      const wBtn = document.getElementById('wardrobe-open-studio-btn');
      if (wBtn) {
        wBtn.addEventListener('click', () => {
          openCharacterStudio({ targetUid: myPlayerId });
        });
      }
    }
  }
}

function mountCharacterStudioDom() {
  if (document.getElementById('char-studio-modal')) {
    charStudioEl = document.getElementById('char-studio-modal');
    charStudioCanvas = document.getElementById('char-studio-canvas');
    return;
  }
  const el = document.createElement('div');
  el.id = 'char-studio-modal';
  el.className = 'char-studio-overlay';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', 'Studio Kustomisasi Karakter 3D');
  el.innerHTML = `
    <div class="cs-stage">
      <canvas id="char-studio-canvas"></canvas>
      <div class="cs-stage-top">
        <div class="cs-stage-brand">
          <div class="cs-stage-title">Studio Karakter · Kota Priangan Baru</div>
          <div class="cs-stage-sub">Smooth Blocky 3D · Putar &amp; Perbesar Karakter</div>
        </div>
        <div class="cs-admin-target-wrap" id="cs-admin-target-wrap">
          <span class="cs-admin-badge">ADMIN EDIT</span>
          <select class="cs-admin-target-select" id="cs-admin-target-select" aria-label="Pilih pemain target"></select>
        </div>
      </div>
      <div class="cs-stage-controls">
        <div class="cs-cam-bar">
          <button type="button" class="cs-cam-btn" id="cs-rot-left" title="Putar Kiri" aria-label="Putar Kiri">◀</button>
          <button type="button" class="cs-cam-btn" id="cs-rot-right" title="Putar Kanan" aria-label="Putar Kanan">▶</button>
          <button type="button" class="cs-cam-btn" id="cs-zoom-out" title="Perkecil" aria-label="Perkecil">−</button>
          <button type="button" class="cs-cam-btn" id="cs-zoom-in" title="Perbesar" aria-label="Perbesar">+</button>
          <button type="button" class="cs-cam-btn" id="cs-cam-reset" title="Reset Kamera" aria-label="Reset Kamera">↻</button>
          <span class="cs-cam-hint">Seret untuk putar · Scroll untuk zoom</span>
        </div>
      </div>
    </div>
    <aside class="cs-panel">
      <div class="cs-panel-head">
        <div>
          <div class="cs-panel-title" id="cs-panel-title">Kustomisasi Karakter</div>
          <div class="cs-panel-sub" id="cs-panel-sub">Perubahan langsung tampil di panggung 3D.</div>
        </div>
        <button type="button" class="cs-close-btn" id="cs-close-btn" aria-label="Tutup Studio">✕</button>
      </div>
      <div class="cs-tabs" id="cs-tabs">
        <button type="button" class="cs-tab-btn" data-cs-tab="presets">PRESETS</button>
        <button type="button" class="cs-tab-btn" data-cs-tab="appearance">APPEARANCE</button>
        <button type="button" class="cs-tab-btn" data-cs-tab="outfits">OUTFITS</button>
        <button type="button" class="cs-tab-btn" data-cs-tab="accessories">ACCESSORIES</button>
      </div>
      <div class="cs-subtabs" id="cs-subtabs"></div>
      <div class="cs-body" id="cs-body"></div>
      <div class="cs-footer">
        <button type="button" class="cs-footer-btn" id="cs-random-btn" title="Acak Wajah">Acak Wajah</button>
        <button type="button" class="cs-footer-btn" id="cs-reset-btn">RESET</button>
        <button type="button" class="cs-footer-btn is-primary" id="cs-save-btn">CONFIRM &amp; SAVE</button>
      </div>
    </aside>
  `;
  document.body.appendChild(el);
  charStudioEl = el;
  charStudioCanvas = document.getElementById('char-studio-canvas');

  // Bind controls
  document.getElementById('cs-close-btn').addEventListener('click', closeCharacterStudio);
  document.getElementById('cs-rot-left').addEventListener('click', () => { charStudioTargetYaw -= 0.45; });
  document.getElementById('cs-rot-right').addEventListener('click', () => { charStudioTargetYaw += 0.45; });
  document.getElementById('cs-zoom-in').addEventListener('click', () => { charStudioTargetZoom = Math.max(1.9, charStudioTargetZoom - 0.35); });
  document.getElementById('cs-zoom-out').addEventListener('click', () => { charStudioTargetZoom = Math.min(5.2, charStudioTargetZoom + 0.35); });
  document.getElementById('cs-cam-reset').addEventListener('click', () => {
    charStudioTargetYaw = 0.22;
    charStudioTargetZoom = 3.55;
  });

  document.getElementById('cs-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cs-tab]');
    if (!btn) return;
    charStudioTab = btn.dataset.csTab;
    if (charStudioTab === 'appearance') charStudioSubTab = 'body';
    else if (charStudioTab === 'outfits') charStudioSubTab = 'tops';
    else if (charStudioTab === 'accessories') charStudioSubTab = 'glasses';
    else charStudioSubTab = '';
    renderStudioUi();
  });

  document.getElementById('cs-subtabs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cs-subtab]');
    if (!btn) return;
    charStudioSubTab = btn.dataset.csSubtab;
    renderStudioUi();
  });

  document.getElementById('cs-random-btn').addEventListener('click', () => {
    if (!charStudioDraft) return;
    const randApp = generateRandomAppearance(charStudioDraft.appearance.gender, false, charStudioDraft.appearance);
    randApp.headwear = 'none';
    if (randApp.gender === 'female') randApp.facialHair = 'none';
    charStudioDraft.appearance = randApp;
    applyDraftToStudioRig();
    renderStudioUi();
  });

  document.getElementById('cs-reset-btn').addEventListener('click', () => {
    if (!charStudioInitialSnapshot) return;
    charStudioDraft = cloneStudioState(charStudioInitialSnapshot);
    applyDraftToStudioRig();
    renderStudioUi();
    showToast('Perubahan dikembalikan ke kondisi awal.');
  });

  document.getElementById('cs-save-btn').addEventListener('click', confirmCharacterStudio);

  const targetSel = document.getElementById('cs-admin-target-select');
  if (targetSel) {
    targetSel.addEventListener('change', () => {
      if (!isAdmin) return;
      loadStudioTarget(targetSel.value || myPlayerId);
    });
  }

  // Drag rotate + wheel + pinch zoom
  if (charStudioCanvas) {
    charStudioCanvas.addEventListener('pointerdown', (e) => {
      charStudioActivePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (charStudioActivePointers.size === 1) {
        charStudioDragging = true;
        charStudioLastPtrX = e.clientX;
      } else if (charStudioActivePointers.size === 2) {
        charStudioDragging = false;
        const pts = [...charStudioActivePointers.values()];
        charStudioPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      }
      if (charStudioCanvas.setPointerCapture) {
        try { charStudioCanvas.setPointerCapture(e.pointerId); } catch {}
      }
    });
    charStudioCanvas.addEventListener('pointermove', (e) => {
      if (!charStudioActivePointers.has(e.pointerId)) return;
      charStudioActivePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (charStudioActivePointers.size === 2) {
        const pts = [...charStudioActivePointers.values()];
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (charStudioPinchDist !== null) {
          const delta = (charStudioPinchDist - dist) * 0.009;
          charStudioTargetZoom = Math.min(5.2, Math.max(1.9, charStudioTargetZoom + delta));
        }
        charStudioPinchDist = dist;
        return;
      }
      if (!charStudioDragging) return;
      const dx = e.clientX - charStudioLastPtrX;
      charStudioLastPtrX = e.clientX;
      charStudioTargetYaw += dx * 0.011;
    });
    const endPtr = (e) => {
      charStudioActivePointers.delete(e.pointerId);
      if (charStudioActivePointers.size < 2) charStudioPinchDist = null;
      if (charStudioActivePointers.size === 0) charStudioDragging = false;
    };
    charStudioCanvas.addEventListener('pointerup', endPtr);
    charStudioCanvas.addEventListener('pointercancel', endPtr);
    charStudioCanvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      charStudioTargetZoom = Math.min(5.2, Math.max(1.9, charStudioTargetZoom + e.deltaY * 0.0022));
    }, { passive: false });
  }
}

function initStudioScene() {
  if (charStudioRenderer || !charStudioCanvas || typeof THREE === 'undefined') return;
  const renderer = new THREE.WebGLRenderer({ canvas: charStudioCanvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  }
  if ('toneMapping' in renderer && THREE.ACESFilmicToneMapping) {
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
  }
  charStudioRenderer = renderer;

  const sScene = new THREE.Scene();
  charStudioScene = sScene;

  const sCam = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
  sCam.position.set(0, 1.18, 3.55);
  sCam.lookAt(0, 0.92, 0);
  charStudioCamera = sCam;

  // 3-point soft studio lighting
  const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.95);
  sScene.add(hemi);
  const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.25);
  keyLight.position.set(2.8, 4.2, 3.6);
  sScene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.85);
  rimLight.position.set(-3.2, 2.6, -2.8);
  sScene.add(rimLight);
  const fillLight = new THREE.DirectionalLight(0xfde68a, 0.35);
  fillLight.position.set(-2.2, 1.2, 2.8);
  sScene.add(fillLight);

  // Pedestal turntable group
  const tt = new THREE.Group();
  sScene.add(tt);
  charStudioTurntable = tt;

  const baseGeo = new THREE.CylinderGeometry(0.95, 1.08, 0.16, 40);
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.18 });
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.y = -0.08;
  tt.add(baseMesh);

  const ringGeo = new THREE.CylinderGeometry(0.98, 0.98, 0.024, 48);
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.65,
    roughness: 0.32,
    metalness: 0.55
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.position.y = -0.012;
  tt.add(ringMesh);

  // Character rig built with exact same Smooth Blocky factory (dedicated cloned material!)
  const factory = (window.Priangan && window.Priangan.createPlayerCharacter) || (typeof createPlayerCharacter === 'function' ? createPlayerCharacter : null);
  if (factory) {
    const studioJacketMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.80, metalness: 0.02 });
    charStudioRig = factory(studioJacketMat);
    if (charStudioRig && charStudioRig.root) {
      if (charStudioRig.shadowDisc) charStudioRig.shadowDisc.visible = false;
      tt.add(charStudioRig.root);
    }
    if (charStudioDraft && typeof updateCharacterAppearance === 'function') {
      updateCharacterAppearance(charStudioRig, buildStudioRigPayload(charStudioDraft));
    }
  }

  resizeStudioViewport();
}

function resizeStudioViewport() {
  if (!charStudioRenderer || !charStudioCamera || !charStudioCanvas) return;
  const stage = charStudioCanvas.parentElement;
  if (!stage) return;
  const w = Math.max(200, stage.clientWidth || 640);
  const h = Math.max(200, stage.clientHeight || 480);
  charStudioRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  charStudioRenderer.setSize(w, h, false);
  charStudioCamera.aspect = w / h;
  charStudioCamera.updateProjectionMatrix();
}

function startStudioLoop() {
  if (charStudioRafId !== null) return;
  charStudioClockLast = performance.now();
  const tick = (now) => {
    if (!isCharStudioOpen) {
      charStudioRafId = null;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - charStudioClockLast) / 1000));
    charStudioClockLast = now;

    // Smooth camera yaw & zoom damping
    const lerp = 1 - Math.exp(-10 * dt);
    charStudioYaw += (charStudioTargetYaw - charStudioYaw) * lerp;
    charStudioZoom += (charStudioTargetZoom - charStudioZoom) * lerp;

    if (charStudioTurntable) charStudioTurntable.rotation.y = charStudioYaw;
    if (charStudioCamera) {
      const lookY = 0.88 + Math.max(0, (3.55 - charStudioZoom) * 0.24);
      charStudioCamera.position.set(0, lookY + 0.24, charStudioZoom);
      charStudioCamera.lookAt(0, lookY, 0);
    }

    // Subtle idle breathing animation
    if (charStudioRig && charStudioRig.torsoGroup) {
      const t = now * 0.0022;
      const breath = Math.sin(t) * 0.012;
      charStudioRig.torsoGroup.position.y = (charStudioRig.baseTorsoY || 0.34) + breath;
      if (charStudioRig.headGroup) charStudioRig.headGroup.rotation.y = Math.sin(t * 0.45) * 0.04;
      if (charStudioRig.leftArm) charStudioRig.leftArm.rotation.z = 0.04 + Math.sin(t) * 0.015;
      if (charStudioRig.rightArm) charStudioRig.rightArm.rotation.z = -0.04 - Math.sin(t) * 0.015;
    }

    if (charStudioRenderer && charStudioScene && charStudioCamera) {
      charStudioRenderer.render(charStudioScene, charStudioCamera);
    }
    charStudioRafId = requestAnimationFrame(tick);
  };
  charStudioRafId = requestAnimationFrame(tick);
}

function stopStudioLoop() {
  if (charStudioRafId !== null) {
    cancelAnimationFrame(charStudioRafId);
    charStudioRafId = null;
  }
}

function applyDraftToStudioRig() {
  if (!charStudioRig || !charStudioDraft) return;
  if (typeof updateCharacterAppearance === 'function') {
    updateCharacterAppearance(charStudioRig, buildStudioRigPayload(charStudioDraft));
  }
}

function renderStudioTargetDropdown() {
  const wrap = document.getElementById('cs-admin-target-wrap');
  const sel = document.getElementById('cs-admin-target-select');
  if (!wrap || !sel) return;
  wrap.classList.toggle('is-visible', Boolean(isAdmin));
  if (!isAdmin) return;
  sel.innerHTML = '';
  const selfOpt = document.createElement('option');
  selfOpt.value = myPlayerId;
  selfOpt.textContent = `${rpState.playerName || 'Saya'} (Diri Sendiri)`;
  sel.appendChild(selfOpt);
  onlinePlayersMap.forEach((pData, pid) => {
    if (!pid || pid === myPlayerId) return;
    const opt = document.createElement('option');
    opt.value = pid;
    opt.textContent = `${pData.name || 'Warga'} (${pData.job || 'Warga'})`;
    sel.appendChild(opt);
  });
  sel.value = [...sel.options].some((o) => o.value === charStudioTargetUid) ? charStudioTargetUid : myPlayerId;
}

function loadStudioTarget(uid) {
  const target = String(uid || myPlayerId || '');
  charStudioTargetUid = (isAdmin && target) ? target : myPlayerId;
  let source = rpState;
  let label = rpState.playerName || 'Karakter Anda';
  if (isAdmin && charStudioTargetUid && charStudioTargetUid !== myPlayerId) {
    const pData = onlinePlayersMap.get(charStudioTargetUid);
    if (pData) {
      source = pData;
      label = pData.name || 'Warga Online';
    }
  }
  const subEl = document.getElementById('cs-panel-sub');
  if (subEl) {
    subEl.textContent = (isAdmin && charStudioTargetUid !== myPlayerId)
      ? `Mode Admin Real-Time · Target: ${label}`
      : `Target: ${label} · Perubahan tampil langsung di panggung 3D.`;
  }
  charStudioInitialSnapshot = cloneStudioState(source);
  charStudioDraft = cloneStudioState(source);
  applyDraftToStudioRig();
  renderStudioUi();
}

function renderStudioUi() {
  if (!charStudioDraft) return;
  const app = charStudioDraft.appearance;
  const gender = app.gender === 'female' ? 'female' : 'male';
  const presetSet = (typeof FACE_PRESETS !== 'undefined' && FACE_PRESETS[gender]) || { eyeStyle: [], browStyle: [], mouthStyle: [], facialHair: [] };

  // Highlight tabs
  document.querySelectorAll('#cs-tabs .cs-tab-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.csTab === charStudioTab);
  });

  // Render sub-tabs
  const subEl = document.getElementById('cs-subtabs');
  let subDefs = [];
  if (charStudioTab === 'appearance') subDefs = [{ id: 'body', label: 'BODY' }, { id: 'hair', label: 'HAIR' }];
  else if (charStudioTab === 'outfits') subDefs = [{ id: 'tops', label: 'TOPS' }, { id: 'bottoms', label: 'BOTTOMS' }, { id: 'shoes', label: 'SHOES' }];
  else if (charStudioTab === 'accessories') subDefs = [{ id: 'glasses', label: 'GLASSES' }, { id: 'bags', label: 'BAGS' }, { id: 'hats', label: 'HATS' }];
  if (subEl) {
    if (subDefs.length && !subDefs.some((d) => d.id === charStudioSubTab)) charStudioSubTab = subDefs[0].id;
    subEl.innerHTML = subDefs.map((d) => (
      `<button type="button" class="cs-subtab-btn${charStudioSubTab === d.id ? ' is-active' : ''}" data-cs-subtab="${d.id}">${d.label}</button>`
    )).join('');
  }

  const bodyEl = document.getElementById('cs-body');
  if (!bodyEl) return;
  bodyEl.innerHTML = '';

  const addSection = (title, valueText = '') => {
    const sec = document.createElement('div');
    sec.className = 'cs-section';
    const head = document.createElement('div');
    head.className = 'cs-section-head';
    head.innerHTML = `<span>${title}</span>${valueText ? `<span class="cs-section-val">${valueText}</span>` : ''}`;
    sec.appendChild(head);
    bodyEl.appendChild(sec);
    return sec;
  };

  const applyGenderSwitch = (nextGender) => {
    if (charStudioDraft.appearance.gender === nextGender) return;
    // Reset eyeStyle, browStyle, mouthStyle ke 0 & facialHair ke 'none';
    // Pertahankan hairStyle, hairColor, skinTone, headShape, dan glasses!
    charStudioDraft.appearance = normalizeAppearance({
      ...charStudioDraft.appearance,
      gender: nextGender,
      eyeStyle: 0,
      browStyle: 0,
      mouthStyle: 0,
      facialHair: 'none',
      headwear: 'none'
    });
    applyDraftToStudioRig();
    renderStudioUi();
  };

  const appendGenderToggle = (sec) => {
    const row = document.createElement('div');
    row.className = 'cs-gender-row';
    [
      { id: 'male', label: 'Laki-Laki' },
      { id: 'female', label: 'Perempuan' }
    ].forEach((g) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cs-card' + (gender === g.id ? ' is-active' : '');
      btn.innerHTML = `<span class="cs-card-label">${g.label}</span>`;
      btn.addEventListener('click', () => applyGenderSwitch(g.id));
      row.appendChild(btn);
    });
    sec.appendChild(row);
  };

  const appendSwatches = (sec, items, activeVal, getVal, getHex, getLabel, onPick) => {
    const row = document.createElement('div');
    row.className = 'cs-swatch-row';
    items.forEach((it) => {
      const val = getVal(it);
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'cs-swatch' + (String(activeVal).toLowerCase() === String(val).toLowerCase() ? ' is-active' : '');
      sw.style.backgroundColor = getHex(it);
      sw.title = getLabel(it);
      sw.setAttribute('aria-label', getLabel(it));
      sw.addEventListener('click', () => {
        onPick(val);
        applyDraftToStudioRig();
        renderStudioUi();
      });
      row.appendChild(sw);
    });
    sec.appendChild(row);
  };

  if (charStudioTab === 'presets') {
    const gSec = addSection('Gender', gender === 'female' ? 'Perempuan' : 'Laki-Laki');
    appendGenderToggle(gSec);

    const presets = (typeof CHARACTER_PRESETS !== 'undefined' && Array.isArray(CHARACTER_PRESETS)) ? CHARACTER_PRESETS : [];
    const pSec = addSection('Starter Presets', `${presets.length} Gaya`);
    const grid = document.createElement('div');
    grid.className = 'cs-card-grid';
    presets.forEach((pr) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'cs-card';
      card.innerHTML = `
        <span class="cs-card-icon">${studioSvgIcon('preset', pr.id)}</span>
        <span class="cs-card-label">${pr.label}</span>
        <span class="cs-card-sub">${pr.desc || ''}</span>
        <span class="cs-preset-chips">
          <span class="cs-preset-dot" style="background:${pr.topColor || '#1e3a8a'}"></span>
          <span class="cs-preset-dot" style="background:${pr.bottomColor || '#18181b'}"></span>
          <span class="cs-preset-dot" style="background:${pr.shoeColor || '#1e293b'}"></span>
        </span>
      `;
      card.addEventListener('click', () => {
        charStudioDraft = cloneStudioState({
          appearance: { ...pr.appearance, headwear: 'none' },
          outfitId: pr.outfitId,
          bottomId: pr.bottomId,
          hatType: 'none',
          bagType: pr.bagType || 'none',
          topColor: pr.topColor,
          bottomColor: pr.bottomColor,
          shoeColor: pr.shoeColor
        });
        applyDraftToStudioRig();
        renderStudioUi();
      });
      grid.appendChild(card);
    });
    pSec.appendChild(grid);
    return;
  }

  if (charStudioTab === 'appearance' && charStudioSubTab === 'body') {
    const gSec = addSection('Gender', gender === 'female' ? 'Perempuan' : 'Laki-Laki');
    appendGenderToggle(gSec);

    const skins = typeof SKIN_TONES !== 'undefined' ? SKIN_TONES : [];
    const activeSkin = skins.find((s) => s.id === app.skinTone);
    const sSec = addSection('Warna Kulit', activeSkin ? activeSkin.label : app.skinTone);
    appendSwatches(sSec, skins, app.skinTone, (s) => s.id, (s) => s.hex, (s) => s.label, (v) => {
      charStudioDraft.appearance.skinTone = v;
    });

    const shapes = typeof HEAD_SHAPES !== 'undefined' ? HEAD_SHAPES : [];
    const activeShape = shapes.find((h) => h.id === app.headShape);
    const hSec = addSection('Bentuk Kepala', activeShape ? activeShape.label : app.headShape);
    const hGrid = document.createElement('div');
    hGrid.className = 'cs-card-grid cols-3';
    shapes.forEach((h) => {
      const c = document.createElement('button');
      c.type = 'button';
      c.className = 'cs-card' + (app.headShape === h.id ? ' is-active' : '');
      c.innerHTML = `<span class="cs-card-icon">${studioSvgIcon('head', h.id)}</span><span class="cs-card-label">${h.label}</span>`;
      c.addEventListener('click', () => {
        charStudioDraft.appearance.headShape = h.id;
        applyDraftToStudioRig();
        renderStudioUi();
      });
      hGrid.appendChild(c);
    });
    hSec.appendChild(hGrid);

    const eyeColors = typeof EYE_COLORS !== 'undefined' ? EYE_COLORS : [];
    const activeEyeCol = eyeColors.find((e) => e.id === app.eyeColor);
    const ecSec = addSection('Warna Mata', activeEyeCol ? activeEyeCol.label : app.eyeColor);
    appendSwatches(ecSec, eyeColors, app.eyeColor, (e) => e.id, (e) => e.hex, (e) => e.label, (v) => {
      charStudioDraft.appearance.eyeColor = v;
    });

    const eyeStyles = presetSet.eyeStyle || [];
    const activeEye = eyeStyles.find((e) => e.id === Number(app.eyeStyle));
    const eSec = addSection('Gaya Mata', activeEye ? activeEye.label : '');
    const eGrid = document.createElement('div');
    eGrid.className = 'cs-card-grid';
    eyeStyles.forEach((es) => {
      const c = document.createElement('button');
      c.type = 'button';
      c.className = 'cs-card' + (Number(app.eyeStyle) === es.id ? ' is-active' : '');
      c.innerHTML = `<span class="cs-card-icon">${studioSvgIcon('eye', es.id)}</span><span class="cs-card-label">${es.label}</span>`;
      c.addEventListener('click', () => {
        charStudioDraft.appearance.eyeStyle = es.id;
        applyDraftToStudioRig();
        renderStudioUi();
      });
      eGrid.appendChild(c);
    });
    eSec.appendChild(eGrid);

    const browStyles = presetSet.browStyle || [];
    const activeBrow = browStyles.find((b) => b.id === Number(app.browStyle));
    const bSec = addSection('Gaya Alis', activeBrow ? activeBrow.label : '');
    const bGrid = document.createElement('div');
    bGrid.className = 'cs-card-grid cols-3';
    browStyles.forEach((bs) => {
      const c = document.createElement('button');
      c.type = 'button';
      c.className = 'cs-card' + (Number(app.browStyle) === bs.id ? ' is-active' : '');
      c.innerHTML = `<span class="cs-card-icon">${studioSvgIcon('brow', bs.id)}</span><span class="cs-card-label">${bs.label}</span>`;
      c.addEventListener('click', () => {
        charStudioDraft.appearance.browStyle = bs.id;
        applyDraftToStudioRig();
        renderStudioUi();
      });
      bGrid.appendChild(c);
    });
    bSec.appendChild(bGrid);

    const mouthStyles = presetSet.mouthStyle || [];
    const activeMouth = mouthStyles.find((m) => m.id === Number(app.mouthStyle));
    const mSec = addSection('Gaya Mulut', activeMouth ? activeMouth.label : '');
    const mGrid = document.createElement('div');
    mGrid.className = 'cs-card-grid';
    mouthStyles.forEach((ms) => {
      const c = document.createElement('button');
      c.type = 'button';
      c.className = 'cs-card' + (Number(app.mouthStyle) === ms.id ? ' is-active' : '');
      c.innerHTML = `<span class="cs-card-icon">${studioSvgIcon('mouth', ms.id)}</span><span class="cs-card-label">${ms.label}</span>`;
      c.addEventListener('click', () => {
        charStudioDraft.appearance.mouthStyle = ms.id;
        applyDraftToStudioRig();
        renderStudioUi();
      });
      mGrid.appendChild(c);
    });
    mSec.appendChild(mGrid);

    // Facial hair disembunyikan total saat female
    if (gender === 'male') {
      const fhList = presetSet.facialHair || [];
      const activeFh = fhList.find((f) => f.id === app.facialHair);
      const fhSec = addSection('Kumis & Jenggot', activeFh ? activeFh.label : app.facialHair);
      const fhGrid = document.createElement('div');
      fhGrid.className = 'cs-card-grid';
      fhList.forEach((fh) => {
        const c = document.createElement('button');
        c.type = 'button';
        c.className = 'cs-card' + (app.facialHair === fh.id ? ' is-active' : '');
        c.innerHTML = `<span class="cs-card-icon">${studioSvgIcon('facialHair', fh.id)}</span><span class="cs-card-label">${fh.label}</span>`;
        c.addEventListener('click', () => {
          charStudioDraft.appearance.facialHair = fh.id;
          applyDraftToStudioRig();
          renderStudioUi();
        });
        fhGrid.appendChild(c);
      });
      fhSec.appendChild(fhGrid);
    }
    return;
  }

  if (charStudioTab === 'appearance' && charStudioSubTab === 'hair') {
    const hairCols = typeof HAIR_COLORS !== 'undefined' ? HAIR_COLORS : [];
    const activeHc = hairCols.find((h) => h.id === app.hairColor);
    const hcSec = addSection('Warna Rambut', activeHc ? activeHc.label : app.hairColor);
    appendSwatches(hcSec, hairCols, app.hairColor, (h) => h.id, (h) => h.hex, (h) => h.label, (v) => {
      charStudioDraft.appearance.hairColor = v;
    });

    const hairOpts = typeof HAIR_OPTIONS !== 'undefined' ? HAIR_OPTIONS : [];
    const activeHs = hairOpts.find((h) => h.id === app.hairStyle);
    const hsSec = addSection('Model Rambut Unisex (14 Pilihan)', activeHs ? activeHs.name : app.hairStyle);
    const hsGrid = document.createElement('div');
    hsGrid.className = 'cs-card-grid';
    hairOpts.forEach((h) => {
      const c = document.createElement('button');
      c.type = 'button';
      c.className = 'cs-card' + (app.hairStyle === h.id ? ' is-active' : '');
      c.innerHTML = `<span class="cs-card-icon">${studioSvgIcon('hair', h.id)}</span><span class="cs-card-label">${h.name}</span>`;
      c.addEventListener('click', () => {
        charStudioDraft.appearance.hairStyle = h.id;
        applyDraftToStudioRig();
        renderStudioUi();
      });
      hsGrid.appendChild(c);
    });
    hsSec.appendChild(hsGrid);
    return;
  }

  if (charStudioTab === 'outfits' && charStudioSubTab === 'tops') {
    const tops = typeof FASHION_TOPS !== 'undefined' ? FASHION_TOPS : [];
    const tSec = addSection('Model Atasan', charStudioDraft.outfitId);
    const tGrid = document.createElement('div');
    tGrid.className = 'cs-card-grid';
    tops.forEach((t) => {
      const c = document.createElement('button');
      c.type = 'button';
      c.className = 'cs-card' + (charStudioDraft.outfitId === t.id ? ' is-active' : '');
      c.innerHTML = `<span class="cs-card-icon">${studioSvgIcon('top', t.id)}</span><span class="cs-card-label">${t.name}</span>`;
      c.addEventListener('click', () => {
        charStudioDraft.outfitId = t.id;
        applyDraftToStudioRig();
        renderStudioUi();
      });
      tGrid.appendChild(c);
    });
    tSec.appendChild(tGrid);

    const topCols = typeof STUDIO_TOP_COLORS !== 'undefined' ? STUDIO_TOP_COLORS : [];
    const activeTc = topCols.find((x) => x.hex.toLowerCase() === charStudioDraft.topColor.toLowerCase());
    const tcSec = addSection('Warna Baju', activeTc ? activeTc.label : charStudioDraft.topColor);
    appendSwatches(tcSec, topCols, charStudioDraft.topColor, (x) => x.hex, (x) => x.hex, (x) => x.label, (v) => {
      charStudioDraft.topColor = v;
    });
    return;
  }

  if (charStudioTab === 'outfits' && charStudioSubTab === 'bottoms') {
    const bots = typeof FASHION_BOTTOMS !== 'undefined' ? FASHION_BOTTOMS : [];
    const bSec = addSection('Model Bawahan', charStudioDraft.bottomId);
    const bGrid = document.createElement('div');
    bGrid.className = 'cs-card-grid';
    bots.forEach((b) => {
      const c = document.createElement('button');
      c.type = 'button';
      c.className = 'cs-card' + (charStudioDraft.bottomId === b.id ? ' is-active' : '');
      c.innerHTML = `<span class="cs-card-icon">${studioSvgIcon('bottom', b.id)}</span><span class="cs-card-label">${b.name}</span>`;
      c.addEventListener('click', () => {
        charStudioDraft.bottomId = b.id;
        applyDraftToStudioRig();
        renderStudioUi();
      });
      bGrid.appendChild(c);
    });
    bSec.appendChild(bGrid);

    const botCols = typeof STUDIO_BOTTOM_COLORS !== 'undefined' ? STUDIO_BOTTOM_COLORS : [];
    const activeBc = botCols.find((x) => x.hex.toLowerCase() === charStudioDraft.bottomColor.toLowerCase());
    const bcSec = addSection('Warna Bawahan', activeBc ? activeBc.label : charStudioDraft.bottomColor);
    appendSwatches(bcSec, botCols, charStudioDraft.bottomColor, (x) => x.hex, (x) => x.hex, (x) => x.label, (v) => {
      charStudioDraft.bottomColor = v;
    });
    return;
  }

  if (charStudioTab === 'outfits' && charStudioSubTab === 'shoes') {
    const shoeCols = typeof SHOE_COLORS !== 'undefined' ? SHOE_COLORS : [];
    const activeSc = shoeCols.find((x) => x.hex.toLowerCase() === charStudioDraft.shoeColor.toLowerCase());
    const scSec = addSection('Warna Sepatu Sneakers', activeSc ? activeSc.label : charStudioDraft.shoeColor);
    appendSwatches(scSec, shoeCols, charStudioDraft.shoeColor, (x) => x.hex, (x) => x.hex, (x) => x.label, (v) => {
      charStudioDraft.shoeColor = v;
    });
    return;
  }

  if (charStudioTab === 'accessories' && charStudioSubTab === 'glasses') {
    const glList = typeof GLASSES_OPTIONS !== 'undefined' ? GLASSES_OPTIONS : [];
    const activeGl = glList.find((g) => g.id === app.glasses);
    const glSec = addSection('Kacamata Blocky', activeGl ? activeGl.name : app.glasses);
    const glGrid = document.createElement('div');
    glGrid.className = 'cs-card-grid';
    glList.forEach((g) => {
      const c = document.createElement('button');
      c.type = 'button';
      c.className = 'cs-card' + (app.glasses === g.id ? ' is-active' : '');
      c.innerHTML = `<span class="cs-card-icon">${studioSvgIcon('glasses', g.id)}</span><span class="cs-card-label">${g.name}</span>`;
      c.addEventListener('click', () => {
        charStudioDraft.appearance.glasses = g.id;
        applyDraftToStudioRig();
        renderStudioUi();
      });
      glGrid.appendChild(c);
    });
    glSec.appendChild(glGrid);
    return;
  }

  if (charStudioTab === 'accessories' && charStudioSubTab === 'bags') {
    const bags = typeof BAG_OPTIONS !== 'undefined' ? BAG_OPTIONS : [];
    const bgSec = addSection('Tas & Ransel', charStudioDraft.bagType);
    const bgGrid = document.createElement('div');
    bgGrid.className = 'cs-card-grid';
    bags.forEach((b) => {
      const c = document.createElement('button');
      c.type = 'button';
      c.className = 'cs-card' + (charStudioDraft.bagType === b.id ? ' is-active' : '');
      c.innerHTML = `<span class="cs-card-icon">${studioSvgIcon('bag', b.id)}</span><span class="cs-card-label">${b.name}</span>`;
      c.addEventListener('click', () => {
        charStudioDraft.bagType = b.id;
        applyDraftToStudioRig();
        renderStudioUi();
      });
      bgGrid.appendChild(c);
    });
    bgSec.appendChild(bgGrid);
    return;
  }

  if (charStudioTab === 'accessories' && charStudioSubTab === 'hats') {
    const hats = typeof FASHION_HATS !== 'undefined' ? FASHION_HATS : [];
    const htSec = addSection('Topi & Helm', charStudioDraft.hatType);
    const htGrid = document.createElement('div');
    htGrid.className = 'cs-card-grid';
    hats.forEach((h) => {
      const c = document.createElement('button');
      c.type = 'button';
      c.className = 'cs-card' + (charStudioDraft.hatType === h.id ? ' is-active' : '');
      c.innerHTML = `<span class="cs-card-icon">${studioSvgIcon('hat', h.id)}</span><span class="cs-card-label">${h.name}</span>`;
      c.addEventListener('click', () => {
        charStudioDraft.hatType = h.id;
        applyDraftToStudioRig();
        renderStudioUi();
      });
      htGrid.appendChild(c);
    });
    htSec.appendChild(htGrid);
  }
}

function confirmCharacterStudio() {
  if (!charStudioDraft) {
    closeCharacterStudio();
    return;
  }
  const payload = buildStudioRigPayload(charStudioDraft);
  if (isAdmin && charStudioTargetUid && charStudioTargetUid !== myPlayerId) {
    const fn = (window.Priangan && window.Priangan.adminApplyCharacterToPlayer) || (typeof adminApplyCharacterToPlayer === 'function' ? adminApplyCharacterToPlayer : null);
    if (fn && fn(charStudioTargetUid, payload)) {
      const pName = (onlinePlayersMap.get(charStudioTargetUid) || {}).name || 'Pemain';
      showToast(`Karakter ${pName} berhasil diperbarui real-time (Admin)!`);
    } else {
      showToast('Gagal menyimpan perubahan karakter pemain.', true);
    }
    closeCharacterStudio();
    return;
  }

  Object.assign(rpState, payload);
  if (player && typeof updateCharacterAppearance === 'function') {
    updateCharacterAppearance(player, rpState);
  }
  if (typeof saveRpState === 'function') saveRpState(true);
  if (typeof syncLocalPlayer === 'function') syncLocalPlayer(performance.now(), true);
  showToast('Penampilan karakter berhasil disimpan!');
  closeCharacterStudio();
}

function openCharacterStudio(opts = {}) {
  mountCharacterStudioDom();
  if (!charStudioEl) return;
  if (activeModal) closeModal();
  if (typeof closeHudMenuDrawer === 'function') closeHudMenuDrawer();
  if (typeof isPhoneOpen !== 'undefined' && isPhoneOpen) setPrianganPhoneOpen(false);
  if (typeof isWalkieOpen !== 'undefined' && isWalkieOpen) toggleWalkiePanel(false);
  if (document.pointerLockElement === canvas && document.exitPointerLock) {
    try { document.exitPointerLock(); } catch {}
  }
  for (const k in keys) keys[k] = false;
  if (typeof resetTouchInputs === 'function') resetTouchInputs();

  isCharStudioOpen = true;
  document.body.classList.add('has-active-modal');
  charStudioEl.classList.add('is-open');
  charStudioTab = opts.tab || 'presets';
  charStudioSubTab = opts.subTab || '';
  charStudioYaw = 0.22;
  charStudioTargetYaw = 0.22;
  charStudioZoom = 3.55;
  charStudioTargetZoom = 3.55;

  charStudioTargetUid = (isAdmin && opts.targetUid) ? opts.targetUid : myPlayerId;
  renderStudioTargetDropdown();
  loadStudioTarget(charStudioTargetUid);
  initStudioScene();
  resizeStudioViewport();
  applyDraftToStudioRig();

  if (!charStudioResizeBound) {
    charStudioResizeBound = () => { if (isCharStudioOpen) resizeStudioViewport(); };
    window.addEventListener('resize', charStudioResizeBound);
  }
  startStudioLoop();
}

function closeCharacterStudio() {
  if (!isCharStudioOpen) return;
  isCharStudioOpen = false;
  stopStudioLoop();
  charStudioDragging = false;
  charStudioActivePointers.clear();
  charStudioPinchDist = null;
  if (charStudioEl) charStudioEl.classList.remove('is-open');
  if (!activeModal) document.body.classList.remove('has-active-modal');
  if (pointerHintEl) pointerHintEl.classList.toggle('is-hidden', isMobileTouchMode || isPointerLocked || !hasEnteredGame || isChatOpen || Boolean(activeModal));
  if (crosshairEl) crosshairEl.classList.toggle('is-visible', !isMobileTouchMode && isPointerLocked && hasEnteredGame && !isChatOpen && !activeModal);
}

// =========================================================================
// 12. MENU PENGATURAN GRAFIS CEPAT (IKON GERIGI DI HUD — LOW / MED / HIGH)
// =========================================================================
let hudGraphicsBtnEl = null;
let hudGraphicsPopoverEl = null;
let isHudGraphicsOpen = false;

function syncHudGraphicsPopover() {
  const currentQ = QUALITY_PRESETS[gameSettings.quality] ? gameSettings.quality : 'medium';
  const labelMap = { low: 'LOW', medium: 'MED', high: 'HIGH' };
  const badge = document.getElementById('hud-gfx-badge');
  if (badge) badge.textContent = labelMap[currentQ] || 'MED';
  if (hudGraphicsPopoverEl) {
    hudGraphicsPopoverEl.querySelectorAll('[data-gfx-quality]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.gfxQuality === currentQ);
      btn.setAttribute('aria-pressed', String(btn.dataset.gfxQuality === currentQ));
    });
  }
}

function setHudGraphicsOpen(nextOpen) {
  isHudGraphicsOpen = Boolean(nextOpen);
  if (hudGraphicsPopoverEl) hudGraphicsPopoverEl.classList.toggle('is-open', isHudGraphicsOpen);
  if (hudGraphicsBtnEl) hudGraphicsBtnEl.setAttribute('aria-expanded', String(isHudGraphicsOpen));
}

function injectHudGraphicsButton() {
  if (document.getElementById('hud-graphics-btn')) {
    hudGraphicsBtnEl = document.getElementById('hud-graphics-btn');
    hudGraphicsPopoverEl = document.getElementById('hud-graphics-popover');
    syncHudGraphicsPopover();
    return;
  }
  const topRow = document.querySelector('.hud-top-left-row');
  if (!topRow) return;

  const wrap = document.createElement('div');
  wrap.className = 'hud-graphics-wrap';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'hud-graphics-btn';
  btn.className = 'hud-icon-pill-btn hud-graphics-btn';
  btn.title = 'Pengaturan Grafis (Low / Medium / High)';
  btn.setAttribute('aria-label', 'Pengaturan Grafis');
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg><span id="hud-gfx-badge">MED</span>';

  const pop = document.createElement('div');
  pop.id = 'hud-graphics-popover';
  pop.className = 'hud-graphics-popover';
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-label', 'Pilih Kualitas Grafis');
  pop.innerHTML = `
    <div class="gfx-pop-head">
      <div class="gfx-pop-title">Pengaturan Grafis</div>
      <button type="button" class="gfx-pop-close" id="gfx-pop-close" aria-label="Tutup">✕</button>
    </div>
    <div class="gfx-pop-list">
      <button type="button" class="gfx-opt-btn" data-gfx-quality="low">
        <span class="gfx-opt-name">Low</span>
        <span class="gfx-opt-meta">Pixel 1x · Blob Shadow · Kabut Dekat</span>
      </button>
      <button type="button" class="gfx-opt-btn" data-gfx-quality="medium">
        <span class="gfx-opt-name">Medium</span>
        <span class="gfx-opt-meta">Pixel 1.25x · Shadow 1024 · Jarak Sedang</span>
      </button>
      <button type="button" class="gfx-opt-btn" data-gfx-quality="high">
        <span class="gfx-opt-name">High</span>
        <span class="gfx-opt-meta">Pixel 1.5x · Shadow 2048 Soft · Jarak Penuh</span>
      </button>
    </div>
    <button type="button" class="gfx-pop-more" id="gfx-pop-more">Semua Pengaturan…</button>
  `;

  wrap.appendChild(btn);
  wrap.appendChild(pop);
  topRow.appendChild(wrap);
  hudGraphicsBtnEl = btn;
  hudGraphicsPopoverEl = pop;

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    setHudGraphicsOpen(!isHudGraphicsOpen);
  });
  pop.addEventListener('click', (e) => e.stopPropagation());
  pop.querySelector('#gfx-pop-close').addEventListener('click', () => setHudGraphicsOpen(false));
  pop.querySelector('#gfx-pop-more').addEventListener('click', () => {
    setHudGraphicsOpen(false);
    openModal('settings');
  });
  pop.querySelectorAll('[data-gfx-quality]').forEach((qBtn) => {
    qBtn.addEventListener('click', () => {
      const q = qBtn.dataset.gfxQuality;
      if (!QUALITY_PRESETS[q]) return;
      gameSettings.quality = q;
      applyGameSettings();
      const label = q === 'low' ? 'Low (Hemat Daya)' : (q === 'high' ? 'High (Detail Penuh)' : 'Medium (Seimbang)');
      showToast(`Grafis diubah ke ${label}.`);
    });
  });

  document.addEventListener('click', (e) => {
    if (isHudGraphicsOpen && !wrap.contains(e.target)) {
      setHudGraphicsOpen(false);
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && isHudGraphicsOpen) {
      setHudGraphicsOpen(false);
    }
  });

  syncHudGraphicsPopover();
}

Object.defineProperties(window.Priangan, {

  activeModal: { get: () => activeModal, set: (v) => { activeModal = v; }, configurable: true },
  keys: { get: () => keys, configurable: true },
  isMobileTouchMode: { get: () => isMobileTouchMode, configurable: true },
  isCharStudioOpen: { get: () => isCharStudioOpen, configurable: true }
});
Object.assign(window.Priangan, {
  initVoiceAndUi,
  updateRpHud,
  showToast,
  openModal,
  closeModal,
  openCharacterStudio,
  closeCharacterStudio,
  appendChatMessage,
  refreshPlayerListUI,
  renderPrianganPhoneBody,
  togglePrianganPhone,
  setPrianganPhoneOpen,
  toggleWalkiePanel,
  dismissNewbieGuide,
  closeResignConfirmModal,
  updateWalkieUI,
  setRadioChannel,
  toggleVoiceMic,
  playSfxChime,
  applyGameSettings,
  renderAdminPanel,
  renderOrgModal,
  renderBalaiKotaModal,
  renderHouseModal
});


// Ekspos fungsi UI & kontrol penting ke window & window.Priangan
Object.assign(window.Priangan, {
  mountPrianganUI,
  initUI: initVoiceAndUi
});
function mountDealerModalDom() {
  if (document.getElementById('dealer-modal')) return;
  const overlay = document.createElement('div');
  overlay.id = 'dealer-modal';
  overlay.className = 'dealer-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Dealer & Garasi Kendaraan');
  overlay.innerHTML = `
    <div class="dealer-panel">
      <div class="dealer-head">
        <div>
          <div class="dealer-title">Showroom Dealer &amp; Garasi Pribadi</div>
          <div class="dealer-subtitle" id="dealer-active-summary">Pilih kendaraan Smooth Blocky atau kelola garasi Anda</div>
        </div>
        <div class="dealer-head-right">
          <div class="dealer-cash-chip" id="dealer-cash-val">Rp 0</div>
          <button type="button" class="dealer-close-btn" id="dealer-close-btn" aria-label="Tutup Showroom">✕</button>
        </div>
      </div>
      <div class="dealer-garage-bar" id="dealer-garage-bar"></div>
      <div class="dealer-cat-tabs" id="dealer-category-tabs"></div>
      <div class="dealer-vehicle-grid" id="dealer-vehicle-grid"></div>
    </div>
  `;
  document.body.appendChild(overlay);

  const closeBtn = overlay.querySelector('#dealer-close-btn');
  if (closeBtn) closeBtn.addEventListener('click', () => closeModal());
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });
}

function mountFloatingAnnouncementBannerDom() {
  if (!annBannerEl) {
    annBannerEl = document.getElementById('ann-banner');
  }
  if (!annBannerEl || annBannerEl.dataset.popupReady === '1') return;
  annBannerEl.dataset.popupReady = '1';
  annBannerEl.innerHTML = `
    <div class="ann-popup-row">
      <div class="ann-popup-clickable" id="ann-popup-clickable" role="button" tabindex="0" title="Klik untuk membuka arsip Papan Pengumuman">
        <div class="ann-popup-icon" aria-hidden="true">📢</div>
        <div class="ann-popup-body">
          <div class="ann-popup-meta">
            <span class="ann-popup-badge">[PENGUMUMAN]</span>
            <span class="ann-popup-sender" id="ann-popup-sender">Oleh: Admin</span>
          </div>
          <div class="ann-title" id="ann-title"></div>
          <div class="ann-text" id="ann-text"></div>
          <div class="ann-popup-hint">Klik untuk membuka arsip Papan Pengumuman</div>
        </div>
      </div>
      <button type="button" class="ann-close-btn" id="ann-close-btn" aria-label="Tutup pengumuman" title="Tutup">✕</button>
    </div>
    <div class="ann-progress-bar" aria-hidden="true">
      <div class="ann-progress-fill" id="ann-progress-fill"></div>
    </div>
  `;

  annTitleEl = annBannerEl.querySelector('#ann-title');
  annTextEl = annBannerEl.querySelector('#ann-text');

  const closeBtn = annBannerEl.querySelector('#ann-close-btn');
  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      hideServerAnnouncement();
    });
  }

  const clickable = annBannerEl.querySelector('#ann-popup-clickable');
  if (clickable) {
    const openArchive = (e) => {
      e.stopPropagation();
      hideServerAnnouncement();
      openModal('noticeboard');
    };
    clickable.addEventListener('click', openArchive);
    clickable.addEventListener('keydown', (e) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        openArchive(e);
      }
    });
  }
}

function injectAnnouncementHudButtons() {
  const topRow = document.querySelector('.hud-top-left-row');
  if (!topRow) return;

  // Tombol kecil arsip Papan Pengumuman untuk semua warga
  if (!document.getElementById('hud-noticeboard-btn')) {
    const boardBtn = document.createElement('button');
    boardBtn.type = 'button';
    boardBtn.id = 'hud-noticeboard-btn';
    boardBtn.className = 'hud-icon-pill-btn hud-ann-btn';
    boardBtn.title = 'Arsip Papan Pengumuman Kota';
    boardBtn.setAttribute('aria-label', 'Buka Papan Pengumuman Kota');
    boardBtn.innerHTML = '<span aria-hidden="true">📋</span><span>Info</span>';
    boardBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (activeModal === 'noticeboard') closeModal();
      else openModal('noticeboard');
    });
    topRow.appendChild(boardBtn);
  }

  // Tombol ikon Megafon khusus Admin untuk langsung mengirim Pengumuman Baru
  if (!document.getElementById('hud-admin-megafon-btn')) {
    const megafonBtn = document.createElement('button');
    megafonBtn.type = 'button';
    megafonBtn.id = 'hud-admin-megafon-btn';
    megafonBtn.className = 'hud-icon-pill-btn hud-admin-megafon-btn' + (isAdmin ? ' is-admin' : '');
    megafonBtn.title = 'Kirim Pengumuman Resmi (Khusus Admin)';
    megafonBtn.setAttribute('aria-label', 'Kirim Pengumuman Resmi');
    megafonBtn.innerHTML = '<span aria-hidden="true">📢</span><span>Umumkan</span>';
    megafonBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!isAdmin) return;
      openModal('noticeboard', { focusComposer: true });
    });
    topRow.appendChild(megafonBtn);
  }
}

function mountAnnouncementFeedHeaderDom() {
  // Tidak digunakan lagi: diganti Pop-Up Banner & tombol HUD
}

let activeNoticeboardTab = 'archive';

function resetNoticeboardForm() {
  const titleEl = document.getElementById('nb-title-input');
  const bodyEl = document.getElementById('nb-body-input');
  const countEl = document.getElementById('nb-char-count');
  if (titleEl) titleEl.value = '';
  if (bodyEl) bodyEl.value = '';
  if (countEl) countEl.textContent = '0/500';
}

function setNoticeboardTab(tab) {
  const next = (tab === 'compose' && isAdmin) ? 'compose' : 'archive';
  activeNoticeboardTab = next;
  const tabArchiveBtn = document.getElementById('nb-tab-archive');
  const tabComposeBtn = document.getElementById('nb-tab-compose');
  const paneArchive = document.getElementById('nb-pane-archive');
  const paneCompose = document.getElementById('nb-pane-compose');
  if (tabArchiveBtn) tabArchiveBtn.classList.toggle('is-active', next === 'archive');
  if (tabComposeBtn) tabComposeBtn.classList.toggle('is-active', next === 'compose');
  if (paneArchive) paneArchive.classList.toggle('is-active', next === 'archive');
  if (paneCompose) paneCompose.classList.toggle('is-active', next === 'compose');
}

function setNoticeboardModalVisible(isVisible) {
  if (isVisible && !document.getElementById('noticeboard-modal')) {
    mountNoticeboardModalDom();
  }
  const el = document.getElementById('noticeboard-modal');
  const touchLayer = document.getElementById('touch-controls-layer');

  if (isVisible) {
    if (el) {
      el.classList.remove('hidden');
      el.classList.add('open', 'is-open');
      el.style.display = 'flex';
      el.style.pointerEvents = 'auto';
      el.style.zIndex = '2000';
      el.setAttribute('aria-hidden', 'false');
    }
    document.body.classList.add('has-noticeboard-open');
    if (touchLayer) {
      touchLayer.style.display = 'none';
      touchLayer.style.pointerEvents = 'none';
    }
  } else {
    if (el) {
      el.classList.remove('open', 'is-open');
      el.classList.add('hidden');
      el.style.display = 'none';
      el.style.pointerEvents = 'none';
      el.setAttribute('aria-hidden', 'true');
    }
    document.body.classList.remove('has-noticeboard-open');
    if (touchLayer) {
      touchLayer.style.display = '';
      touchLayer.style.pointerEvents = '';
    }
  }
}

function mountNoticeboardModalDom() {
  if (document.getElementById('noticeboard-modal')) return;
  const overlay = document.createElement('div');
  overlay.id = 'noticeboard-modal';
  overlay.className = 'modal-backdrop hidden';
  overlay.style.display = 'none';
  overlay.style.pointerEvents = 'none';
  overlay.style.zIndex = '2000';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.setAttribute('aria-label', 'Papan Pengumuman Kota Priangan Baru');
  overlay.innerHTML = `
    <div class="modal-card noticeboard-card">
      <div class="modal-head">
        <div>
          <h2 class="modal-title">📢 Papan Pengumuman Kota</h2>
          <div class="noticeboard-sub" id="nb-subtitle">Arsip 20 pengumuman resmi terbaru dari Admin</div>
        </div>
        <button type="button" class="modal-close" id="nb-close-btn" aria-label="Tutup Papan Pengumuman">✕</button>
      </div>
      <div class="noticeboard-tabs" id="nb-tabs" role="tablist">
        <button type="button" class="noticeboard-tab-btn is-active" id="nb-tab-archive" role="tab">📋 Arsip Pengumuman</button>
        <button type="button" class="noticeboard-tab-btn" id="nb-tab-compose" role="tab">➕ Buat Pengumuman</button>
      </div>
      <div class="noticeboard-pane is-active" id="nb-pane-archive" role="tabpanel">
        <div class="noticeboard-list" id="nb-list"></div>
      </div>
      <div class="noticeboard-pane" id="nb-pane-compose" role="tabpanel">
        <div class="noticeboard-composer" id="nb-composer">
          <div class="noticeboard-field">
            <div class="noticeboard-label-row">
              <label for="nb-title-input">Judul Pengumuman</label>
              <span class="noticeboard-char-count">Opsional</span>
            </div>
            <input type="text" class="noticeboard-input" id="nb-title-input" maxlength="80" placeholder="Contoh: Event Balap Malam / Pemeliharaan Kota..." />
          </div>
          <div class="noticeboard-field">
            <div class="noticeboard-label-row">
              <label for="nb-body-input">Isi Pengumuman</label>
              <span class="noticeboard-char-count" id="nb-char-count">0/500</span>
            </div>
            <textarea class="noticeboard-textarea" id="nb-body-input" maxlength="500" placeholder="Tulis pesan resmi yang akan tampil sebagai pop-up di layar seluruh warga online..."></textarea>
          </div>
          <div class="noticeboard-actions">
            <button type="button" class="noticeboard-reset-btn" id="nb-reset-btn">Bersihkan</button>
            <button type="button" class="noticeboard-publish-btn" id="nb-publish-btn">Publikasikan Pengumuman</button>
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  const closeBtn = overlay.querySelector('#nb-close-btn');
  if (closeBtn) closeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeModal();
  });
  overlay.addEventListener('pointerdown', (e) => {
    overlay._backdropDownTarget = e.target;
  });
  overlay.addEventListener('click', (e) => {
    const startedOnBackdrop = overlay._backdropDownTarget === undefined || overlay._backdropDownTarget === overlay;
    overlay._backdropDownTarget = null;
    if (e.target === overlay && startedOnBackdrop) closeModal();
  });
  const nbCard = overlay.querySelector('.noticeboard-card');
  if (nbCard) {
    ['pointerdown', 'touchstart', 'wheel'].forEach((ev) => {
      nbCard.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
    });
  }

  const tabArchiveBtn = overlay.querySelector('#nb-tab-archive');
  const tabComposeBtn = overlay.querySelector('#nb-tab-compose');
  if (tabArchiveBtn) tabArchiveBtn.addEventListener('click', () => setNoticeboardTab('archive'));
  if (tabComposeBtn) tabComposeBtn.addEventListener('click', () => setNoticeboardTab('compose'));

  const bodyInput = overlay.querySelector('#nb-body-input');
  const countEl = overlay.querySelector('#nb-char-count');
  if (bodyInput && countEl) {
    bodyInput.addEventListener('input', () => {
      countEl.textContent = `${bodyInput.value.length}/500`;
    });
  }

  const resetBtn = overlay.querySelector('#nb-reset-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      resetNoticeboardForm();
      if (bodyInput) bodyInput.focus();
    });
  }

  const publishBtn = overlay.querySelector('#nb-publish-btn');
  if (publishBtn) {
    publishBtn.addEventListener('click', async () => {
      if (!isAdmin) {
        showToast('Hanya Admin yang dapat membuat pengumuman.', true);
        return;
      }
      const titleEl = document.getElementById('nb-title-input');
      const bodyEl = document.getElementById('nb-body-input');
      const titleVal = titleEl ? titleEl.value.trim() : '';
      const bodyVal = bodyEl ? bodyEl.value.trim() : '';
      if (!bodyVal) {
        showToast('Isi pengumuman wajib diisi.', true);
        if (bodyEl) bodyEl.focus();
        return;
      }
      publishBtn.disabled = true;
      publishBtn.textContent = 'Mengirim...';
      try {
        const res = (window.Priangan && typeof window.Priangan.publishCityAnnouncement === 'function')
          ? await window.Priangan.publishCityAnnouncement({ title: titleVal, text: bodyVal })
          : { ok: false };
        if (res && res.ok) {
          resetNoticeboardForm();
          closeModal();
        }
      } finally {
        publishBtn.disabled = false;
        publishBtn.textContent = 'Publikasikan Pengumuman';
      }
    });
  }
}

function renderNoticeboardModal() {
  const tabsEl = document.getElementById('nb-tabs');
  const tabArchiveBtn = document.getElementById('nb-tab-archive');
  const subEl = document.getElementById('nb-subtitle');
  const listEl = document.getElementById('nb-list');
  const items = (window.Priangan && Array.isArray(window.Priangan.announcementsList))
    ? window.Priangan.announcementsList
    : [];

  if (tabsEl) {
    tabsEl.classList.toggle('is-visible', Boolean(isAdmin));
  }
  if (tabArchiveBtn) {
    tabArchiveBtn.textContent = `📋 Arsip Pengumuman (${items.length}/20)`;
  }
  if (subEl) {
    subEl.textContent = isAdmin
      ? 'Kelola arsip atau publikasikan pengumuman resmi ke seluruh warga'
      : `Arsip ${items.length} pengumuman resmi terbaru dari Admin`;
  }
  setNoticeboardTab(isAdmin ? activeNoticeboardTab : 'archive');

  if (!listEl) return;
  listEl.innerHTML = '';

  if (items.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'noticeboard-empty';
    empty.textContent = 'Belum ada pengumuman resmi dari Admin Kota saat ini.';
    listEl.appendChild(empty);
    return;
  }

  items.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'noticeboard-item';

    const head = document.createElement('div');
    head.className = 'noticeboard-item-head';

    const titleWrap = document.createElement('div');
    const badge = document.createElement('span');
    badge.className = 'ann-msg-badge';
    badge.textContent = '[PENGUMUMAN]';
    titleWrap.appendChild(badge);
    const titleSpan = document.createElement('span');
    titleSpan.className = 'noticeboard-item-title';
    titleSpan.textContent = item.title || 'Pengumuman Resmi Kota';
    titleWrap.appendChild(titleSpan);
    head.appendChild(titleWrap);

    if (isAdmin) {
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'noticeboard-del-btn';
      delBtn.textContent = 'Hapus';
      delBtn.addEventListener('click', async () => {
        if (!isAdmin) return;
        delBtn.disabled = true;
        try {
          if (window.Priangan && typeof window.Priangan.deleteCityAnnouncement === 'function') {
            await window.Priangan.deleteCityAnnouncement(item.id);
          }
        } finally {
          delBtn.disabled = false;
        }
      });
      head.appendChild(delBtn);
    }

    const body = document.createElement('div');
    body.className = 'noticeboard-item-body';
    body.textContent = item.text || '';

    const meta = document.createElement('div');
    meta.className = 'noticeboard-item-meta';
    const senderSpan = document.createElement('span');
    senderSpan.textContent = `Oleh: ${item.adminName || 'Admin'}`;
    const timeSpan = document.createElement('span');
    timeSpan.textContent = (window.Priangan && typeof window.Priangan.formatAnnouncementTime === 'function')
      ? window.Priangan.formatAnnouncementTime(item.createdAt, true)
      : '';
    meta.append(senderSpan, timeSpan);

    card.append(head, body, meta);
    listEl.appendChild(card);
  });
}

window.renderNoticeboardModal = renderNoticeboardModal;
window.clearAnnouncementFeedDom = clearAnnouncementFeedDom;

function mountDrivingHudDom() {
  if (!document.getElementById('driving-hud-panel')) {
    const hud = document.createElement('div');
    hud.id = 'driving-hud-panel';
    hud.className = 'driving-hud-panel';
    hud.setAttribute('aria-live', 'off');
    hud.innerHTML = `
      <div class="drv-hud-top">
        <div class="drv-speed-group">
          <span class="drv-speed-val" id="drv-speed-val">0</span>
          <span class="drv-speed-unit">KM/H</span>
        </div>
        <div class="drv-indicators">
          <span class="drv-ind" id="drv-ind-cam" title="Sudut Kamera [V]">DEKAT</span>
          <span class="drv-ind" id="drv-ind-light" title="Lampu Depan [L]">💡</span>
          <span class="drv-ind" id="drv-ind-brake" title="Rem [S]">REM</span>
          <span class="drv-ind" id="drv-ind-hand" title="Rem Tangan [Space]">P</span>
          <span class="drv-ind" id="drv-ind-lock" title="Kunci">🔓</span>
        </div>
      </div>
      <div class="drv-veh-name" id="drv-veh-name">Kendaraan</div>
      <div class="drv-key-hints">W/S Gas·Rem · A/D Belok · Space P · L Lampu · H Klakson · V Cam · F Turun</div>
    `;
    document.body.appendChild(hud);
  }

  if (!document.getElementById('mobile-driving-controls')) {
    const m = document.createElement('div');
    m.id = 'mobile-driving-controls';
    m.className = 'mobile-driving-controls';
    m.innerHTML = `
      <div class="mdrv-steer-pad">
        <button type="button" class="mdrv-btn mdrv-steer" id="mdrv-btn-left" aria-label="Belok Kiri">◀</button>
        <button type="button" class="mdrv-btn mdrv-steer" id="mdrv-btn-right" aria-label="Belok Kanan">▶</button>
      </div>
      <div class="mdrv-right-pad">
        <div class="mdrv-util-row">
          <button type="button" class="mdrv-btn mdrv-util" id="mdrv-btn-cam" aria-label="Ganti Kamera">🎥</button>
          <button type="button" class="mdrv-btn mdrv-util" id="mdrv-btn-horn" aria-label="Klakson">📣</button>
          <button type="button" class="mdrv-btn mdrv-util" id="mdrv-btn-light" aria-label="Lampu">💡</button>
          <button type="button" class="mdrv-btn mdrv-util is-exit" id="mdrv-btn-exit" aria-label="Turun">Turun</button>
        </div>
        <div class="mdrv-pedal-row">
          <button type="button" class="mdrv-btn mdrv-pedal-hand" id="mdrv-btn-hand" aria-label="Rem Tangan">P</button>
          <button type="button" class="mdrv-btn mdrv-pedal-brake" id="mdrv-btn-brake" aria-label="Rem Mundur">REM</button>
          <button type="button" class="mdrv-btn mdrv-pedal-gas" id="mdrv-btn-gas" aria-label="Gas">GAS</button>
        </div>
      </div>
    `;
    document.body.appendChild(m);

    const bindHold = (id, action) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      const setState = (on, e) => {
        if (e && e.preventDefault) e.preventDefault();
        btn.classList.toggle('is-pressed', on);
        if (typeof setDriveTouchControl === 'function') setDriveTouchControl(action, on);
      };
      btn.addEventListener('pointerdown', (e) => setState(true, e));
      btn.addEventListener('pointerup', (e) => setState(false, e));
      btn.addEventListener('pointercancel', (e) => setState(false, e));
      btn.addEventListener('pointerleave', (e) => setState(false, e));
    };
    bindHold('mdrv-btn-left', 'left');
    bindHold('mdrv-btn-right', 'right');
    bindHold('mdrv-btn-gas', 'gas');
    bindHold('mdrv-btn-brake', 'brake');
    bindHold('mdrv-btn-hand', 'handbrake');

    const camBtn = document.getElementById('mdrv-btn-cam');
    if (camBtn) camBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (typeof window.cycleDriveCameraMode === 'function') window.cycleDriveCameraMode();
    });
    const hornBtn = document.getElementById('mdrv-btn-horn');
    if (hornBtn) hornBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (typeof playVehicleHorn === 'function') playVehicleHorn();
    });
    const lightBtn = document.getElementById('mdrv-btn-light');
    if (lightBtn) lightBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (typeof toggleLocalHeadlights === 'function') toggleLocalHeadlights();
    });
    const exitBtn = document.getElementById('mdrv-btn-exit');
    if (exitBtn) exitBtn.addEventListener('click', (e) => {
      e.preventDefault();
      toggleScooterMount();
      updateTouchButtonLabels();
    });
  }
}

Object.assign(window, {
  mountPrianganUI,
  mountDealerModalDom,
  mountDrivingHudDom,
  openModal,
  closeModal,
  openCharacterStudio,
  closeCharacterStudio,
  showToast,
  updateRpHud,
  togglePrianganPhone,
  setPrianganPhoneOpen,
  toggleWalkiePanel,
  dismissNewbieGuide,
  closeResignConfirmModal,
  refreshPlayerListUI,
  renderAdminPanel,
  renderOrgModal,
  renderGpsModal,
  renderPublicInfoModal,
  renderSettingsModal,
  toggleChatVisibility,
  toggleHudVisibility,
  toggleTouchModeQuick: typeof toggleTouchModeQuick === 'function' ? toggleTouchModeQuick : undefined
});
