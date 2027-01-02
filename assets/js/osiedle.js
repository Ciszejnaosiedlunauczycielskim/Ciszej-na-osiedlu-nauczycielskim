const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');

function closeMenu({ returnFocus = false } = {}) {
  if (!menu || !nav) return;
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
  if (returnFocus) menu.focus();
}

if (menu && nav) {
  menu.hidden = false;
  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
    if (open) nav.querySelector('a')?.focus();
  });

  nav.addEventListener('click', event => {
    if (event.target.matches('a')) closeMenu();
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      closeMenu({ returnFocus: true });
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 980 && nav.classList.contains('open')) closeMenu();
  });
}

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

const shareButton = document.querySelector('#share-button');
const shareStatus = document.querySelector('#share-status');

if (shareButton) {
  const shareData = {
    title: 'Ciszej na Osiedlu Nauczycielskim',
    text: 'Mieszkamy między Lwowską a obwodnicą Tarnowa. Chcemy, by po otwarciu drogi i parku handlowego miasto zmierzyło hałas z obu dróg przy naszych domach.',
    url: 'https://ciszejnaosiedlunauczycielskim.pl/'
  };

  shareButton.addEventListener('click', async () => {
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }

      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareData.url);
        const originalLabel = shareButton.textContent;
        shareButton.textContent = 'Link skopiowany';
        if (shareStatus) shareStatus.textContent = 'Link do strony został skopiowany.';
        window.setTimeout(() => {
          shareButton.textContent = originalLabel;
          if (shareStatus) shareStatus.textContent = '';
        }, 2200);
        return;
      }

      window.prompt('Skopiuj link do strony:', shareData.url);
    } catch (error) {
      if (error?.name !== 'AbortError') {
        if (shareStatus) shareStatus.textContent = 'Nie udało się udostępnić strony. Skopiuj adres z paska przeglądarki.';
      }
    }
  });
}

const form = document.querySelector('#filters');
if (form) {
  const clean = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ł','l').replace(/\s+/g,' ').trim();
  const records = [...document.querySelectorAll('.source-record')].map(el => ({
    el, text:clean(el.textContent), publicLink:!!el.querySelector('.document')
  }));
  function filter() {
    const words = clean(form.querySelector('input').value).split(' ');
    const access = form.querySelector('select').value;
    let count = 0;
    for (const {el,text,publicLink} of records) {
      el.hidden = !words.every(w => text.includes(w)) || (!!access && publicLink !== (access==='document'));
      if (!el.hidden) count++;
    }
    document.querySelector('#count').textContent = count ? 'Widoczne dokumenty: '+count+' z '+records.length : 'Brak wyników. Zmień hasło lub wyczyść filtry.';
  }
  form.hidden = false;
  form.addEventListener('input',filter);
  form.addEventListener('submit',e=>e.preventDefault());
  form.addEventListener('reset',()=>requestAnimationFrame(filter));
  function reveal(hash) {
    const el = document.getElementById(hash.slice(1));
    if(el?.hidden) { form.reset(); filter(); el.scrollIntoView(); }
  }
  document.addEventListener('click',e=>{ const a=e.target.closest('a[href^="#"]'); if(a) reveal(a.hash); });
  window.addEventListener('hashchange',()=>reveal(location.hash));
  filter();
  reveal(location.hash);
}
