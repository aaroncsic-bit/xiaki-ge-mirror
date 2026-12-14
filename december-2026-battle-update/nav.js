const nav = document.querySelector('.page-nav');
const header = document.querySelector('.site-header');
const links = [...nav.querySelectorAll('a[href^="#"]')];
const sections = links.map((link) => document.getElementById(link.hash.slice(1))).filter(Boolean);

function updateActiveSection() {
  const marker = window.scrollY + header.offsetHeight + 36;
  let currentId = sections[0]?.id;
  for (const section of sections) {
    if (section.offsetTop <= marker) currentId = section.id;
  }
  for (const link of links) {
    const active = link.hash === `#${currentId}`;
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

let ticking = false;
window.addEventListener('scroll', () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    updateActiveSection();
    ticking = false;
  });
}, { passive: true });
window.addEventListener('resize', updateActiveSection);
window.addEventListener('load', updateActiveSection);
updateActiveSection();
