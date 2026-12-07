const detailRoot = document.querySelector("#detail-app");
const routeParts = window.location.pathname.split("/").filter(Boolean);
const routeIndex = routeParts.lastIndexOf("imovel");
const propertySlug = routeIndex >= 0 ? routeParts[routeIndex + 1] : "";
const property = window.PROPERTIES.find((item) => item.slug === propertySlug);
let detailObserver;

if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.body.classList.add("motion-ready");
  detailObserver = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -35px 0px" });
}

const iconPaths = {
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  ruler: '<path d="M21 8.7 15.3 3a1 1 0 0 0-1.4 0L3 13.9a1 1 0 0 0 0 1.4l5.7 5.7a1 1 0 0 0 1.4 0L21 10a1 1 0 0 0 0-1.3Z"/>',
  bed: '<path d="M3 18V5M3 14h18v7M21 18v-7a2 2 0 0 0-2-2h-6v5"/><path d="M3 11h8V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2Z"/>',
  bath: '<path d="M3 12h18v4a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-4ZM5 12V6a3 3 0 0 1 6 0v1M7 20v2M17 20v2"/>',
  car: '<path d="m5 11 2-6h10l2 6 2 2v5H3v-5l2-2ZM3 13h18M7 18h.01M17 18h.01"/>',
  whatsapp: '<path d="M20.52 3.48A11.78 11.78 0 0 0 12.04 0C5.45 0 .09 5.36.09 11.95c0 2.1.55 4.15 1.6 5.96L0 24l6.24-1.64a11.9 11.9 0 0 0 5.8 1.48h.01c6.59 0 11.95-5.36 11.95-11.95 0-3.19-1.24-6.19-3.48-8.41ZM12.05 21.8h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.7.97.99-3.61-.23-.37a9.83 9.83 0 0 1-1.51-5.25c0-5.45 4.44-9.89 9.9-9.89a9.82 9.82 0 0 1 7 2.9 9.82 9.82 0 0 1 2.89 7c0 5.46-4.44 9.9-9.89 9.9Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.46-.89-.79-1.49-1.77-1.67-2.07-.18-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.03-.53-.07-.15-.67-1.62-.92-2.22-.24-.58-.48-.5-.67-.51h-.57c-.2 0-.52.08-.8.38-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.09 4.49.71.31 1.26.5 1.69.64.71.23 1.35.2 1.86.12.57-.08 1.76-.72 2.01-1.42.25-.7.25-1.3.18-1.42-.08-.13-.28-.2-.58-.35Z"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.7 6.6-4.4m-6.6 7 6.6 4.4"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/>',
  close: '<path d="m18 6-12 12M6 6l12 12"/>',
  arrowLeft: '<path d="m15 18-6-6 6-6M20 12H9"/>',
  arrowRight: '<path d="m9 18 6-6-6-6M4 12h11"/>'
};

function icon(name) {
  const extraClass = name === "whatsapp" ? " icon-whatsapp" : "";
  return `<svg class="icon${extraClass}" viewBox="0 0 24 24" aria-hidden="true">${iconPaths[name]}</svg>`;
}

function formatPrice(item) {
  const formatted = item.price.toLocaleString("pt-BR");
  return item.status === "Venda" ? `R$ ${formatted}` : `R$ ${formatted}/mês`;
}

function feature(label, amount, iconName, suffix) {
  return amount ? `<div class="detail-stat">${icon(iconName)}<strong>${amount} ${suffix}</strong><span>${label}</span></div>` : "";
}

if (!property) {
  document.title = "Imóvel não encontrado — Sérgio Adegas";
  detailRoot.innerHTML = `<section class="detail-not-found"><p class="eyebrow">Catálogo Sérgio Adegas</p><h1>Este imóvel não está disponível.</h1><a class="button button-dark" href="imoveis/">Voltar aos imóveis</a></section>`;
} else {
  document.title = `${property.title} — Sérgio Adegas`;
  const photos = property.photos.map((photo) => window.propertyImage(photo, 1800));
  const whatsappMessage = encodeURIComponent(`Olá! Tenho interesse no imóvel "${property.title}" em ${property.neighborhood}, Rio das Ostras.`);
  const whatsappUrl = `https://wa.me/5522997249360?text=${whatsappMessage}`;
  const similarProperties = window.PROPERTIES.filter((item) => item.slug !== property.slug && item.type === property.type).slice(0, 3);

  detailRoot.innerHTML = `
    <header class="detail-topbar">
      <a class="back-link" href="imoveis/">← Voltar aos imóveis</a>
      <a class="detail-brand" href="index.html#inicio"><img src="Assets/Logo%20Arquitet%C3%B4nico%20S%C3%A9rgio%20Transplarente.png" alt="Sérgio Adegas — Consultoria Imobiliária"></a>
      <a class="button button-dark detail-header-contact" href="https://wa.me/5522997249360" target="_blank" rel="noreferrer">${icon("whatsapp")} WhatsApp</a>
    </header>
    <main class="property-detail wrap">
      <section class="detail-heading" data-reveal>
        <div class="detail-title">
          <div class="detail-badges"><span class="badge badge-light">${property.status}</span><span class="badge badge-dark">${property.type}</span></div>
          <h1>${property.title}</h1>
          <p class="property-location">${icon("pin")}${property.neighborhood}, ${property.city} — RJ</p>
        </div>
        <div class="detail-price-area">
          <strong class="detail-price">${formatPrice(property)}</strong>
          <div class="detail-actions">
            <button type="button" class="icon-action" id="share-property" aria-label="Compartilhar imóvel">${icon("share")}</button>
            <button type="button" class="icon-action" id="favorite-property" aria-label="Favoritar imóvel" aria-pressed="false">${icon("heart")}</button>
          </div>
          <span class="detail-action-feedback" id="action-feedback" aria-live="polite"></span>
        </div>
      </section>
      <section class="detail-gallery" aria-label="Fotos do imóvel" data-reveal>
        <button class="gallery-image gallery-main" type="button" data-gallery-index="0"><img src="${photos[0]}" alt="${property.title} — foto 1" fetchpriority="high"></button>
        <button class="gallery-image" type="button" data-gallery-index="1"><img src="${photos[1]}" alt="${property.title} — foto 2" loading="lazy"></button>
        <button class="gallery-image" type="button" data-gallery-index="2"><img src="${photos[2]}" alt="${property.title} — foto 3" loading="lazy"></button>
        <button class="gallery-image gallery-last" type="button" data-gallery-index="3"><img src="${photos[3]}" alt="${property.title} — foto 4" loading="lazy"><span class="gallery-all-photos">Ver todas as ${photos.length} fotos ${icon("arrowRight")}</span></button>
      </section>
      <div class="detail-content-grid">
        <div class="detail-main-content">
          <section class="detail-section detail-description" data-reveal><p class="eyebrow">Sobre o imóvel</p><h2>Um lugar para viver bem.</h2><p>${property.description}</p></section>
          <section class="detail-section" data-reveal><p class="eyebrow">Detalhes</p><h2>Características do imóvel</h2><div class="detail-stats">
            ${feature("Área", property.area, "ruler", "m²")}
            ${feature("Quartos", property.bedrooms, "bed", property.bedrooms === 1 ? "quarto" : "quartos")}
            ${feature("Banheiros", property.bathrooms, "bath", property.bathrooms === 1 ? "banheiro" : "banheiros")}
            ${feature("Vagas", property.parking, "car", property.parking === 1 ? "vaga" : "vagas")}
          </div></section>
          <section class="detail-section" data-reveal><p class="eyebrow">Conforto e praticidade</p><h2>Comodidades</h2><ul class="amenity-list">${property.amenities.map((amenity) => `<li>${icon("arrowRight")}${amenity}</li>`).join("")}</ul></section>
          <section class="detail-section location-section" data-reveal><p class="eyebrow">Localização</p><h2>${property.neighborhood}, Rio das Ostras</h2><div class="map-placeholder">${icon("pin")}<span>${property.neighborhood}<small>Rio das Ostras — RJ</small></span><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${property.neighborhood}, Rio das Ostras - RJ`)}" target="_blank" rel="noreferrer">Ver no mapa ↗</a></div></section>
        </div>
        <aside class="detail-contact-card">
          <p class="eyebrow">Fale com a consultoria</p><h2>Este imóvel combina com você?</h2><p>Converse com a gente e tire suas dúvidas sobre este imóvel.</p>
          <a class="button button-dark" href="${whatsappUrl}" target="_blank" rel="noreferrer">${icon("whatsapp")} Tenho interesse</a>
          <span>${icon("pin")} Atendimento em Rio das Ostras — RJ</span>
        </aside>
      </div>
      <section class="similar-properties" data-reveal><div class="section-heading"><div><p class="eyebrow">Você também pode gostar</p><h2>Imóveis semelhantes</h2></div><a class="text-link" href="imoveis/">Ver catálogo completo <span aria-hidden="true">→</span></a></div><div class="property-grid">${similarProperties.map((item) => `
        <article class="property-card" data-reveal><a class="property-image" href="imovel/${item.slug}/"><img src="${window.propertyImage(item.photos[0], 900)}" alt="${item.title}" loading="lazy"><span class="badge badge-light">${item.status}</span><span class="badge badge-dark">${item.type}</span></a><div class="property-info"><p class="property-location">${icon("pin")}${item.neighborhood}, ${item.city}</p><h3>${item.title}</h3><div class="property-bottom"><strong>${formatPrice(item)}</strong><a href="imovel/${item.slug}/">Ver detalhes <span aria-hidden="true">→</span></a></div></div></article>`).join("")}</div></section>
    </main>
    <div class="gallery-modal" id="gallery-modal" role="dialog" aria-modal="true" aria-label="Galeria de fotos" hidden>
      <button type="button" class="gallery-close" aria-label="Fechar galeria">${icon("close")}</button>
      <button type="button" class="gallery-arrow gallery-previous" aria-label="Foto anterior">${icon("arrowLeft")}</button>
      <div class="gallery-modal-content"><div class="gallery-counter" id="gallery-counter"></div><img class="gallery-modal-image" id="gallery-modal-image" src="${photos[0]}" alt="${property.title}"></div>
      <button type="button" class="gallery-arrow gallery-next" aria-label="Próxima foto">${icon("arrowRight")}</button>
      <div class="gallery-thumbnails">${photos.map((photo, index) => `<button type="button" data-thumbnail="${index}" aria-label="Ver foto ${index + 1}" class="${index === 0 ? "is-active" : ""}"><img src="${photo}" alt="" loading="lazy"></button>`).join("")}</div>
    </div>
    <a class="floating-whatsapp" href="${whatsappUrl}" target="_blank" rel="noreferrer" aria-label="Fale sobre este imóvel pelo WhatsApp">${icon("whatsapp")}</a>
  `;

  const modal = document.querySelector("#gallery-modal");
  const modalImage = document.querySelector("#gallery-modal-image");
  const counter = document.querySelector("#gallery-counter");
  const thumbnails = [...document.querySelectorAll("[data-thumbnail]")];
  const galleryButtons = [...document.querySelectorAll("[data-gallery-index]")];
  let photoIndex = 0;
  let opener = null;
  let touchStartX = 0;

  function showPhoto(index) {
    photoIndex = (index + photos.length) % photos.length;
    modalImage.src = photos[photoIndex];
    modalImage.alt = `${property.title} — foto ${photoIndex + 1}`;
    counter.textContent = `${photoIndex + 1} / ${photos.length}`;
    thumbnails.forEach((thumbnail, itemIndex) => {
      thumbnail.classList.toggle("is-active", itemIndex === photoIndex);
      thumbnail.setAttribute("aria-current", String(itemIndex === photoIndex));
    });
  }

  function closeGallery() {
    modal.hidden = true;
    document.body.classList.remove("gallery-open");
    opener?.focus();
  }

  function openGallery(index, button) {
    opener = button;
    showPhoto(index);
    modal.hidden = false;
    document.body.classList.add("gallery-open");
    document.querySelector(".gallery-close").focus();
  }

  galleryButtons.forEach((button) => button.addEventListener("click", () => openGallery(Number(button.dataset.galleryIndex), button)));
  document.querySelector(".gallery-close").addEventListener("click", closeGallery);
  document.querySelector(".gallery-previous").addEventListener("click", () => showPhoto(photoIndex - 1));
  document.querySelector(".gallery-next").addEventListener("click", () => showPhoto(photoIndex + 1));
  thumbnails.forEach((thumbnail) => thumbnail.addEventListener("click", () => showPhoto(Number(thumbnail.dataset.thumbnail))));
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeGallery();
  });
  modal.addEventListener("touchstart", (event) => {
    touchStartX = event.changedTouches[0].screenX;
  }, { passive: true });
  modal.addEventListener("touchend", (event) => {
    const difference = event.changedTouches[0].screenX - touchStartX;
    if (Math.abs(difference) < 45) return;
    showPhoto(photoIndex + (difference < 0 ? 1 : -1));
  }, { passive: true });
  document.addEventListener("keydown", (event) => {
    if (modal.hidden) return;
    if (event.key === "Escape") closeGallery();
    if (event.key === "ArrowRight") showPhoto(photoIndex + 1);
    if (event.key === "ArrowLeft") showPhoto(photoIndex - 1);
  });

  document.querySelector("#favorite-property").addEventListener("click", (event) => {
    const button = event.currentTarget;
    const favorite = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(favorite));
    button.setAttribute("aria-label", favorite ? "Remover imóvel dos favoritos" : "Favoritar imóvel");
    document.querySelector("#action-feedback").textContent = favorite ? "Imóvel favoritado." : "Imóvel removido dos favoritos.";
  });

  document.querySelector("#share-property").addEventListener("click", async () => {
    const feedback = document.querySelector("#action-feedback");
    try {
      if (navigator.share) {
        await navigator.share({ title: property.title, text: `${property.title} — ${property.neighborhood}, Rio das Ostras`, url: window.location.href });
        feedback.textContent = "Link compartilhado.";
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        feedback.textContent = "Link copiado para compartilhar.";
      } else {
        feedback.textContent = "Compartilhamento não disponível neste navegador.";
      }
    } catch (error) {
      if (error.name === "AbortError") return;
      feedback.textContent = "Não foi possível compartilhar agora.";
    }
  });

  document.querySelectorAll("[data-reveal]").forEach((item) => detailObserver?.observe(item));
}
