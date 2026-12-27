# Audit Human Experience (HX) — wlmoi portfolio

Tanggal: 2026-12-24
Status: hasil audit menyeluruh terhadap pengalaman pengguna situs. Fokusnya: kenapa pengalaman terasa "hancur" dan ide-ide konkret untuk memperbaikinya, urut dari yang paling penting.

---

## 1. Diagnosis utama: kenapa HX-nya terasa rusak

Akar masalahnya bukan satu bug, melainkan **akumulasi fitur "keren" yang saling berebut perhatian**:

1. **Terlalu banyak sistem animasi yang berbeda-beda.** Saat ini ada: intro cutscene (curtain + slash + pulse sirkuit), sword blade full-screen, spiral entrance accordion, photo drop Pixar, scroll-scrub phone, masked reveal, keyboard 3D mengambang, orbit badge AI, starfield. Masing-masing punya gaya, timing, dan easing sendiri. Hasilnya: tidak ada satu pun yang terasa "signature", semuanya terasa ramai.
2. **Situs mengambil alih kendali dari pengguna.** Scroll lock (2 tempat), auto-scroll saat blade menyambar, dan section pinned 650vh membuat pengguna merasa "ditahan". Ini pelanggaran prinsip HX paling dasar: *the user owns the scroll*.
3. **Animasi menghalangi konten.** Beberapa animasi menutupi konten dulu baru menampilkannya. Kalau animasinya tidak terbaca jelas, kesan yang sampai adalah "kontennya lambat muncul", bukan "animasinya keren".
4. **Tidak ada hierarki visual yang tenang.** Glow, neon, skew, gradient, dan pattern dipakai di mana-mana sekaligus, jadi mata tidak tahu harus melihat ke mana.

Prinsip perbaikan: **konten dulu, animasi sebagai pemanis yang nyaris tak terasa.**

---

## 2. Temuan kritis (P0) — perbaiki dulu ini

| # | Temuan | Dampak | Ide perbaikan |
|---|--------|--------|----------------|
| P0-1 | **Scroll lock** di storyboard (dihapus) dan sword blade (`lockScroll`, 1500 ms) | Pengguna merasa scroll-nya "macet"; di trackpad/mobile terasa seperti lag | Hapus semua scroll lock. Blade tetap boleh menyambar, tapi tanpa menahan scroll. Kalau mau tetap dramatis: blade hanya visual, durasi dipangkas ke ~0.9 s |
| P0-2 | **Auto-scroll paksa** ke awal story saat blade aktif (`window.scrollTo` instan) | Posisi baca pengguna direbut; disorientasi total kalau dia sedang di tengah story | Hapus auto-scroll. Blade cukup bermain di tempat pengguna berada |
| P0-3 | **Section story pinned 650vh** (6 chapter + buffer) | Scroll terasa sangat panjang; di mobile melelahkan; rawan kesan "setengah-setengah" | Pangkas jadi ~350–400vh ATAU ganti model: chapter tidak di-pin, tapi tampil sebagai kartu biasa yang bergantian (sticky hanya untuk canvas 3D) |
| P0-4 | **Form kontak tersembunyi** di balik chip "Send a message" + composer "Message" | Hambatan 2 klik untuk aksi paling penting di situs | Tampilkan form langsung (tidak collapse), atau minimal buka otomatis saat section contact masuk viewport |
| P0-5 | **Animasi entrance menutupi konten** (storyboard blocks dihapus; spiral entrance masih ada) | Konten telat terbaca | Aturan baru: animasi hanya boleh memperindah elemen yang SUDAH terlihat, tidak boleh menutupi konten |

## 3. Temuan per section (P1)

### Intro (LogoIntro)
- Sudah lebih ringan, tapi masih ~2,6 detik sebelum situs bisa dipakai. **Ide:** pangkas ke 1,6–1,8 detik total, dan jangan pernah tampilkan lagi di sesi yang sama (sudah, via sessionStorage — pertahankan).
- Tambahkan: kalau `?intro=off` atau navigasi internal, skip total (sudah ada parameternya, bagus).

### Hero
- Canvas 3D + foto + dua CTA bersaing. **Ide:** satu titik fokus saja di above-the-fold: headline + satu CTA utama.
- Hero mengecil/memudar saat scroll: pastikan transisinya hanya opacity (transform scale pada layer WebGL itu mahal).

### Story ("Every build starts as a promise.")
- Sword blade: pengguna sudah minta ini dipertahankan. **Ide:** pertahankan sebagai satu-satunya efek "signature", tapi buat super cepat (≤0,9 s), tanpa lock, tanpa snap.
- Chapter text masuk dengan connector rotation/spring: bagus, tapi samakan easing-nya dengan easing global (lihat bagian design token).

### Background ("The depth behind the builds.")
- Sekarang statis — ini justru paling sehat. **Pertahankan.** Jangan tambah animasi lagi di sini.
- Accordion spiral entrance: nilai ulang — kalau masih terasa "putar-putar", ganti fade sederhana.

### Contact (WhatsApp phone)
- Ukuran phone: JANGAN diubah-ubah lagi (permintaan eksplisit).
- Scroll-scrub naik-turun: **ide mitigasi** — ganti jadi entrance sekali saja (naik lalu diam). Scrub dua arah membuat elemen terasa "tidak pernah selesai".
- Background blur saat phone naik: boleh dipertahankan kalau tetap toggle sekali (bukan scrub per frame).

### Recognition carousel
- Auto-advance 30 s tanpa indikasi ke pengguna: **ide:** tampilkan progress/titik posisi, dan pause saat hover/focus.

## 4. Mobile & performa (P1)

- Story pinned 650vh di layar kecil = scroll jempol yang sangat panjang. **Ide:** di mobile (<768px) nonaktifkan pin sepenuhnya, tampilkan chapter sebagai daftar kartu biasa (mode "flat" sudah ada untuk reduced-motion — jadikan default mobile).
- Terlalu banyak `box-shadow` besar dan `filter` masih tersebar. Audit berkala: satu elemen = satu shadow tipis.
- 3 scene 3D (Hero, Story, Exhibition) + starfield + keyboard: pastikan `frameloop="demand"` atau pause saat off-screen di semuanya (sebagian sudah via `visible`/`paused` — rapikan sisanya).
- Anggaran performa yang disarankan: total animasi bersamaan ≤ 3; durasi entrance ≤ 0,6 s; tidak ada `backdrop-filter` di atas elemen bergerak.

## 5. Aksesibilitas (P1)

- Semua animasi baru HARUS lolos `prefers-reduced-motion` (sudah ada polanya — jadikan checklist wajib).
- Scroll lock memblokir keyboard (PageDown/Space) selama aktif — alasan lain untuk menghapusnya.
- Focus outline sudah ada; pastikan composer phone ("Message" button) punya `:focus-visible` yang jelas.
- Kontras: teks abu `#8696a0` di bubble phone agak tipis di layar murah — naikkan satu tingkat.

## 6. Design token yang diusulkan (P2)

Supaya semua animasi terasa "satu produk":

```css
:root {
  --dur-fast: 160ms;   /* hover, press */
  --dur-med: 320ms;    /* entrance standar */
  --dur-slow: 560ms;   /* maksimum, hanya untuk momen signature */
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);  /* satu easing untuk semua */
}
```

Aturan main:
1. Maksimal SATU efek "signature" per halaman (saat ini: sword blade). Sisanya utilitarian.
2. Tidak ada animasi yang menutupi konten.
3. Tidak ada scroll lock, tidak ada auto-scroll.
4. Setiap animasi punya versi statis untuk reduced-motion.
5. Kalau ragu: hapus animasinya.

## 7. Roadmap yang disarankan

**Langkah 1 (langsung):** hapus scroll lock + auto-scroll blade; pangkas blade ke 0,9 s; form kontak tampil tanpa collapse; scrub phone jadi entrance sekali.
**Langkah 2:** pangkas/flatten story untuk mobile; samakan semua easing/durasi ke token di atas.
**Langkah 3:** audit kontras + fokus; pause carousel saat hover; tuning 3D agar pause saat off-screen menyeluruh.
**Langkah 4:** baru setelah semua tenang — kalau mau menambah efek lagi, satu per satu, dengan aturan di bagian 6.

---

*Catatan: perubahan yang sudah diterapkan menyertai audit ini — storyboard block wipe + scroll lock-nya dihapus, heading "The depth behind the builds." kembali statis penuh, ilustrasi tangan di contact dihapus, ukuran phone dikunci.*
