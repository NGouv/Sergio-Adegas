const propertyCards = [...document.querySelectorAll(".property-card")];
const statusButtons = [...document.querySelectorAll("[data-filter-status]")];
const searchTabs = [...document.querySelectorAll("[data-search-status]")];
const categoryButtons = [...document.querySelectorAll(".category-card")];
const emptyState = document.querySelector("#empty-state");
const searchForm = document.querySelector("#search-form");
const catalog = document.querySelector("#catalogo");
const locationInput = document.querySelector("#location-input");
const homeTypeSelect = document.querySelector('[data-select="type"]');
const homePriceSelect = document.querySelector('[data-select="price"]');
let activeStatus = "Todos";
let activeType = "Todos";
let activePrice = "any";
let activeLocation = "";

function priceMatches(price, range) {
  if (!range || range === "any") return true;
  const [minimum, maximum] = range.split("-").map((value) => value === "" ? null : Number(value));
  return (minimum === null || price >= minimum) && (maximum === null || price <= maximum);
}

function updateListings() {
  let visibleCount = 0;
  propertyCards.forEach((card) => {
    const matchesStatus = activeStatus === "Todos" || card.dataset.status === activeStatus;
    const matchesType = activeType === "Todos" || card.dataset.type === activeType;
    const cardLocation = `${card.dataset.location}, Rio das Ostras`.toLocaleLowerCase("pt-BR");
    const matchesLocation = !activeLocation || cardLocation.includes(activeLocation);
    const matchesPrice = priceMatches(Number(card.dataset.price), activePrice);
    card.hidden = !(matchesStatus && matchesType && matchesLocation && matchesPrice);
    if (!card.hidden) visibleCount += 1;
  });
  emptyState.hidden = visibleCount > 0;
}

function setStatus(status) {
  activeStatus = status;
  statusButtons.forEach((button) => {
    const selected = button.dataset.filterStatus === status;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  searchTabs.forEach((button) => {
    const selected = button.dataset.searchStatus === status;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  updateListings();
}

function setCustomSelect(select, value) {
  if (!select) return;
  const option = select.querySelector(`[data-value="${CSS.escape(value)}"]`);
  if (!option) return;
  select.dataset.selectedValue = value;
  select.querySelector("[data-select-value]").textContent = option.textContent;
  select.querySelectorAll('[role="option"]').forEach((item) => {
    item.setAttribute("aria-selected", String(item === option));
  });
}

document.querySelectorAll(".custom-select").forEach((select) => {
  const trigger = select.querySelector(".select-trigger");
  const options = select.querySelector(".select-options");
  const initialOption = options.querySelector('[role="option"]');
  setCustomSelect(select, initialOption.dataset.value);

  trigger.addEventListener("click", () => {
    const isOpen = trigger.getAttribute("aria-expanded") === "true";
    document.querySelectorAll(".custom-select").forEach((other) => {
      other.querySelector(".select-trigger").setAttribute("aria-expanded", "false");
      other.querySelector(".select-options").hidden = true;
    });
    trigger.setAttribute("aria-expanded", String(!isOpen));
    options.hidden = isOpen;
  });

  options.addEventListener("click", (event) => {
    const option = event.target.closest('[role="option"]');
    if (!option) return;
    setCustomSelect(select, option.dataset.value);
    trigger.setAttribute("aria-expanded", "false");
    options.hidden = true;
  });
});

document.addEventListener("click", (event) => {
  if (event.target.closest(".custom-select")) return;
  document.querySelectorAll(".custom-select").forEach((select) => {
    select.querySelector(".select-trigger").setAttribute("aria-expanded", "false");
    select.querySelector(".select-options").hidden = true;
  });
});

statusButtons.forEach((button) => {
  button.addEventListener("click", () => setStatus(button.dataset.filterStatus));
});

searchTabs.forEach((button) => {
  button.addEventListener("click", () => setStatus(button.dataset.searchStatus));
});

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  activeType = homeTypeSelect.dataset.selectedValue;
  activePrice = homePriceSelect.dataset.selectedValue;
  activeLocation = locationInput.value.trim().toLocaleLowerCase("pt-BR");
  updateListings();
  catalog.scrollIntoView({ behavior: "smooth", block: "start" });
});

categoryButtons.forEach((button) => {
  const count = window.PROPERTIES.filter((property) => property.type === button.dataset.category).length;
  button.querySelector(".category-count").textContent = `${count} ${count === 1 ? "disponível" : "disponíveis"}`;
  button.addEventListener("click", () => {
    activeType = button.dataset.category;
    setCustomSelect(homeTypeSelect, activeType);
    updateListings();
    catalog.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

document.querySelector("#reset-filters").addEventListener("click", () => {
  activeStatus = "Todos";
  activeType = "Todos";
  activePrice = "any";
  activeLocation = "";
  locationInput.value = "";
  setCustomSelect(homeTypeSelect, "Todos");
  setCustomSelect(homePriceSelect, "any");
  setStatus("Todos");
});

document.querySelectorAll("[data-nav-status]").forEach((link) => {
  link.addEventListener("click", () => {
    activeType = "Todos";
    setCustomSelect(homeTypeSelect, "Todos");
    setStatus(link.dataset.navStatus);
  });
});

const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");
menuToggle.addEventListener("click", () => {
  const isOpen = primaryNav.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
  menuToggle.querySelector("use").setAttribute("href", isOpen ? "#i-close" : "#i-menu");
});
primaryNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    primaryNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menu");
    menuToggle.querySelector("use").setAttribute("href", "#i-menu");
  });
});

document.querySelector("#current-year").textContent = new Date().getFullYear();

if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const revealItems = document.querySelectorAll("main section:not(.hero), .property-card, .service-card, .contact-inner, .footer-main");
  revealItems.forEach((item) => item.dataset.reveal = "");
  document.body.classList.add("motion-ready");
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });
  revealItems.forEach((item) => revealObserver.observe(item));
}
