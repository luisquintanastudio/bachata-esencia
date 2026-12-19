const header = document.querySelector(".mast");
const button = header.querySelector(".burger");
const links = Array.from(header.querySelectorAll("nav a"));
const sections = [...document.querySelectorAll("main section")];
const dialog = document.querySelector("dialog");
const inquiry = document.querySelector("#contact-form");
if (inquiry) {
  const formId = "9jmwamc87kc";
  const status = inquiry.querySelector("[data-form-status]");
  const submitButtons = inquiry.querySelectorAll('button[type="submit"]');
  let forminit;
  let sending = false;

  inquiry.removeAttribute("aria-disabled");
  for (const field of inquiry.querySelectorAll("input, textarea, select, button"))
    field.disabled = false;
  inquiry.addEventListener("input", () => status.replaceChildren());
  inquiry.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending) return;

    const formData = new FormData(inquiry);
    const name = formData.get("fi-sender-fullName");
    if (typeof name === "string")
      formData.set("fi-sender-fullName", name.replace(/[\u2018\u2019]/g, "'"));

    status.textContent = "";
    sending = true;
    submitButtons.forEach((submitButton) => (submitButton.disabled = true));
    inquiry.setAttribute("aria-busy", "true");
    status.textContent = "Sending your request…";
    try {
      if (!forminit) forminit = new Forminit();
      const { data, error } = await forminit.submit(formId, formData);
      if (error || typeof data?.hashId !== "string") {
        console.error("Forminit submission failed:", error ?? data);
        status.textContent =
          "Your request could not be sent. Please email hello@bachataesencia.com.";
        return;
      }
      inquiry.reset();
      status.textContent = "Thanks! Your request has been sent.";
    } catch (error) {
      console.error("Forminit submission failed:", error);
      status.textContent =
        "Your request could not be sent. Please email hello@bachataesencia.com.";
    } finally {
      sending = false;
      inquiry.removeAttribute("aria-busy");
      submitButtons.forEach((submitButton) => (submitButton.disabled = false));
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
