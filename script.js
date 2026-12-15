// SuaraKita - JavaScript, DOM, Event Handling, jQuery, dan AJAX

const STORAGE_KEY = "suarakita_feedback";
let feedbackData = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

const feedbackForm = document.getElementById("feedbackForm");
const feedbackList = document.getElementById("feedbackList");
const totalFeedback = document.getElementById("totalFeedback");
const formAlert = document.getElementById("formAlert");
const pesanInput = document.getElementById("pesan");

// Menampilkan daftar masukan menggunakan DOM.
function renderFeedback() {
  // jQuery .remove() membersihkan kartu lama sebelum daftar dirender ulang.
  $(".feedback-item, .empty-state").remove();
  feedbackList.innerHTML = "";
  totalFeedback.textContent = feedbackData.length;

  if (feedbackData.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.innerHTML = `
      <div class="empty-icon">✉</div>
      <h3>Belum ada masukan</h3>
      <p>Masukan yang kamu kirim akan muncul di bagian ini.</p>
    `;
    feedbackList.appendChild(empty);
    return;
  }

  for (let i = 0; i < feedbackData.length; i++) {
    const item = feedbackData[i];
    const article = document.createElement("article");
    article.className = "feedback-item";
    article.dataset.id = item.id;

    // textContent digunakan untuk menampilkan input sebagai teks, bukan HTML.
    const top = document.createElement("div");
    top.className = "feedback-top";

    const person = document.createElement("span");
    person.className = "feedback-person";
    person.textContent = item.nama;

    const date = document.createElement("span");
    date.className = "feedback-date";
    date.textContent = item.tanggal;

    top.append(person, date);

    const category = document.createElement("span");
    category.className = "feedback-badge";
    category.textContent = item.kategori;

    const rating = document.createElement("div");
    rating.className = "feedback-rating";
    rating.textContent =
      "★".repeat(Number(item.rating)) + "☆".repeat(5 - Number(item.rating));

    const message = document.createElement("p");
    message.className = "feedback-message";
    message.textContent = item.pesan;

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.dataset.id = item.id;
    deleteButton.textContent = "Hapus masukan";

    article.append(top, category, rating, message, deleteButton);
    feedbackList.appendChild(article);
  }

  // Efek jQuery pada daftar yang baru ditampilkan.
  $(".feedback-item").hide().fadeIn(250);
}

// Menyimpan array ke localStorage.
function saveFeedback() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(feedbackData));
}

// Menampilkan notifikasi menggunakan jQuery.
function showAlert(message, type) {
  $("#formAlert")
    .removeClass("success error")
    .addClass(type)
    .text(message)
    .stop(true, true)
    .fadeIn(200);

  if (type === "success") {
    setTimeout(() => $("#formAlert").fadeOut(300), 3500);
  }
}

// Menghapus pesan error pada setiap kolom.
function clearErrors() {
  document.querySelectorAll(".field-error").forEach((element) => {
    element.textContent = "";
  });
}

// Validasi formulir.
function validateForm(data) {
  let isValid = true;
  clearErrors();

  if (data.nama.trim() === "") {
    document.getElementById("namaError").textContent = "Nama wajib diisi.";
    isValid = false;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(data.email)) {
    document.getElementById("emailError").textContent =
      "Masukkan alamat email yang valid.";
    isValid = false;
  }

  // Nomor telepon Indonesia: 10-15 digit, diawali 0 atau 62.
  const phoneDigits = data.telepon.replace(/\D/g, "");
  const phoneCharactersValid = /^\+?[0-9\s()-]+$/.test(data.telepon);
  const phonePrefixValid =
    phoneDigits.startsWith("0") || phoneDigits.startsWith("62");
  if (
    !phoneCharactersValid ||
    phoneDigits.length < 10 ||
    phoneDigits.length > 15 ||
    !phonePrefixValid
  ) {
    document.getElementById("teleponError").textContent =
      "Masukkan nomor telepon Indonesia yang valid (10–15 digit, diawali 0 atau 62).";
    isValid = false;
  }

  if (data.kategori === "") {
    document.getElementById("kategoriError").textContent =
      "Silakan pilih kategori.";
    isValid = false;
  }

  if (data.rating === "") {
    document.getElementById("ratingError").textContent =
      "Silakan pilih penilaian.";
    isValid = false;
  }

  if (data.pesan.trim().length < 10) {
    document.getElementById("pesanError").textContent =
      "Masukan minimal terdiri dari 10 karakter.";
    isValid = false;
  }

  return isValid;
}

// Event submit menggunakan JavaScript addEventListener.
feedbackForm.addEventListener("submit", function (event) {
  event.preventDefault();

  // jQuery .val() digunakan untuk mengambil nilai input.
  const newFeedback = {
    id: Date.now().toString(),
    nama: $("#nama").val().trim(),
    email: $("#email").val().trim(),
    telepon: $("#telepon").val().trim(),
    kategori: $("#kategori").val(),
    rating: $("#rating").val(),
    pesan: $("#pesan").val().trim(),
    tanggal: new Date().toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
  };

  if (!validateForm(newFeedback)) {
    showAlert(
      "Periksa kembali formulir. Masih ada data yang belum sesuai.",
      "error",
    );
    return;
  }

  feedbackData.push(newFeedback);
  saveFeedback();
  renderFeedback();
  feedbackForm.reset();
  $("#charCount").text("0/500");
  clearErrors();
  showAlert(
    "Terima kasih! Masukan berhasil disimpan pada browser ini.",
    "success",
  );

  // DOM scroll agar pengguna melihat hasil yang baru ditambahkan.
  document.getElementById("daftar").scrollIntoView({ behavior: "smooth" });
});

// Event delegation jQuery .on() untuk tombol hapus yang dibuat dinamis.
$("#feedbackList").on("click", ".delete-button", function () {
  const selectedId = String($(this).data("id"));
  const confirmed = window.confirm(
    "Apakah kamu yakin ingin menghapus masukan ini?",
  );

  if (!confirmed) return;

  feedbackData = feedbackData.filter((item) => item.id !== selectedId);
  saveFeedback();
  renderFeedback();
  showAlert("Masukan berhasil dihapus.", "success");
});

// Dua jenis event jQuery: focus dan blur.
$("#nama, #email, #telepon, #pesan").on("focus", function () {
  $(this).closest(".form-field").find("label").css("color", "#1d4ed8");
});

$("#nama, #email, #telepon, #pesan").on("blur", function () {
  $(this).closest(".form-field").find("label").css("color", "#0f172a");
});

// Event input untuk penghitung karakter.
pesanInput.addEventListener("input", function () {
  $("#charCount").text(`${this.value.length}/500`);
});

// Event click jQuery pada tombol navigasi mobile.
$("#menuToggle").click(function () {
  const isOpen = $("#mainNav").toggleClass("open").hasClass("open");
  $(this).attr("aria-expanded", isOpen);
});

// Menutup menu mobile setelah tautan navigasi dipilih.
$(".nav-link").click(function () {
  $("#mainNav").removeClass("open");
  $("#menuToggle").attr("aria-expanded", "false");
});

// AJAX jQuery untuk mengambil data kategori dari file JSON.
function loadCategoryInfo() {
  $.ajax({
    url: "data/kategori.json",
    method: "GET",
    dataType: "json",
    success: function (categories) {
      const container = $("#categoryInfo");
      container.empty();

      categories.forEach(function (category) {
        const card = $("<article>").addClass("guide-card");
        if (category.gambar) {
          $("<img>")
            .addClass("guide-image")
            .attr({
              src: category.gambar,
              alt: "Ilustrasi " + category.nama.toLowerCase(),
              width: 640,
              height: 360,
              loading: "lazy",
            })
            .appendTo(card);
        }
        $("<h3>").text(category.nama).appendTo(card);
        $("<p>").text(category.deskripsi).appendTo(card);
        container.append(card);
      });
    },
    error: function () {
      $("#categoryInfo").html(
        '<p class="error-message">Informasi kategori belum dapat dimuat. Pastikan website dijalankan melalui Live Server.</p>',
      );
    },
  });
}

// Inisialisasi halaman.
$(document).ready(function () {
  renderFeedback();
  loadCategoryInfo();
});
