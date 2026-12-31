"use strict";

// Add the studio's real email address here to enable email enquiries.
const STUDIO_EMAIL = "";
const categories = {education:"Education", beauty:"Beauty", hospitality:"Hospitality", branding:"Branding", other:"Other"};
const $ = selector => document.querySelector(selector);
const clone = value => JSON.parse(JSON.stringify(value));
let portfolio = clone(window.PORTFOLIO_DATA);
let database = null;
let editingId = null;
let draftMedia = [];
let reading = false;
let selectedFilter = "all";
const editor = $("#editor-dialog");
const projectDialog = $("#project-dialog");
const form = $("#project-form");
const editorStatus = $("#editor-status");

function studioContact() {
  return portfolio.contact || {};
}
function updateContactLinks() {
  const contact = studioContact();
  const instagram = (contact.instagram || "").replace(/^@/, "");
  const whatsapp = (contact.whatsapp || "").replace(/\D/g, "");
  const email = contact.email || STUDIO_EMAIL;
  const destinations = {
    instagram: /^[a-zA-Z0-9._]{1,30}$/.test(instagram) ? "https://www.instagram.com/" + instagram + "/" : "",
    whatsapp: /^\d{8,15}$/.test(whatsapp) ? "https://wa.me/" + whatsapp : "",
    email: email ? "mailto:" + email : ""
  };
  document.querySelectorAll("[data-contact]").forEach(link => {
    const destination = destinations[link.dataset.contact];
    link.href = destination || "#contact-dialog";
    if (destination && link.dataset.contact !== "email") {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    } else {
      link.removeAttribute("target");
      link.removeAttribute("rel");
    }
  });
  $("#contact-note").textContent = email ? "Your email app will open with your project brief." : "Copy your brief to share with the studio.";
  $("#brief-submit").firstChild.textContent = email ? "Open email draft " : "Copy project brief ";
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("pragati-studio-portfolio", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("portfolio");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("Browser storage is blocked."));
  });
}
function readSaved() {
  return new Promise((resolve, reject) => {
    const request = database.transaction("portfolio", "readonly").objectStore("portfolio").get("current");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
function writeSaved() {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction("portfolio", "readwrite");
    transaction.objectStore("portfolio").put({basePublishedAt: window.PORTFOLIO_DATA.publishedAt || 0, data: portfolio}, "current");
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}
async function savePortfolio() {
  renderPortfolio();
  renderEditorList();
  if (!database) {
    editorStatus.textContent = "Browser storage is unavailable. Export website data to keep your changes.";
    return;
  }
  try {
    await writeSaved();
    editorStatus.textContent = "Saved in this browser. Export website data to publish.";
  } catch {
    editorStatus.textContent = "Browser storage could not save these changes. Export website data to keep them.";
  }
}
const covers = {
  education: '<div class="cover-orbit" aria-hidden="true"></div><span class="cover-top">LEARN / GROW / ACHIEVE</span><strong>Your future<br>starts here<span>.</span></strong><span class="cover-bottom">JEE / NEET 2027</span>',
  beauty: '<div class="beauty-shape" aria-hidden="true"></div><span class="cover-top">THE ART OF SELF CARE</span><strong>Glow<br><em>your way.</em></strong><span class="cover-bottom">SKINCARE COLLECTION</span>',
  cafe: '<div class="coffee-ring" aria-hidden="true"></div><span class="cover-top">GOOD COFFEE / GOOD MOOD</span><strong>Take a<br><em>breather.</em></strong><span class="cover-bottom">YOUR DAILY COFFEE STOP</span>',
  studio: '<div class="studio-grid" aria-hidden="true"></div><span class="cover-top">CREATIVITY MEETS STRATEGY</span><strong>Make your<br>mark<span>.</span></strong><span class="cover-bottom">PRAGATI BAIS / CREATIVE STUDIO</span>'
};
const coverThumbnails = new Set([
  "campaign-assets/admission-poster.png",
  "campaign-assets/beauty/poster.png",
  "campaign-assets/hospitality/poster.png",
  "campaign-assets/branding/poster.png"
]);
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function mediaElement(media, thumbnail = false) {
  const node = element(media.type === "video" ? "video" : "img");
  node.src = thumbnail && coverThumbnails.has(media.src) ? media.src.replace(/\.png$/, ".webp") : media.src;
  if (media.type === "video") {
    node.preload = "metadata";
    node.playsInline = true;
    node.controls = !thumbnail;
    node.muted = thumbnail;
  } else {
    node.alt = media.caption || (thumbnail ? "Project cover" : "Project artwork");
    node.loading = "lazy";
  }
  return node;
}
function renderPortfolio() {
  const heroImage = $(".hero-photo img");
  const aboutImage = $(".about-portrait img");
  $(".hero-photo").classList.toggle("hero-cutout", !portfolio.profileImage);
  $(".about-portrait").classList.toggle("custom-portrait", Boolean(portfolio.profileImage));
  if (portfolio.profileImage) {
    heroImage.src = portfolio.profileImage;
    heroImage.alt = "Pragati Bais, creative studio portrait";
  } else {
    heroImage.src = "images/pragati-studio-cutout.png";
    heroImage.alt = "Pragati Bais, creative studio portrait";
  }
  aboutImage.src = heroImage.src;
  updateContactLinks();
  const grid = $("#work-grid");
  grid.replaceChildren();
  portfolio.projects.forEach((project, index) => {
    const article = element("article", "project");
    article.hidden = selectedFilter !== "all" && project.category !== selectedFilter;
    const button = element("button", "project-button");
    button.type = "button";
    button.setAttribute("aria-label", "View " + project.title);
    const cover = element("div", "cover");
    if (project.media && project.media.length) {
      cover.classList.add("cover-media");
      const device = element("div", "project-device" + (project.media[0].type === "video" ? " is-video" : ""));
      device.append(mediaElement(project.media[0], true));
      cover.append(device);
    } else if (covers[project.cover]) {
      cover.classList.add("cover-" + project.cover);
      cover.innerHTML = covers[project.cover];
    } else {
      cover.classList.add("cover-studio");
      cover.append(element("strong", "", project.title));
    }
    cover.append(element("span", "cover-arrow", "↗"));
    const meta = element("div", "project-meta");
    meta.append(element("span", "", String(index + 1).padStart(2,"0") + " / " + (categories[project.category] || "Other")),
      element("span", "", "↗"));
    button.append(cover, meta, element("h3", "", project.title), element("p", "", project.summary));
    button.addEventListener("click", () => showProject(project, index));
    article.append(button);
    grid.append(article);
  });
}
function showProject(project, index) {
  $("#project-category").textContent = String(index + 1).padStart(2,"0") + " / " + (categories[project.category] || "Other");
  $("#project-title").textContent = project.title;
  $("#project-description").textContent = project.summary;
  const gallery = $("#project-gallery");
  gallery.replaceChildren();
  if ((!project.media || !project.media.length) && covers[project.cover]) {
    const cover = element("div", "cover cover-" + project.cover + " detail-cover");
    cover.innerHTML = covers[project.cover];
    gallery.append(cover);
  }
  let currentGroup = "";
  (project.media || []).forEach(media => {
    if (media.group && media.group !== currentGroup) {
      currentGroup = media.group;
      gallery.append(element("h3", "gallery-heading", currentGroup));
    }
    const figure = element("figure", "detail-media" + (media.type === "video" ? " detail-video" : ""));
    figure.append(mediaElement(media));
    if (media.caption) figure.append(element("figcaption", "", media.caption));
    gallery.append(figure);
  });
  const story = $("#project-story");
  story.replaceChildren();
  [["Goal / brief", project.goal], ["My role", project.role], ["Creative process", project.process], ["Outcome", project.results]].forEach(([label, value]) => {
    if (!value) return;
    const block = element("section");
    block.append(element("h3", "", label), element("p", "", value));
    story.append(block);
  });
  if (project.credits && project.credits.length) {
    const block = element("section", "photo-credits");
    block.append(element("h3", "", "Photography credits"));
    const list = element("p");
    project.credits.forEach((credit, i) => {
      if (i) list.append(document.createTextNode(" · "));
      const link = element("a", "", credit.name);
      link.href = credit.url;
      link.target = "_blank";
      link.rel = "noopener";
      list.append(link);
    });
    block.append(list);
    story.append(block);
  }
  projectDialog.showModal();
}

const menuToggle = $(".menu-toggle");
const mobileNav = $("#mobile-nav");
function closeMenu() {
  menuToggle.setAttribute("aria-expanded", "false");
  mobileNav.hidden = true;
}
menuToggle.addEventListener("click", () => {
  const expanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!expanded));
  mobileNav.hidden = expanded;
});
mobileNav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !mobileNav.hidden) {
    closeMenu();
    menuToggle.focus();
  }
});
window.matchMedia("(min-width: 641px)").addEventListener("change", event => { if (event.matches) closeMenu(); });
document.querySelectorAll(".filter").forEach(button => button.addEventListener("click", () => {
  selectedFilter = button.dataset.filter;
  document.querySelectorAll(".filter").forEach(filter => {
    filter.classList.toggle("active", filter === button);
    filter.setAttribute("aria-pressed", String(filter === button));
  });
  renderPortfolio();
}));

function renderEditorList() {
  const list = $("#editor-list");
  list.replaceChildren();
  portfolio.projects.forEach(project => {
    const row = element("div", "editor-row");
    const name = element("div");
    name.append(element("strong", "", project.title), element("small", "", (categories[project.category] || "Other") + " · " + (project.media || []).length + " media"));
    const edit = element("button", "", "Edit");
    edit.type = "button";
    edit.addEventListener("click", () => beginEdit(project));
    const remove = element("button", "", "Remove");
    remove.type = "button";
    remove.addEventListener("click", async () => {
      if (!window.confirm("Remove this project from the portfolio?")) return;
      portfolio.projects = portfolio.projects.filter(item => item.id !== project.id);
      if (editingId === project.id) cancelEdit();
      await savePortfolio();
    });
    row.append(name, edit, remove);
    list.append(row);
  });
}
function beginEdit(project = null) {
  editingId = project ? project.id : null;
  draftMedia = clone(project && project.media ? project.media : []);
  $("#edit-heading").textContent = project ? "Edit project" : "New project";
  $("#edit-title").value = project ? project.title : "";
  $("#edit-category").value = project ? project.category : "education";
  ["summary","goal","role","process","results"].forEach(key => { $("#edit-" + key).value = project ? project[key] || "" : ""; });
  $("#edit-media").value = "";
  form.hidden = false;
  renderPreview();
  $("#edit-title").focus();
}
function cancelEdit() {
  form.hidden = true;
  editingId = null;
  draftMedia = [];
}
function renderPreview() {
  const preview = $("#edit-preview");
  preview.replaceChildren();
  draftMedia.forEach((media, index) => {
    const row = element("div", "preview-row");
    const thumb = mediaElement(media, true);
    const controls = element("div", "preview-controls");
    const caption = element("input");
    caption.placeholder = "Caption / description";
    caption.value = media.caption || "";
    caption.setAttribute("aria-label", "Media " + (index + 1) + " caption");
    caption.addEventListener("input", () => { media.caption = caption.value; });
    const label = element("small", "", index === 0 ? "Cover · " + media.name : media.name);
    const up = element("button", "", "Move first");
    up.type = "button";
    up.disabled = index === 0;
    up.addEventListener("click", () => { draftMedia.splice(index, 1); draftMedia.unshift(media); renderPreview(); });
    const remove = element("button", "", "Remove");
    remove.type = "button";
    remove.addEventListener("click", () => { draftMedia.splice(index, 1); renderPreview(); });
    controls.append(label, caption, up, remove);
    row.append(thumb, controls);
    preview.append(row);
  });
}
function readMedia(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) {
      reject(new Error("Choose an image or video file."));
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      reject(new Error("Please use files under 50 MB each."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve({type:file.type.startsWith("video/") ? "video" : "image", src:reader.result, name:file.name, caption:""});
    reader.onerror = () => reject(new Error("Could not read " + file.name));
    reader.readAsDataURL(file);
  });
}
$("#edit-media").addEventListener("change", async event => {
  const files = Array.from(event.target.files);
  if (!files.length) return;
  reading = true;
  try {
    const loaded = await Promise.all(files.map(readMedia));
    draftMedia.push(...loaded);
    renderPreview();
    editorStatus.textContent = "Media added. Save the project to keep it.";
  } catch (error) { editorStatus.textContent = error.message; }
  finally { reading = false; event.target.value = ""; }
});
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (reading) { editorStatus.textContent = "Please wait for the media to finish loading."; return; }
  const existing = portfolio.projects.find(project => project.id === editingId);
  const project = existing || {id: "project-" + Date.now() + "-" + Math.random().toString(36).slice(2), cover: ""};
  project.title = $("#edit-title").value.trim();
  project.category = $("#edit-category").value;
  ["summary","goal","role","process","results"].forEach(key => { project[key] = $("#edit-" + key).value.trim(); });
  project.media = clone(draftMedia);
  if (!existing) portfolio.projects.unshift(project);
  cancelEdit();
  await savePortfolio();
});
$("#new-project").addEventListener("click", () => beginEdit());
$("#cancel-edit").addEventListener("click", cancelEdit);
$("#open-editor").addEventListener("click", () => {
  const contact = studioContact();
  $("#studio-instagram").value = contact.instagram || "";
  $("#studio-whatsapp").value = contact.whatsapp || "";
  $("#studio-email").value = contact.email || STUDIO_EMAIL;
  renderEditorList();
  editor.showModal();
});
$("#contact-settings-form").addEventListener("submit", async event => {
  event.preventDefault();
  const instagram = $("#studio-instagram").value.trim().replace(/^@/, "");
  const whatsapp = $("#studio-whatsapp").value.trim().replace(/[\s()-]/g, "");
  const email = $("#studio-email").value.trim();
  if (instagram && !/^[a-zA-Z0-9._]{1,30}$/.test(instagram)) {
    editorStatus.textContent = "Enter an Instagram username using letters, numbers, periods or underscores.";
    return;
  }
  if (whatsapp && !/^\+?[1-9]\d{7,14}$/.test(whatsapp)) {
    editorStatus.textContent = "Enter a WhatsApp number with its country code.";
    return;
  }
  portfolio.contact = {instagram, whatsapp, email};
  await savePortfolio();
});
$("#profile-file").addEventListener("change", async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const media = await readMedia(file);
    if (media.type !== "image") throw new Error("Choose an image for the studio photo.");
    portfolio.profileImage = media.src;
    await savePortfolio();
  } catch (error) { editorStatus.textContent = error.message; }
  event.target.value = "";
});
$("#reset-profile").addEventListener("click", async () => { portfolio.profileImage = null; await savePortfolio(); });
$("#export-projects").addEventListener("click", () => {
  const data = clone(portfolio);
  data.publishedAt = Date.now();
  const blob = new Blob(["window.PORTFOLIO_DATA = " + JSON.stringify(data) + ";\n"], {type:"text/javascript"});
  const url = URL.createObjectURL(blob);
  const link = element("a");
  link.href = url;
  link.download = "projects-data.js";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  editorStatus.textContent = "Exported projects-data.js. Replace the file in your website folder to publish.";
});

$("#open-contact").addEventListener("click", () => {
  updateContactLinks();
  $("#contact-dialog").showModal();
});
document.querySelectorAll("[data-contact]").forEach(link => link.addEventListener("click", event => {
  if (link.getAttribute("href") !== "#contact-dialog") return;
  event.preventDefault();
  updateContactLinks();
  const channel = link.dataset.contact;
  const label = channel.charAt(0).toUpperCase() + channel.slice(1);
  $("#contact-note").textContent = label + " details have not been added. You can copy a project brief here.";
  $("#contact-dialog").showModal();
}));
$("#project-contact").addEventListener("click", () => {
  projectDialog.close();
  updateContactLinks();
  $("#contact-dialog").showModal();
});
document.querySelectorAll(".dialog").forEach(dialog => {
  dialog.querySelector(".close-dialog").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) {
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    }
  });
});
const briefForm = $("#brief-form");
const status = $("#form-status");
briefForm.addEventListener("submit", async event => {
  event.preventDefault();
  const data = new FormData(briefForm);
  const brief = "Project enquiry\n\nName: " + data.get("name") + "\nEmail: " + data.get("email") + "\n\nProject details:\n" + data.get("details");
  const email = studioContact().email || STUDIO_EMAIL;
  if (email) {
    window.location.href = "mailto:" + email + "?subject=" + encodeURIComponent("Project enquiry from " + data.get("name")) + "&body=" + encodeURIComponent(brief);
    status.textContent = "Your email draft is ready in your mail app.";
    return;
  }
  try {
    await navigator.clipboard.writeText(brief);
    status.textContent = "Project brief copied. You can paste it into your preferred app.";
  } catch {
    status.textContent = "Copy your brief from the text below.";
    let fallback = $("#brief-fallback");
    if (!fallback) {
      fallback = element("textarea");
      fallback.id = "brief-fallback";
      fallback.setAttribute("aria-label", "Project brief to copy");
      fallback.rows = 6;
      status.after(fallback);
    }
    fallback.value = brief;
    fallback.focus();
    fallback.select();
  }
});

renderPortfolio();
renderEditorList();
(async () => {
  try {
    database = await openDatabase();
    const saved = await readSaved();
    if (saved && saved.data) {
      if ((saved.basePublishedAt || 0) === (window.PORTFOLIO_DATA.publishedAt || 0)) {
        portfolio = saved.data;
      } else {
        const local = saved.data.projects || [];
        const published = portfolio.projects;
        const merged = published.map(project => local.find(item => item.id === project.id) || project);
        local.forEach(project => {
          const sampleTitles = {
            "education-concept": "Admission Campaign",
            "beauty-concept": "Beauty & Skincare",
            "cafe-concept": "Café Identity",
            "studio-concept": "Studio Identity"
          };
          const oldSample = sampleTitles[project.id] === project.title && !(project.media || []).length;
          if (!oldSample && !merged.some(item => item.id === project.id)) merged.push(project);
        });
        portfolio = {...portfolio, contact: saved.data.contact || portfolio.contact, profileImage: saved.data.profileImage || portfolio.profileImage, projects: merged};
        await writeSaved();
      }
      renderPortfolio();
      renderEditorList();
    }
  } catch {
    database = null;
    editorStatus.textContent = "Browser storage is unavailable. Export website data to keep changes.";
  }
})();

