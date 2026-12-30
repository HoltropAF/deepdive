// What is out of sight does not move. Everything that moves takes graphics memory, and when a phone runs out of that,
// it leaves out parts of the page: bars without a bar, and names without their animal.
const moving = ".scene, .long-reef button, .met-there button, .foam, .crew button, .harbour, .group-card, .page-scene, .school, .who .chip, .reef-bed, .numbers-sea";
export function restOutOfSight() {
  if (!("IntersectionObserver" in window)) return;
  const known = new WeakSet<Element>();
  const eye = new IntersectionObserver((seen) => { for (const { target, isIntersecting } of seen) target.classList.toggle("away", !isIntersecting); }, { rootMargin: "120px" });
  let waiting = 0;
  const look = () => { waiting = 0; for (const one of document.querySelectorAll(moving)) if (!known.has(one)) { known.add(one); eye.observe(one); } };
  new MutationObserver(() => { waiting ||= requestAnimationFrame(look); }).observe(document.body, { childList: true, subtree: true });
  look();
}
