/* =====================================================
   PonselKu – auth.js
   Login & daftar versi contoh (tanpa server).
   Akun disimpan di localStorage browser. Untuk toko sungguhan,
   ganti dengan backend (database + sesi server).
   Dipakai di index.html (tombol akun) dan login.html (formulir).
   ===================================================== */

const KUNCI_USER = "ponselku-users";
const KUNCI_SESI = "ponselku-session";

/* ---------- Penyimpanan ---------- */
function bacaJSON(kunci, awal) {
  try {
    const nilai = JSON.parse(localStorage.getItem(kunci));
    return nilai === null ? awal : nilai;
  } catch (e) {
    return awal;
  }
}
function tulisJSON(kunci, nilai) {
  try {
    localStorage.setItem(kunci, JSON.stringify(nilai));
    return true;
  } catch (e) {
    return false;
  }
}

function getSession() {
  return bacaJSON(KUNCI_SESI, null);
}
function keluarAkun() {
  try { localStorage.removeItem(KUNCI_SESI); } catch (e) { /* abaikan */ }
  location.reload();
}

/* Kata sandi tidak disimpan polos, tetapi di-hash (SHA-256). */
async function buatHash(teks, garam) {
  const isi = garam + ":" + teks;
  try {
    if (window.crypto && crypto.subtle) {
      const data = new TextEncoder().encode(isi);
      const buf = await crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
    }
  } catch (e) { /* lanjut ke cadangan */ }
  return "b64:" + btoa(unescape(encodeURIComponent(isi)));
}

/* ---------- Tombol akun di header toko ---------- */
function tampilAkunHeader() {
  const wadah = document.getElementById("akun");
  if (!wadah) return;
  const sesi = getSession();
  if (sesi) {
    wadah.innerHTML =
      `<span class="akun__nama">Halo, ${escapeHTML(sesi.nama.split(" ")[0])}</span>` +
      `<button class="akun__keluar" id="btnKeluar" type="button">Keluar</button>`;
    document.getElementById("btnKeluar").addEventListener("click", keluarAkun);
  } else {
    wadah.innerHTML = `<a class="akun__masuk" href="login.html">Masuk</a>`;
  }
}
function escapeHTML(teks) {
  return teks.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
tampilAkunHeader();

/* =====================================================
   Halaman login.html
   ===================================================== */
const formMasuk = document.getElementById("formMasuk");
const formDaftar = document.getElementById("formDaftar");

if (formMasuk && formDaftar) {
  const tabMasuk = document.getElementById("tabMasuk");
  const tabDaftar = document.getElementById("tabDaftar");
  const emailValid = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

  // Sudah masuk? langsung ke toko.
  if (getSession()) location.replace("index.html");

  /* ----- Pindah tab ----- */
  function bukaTab(nama) {
    const masuk = nama === "masuk";
    tabMasuk.setAttribute("aria-selected", masuk);
    tabDaftar.setAttribute("aria-selected", !masuk);
    formMasuk.hidden = !masuk;
    formDaftar.hidden = masuk;
    bersihkanGalat();
    (masuk ? formMasuk : formDaftar).querySelector("input").focus();
  }
  tabMasuk.addEventListener("click", () => bukaTab("masuk"));
  tabDaftar.addEventListener("click", () => bukaTab("daftar"));
  document.querySelectorAll("[data-ke]").forEach((el) =>
    el.addEventListener("click", () => bukaTab(el.dataset.ke))
  );
  if (location.hash === "#daftar") bukaTab("daftar");
  if (new URLSearchParams(location.search).get("perlu")) {
    document.getElementById("infoPerlu").hidden = false;
  }

  /* ----- Tampilkan kata sandi ----- */
  document.querySelectorAll("[data-tampil]").forEach((cek) =>
    cek.addEventListener("change", () => {
      cek.dataset.tampil.split(",").forEach((id) => {
        document.getElementById(id).type = cek.checked ? "text" : "password";
      });
    })
  );

  /* ----- Pesan galat ----- */
  function galatField(input, pesan) {
    const el = document.getElementById(input.id + "Err");
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", el.id);
    el.textContent = pesan;
    el.hidden = false;
  }
  function bersihkanGalat() {
    document.querySelectorAll(".field__error").forEach((el) => (el.hidden = true));
    document.querySelectorAll("input[aria-invalid]").forEach((i) => i.removeAttribute("aria-invalid"));
    document.querySelectorAll(".notice--error").forEach((el) => (el.hidden = true));
  }
  function galatForm(id, pesan) {
    const el = document.getElementById(id);
    el.textContent = pesan;
    el.hidden = false;
  }

  /* ----- Masuk ----- */
  formMasuk.addEventListener("submit", async (e) => {
    e.preventDefault();
    bersihkanGalat();
    const email = formMasuk.email;
    const sandi = formMasuk.sandi;
    const alamat = email.value.trim().toLowerCase();

    let pertama = null;
    if (!alamat) { galatField(email, "Email wajib diisi."); pertama = pertama || email; }
    else if (!emailValid(alamat)) { galatField(email, "Format email belum benar. Contoh: nama@email.com"); pertama = pertama || email; }
    if (!sandi.value) { galatField(sandi, "Kata sandi wajib diisi."); pertama = pertama || sandi; }
    if (pertama) return pertama.focus();

    const users = bacaJSON(KUNCI_USER, []);
    const user = users.find((u) => u.email === alamat);
    const hash = await buatHash(sandi.value, alamat);
    if (!user || user.hash !== hash) {
      return galatForm("galatMasuk", "Email atau kata sandi salah. Periksa lagi, atau daftar jika belum punya akun.");
    }
    tulisJSON(KUNCI_SESI, { nama: user.nama, email: user.email });
    location.href = "index.html";
  });

  /* ----- Daftar ----- */
  formDaftar.addEventListener("submit", async (e) => {
    e.preventDefault();
    bersihkanGalat();
    const { nama, email, sandi, sandi2 } = formDaftar;
    const alamat = email.value.trim().toLowerCase();
    const namaBersih = nama.value.trim().replace(/\s+/g, " ");

    let pertama = null;
    const tandai = (input, pesan) => { galatField(input, pesan); pertama = pertama || input; };

    if (namaBersih.length < 2) tandai(nama, "Nama wajib diisi, minimal 2 huruf.");
    if (!alamat) tandai(email, "Email wajib diisi.");
    else if (!emailValid(alamat)) tandai(email, "Format email belum benar. Contoh: nama@email.com");
    if (sandi.value.length < 6) tandai(sandi, "Kata sandi minimal 6 karakter.");
    if (sandi2.value !== sandi.value) tandai(sandi2, "Kata sandi tidak sama. Ketik ulang dengan sama persis.");
    if (pertama) return pertama.focus();

    const users = bacaJSON(KUNCI_USER, []);
    if (users.some((u) => u.email === alamat)) {
      galatField(email, "Email ini sudah terdaftar. Silakan masuk.");
      return email.focus();
    }

    const hash = await buatHash(sandi.value, alamat);
    users.push({ nama: namaBersih, email: alamat, hash });
    if (!tulisJSON(KUNCI_USER, users) || !tulisJSON(KUNCI_SESI, { nama: namaBersih, email: alamat })) {
      return galatForm("galatDaftar", "Akun tidak bisa disimpan. Pastikan browser mengizinkan penyimpanan data.");
    }
    document.getElementById("suksesDaftar").hidden = false;
    formDaftar.querySelector("button[type=submit]").disabled = true;
    setTimeout(() => (location.href = "index.html"), 900);
  });

  // Hapus tanda galat saat pengguna mulai mengetik ulang
  document.querySelectorAll(".field input").forEach((input) =>
    input.addEventListener("input", () => {
      input.removeAttribute("aria-invalid");
      const err = document.getElementById(input.id + "Err");
      if (err) err.hidden = true;
    })
  );
}
