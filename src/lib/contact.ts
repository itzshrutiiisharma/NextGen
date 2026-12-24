export function initContactForm(): void {
  document.querySelectorAll<HTMLFormElement>('[data-contact-form]').forEach((form) => {
    const status = form.querySelector<HTMLElement>('[data-form-status]');
    if (!status) return;

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      status.classList.remove('is-error');

      const data = new FormData(form);
      const name = String(data.get('n') ?? '').trim();
      const company = String(data.get('c') ?? '').trim();
      const message = String(data.get('m') ?? '').trim();

      if (!name || !message) {
        status.classList.add('is-error');
        status.textContent = 'Please enter your name and project requirement.';
        return;
      }

      const subject = encodeURIComponent(`Enquiry from ${name}`);
      const body = encodeURIComponent(`${message}\n\n${name}${company ? `\n${company}` : ''}`);
      status.textContent = 'Opening your email app to send enquiry to engg.newtech@gmail.com…';
      window.location.href = `mailto:engg.newtech@gmail.com?subject=${subject}&body=${body}`;
    });
  });
}
