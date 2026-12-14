(() => {
  const section = document.getElementById('kundenstimmen');
  if (!section) return;

  const slides = [...section.querySelectorAll('.testimonial')];
  if (slides.length < 2) return;

  const controls = section.querySelector('.testimonials__controls');
  const status = controls.querySelector('[role="status"]');
  let current = 0;

  slides.slice(1).forEach(slide => { slide.hidden = true; });
  controls.hidden = false;

  controls.querySelectorAll('[data-testimonial-step]').forEach(button => {
    button.addEventListener('click', () => {
      slides[current].hidden = true;
      current = (current + Number(button.dataset.testimonialStep) + slides.length) % slides.length;
      slides[current].hidden = false;
      const name = slides[current].querySelector('.testimonial__name').textContent;
      status.textContent = `Kundenstimme ${current + 1} von ${slides.length}. ${name}`;
    });
  });
})();
