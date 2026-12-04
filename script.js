/* =====================================================
   PonselKu – script.js
   Edit data produk & nomor WhatsApp di bagian paling atas.
   ===================================================== */

// Ganti dengan nomor WhatsApp toko (format 62, tanpa + dan tanpa 0 di depan)
const NOMOR_WA = "6281234567890";

// Data produk. Tambah/ubah sesuai stok toko Anda.
const produk = [
  { id: 1, nama: "Nova X1 Pro",   merek: "Nova",   harga: 12990000, hargaCoret: 13990000, tag: "Diskon", spek: "8/256 GB · 6,7\" AMOLED · 5.000 mAh", gambar: "images/nova-x1-pro.svg",   minat: 95 },
  { id: 2, nama: "Nova Lite 5G",  merek: "Nova",   harga: 3499000,  hargaCoret: null,     tag: "Baru",   spek: "6/128 GB · 6,5\" IPS · 5.000 mAh",    gambar: "images/nova-lite-5g.svg",  minat: 80 },
  { id: 3, nama: "Arka S24",      merek: "Arka",   harga: 8750000,  hargaCoret: null,     tag: "Baru",   spek: "8/256 GB · 6,4\" AMOLED · 4.500 mAh", gambar: "images/arka-s24.svg",      minat: 90 },
  { id: 4, nama: "Arka Neo",      merek: "Arka",   harga: 2299000,  hargaCoret: 2599000,  tag: "Diskon", spek: "4/128 GB · 6,6\" IPS · 5.000 mAh",    gambar: "images/arka-neo.svg",      minat: 70 },
  { id: 5, nama: "Zenith Z Flip", merek: "Zenith", harga: 10499000, hargaCoret: null,     tag: "Baru",   spek: "8/256 GB · 6,7\" Lipat · 4.300 mAh",  gambar: "images/zenith-z-flip.svg", minat: 85 },
  { id: 6, nama: "Zenith A15",    merek: "Zenith", harga: 1799000,  hargaCoret: null,     tag: "",       spek: "4/64 GB · 6,5\" IPS · 5.000 mAh",     gambar: "images/zenith-a15.svg",    minat: 88 },
  { id: 7, nama: "Lumo Air",      merek: "Lumo",   harga: 5999000,  hargaCoret: 6499000,  tag: "Diskon", spek: "8/128 GB · 6,3\" AMOLED · 4.800 mAh", gambar: "images/lumo-air.svg",      minat: 75 },
  { id: 8, nama: "Lumo Play",     merek: "Lumo",   harga: 1499000,  hargaCoret: null,     tag: "",       spek: "3/32 GB · 6,5\" IPS · 5.000 mAh",     gambar: "images/lumo-play.svg",     minat: 65 },
];

/* ---------- Elemen ---------- */
const $ = (sel) => document.querySelector(sel);
const elGrid = $("#daftarProduk");
const elKosong = $("#kosong");
const elInfo = $("#infoHasil");
const elCari = $("#cari");
const elUrut = $("#urutkan");
const elMerek = $("#filterMerek");
const elDrawer = $("#drawer");
const elOverlay = $("#overlay");
const elIsi = $("#isiKeranjang");
const elTotal = $("#totalHarga");
const elJumlah = $("#jumlahKeranjang");
const elWA = $("#btnWA");
const elToast = $("#toast");

/* ---------- State ---------- */
let merekAktif = "Semua";
let keranjang = muatKeranjang(); // { idProduk: jumlah }

/* ---------- Util ---------- */
const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");

function muatKeranjang() {
  try {
    return JSON.parse(localStorage.getItem("ponselku-keranjang")) || {};
  } catch (e) {
    return {};
  }
}
function simpanKeranjang() {
  try {
    localStorage.setItem("ponselku-keranjang", JSON.stringify(keranjang));
  } catch (e) { /* abaikan jika penyimpanan diblokir */ }
}

let timerToast;
function tampilToast(pesan) {
  elToast.textContent = pesan;
  elToast.classList.add("is-show");
  clearTimeout(timerToast);
  timerToast = setTimeout(() => elToast.classList.remove("is-show"), 1800);
}

/* ---------- Filter merek ---------- */
function buatFilterMerek() {
  const daftar = ["Semua", ...new Set(produk.map((p) => p.merek))];
  elMerek.innerHTML = daftar
    .map((m) => `<button class="chip" type="button" data-merek="${m}" aria-pressed="${m === merekAktif}">${m}</button>`)
    .join("");
}
elMerek.addEventListener("click", (e) => {
  const tombol = e.target.closest(".chip");
  if (!tombol) return;
  merekAktif = tombol.dataset.merek;
  buatFilterMerek();
  tampilProduk();
});

/* ---------- Tampilkan produk ---------- */
function tampilProduk() {
  const kata = elCari.value.trim().toLowerCase();
  let hasil = produk.filter((p) =>
    (merekAktif === "Semua" || p.merek === merekAktif) &&
    (p.nama.toLowerCase().includes(kata) || p.merek.toLowerCase().includes(kata))
  );

  const urut = elUrut.value;
  if (urut === "murah") hasil.sort((a, b) => a.harga - b.harga);
  else if (urut === "mahal") hasil.sort((a, b) => b.harga - a.harga);
  else hasil.sort((a, b) => b.minat - a.minat);

  elGrid.innerHTML = hasil.map(kartu).join("");
  elKosong.hidden = hasil.length > 0;
  elInfo.textContent = hasil.length ? `Menampilkan ${hasil.length} ponsel` : "";
}

function kartu(p) {
  const badge = p.tag
    ? `<span class="badge ${p.tag === "Diskon" ? "badge--diskon" : ""}">${p.tag}</span>`
    : "";
  const coret = p.hargaCoret ? `<s>${rupiah(p.hargaCoret)}</s>` : "";
  return `
    <article class="card">
      <div class="card__img">
        <img src="${p.gambar}" alt="${p.nama}" loading="lazy" width="400" height="400">
        ${badge}
      </div>
      <div class="card__body">
        <span class="card__brand">${p.merek}</span>
        <h3 class="card__name">${p.nama}</h3>
        <p class="card__spec">${p.spek}</p>
        <div class="card__price"><strong>${rupiah(p.harga)}</strong>${coret}</div>
        <button class="btn btn--blue" type="button" data-tambah="${p.id}">Tambah ke keranjang</button>
      </div>
    </article>`;
}

elGrid.addEventListener("click", (e) => {
  const tombol = e.target.closest("[data-tambah]");
  if (!tombol) return;
  tambahKeKeranjang(Number(tombol.dataset.tambah));
});

elCari.addEventListener("input", tampilProduk);
elUrut.addEventListener("change", tampilProduk);

/* ---------- Keranjang ---------- */
function tambahKeKeranjang(id) {
  keranjang[id] = (keranjang[id] || 0) + 1;
  simpanKeranjang();
  tampilKeranjang();
  const p = produk.find((x) => x.id === id);
  tampilToast(`${p.nama} masuk keranjang`);
}

function ubahJumlah(id, selisih) {
  keranjang[id] = (keranjang[id] || 0) + selisih;
  if (keranjang[id] <= 0) delete keranjang[id];
  simpanKeranjang();
  tampilKeranjang();
}

function hapusItem(id) {
  delete keranjang[id];
  simpanKeranjang();
  tampilKeranjang();
}

function tampilKeranjang() {
  const ids = Object.keys(keranjang).map(Number);
  let total = 0;
  let jumlah = 0;
  const sesi = getSession();
  let pesan = encodeURIComponent(sesi ? `Halo PonselKu, saya ${sesi.nama} mau pesan:` : "Halo PonselKu, saya mau pesan:") + "%0A";

  if (ids.length === 0) {
    elIsi.innerHTML = `<p class="drawer__empty">Keranjang masih kosong.<br>Pilih ponsel dari katalog.</p>`;
  } else {
    elIsi.innerHTML = ids
      .map((id) => {
        const p = produk.find((x) => x.id === id);
        const qty = keranjang[id];
        total += p.harga * qty;
        jumlah += qty;
        pesan += encodeURIComponent(`- ${p.nama} x${qty} (${rupiah(p.harga * qty)})`) + "%0A";
        return `
          <div class="item">
            <img src="${p.gambar}" alt="${p.nama}">
            <div>
              <div class="item__name">${p.nama}</div>
              <div class="item__price">${rupiah(p.harga)}</div>
              <div class="item__row">
                <div class="qty">
                  <button type="button" data-kurang="${id}" aria-label="Kurangi jumlah ${p.nama}">&minus;</button>
                  <span>${qty}</span>
                  <button type="button" data-tambah-item="${id}" aria-label="Tambah jumlah ${p.nama}">+</button>
                </div>
                <button class="item__remove" type="button" data-hapus="${id}">Hapus</button>
              </div>
            </div>
          </div>`;
      })
      .join("");
    pesan += encodeURIComponent(`Total: ${rupiah(total)}`);
  }

  elTotal.textContent = rupiah(total);
  elJumlah.textContent = jumlah;
  elWA.href = `https://wa.me/${NOMOR_WA}?text=${pesan}`;
  elWA.classList.toggle("is-disabled", ids.length === 0);
  elWA.setAttribute("aria-disabled", ids.length === 0);
}

elIsi.addEventListener("click", (e) => {
  const kurang = e.target.closest("[data-kurang]");
  const tambah = e.target.closest("[data-tambah-item]");
  const hapus = e.target.closest("[data-hapus]");
  if (kurang) ubahJumlah(Number(kurang.dataset.kurang), -1);
  if (tambah) ubahJumlah(Number(tambah.dataset.tambahItem), 1);
  if (hapus) hapusItem(Number(hapus.dataset.hapus));
});

// Pemesanan wajib masuk dulu
elWA.addEventListener("click", (e) => {
  if (!getSession()) {
    e.preventDefault();
    tampilToast("Masuk dulu untuk mengirim pesanan");
    setTimeout(() => { location.href = "login.html?perlu=1"; }, 900);
  }
});

$("#kosongkan").addEventListener("click", () => {
  keranjang = {};
  simpanKeranjang();
  tampilKeranjang();
});

/* ---------- Buka / tutup keranjang ---------- */
function bukaKeranjang() {
  elOverlay.hidden = false;
  elDrawer.classList.add("is-open");
  elDrawer.setAttribute("aria-hidden", "false");
  $("#tutupKeranjang").focus();
}
function tutupKeranjang() {
  elOverlay.hidden = true;
  elDrawer.classList.remove("is-open");
  elDrawer.setAttribute("aria-hidden", "true");
  $("#btnKeranjang").focus();
}
$("#btnKeranjang").addEventListener("click", bukaKeranjang);
$("#tutupKeranjang").addEventListener("click", tutupKeranjang);
elOverlay.addEventListener("click", tutupKeranjang);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && elDrawer.classList.contains("is-open")) tutupKeranjang();
});

/* ---------- Mulai ---------- */
$("#tahun").textContent = new Date().getFullYear();
buatFilterMerek();
tampilProduk();
tampilKeranjang();
