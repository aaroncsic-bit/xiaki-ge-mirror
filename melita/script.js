const skillGroups = [...document.querySelectorAll('[data-skill-group]')];
const skillNavLinks = [...document.querySelectorAll('[data-skill-link]')];
const candidaSection = document.getElementById('candida');
const noxSection = document.getElementById('nox');
const skillHeader = document.querySelector('.site-header');

function updateSkillNavigation() {
  const marker = window.scrollY + skillHeader.offsetHeight + 36;
  const stance = marker >= noxSection.offsetTop ? 'nox' : 'candida';
  const sectionIds = stance === 'nox'
    ? ['nox', 'nox-1', 'nox-2', 'nox-3', 'nox-4', 'nox-5']
    : ['candida', 'candida-1', 'candida-2', 'candida-3', 'candida-4', 'candida-5'];

  skillGroups.forEach(group => {
    group.classList.toggle('is-current', group.dataset.skillGroup === stance);
  });

  let activeId = null;
  if (marker >= candidaSection.offsetTop) {
    for (const id of sectionIds) {
      if (document.getElementById(id).offsetTop <= marker) activeId = id;
    }
  }

  skillNavLinks.forEach(link => {
    const active = link.getAttribute('href') === `#${activeId}`;
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

let skillScrollTicking = false;
window.addEventListener('scroll', () => {
  if (skillScrollTicking) return;
  skillScrollTicking = true;
  window.requestAnimationFrame(() => {
    updateSkillNavigation();
    skillScrollTicking = false;
  });
}, { passive: true });
window.addEventListener('resize', updateSkillNavigation);
window.addEventListener('load', updateSkillNavigation);
updateSkillNavigation();
