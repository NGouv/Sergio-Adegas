const allGrid = document.querySelector("#all-property-grid");
const allEmpty = document.querySelector("#all-empty-state");
const resultCount = document.querySelector("#result-count");
const allStatusButtons = [...document.querySelectorAll("[data-filter-status]")];
const allSort = document.querySelector("#sort-select");
const allSelects = Object.fromEntries([...document.querySelectorAll(".custom-select")].map((select) => [select.dataset.select, select]));
let selectedStatus = new URLSearchParams(window.location.search).get("status") || "Todos";

const money = (property) => {
  const formatted = property.price.toLocaleString("pt-BR");
  return property.status === "Venda" ? `R$ ${formatted}` : `R$ ${formatted}/mês`;
};

function chooseOption(select, value) {
  const option = [...select.querySelectorAll('[role="option"]')].find((item) => item.dataset.value === value);
  if (!option) return;
  select.dataset.selectedValue = value;
  select.querySelector("[data-select-value]").textContent = option.textContent;
  select.querySelectorAll('[role="option"]').forEach((item) => item.setAttribute("aria-selected", String(item === option)));
}

function setupSelect(select) {
  const trigger = select.querySelector(".select-trigger");
  const options = select.querySelector(".select-options");
  chooseOption(select, select.dataset.selectedValue || options.querySelector('[role="option"]').dataset.value);
  trigger.addEventListener("click", () => {
    const opening = trigger.getAttribute("aria-expanded") !== "true";
    document.querySelectorAll(".custom-select").forEach((item) => {
      item.querySelector(".select-trigger").setAttribute("aria-expanded", "false");
      item.querySelector(".select-options").hidden = true;
    });
    trigger.setAttribute("aria-expanded", String(opening));
    options.hidden = !opening;
  });
  options.addEventListener("click", (event) => {
    const option = event.target.closest('[role="option"]');
    if (!option) return;
    chooseOption(select, option.dataset.value);
    trigger.setAttribute("aria-expanded", "false");
    options.hidden = true;
    renderProperties();
  });
}

function renderProperties() {
  const type = allSelects.type.dataset.selectedValue;
  const neighborhood = allSelects.neighborhood.dataset.selectedValue;
  const priceRange = allSelects.price.dataset.selectedValue;
  const bedrooms = allSelects.bedrooms.dataset.selectedValue;
  const [minimum, maximum] = priceRange === "any" ? [null, null] : priceRange.split("-").map((value) => value ? Number(value) : null);
  const filtered = window.PROPERTIES.filter((property) => {
    const statusMatches = selectedStatus === "Todos" || property.status === selectedStatus;
    const typeMatches = type === "Todos" || property.type === type;
    const neighborhoodMatches = neighborhood === "Todos" || property.neighborhood === neighborhood;
    const priceMatches = (minimum === null || property.price >= minimum) && (maximum === null || property.price <= maximum);
    const bedroomMatches = bedrooms === "any" || (bedrooms === "4" ? property.bedrooms >= 4 : property.bedrooms === Number(bedrooms));
    return statusMatches && typeMatches && neighborhoodMatches && priceMatches && bedroomMatches;
  });

  const sortBy = allSort.value;
  filtered.sort((first, second) => {
    if (sortBy === "low") return first.price - second.price;
    if (sortBy === "high") return second.price - first.price;
    return new Date(second.updated) - new Date(first.updated);
  });

  resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? "imóvel encontrado" : "imóveis encontrados"}`;
  allGrid.innerHTML = filtered.map((property) => {
    const features = [
      `<li><svg class="icon"><use href="#i-ruler"/></svg>${property.area} m²</li>`,
      property.bedrooms ? `<li><svg class="icon"><use href="#i-bed"/></svg>${property.bedrooms} qts</li>` : "",
      property.bathrooms ? `<li><svg class="icon"><use href="#i-bath"/></svg>${property.bathrooms} banh</li>` : "",
      property.parking ? `<li><svg class="icon"><use href="#i-car"/></svg>${property.parking} ${property.parking === 1 ? "vaga" : "vagas"}</li>` : ""
    ].join("");
    const detailUrl = `imovel/${property.slug}/`;
    return `<article class="property-card" data-reveal>
      <a class="property-image" href="${detailUrl}" aria-label="Ver ${property.title}">
        <img src="${window.propertyImage(property.photos[0], 1000)}" alt="${property.title}" loading="lazy">
        <span class="badge badge-light">${property.status}</span><span class="badge badge-dark">${property.type}</span>
      </a>
      <div class="property-info">
        <p class="property-location"><svg class="icon"><use href="#i-pin"/></svg>${property.neighborhood}, ${property.city}</p>
        <h3>${property.title}</h3>
        <ul class="property-features" aria-label="Características">${features}</ul>
        <div class="property-bottom"><strong>${money(property)}</strong><a href="${detailUrl}">Ver detalhes <span aria-hidden="true">→</span></a></div>
      </div>
    </article>`;
  }).join("");
  allEmpty.hidden = filtered.length !== 0;
  observeNewCards();
}

function observeNewCards() {
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    allGrid.querySelectorAll("[data-reveal]").forEach((card) => card.classList.add("is-visible"));
    return;
  }
  document.body.classList.add("motion-ready");
  const cards = allGrid.querySelectorAll(".property-card:not(.is-visible)");
  if (!cards.length) return;
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -30px 0px" });
  cards.forEach((card) => observer.observe(card));
}

allStatusButtons.forEach((button) => {
  const active = button.dataset.filterStatus === selectedStatus;
  button.classList.toggle("is-active", active);
  button.setAttribute("aria-pressed", String(active));
  button.addEventListener("click", () => {
    selectedStatus = button.dataset.filterStatus;
    allStatusButtons.forEach((item) => {
      const selected = item === button;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    renderProperties();
  });
});

document.querySelectorAll(".custom-select").forEach(setupSelect);
document.querySelector("#all-filter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  renderProperties();
});
allSort.addEventListener("change", renderProperties);
document.querySelector("#clear-filters").addEventListener("click", () => {
  selectedStatus = "Todos";
  allStatusButtons.forEach((button) => {
    const active = button.dataset.filterStatus === "Todos";
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  chooseOption(allSelects.type, "Todos");
  chooseOption(allSelects.neighborhood, "Todos");
  chooseOption(allSelects.price, "any");
  chooseOption(allSelects.bedrooms, "any");
  allSort.value = "recent";
  renderProperties();
});
document.querySelector("#all-reset").addEventListener("click", () => document.querySelector("#clear-filters").click());
document.addEventListener("click", (event) => {
  if (event.target.closest(".custom-select")) return;
  document.querySelectorAll(".custom-select").forEach((select) => {
    select.querySelector(".select-trigger").setAttribute("aria-expanded", "false");
    select.querySelector(".select-options").hidden = true;
  });
});

const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");
menuToggle.addEventListener("click", () => {
  const open = primaryNav.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  menuToggle.querySelector("use").setAttribute("href", open ? "#i-close" : "#i-menu");
});
primaryNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
  primaryNav.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Abrir menu");
  menuToggle.querySelector("use").setAttribute("href", "#i-menu");
}));

document.querySelector("#current-year").textContent = new Date().getFullYear();
renderProperties();
