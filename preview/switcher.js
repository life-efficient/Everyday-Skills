(function () {
  const brands = window.BRAND_PREVIEW_BRANDS || [];
  const defaultBrand = window.BRAND_PREVIEW_DEFAULT || (brands[0] && brands[0].id);
  const select = document.getElementById("brandSelect");
  const frame = document.getElementById("previewFrame");
  const openLink = document.getElementById("openLink");

  function brandFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get("brand");
  }

  function setBrand(id, updateUrl) {
    const brand = brands.find((item) => item.id === id) || brands[0];
    if (!brand) {
      frame.removeAttribute("src");
      openLink.removeAttribute("href");
      return;
    }
    select.value = brand.id;
    frame.src = brand.path;
    openLink.href = brand.path;
    document.title = `${brand.name} Brand Preview`;
    if (updateUrl) {
      const url = new URL(window.location.href);
      url.searchParams.set("brand", brand.id);
      window.history.replaceState(null, "", url);
    }
  }

  for (const brand of brands) {
    const option = document.createElement("option");
    option.value = brand.id;
    option.textContent = brand.name;
    select.appendChild(option);
  }

  select.addEventListener("change", () => setBrand(select.value, true));
  setBrand(brandFromUrl() || defaultBrand, true);
})();
