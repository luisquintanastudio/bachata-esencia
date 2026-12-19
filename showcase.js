const header = document.querySelector(".mast");
const button = header.querySelector(".burger");
const links = Array.from(header.querySelectorAll("nav a"));
const sections = [...document.querySelectorAll("main section")];
const dialog = document.querySelector("dialog");
const inquiry = document.querySelector("#contact form");
if (inquiry) {
  const status = inquiry.querySelector(".status");
  const submitButton = inquiry.querySelector('button[type="submit"]');
  inquiry.removeAttribute("aria-disabled");
  for (const field of inquiry.querySelectorAll("input, textarea, select, button"))
    field.disabled = false;
  inquiry.addEventListener("input", () => status.replaceChildren());
  inquiry.addEventListener("submit", async (event) => {
    event.preventDefault();
    const endpoint = new URL(inquiry.action);
    endpoint.pathname = "/ajax" + endpoint.pathname;
    const data = Object.fromEntries(new FormData(inquiry).entries());
    inquiry.setAttribute("aria-busy", "true");
    submitButton.disabled = true;
    status.textContent = "Sending your request…";
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (
        !response.ok ||
        (result.success !== "true" && result.success !== true)
      ) {
        status.textContent =
          "Your request could not be sent. Please email hello@bachataesencia.com.";
        return;
      }
      inquiry.reset();
      status.textContent = "Thanks! Your request has been sent.";
    } catch (error) {
      console.error("Inquiry submission failed:", error);
      status.textContent =
        "We couldn’t send your request. Please email hello@bachataesencia.com.";
    } finally {
      inquiry.removeAttribute("aria-busy");
      submitButton.disabled = false;
    }
  });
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
