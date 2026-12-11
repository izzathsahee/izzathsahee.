/* Izzath Sahee portfolio: navigation, scroll reveal, project modal, contact form */
(() => {
  'use strict';

  /* To send the form directly, paste the endpoint URL from a form service
     (for example Formspree) between the quotes. While empty, the form opens
     a pre-filled draft in the visitor's email app. */
  const FORM_ENDPOINT = '';
  const EMAIL = 'izzathsahee4867@gmail.com';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  document.documentElement.classList.add('js');
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Mobile menu ---------- */
  const header = $('.site-header');
  const toggle = $('.menu-toggle');
  const menu = $('#nav-menu');
  const background = [$('main'), $('footer')];

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('open', open);
    document.body.classList.toggle('locked', open);
    background.forEach(el => { el.inert = open; });
  }
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  $$('a', header).forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  window.matchMedia('(min-width: 801px)').addEventListener('change', () => setMenu(false));

  /* ---------- Header border and active menu link ---------- */
  const links = $$('a', menu);
  const targets = links.map(link => $(link.getAttribute('href')));

  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 10);
    let current = targets[0];
    targets.forEach(section => {
      if (section.getBoundingClientRect().top <= window.innerHeight * 0.35) current = section;
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      current = targets[targets.length - 1];
    }
    links.forEach(link => {
      if (link.getAttribute('href') === '#' + current.id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Scroll reveal ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => observer.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('visible'));
  }

  /* ---------- Video slots ---------- */
  /* Accepts a YouTube link, a Vimeo link or an .mp4 path. */
  function embedVideo(box, url, title, poster) {
    url = (url || '').trim();
    if (!url) return false;
    let node, m;
    if ((m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/))) {
      node = document.createElement('iframe');
      node.src = 'https://www.youtube-nocookie.com/embed/' + m[1] + '?rel=0';
      node.allow = 'encrypted-media; picture-in-picture; fullscreen';
    } else if ((m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/))) {
      node = document.createElement('iframe');
      node.src = 'https://player.vimeo.com/video/' + m[1];
      node.allow = 'fullscreen; picture-in-picture';
    } else {
      node = document.createElement('video');
      node.controls = true; node.playsInline = true; node.preload = 'metadata';
      if (poster) node.poster = poster;
      node.src = url;
    }
    node.title = title || 'Project video';
    if (node.tagName === 'IFRAME') { node.allowFullscreen = true; node.loading = 'lazy'; }
    box.replaceChildren(node);
    return true;
  }
  $$('.case-video .video-slot').forEach(box => embedVideo(box, box.dataset.video, box.dataset.title, box.dataset.poster));

  /* ---------- Project modal ---------- */
  const modal = $('#project-modal');
  const cards = $$('.project-card');
  let index = 0;
  let opener = null;

  function showProject(i) {
    index = (i + cards.length) % cards.length;
    const card = cards[index];
    const title = $('.project-title', card).textContent;

    $('#modal-title').textContent = title;
    $('.modal-category', modal).textContent = $('.project-category', card).textContent;
    $('.modal-description', modal).textContent = card.dataset.description;
    $('.modal-tools', modal).textContent = 'Software: ' + card.dataset.tools;

    const vbox = $('.modal-video', modal);
    vbox.replaceChildren();
    vbox.hidden = !embedVideo(vbox, card.dataset.video, title + ' video', card.dataset.gallery.split(',')[0].trim());
    $$('[data-action="prev"], [data-action="next"]', modal).forEach(b => { b.hidden = cards.length < 2; });

    const images = card.dataset.gallery.split(',').map((src, n) => {
      const img = document.createElement('img');
      img.src = src.trim();
      img.alt = `${title}, image ${n + 1}`;
      return img;
    });
    $('.modal-gallery', modal).replaceChildren(...images);
    modal.scrollTop = 0;
  }
  modal.addEventListener('close', () => $('.modal-video', modal).replaceChildren());

  cards.forEach((card, i) => card.addEventListener('click', () => {
    opener = card;
    showProject(i);
    modal.showModal();
    document.body.classList.add('locked');
  }));

  modal.addEventListener('click', event => {
    if (event.target === modal) return modal.close(); // click on the backdrop
    const action = event.target.dataset.action;
    if (action === 'close') modal.close();
    if (action === 'prev') showProject(index - 1);
    if (action === 'next') showProject(index + 1);
  });
  modal.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') showProject(index - 1);
    if (event.key === 'ArrowRight') showProject(index + 1);
  });
  modal.addEventListener('close', () => {
    document.body.classList.remove('locked');
    if (opener) opener.focus({ preventScroll: true });
  });

  /* ---------- Contact form ---------- */
  const form = $('#contact-form');
  const note = $('#form-note');
  const button = $('button', form);

  if (FORM_ENDPOINT) {
    button.textContent = 'Send message';
    note.textContent = '';
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const data = new FormData(form);

    if (!FORM_ENDPOINT) {
      const body = `${data.get('message')}\n\nName: ${data.get('name')}\nEmail: ${data.get('email')}`;
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(data.get('subject'))}&body=${encodeURIComponent(body)}`;
      note.textContent = `Press send in your email app to finish. If nothing opened, email ${EMAIL}.`;
      return;
    }

    button.disabled = true;
    note.textContent = 'Sending your message.';
    try {
      const response = await fetch(FORM_ENDPOINT, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(response.status);
      form.reset();
      note.textContent = 'Message sent.';
    } catch {
      note.textContent = `The message was not sent. Please email ${EMAIL}.`;
    } finally {
      button.disabled = false;
    }
  });
})();
