/* ==========================================================
   M-SHOP DIGITAL PRINT
   script.js

   >>> SATU-SATUNYA TEMPAT YANG PERLU ANDA UBAH <<<

   Cukup ubah nomor WhatsApp di bawah ini. Semua tombol
   WhatsApp di seluruh halaman akan otomatis mengikuti.
   ========================================================== */

const SITE_CONFIG = {
    // Format: kode negara tanpa "+" dan tanpa spasi.
    // Contoh nomor 0812-3456-7890  ->  "6281234567890"
    whatsappNumber: "628987324989",

    // Nama bisnis (dipakai di pesan WhatsApp)
    businessName: "M-Shop Digital Print"
};


/* ==========================================================
   1. HELPER WHATSAPP
   ========================================================== */

function buildWhatsAppURL(message) {
    const number = String(SITE_CONFIG.whatsappNumber).replace(/\D/g, "");
    const text = encodeURIComponent(message || "");
    return "https://wa.me/" + number + (text ? "?text=" + text : "");
}

function isPlaceholderNumber() {
    return /^62?0+$/.test(SITE_CONFIG.whatsappNumber);
}


/* ==========================================================
   2. PASANG WHATSAPP KE SEMUA ELEMEN [data-wa]
   ========================================================== */

function initWhatsAppLinks() {
    const links = document.querySelectorAll("[data-wa]");

    links.forEach(function (el) {
        const message = el.getAttribute("data-wa");

        el.setAttribute("href", buildWhatsAppURL(message));
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
    });

    // Peringatan ramah di console kalau nomor belum diubah
    if (isPlaceholderNumber() && links.length) {
        console.warn(
            "[M-Shop] Nomor WhatsApp masih placeholder. " +
            "Buka script.js dan ganti SITE_CONFIG.whatsappNumber dengan nomor asli, " +
            "contoh: \"6281234567890\"."
        );
    }
}


/* ==========================================================
   3. NAVBAR: SCROLL STATE + MOBILE MENU
   ========================================================== */

function initNavbar() {
    const navbar = document.getElementById("navbar");
    const toggle = document.getElementById("menuToggle");
    const menu = document.getElementById("navMenu");

    if (!navbar) return;

    // Efek shadow saat halaman di-scroll
    let ticking = false;

    function onScroll() {
        if (ticking) return;

        ticking = true;

        window.requestAnimationFrame(function () {
            navbar.classList.toggle("scrolled", window.scrollY > 8);
            ticking = false;
        });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();


    if (!toggle || !menu) return;

    function setMenu(open) {
        menu.classList.toggle("show", open);
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        toggle.setAttribute("aria-label", open ? "Tutup menu navigasi" : "Buka menu navigasi");
    }

    toggle.addEventListener("click", function () {
        setMenu(!menu.classList.contains("show"));
    });

    // Tutup menu saat link diklik
    menu.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
            setMenu(false);
        });
    });

    // Tutup menu dengan Escape
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && menu.classList.contains("show")) {
            setMenu(false);
            toggle.focus();
        }
    });

    // Tutup menu saat klik di luar area navbar
    document.addEventListener("click", function (event) {
        if (!menu.classList.contains("show")) return;
        if (navbar.contains(event.target)) return;

        setMenu(false);
    });

    // Reset saat layar dibesarkan
    window.addEventListener("resize", function () {
        if (window.innerWidth > 980) setMenu(false);
    });
}


/* ==========================================================
   4. SCROLL SPY — tandai menu yang sedang aktif
   ========================================================== */

function initScrollSpy() {
    const navLinks = Array.from(document.querySelectorAll(".nav-menu a"));
    if (!navLinks.length) return;

    const sections = navLinks
        .map(function (link) {
            const id = link.getAttribute("href");
            if (!id || id.charAt(0) !== "#") return null;

            const section = document.querySelector(id);
            return section ? { link: link, section: section } : null;
        })
        .filter(Boolean);

    if (!sections.length) return;

    function update() {
        const offset = 140;
        let activeIndex = 0;

        sections.forEach(function (item, index) {
            if (item.section.getBoundingClientRect().top - offset <= 0) {
                activeIndex = index;
            }
        });

        navLinks.forEach(function (link) {
            link.classList.remove("active");
            link.removeAttribute("aria-current");
        });

        const active = sections[activeIndex];
        if (active) {
            active.link.classList.add("active");
            active.link.setAttribute("aria-current", "page");
        }
    }

    let ticking = false;

    window.addEventListener("scroll", function () {
        if (ticking) return;

        ticking = true;
        window.requestAnimationFrame(function () {
            update();
            ticking = false;
        });
    }, { passive: true });

    update();
}


/* ==========================================================
   5. FILTER KATALOG
   ========================================================== */

function initCatalogFilter() {
    const buttons = Array.from(document.querySelectorAll(".filter-btn"));
    const cards = Array.from(document.querySelectorAll(".catalog-card"));
    const emptyNote = document.getElementById("filterEmpty");

    if (!buttons.length || !cards.length) return;

    function apply(category) {
        let visible = 0;

        cards.forEach(function (card) {
            const match = category === "all" || card.dataset.category === category;

            card.hidden = !match;

            if (match) visible++;
        });

        if (emptyNote) emptyNote.hidden = visible > 0;
    }

    buttons.forEach(function (button) {
        button.addEventListener("click", function () {
            buttons.forEach(function (btn) {
                btn.classList.remove("active");
                btn.removeAttribute("aria-pressed");
            });

            button.classList.add("active");
            button.setAttribute("aria-pressed", "true");

            apply(button.dataset.filter);
        });
    });

    // Set state awal
    const initial = buttons.find(function (b) { return b.classList.contains("active"); });
    if (initial) initial.setAttribute("aria-pressed", "true");
}


/* ==========================================================
   6. FORM KONTAK → WHATSAPP
   ========================================================== */

function initContactForm() {
    const form = document.getElementById("contactForm");
    if (!form) return;

    const status = document.getElementById("formStatus");

    const fields = {
        nama: form.querySelector("#nama"),
        whatsapp: form.querySelector("#whatsapp"),
        layanan: form.querySelector("#layanan"),
        pesan: form.querySelector("#pesan")
    };

    function setStatus(message, type) {
        if (!status) return;

        status.textContent = message || "";
        status.className = "form-status" + (type ? " " + type : "");
    }

    function markInvalid(field, invalid) {
        if (!field) return;
        field.classList.toggle("invalid", invalid);
        field.setAttribute("aria-invalid", invalid ? "true" : "false");
    }

    // Bersihkan tanda error saat user mulai mengetik
    Object.keys(fields).forEach(function (key) {
        const field = fields[key];
        if (!field) return;

        field.addEventListener("input", function () {
            markInvalid(field, false);
            setStatus("", "");
        });
    });

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const nama = (fields.nama.value || "").trim();
        const whatsapp = (fields.whatsapp.value || "").trim();
        const layanan = fields.layanan.value || "";
        const pesan = (fields.pesan.value || "").trim();

        let firstInvalid = null;

        const checks = [
            { field: fields.nama, invalid: nama.length < 2 },
            { field: fields.whatsapp, invalid: whatsapp.replace(/\D/g, "").length < 9 },
            { field: fields.layanan, invalid: layanan === "" },
            { field: fields.pesan, invalid: pesan.length < 5 }
        ];

        checks.forEach(function (check) {
            markInvalid(check.field, check.invalid);
            if (check.invalid && !firstInvalid) firstInvalid = check.field;
        });

        if (firstInvalid) {
            setStatus("Mohon lengkapi data yang ditandai sebelum mengirim.", "error");
            firstInvalid.focus();
            return;
        }

        const lines = [
            "Halo " + SITE_CONFIG.businessName + ",",
            "",
            "Saya ingin konsultasi pemesanan.",
            "",
            "Nama      : " + nama,
            "WhatsApp  : " + whatsapp,
            "Layanan   : " + layanan,
            "Keterangan: " + pesan,
            "",
            "Mohon informasi harga dan estimasi pengerjaannya. Terima kasih."
        ];

        const url = buildWhatsAppURL(lines.join("\n"));

        setStatus("Membuka WhatsApp…", "success");

        const opened = window.open(url, "_blank", "noopener,noreferrer");

        if (!opened) {
            setStatus(
                "Popup diblokir browser. Silakan izinkan popup, atau hubungi kami lewat tombol WhatsApp di samping.",
                "error"
            );
            return;
        }

        setStatus("WhatsApp dibuka di tab baru. Lanjutkan percakapan di sana.", "success");
        form.reset();
    });
}


/* ==========================================================
   7. SCROLL REVEAL
   ========================================================== */

function initReveal() {
    const targets = document.querySelectorAll(
        ".feature-card, .catalog-card, .social-card, .process-step, " +
        ".about-points li, .vision-card, .contact-card, .chip-list li, " +
        ".section-head, .inline-cta, .location-card, .about-visual, .vision-image"
    );

    if (!targets.length) return;

    // Kalau browser tidak mendukung, tampilkan semua
    if (!("IntersectionObserver" in window)) {
        targets.forEach(function (el) { el.classList.add("is-visible"); });
        return;
    }

    // Beri kelas dasar
    targets.forEach(function (el) {
        el.classList.add("reveal");
    });

    // Stagger untuk elemen dalam grid yang sama
    document.querySelectorAll(".feature-grid, .catalog-grid, .social-grid, .process-grid").forEach(function (grid) {
        Array.from(grid.children).forEach(function (child, index) {
            child.classList.add("reveal-delay-" + Math.min(index + 1, 5));
        });
    });

    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;

            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
        });
    }, {
        threshold: 0.08,
        rootMargin: "0px 0px -40px 0px"
    });

    targets.forEach(function (el) {
        observer.observe(el);
    });
}


/* ==========================================================
   8. TAHUN FOOTER OTOMATIS
   ========================================================== */

function initYear() {
    const yearEl = document.getElementById("year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}


/* ==========================================================
   9. INIT
   ========================================================== */

document.addEventListener("DOMContentLoaded", function () {
    initWhatsAppLinks();
    initNavbar();
    initScrollSpy();
    initCatalogFilter();
    initContactForm();
    initReveal();
    initYear();
});
