const header = document.querySelector(".mast");
const button = header.querySelector(".burger");
const links = Array.from(header.querySelectorAll("nav a"));
const sections = [...document.querySelectorAll("main section")];
const dialog = document.querySelector("dialog");
const inquiry = document.querySelector("#contact form");
const recipient = document.querySelector('.form-wrap a[href^="mailto:"]');
if (inquiry && recipient) {
  const status = inquiry.querySelector(".status");
  inquiry.addEventListener("input", () => status.replaceChildren());
  inquiry.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(inquiry);
    const body = [
      "Hi Luis,",
      "",
      "I’m interested in private bachata classes.",
      "Name: " + data.get("name").trim(),
      "Email: " + data.get("email").trim(),
      "Class type: " + data.get("class"),
      "Preferred time: " + data.get("time"),
      "",
      data.get("message").trim().replace(/\r?\n/g, "\r\n"),
    ].join("\r\n").trim();
    const draft = document.createElement("a");
    draft.href = recipient.href + "?subject=Private%20bachata%20inquiry&body=" +
      encodeURIComponent(body.toWellFormed());
    if (draft.href.length > 2000) {
      status.textContent = "Please shorten your message or copy it into an email to " + recipient.textContent + ".";
      return;
    }
    status.textContent = "Press Send in your email app. If it didn’t open, email " + recipient.textContent + " directly.";
    inquiry.append(draft);
    draft.click();
    draft.remove();
  });
  inquiry.removeAttribute("aria-disabled");
  for (const field of inquiry.querySelectorAll("label input, textarea, select, button"))
    field.disabled = false;
}
const setMenu = (open) => {
  header.classList.toggle("opened", open);
  button.setAttribute("aria-expanded", String(open));
  button.setAttribute(
    "aria-label",
    open ? "Close navigation" : "Open navigation",
  );
  document.body.style.overflow = open ? "hidden" : "";
  if (open) links[0].focus({ preventScroll: true });
};
button.addEventListener("click", () =>
  setMenu(!header.classList.contains("opened")),
);
header.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (!header.classList.contains("opened")) return;
  if (event.key === "Escape") {
    setMenu(false);
    button.focus();
  }
  if (event.key !== "Tab") return;
  const last = links.at(-1);
  if (event.shiftKey && document.activeElement === button) {
    event.preventDefault();
    last.focus();
  }
  if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    button.focus();
  }
});
matchMedia("(min-width:768px)").addEventListener("change", () =>
  setMenu(false),
);
function track() {
  header.classList.toggle("scrolled", scrollY > 16);
  const active = sections.findLast(
    (s) =>
      s.getBoundingClientRect().top <= header.offsetHeight + innerHeight * 0.16,
  );
  for (const a of links) {
    if (a.hash === "#" + (active?.id || "home"))
      a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  }
}
track();
addEventListener("scroll", track, { passive: true });
addEventListener("resize", track);
document
  .querySelector(".notify")
  ?.addEventListener("click", () => dialog.showModal());
dialog?.querySelector(".close").addEventListener("click", () => dialog.close());
dialog?.addEventListener("click", (e) => {
  if (e.target === dialog) dialog.close();
});
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add("(prefers-reduced-motion:no-preference)", () => {
    gsap.from(".mast .logo,.mast nav", { opacity: 0.4, duration: 1 });
    for (const section of sections) {
      const scrollTrigger = { trigger: section, start: "top 86%", once: true };
      const parts = [
        ...section.querySelectorAll(
          ".label,.intro,.line,.tagline,.sub,.copy>p,.copy>.pill,.notify,.form-wrap",
        ),
      ].filter((p) => p.offsetWidth);
      if (parts.length)
        gsap.from(parts, {
          opacity: 0.2,
          y: 15,
          duration: 1,
          ease: "power3.out",
          stagger: 0.1,
          scrollTrigger,
          clearProps: "transform,opacity",
        });
      const frame = section.querySelector(".settle");
      if (frame)
        gsap.from(frame, {
          scale: 1.04,
          duration: section.id === "home" ? 11 : 2,
          scrollTrigger,
          ease: "power2.out",
        });
    }
    gsap.from("blockquote span", {
      clipPath: "inset(-55% 100% -55% -10%)",
      duration: 1,
      stagger: 0.8,
      scrollTrigger: { trigger: "blockquote", start: "top 95%", once: true },
    });
  });
}
