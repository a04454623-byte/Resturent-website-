/* =========================================
   Saffron & Ember – main script
   ========================================= */

// ----- 1. Menu data (edit this array to change the menu) -----
const menuItems = [
  { name: "Charcoal Seekh Kebab", price: 1450, category: "starters", desc: "Minced lamb, green chilli and fresh herbs, grilled over charcoal.", img: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=600&q=70" },
  { name: "Crispy Samosa Chaat", price: 850, category: "starters", desc: "Crushed samosa, chickpeas, tamarind and mint yoghurt.", img: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&q=70" },
  { name: "Smoked Butter Chicken", price: 2200, category: "mains", desc: "Tandoor chicken in a silky tomato and fenugreek sauce.", img: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&q=70" },
  { name: "Lamb Dum Biryani", price: 2450, category: "mains", desc: "Slow-cooked basmati rice with saffron and tender lamb.", img: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&q=70" },
  { name: "Tandoori Prawns", price: 2950, category: "mains", desc: "Tiger prawns in a smoky ajwain and chilli marinade.", img: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&q=70" },
  { name: "Pistachio Kulfi", price: 750, category: "desserts", desc: "Traditional slow-churned ice cream with crushed pistachio.", img: "https://images.unsplash.com/photo-1571115177098-24ec42ed204d?w=600&q=70" },
];

// ----- 2. Render menu cards -----
const menuGrid = document.getElementById("menuGrid");
const formatPrice = (n) => `Rs ${n.toLocaleString("en-PK")}`;

// Escape text before putting it into HTML (safe if data ever comes from a server)
const escapeHTML = (str) =>
  String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function renderMenu(filter = "all") {
  const items = filter === "all" ? menuItems : menuItems.filter((item) => item.category === filter);

  menuGrid.innerHTML = items
    .map((item, i) => `
      <li class="card" style="animation-delay:${i * 60}ms">
        <img class="card__img" src="${escapeHTML(item.img)}" alt="${escapeHTML(item.name)}" loading="lazy" width="600" height="450">
        <div class="card__body">
          <div class="card__top">
            <h3 class="card__title">${escapeHTML(item.name)}</h3>
            <span class="card__price">${formatPrice(item.price)}</span>
          </div>
          <p class="card__desc">${escapeHTML(item.desc)}</p>
          <span class="card__tag">${escapeHTML(item.category)}</span>
        </div>
      </li>`)
    .join("");
}

// ----- 3. Menu filter buttons -----
const filterBtns = document.querySelectorAll(".filter-btn");
filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => {
      b.classList.remove("is-active");
      b.setAttribute("aria-pressed", "false");
    });
    btn.classList.add("is-active");
    btn.setAttribute("aria-pressed", "true");
    renderMenu(btn.dataset.filter);
  });
});

// ----- 4. Mobile navigation -----
const navToggle = document.getElementById("navToggle");
const navMenu = document.getElementById("navMenu");
const navBackdrop = document.getElementById("navBackdrop");

function setMenu(open, { returnFocus = false } = {}) {
  navMenu.classList.toggle("is-open", open);
  navBackdrop.hidden = !open;
  document.body.classList.toggle("menu-open", open);
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  if (open) {
    void navMenu.offsetWidth; // apply the "visible" style before moving focus
    navMenu.querySelector("a").focus();
  }
  else if (returnFocus) navToggle.focus();
}

const isMenuOpen = () => navMenu.classList.contains("is-open");

navToggle.addEventListener("click", () => setMenu(!isMenuOpen()));
navBackdrop.addEventListener("click", () => setMenu(false, { returnFocus: true }));
navMenu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && isMenuOpen()) setMenu(false, { returnFocus: true });
});
// Close the mobile menu if the screen is resized to desktop
window.matchMedia("(min-width: 900px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });

// ----- 5. Header style + back-to-top on scroll -----
const header = document.getElementById("header");
const toTop = document.getElementById("toTop");

window.addEventListener("scroll", () => {
  header.classList.toggle("is-scrolled", window.scrollY > 50);
  toTop.classList.toggle("is-visible", window.scrollY > 600);
}, { passive: true });

toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// ----- 6. Highlight the nav link of the section in view -----
const navLinks = document.querySelectorAll(".nav__link");
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) =>
      link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`));
  });
}, { rootMargin: "-50% 0px -50% 0px" });
document.querySelectorAll("main section[id]").forEach((s) => observer.observe(s));

// ----- 7. Open / closed badge -----
// Opening hours in minutes after midnight. Index = day (0 = Sunday).
// A close time above 1440 means "after midnight" (e.g. 1470 = 00:30 next day).
const OPEN = 12 * 60;
const CLOSE = [1470, 1380, 1380, 1380, 1380, 1470, 1470]; // Sun, Mon–Thu 23:00, Fri–Sat 00:30

function isOpenAt(date) {
  const day = date.getDay();
  const minutes = date.getHours() * 60 + date.getMinutes();
  // Still inside yesterday's late-night opening?
  const yesterday = (day + 6) % 7;
  if (minutes + 1440 < CLOSE[yesterday]) return true;
  return minutes >= OPEN && minutes < CLOSE[day];
}

function updateOpenStatus() {
  const open = isOpenAt(new Date());
  const el = document.getElementById("openStatus");
  el.textContent = open ? "● Open now" : "● Closed now – opens at 12:00";
  el.className = `status ${open ? "is-open" : "is-closed"}`;
}

// ----- 8. Reservation form validation -----
const form = document.getElementById("contactForm");
const dateInput = document.getElementById("date");
// Today's date in the visitor's local time zone (toISOString would use UTC)
const toLocalISO = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
dateInput.min = toLocalISO(new Date()); // no past dates

function showError(input, message) {
  document.getElementById(`${input.id}-error`).textContent = message;
  input.setAttribute("aria-invalid", message ? "true" : "false");
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const { name, email, date } = form.elements;
  let valid = true;

  if (name.value.trim().length < 2) { showError(name, "Please enter your name."); valid = false; }
  else showError(name, "");

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { showError(email, "Please enter a valid email address."); valid = false; }
  else showError(email, "");

  if (!date.value || date.value < date.min) { showError(date, "Please choose today or a future date."); valid = false; }
  else showError(date, "");

  const success = document.getElementById("formSuccess");
  if (!valid) {
    success.textContent = "";
    form.querySelector('[aria-invalid="true"]').focus();
    return;
  }

  success.textContent = `Thank you, ${name.value.trim()}! We'll confirm your table by email.`;
  form.reset();
});

// ----- 9. Init -----
document.getElementById("year").textContent = new Date().getFullYear();
renderMenu();
updateOpenStatus();
setInterval(updateOpenStatus, 60 * 1000); // keep the badge current
