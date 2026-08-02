const contactEmail = "devrynox@gmail.com";
const mailSubject = "Project Inquiry for Devrynox";
const canvas = document.querySelector("#scene");
const context = canvas.getContext("2d");
const cursor = document.querySelector("#cursor");
const toast = document.querySelector("#toast");
const projectModal = document.querySelector("#projectModal");
const commandPalette = document.querySelector("#commandPalette");
const commandSearch = document.querySelector("#commandSearch");
const commandList = document.querySelector("#commandList");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const navLinks = [...document.querySelectorAll(".nav a")];
const modalFields = {
  title: document.querySelector("#modalTitle"),
  type: document.querySelector("#modalType"),
  summary: document.querySelector("#modalSummary"),
  stack: document.querySelector("#modalStack"),
  role: document.querySelector("#modalRole"),
};

const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
let particles = [];
let width = 0;
let height = 0;
let selectedCommand = 0;
let animationFrame = null;

const mailtoUrl = `mailto:${contactEmail}?subject=${encodeURIComponent(mailSubject)}`;
const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(contactEmail)}&su=${encodeURIComponent(mailSubject)}`;

const commands = [
  { label: "View Builds", detail: "Jump to project archive", action: () => goTo("#work") },
  { label: "Open Arena", detail: "Jump to what Devrynox makes", action: () => goTo("#arena") },
  { label: "View Stack", detail: "Jump to languages and skills", action: () => goTo("#stack") },
  { label: "Start a Project", detail: "Open device email app", action: openMailApp },
  { label: "Open Gmail", detail: "Compose in Gmail web", action: openGmail },
  { label: "Copy Email", detail: contactEmail, action: copyEmail },
  { label: "Switch Theme", detail: "Toggle night and day mode", action: switchTheme },
];

function resizeScene() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);

  const count = Math.max(44, Math.floor(width / 22));
  particles = Array.from({ length: count }, (_, index) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: -0.35 + Math.random() * 0.7,
    vy: -0.35 + Math.random() * 0.7,
    size: 1.5 + Math.random() * 3.5,
    pulse: Math.random() * Math.PI * 2,
    color: ["#36f3a5", "#52f6ff", "#ff3f55", "#ffd84d", "#a66cff"][index % 5],
  }));
}

function drawGrid() {
  const spacing = width < 640 ? 42 : 58;
  const offsetX = ((pointer.x - width / 2) / width) * 16;
  const offsetY = ((pointer.y - height / 2) / height) * 16;

  context.save();
  context.globalAlpha = 0.16;
  context.strokeStyle = getComputedStyle(document.body).getPropertyValue("--ink").trim();
  context.lineWidth = 1;

  for (let x = -spacing; x < width + spacing; x += spacing) {
    context.beginPath();
    context.moveTo(x + offsetX, 0);
    context.lineTo(x - offsetX * 1.5, height);
    context.stroke();
  }

  for (let y = -spacing; y < height + spacing; y += spacing) {
    context.beginPath();
    context.moveTo(0, y + offsetY);
    context.lineTo(width, y - offsetY * 1.5);
    context.stroke();
  }

  context.restore();
}

function drawScene() {
  context.clearRect(0, 0, width, height);
  drawGrid();

  const driftX = (pointer.x - width / 2) * 0.018;
  const driftY = (pointer.y - height / 2) * 0.018;

  particles.forEach((particle, index) => {
    particle.x += particle.vx + driftX * 0.006;
    particle.y += particle.vy + driftY * 0.006;
    particle.pulse += 0.035;

    if (particle.x > width + 40) particle.x = -40;
    if (particle.x < -40) particle.x = width + 40;
    if (particle.y > height + 40) particle.y = -40;
    if (particle.y < -40) particle.y = height + 40;

    context.save();
    context.globalAlpha = 0.78;
    context.fillStyle = particle.color;
    context.shadowColor = particle.color;
    context.shadowBlur = 18;
    context.beginPath();
    context.arc(
      particle.x + driftX,
      particle.y + driftY,
      particle.size + Math.sin(particle.pulse) * 0.8,
      0,
      Math.PI * 2,
    );
    context.fill();
    context.restore();

    for (let next = index + 1; next < particles.length; next += 1) {
      const other = particles[next];
      const distance = Math.hypot(particle.x - other.x, particle.y - other.y);
      if (distance < 140) {
        context.save();
        context.globalAlpha = (140 - distance) / 620;
        context.strokeStyle = particle.color;
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(particle.x + driftX, particle.y + driftY);
        context.lineTo(other.x + driftX, other.y + driftY);
        context.stroke();
        context.restore();
      }
    }
  });

  animationFrame = requestAnimationFrame(drawScene);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 1800);
}

async function copyEmail() {
  try {
    await navigator.clipboard.writeText(contactEmail);
    showToast("Copied devrynox@gmail.com");
  } catch {
    const field = document.createElement("textarea");
    field.value = contactEmail;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.append(field);
    field.select();
    const copied = document.execCommand("copy");
    field.remove();

    if (copied) {
      showToast("Copied devrynox@gmail.com");
    } else {
      window.location.href = mailtoUrl;
    }
  }
}

function openMailApp() {
  window.location.href = mailtoUrl;
  closePalette();
}

function openGmail() {
  window.open(gmailUrl, "_blank", "noopener,noreferrer");
  closePalette();
}

function switchTheme() {
  const nextTheme = document.body.dataset.theme === "night" ? "day" : "night";
  document.body.dataset.theme = nextTheme;
  localStorage.setItem("portfolio-theme", nextTheme);
  showToast(`${nextTheme === "night" ? "Night" : "Day"} mode`);
}

function goTo(selector) {
  document.querySelector(selector)?.scrollIntoView({ behavior: "smooth", block: "start" });
  closePalette();
}

function openDialog(dialog) {
  if (typeof dialog.showModal === "function") {
    dialog.showModal();
  } else {
    dialog.setAttribute("open", "");
  }
}

function closeDialog(dialog) {
  if (typeof dialog.close === "function") {
    dialog.close();
  } else {
    dialog.removeAttribute("open");
  }
}

function openProject(card) {
  modalFields.title.textContent = card.dataset.title;
  modalFields.type.textContent = card.dataset.type;
  modalFields.summary.textContent = card.dataset.summary;
  modalFields.stack.textContent = card.dataset.stack;
  modalFields.role.textContent = card.dataset.role;
  openDialog(projectModal);
  document.body.classList.add("modal-open");
}

function closeProject() {
  if (projectModal.open) closeDialog(projectModal);
  if (!commandPalette.open) document.body.classList.remove("modal-open");
}

function visibleCommands() {
  const query = commandSearch.value.trim().toLowerCase();
  return commands.filter((command) => `${command.label} ${command.detail}`.toLowerCase().includes(query));
}

function renderCommands() {
  const filtered = visibleCommands();
  selectedCommand = Math.min(selectedCommand, Math.max(filtered.length - 1, 0));
  commandList.innerHTML = "";

  if (!filtered.length) {
    const empty = document.createElement("p");
    empty.className = "command-empty";
    empty.textContent = "No matching actions";
    commandList.append(empty);
    return;
  }

  filtered.forEach((command, index) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = `command-item${index === selectedCommand ? " is-selected" : ""}`;
    item.innerHTML = `<strong>${command.label}</strong><span>${command.detail}</span>`;
    item.addEventListener("mouseenter", () => {
      selectedCommand = index;
      renderCommands();
    });
    item.addEventListener("click", () => command.action());
    item.addEventListener("click", closePalette);
    commandList.append(item);
  });
}

function openPalette() {
  commandSearch.value = "";
  selectedCommand = 0;
  renderCommands();
  openDialog(commandPalette);
  document.body.classList.add("modal-open");
  window.setTimeout(() => commandSearch.focus(), 30);
}

function closePalette() {
  if (commandPalette.open) closeDialog(commandPalette);
  if (!projectModal.open) document.body.classList.remove("modal-open");
}

function activateFilter(button) {
  const filter = button.dataset.filter;
  document.querySelectorAll(".filter").forEach((item) => {
    item.classList.toggle("is-active", item === button);
  });
  document.querySelectorAll(".project-card").forEach((card) => {
    const categories = card.dataset.category.split(" ");
    const shouldShow = filter === "all" || categories.includes(filter);
    card.classList.toggle("is-hidden", !shouldShow);
  });
}

document.querySelectorAll(".filter").forEach((button) => {
  button.addEventListener("click", () => activateFilter(button));
});

document.querySelectorAll(".project-card").forEach((card) => {
  card.setAttribute("tabindex", "0");
  card.addEventListener("click", () => openProject(card));
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openProject(card);
    }
  });
  card.addEventListener("pointermove", (event) => {
    if (window.matchMedia("(hover: none)").matches) return;
    const bounds = card.getBoundingClientRect();
    const rotateX = ((event.clientY - bounds.top) / bounds.height - 0.5) * -6;
    const rotateY = ((event.clientX - bounds.left) / bounds.width - 0.5) * 6;
    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
  });
  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
});

document.querySelectorAll(".magnetic").forEach((button) => {
  button.addEventListener("pointermove", (event) => {
    const bounds = button.getBoundingClientRect();
    button.style.setProperty("--mx", `${event.clientX - bounds.left}px`);
    button.style.setProperty("--my", `${event.clientY - bounds.top}px`);
  });
});

document.querySelector("#themeToggle").addEventListener("click", switchTheme);
document.querySelector("#paletteToggle").addEventListener("click", openPalette);
document.querySelector("#paletteClose").addEventListener("click", closePalette);
document.querySelector("#modalClose").addEventListener("click", closeProject);
document.querySelector("#copyEmailHero").addEventListener("click", copyEmail);
document.querySelector("#copyEmailContact").addEventListener("click", copyEmail);

projectModal.addEventListener("close", () => {
  if (!commandPalette.open) document.body.classList.remove("modal-open");
});

commandPalette.addEventListener("close", () => {
  if (!projectModal.open) document.body.classList.remove("modal-open");
});

[projectModal, commandPalette].forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeDialog(dialog);
  });
});

commandSearch.addEventListener("input", () => {
  selectedCommand = 0;
  renderCommands();
});

commandSearch.addEventListener("keydown", (event) => {
  const items = [...commandList.querySelectorAll(".command-item")];
  if (event.key === "ArrowDown") {
    event.preventDefault();
    selectedCommand = Math.min(selectedCommand + 1, items.length - 1);
    renderCommands();
  }
  if (event.key === "ArrowUp") {
    event.preventDefault();
    selectedCommand = Math.max(selectedCommand - 1, 0);
    renderCommands();
  }
  if (event.key === "Enter") {
    event.preventDefault();
    items[selectedCommand]?.click();
  }
});

window.addEventListener("keydown", (event) => {
  const isPaletteShortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
  if (isPaletteShortcut) {
    event.preventDefault();
    commandPalette.open ? closePalette() : openPalette();
  }
  if (event.key === "Escape") {
    closePalette();
    closeProject();
  }
});

window.addEventListener("pointermove", (event) => {
  pointer.x = event.clientX;
  pointer.y = event.clientY;
  cursor.style.opacity = "1";
  cursor.style.transform = `translate(${event.clientX - 13}px, ${event.clientY - 13}px)`;
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("is-visible");
    });
  },
  { threshold: 0.16 },
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  },
  { rootMargin: "-35% 0px -55% 0px", threshold: 0 },
);

document.querySelectorAll("section[id]").forEach((section) => sectionObserver.observe(section));

const savedTheme = localStorage.getItem("portfolio-theme");
if (savedTheme === "day" || savedTheme === "night") document.body.dataset.theme = savedTheme;

window.addEventListener("resize", resizeScene);
resizeScene();
if (!prefersReducedMotion.matches) {
  drawScene();
}

prefersReducedMotion.addEventListener("change", () => {
  if (prefersReducedMotion.matches && animationFrame) {
    cancelAnimationFrame(animationFrame);
    animationFrame = null;
    context.clearRect(0, 0, width, height);
  } else if (!prefersReducedMotion.matches && !animationFrame) {
    drawScene();
  }
});
