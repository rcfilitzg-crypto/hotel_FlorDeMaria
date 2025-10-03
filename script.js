// script.js (reemplazar archivo actual)

// Estado global
let bookings = [];

// Cerrar popup de bienvenida
function closeWelcomePopup() {
  const popup = document.getElementById('welcome-popup');
  if (popup) popup.style.display = 'none';
}

function parsePrice(raw) {
  if (typeof raw === 'number') return raw;
  if (!raw) return 0;
  const cleaned = String(raw).replace(/[^0-9.-]+/g, '');
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}

document.addEventListener('DOMContentLoaded', function() {
  const bookingPanel = document.getElementById('booking-panel');
  const bookingItems = document.getElementById('booking-items');
  const bookingTotalElem = document.getElementById('booking-total');

  // Renderiza la lista de reservas en el panel
  function renderBookings() {
    if (!bookingItems || !bookingTotalElem) return;

    bookingItems.innerHTML = '';

    if (bookings.length === 0) {
      bookingItems.innerHTML = '<p>No tienes reservas pendientes</p>';
      bookingTotalElem.textContent = '0.00';
      if (bookingPanel) bookingPanel.classList.remove('active');
      return;
    }

    bookings.forEach((b, idx) => {
      const item = document.createElement('div');
      item.className = 'booking-item';
      item.style.display = 'flex';
      item.style.justifyContent = 'space-between';
      item.style.marginBottom = '10px';
      item.innerHTML = `
        <span>${b.name} - Q${b.price.toFixed(2)}</span>
        <button type="button" class="remove-booking" data-index="${idx}">Eliminar</button>
      `;
      bookingItems.appendChild(item);
    });

    const total = bookings.reduce((s, b) => s + b.price, 0);
    bookingTotalElem.textContent = total.toFixed(2);
    if (bookingPanel) bookingPanel.classList.add('active');
  }

  // Añade reserva (expuesto en window para que los onclick inline funcionen)
  function addToBookingLocal(name, price) {
    bookings.push({ name, price: parsePrice(price) });
    renderBookings();
    flashBookingIcon();
  }
  // Exponer para onclick inline: addToBooking(...)
  window.addToBooking = addToBookingLocal;

  // Delegación: eliminar reservas
  document.body.addEventListener('click', function(e) {
    const removeBtn = e.target.closest('.remove-booking');
    if (removeBtn) {
      const idx = parseInt(removeBtn.dataset.index, 10);
      if (!Number.isNaN(idx)) {
        bookings.splice(idx, 1);
        renderBookings();
      }
      return;
    }
  });

  // Toggle del panel de reservas
  const bookingToggle = document.getElementById('booking-toggle');
  if (bookingToggle && bookingPanel) {
    bookingToggle.addEventListener('click', () => bookingPanel.classList.toggle('active'));
  }

  const closeBooking = document.getElementById('close-booking');
  if (closeBooking && bookingPanel) {
    closeBooking.addEventListener('click', () => bookingPanel.classList.remove('active'));
  }

  // Confirmar reservas -> WhatsApp
  const confirmBooking = document.getElementById('confirm-booking');
  if (confirmBooking) {
    confirmBooking.addEventListener('click', () => {
      if (bookings.length === 0) {
        alert('No tienes reservas pendientes');
        return;
      }

      let message = 'Hola! Quiero confirmar una reserva en *Hotel Flor de María*:\n\n';
      bookings.forEach(b => { message += `- ${b.name} - Q${b.price.toFixed(2)}\n`; });

      const total = bookings.reduce((s, b) => s + b.price, 0);
      message += `\n*Total estimado:* Q${total.toFixed(2)}`;

      // Vaciar reservas y actualizar UI
      bookings = [];
      renderBookings();

      // Redirigir a WhatsApp (usa encodeURIComponent)
      const whatsappNumber = '50256645206';
      const whatsappLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
      window.location.href = whatsappLink;
    });
  }

  // Formulario de Reservas -> WhatsApp
  const reservaForm = document.getElementById('reserva-form');
  if (reservaForm) {
    reservaForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(reservaForm);
      const nombre = data.get('nombre') || 'N/D';
      const telefono = data.get('telefono') || 'N/D';
      const personas = data.get('personas') || 'N/D';
      const llegada = data.get('llegada') || 'N/D';
      const salida = data.get('salida') || 'N/D';

      const msg = `Hola, me gustaría reservar en Hotel Flor de María:\n\nNombre: ${nombre}\nTeléfono: ${telefono}\nPersonas: ${personas}\nLlegada: ${llegada}\nSalida: ${salida}`;
      const whatsappNumber = '50256645206';
      window.location.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`;
    });
  }

  // Formulario de Contacto -> WhatsApp
  const contactoForm = document.getElementById('contacto-form');
  if (contactoForm) {
    contactoForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(contactoForm);
      const nombre = data.get('nombre') || 'N/D';
      const telefono = data.get('telefono') || 'N/D';
      const mensaje = data.get('mensaje') || '';
      const msg = `Hola, soy ${nombre}.\n\nTeléfono: ${telefono}\nMensaje: ${mensaje}`;
      const whatsappNumber = '50256645206';
      window.location.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`;
    });
  }

  // FAQ UX: cerrar otros al abrir uno
  document.querySelectorAll('.faq-item').forEach((d) => {
    d.addEventListener('toggle', () => {
      if (d.open) {
        document.querySelectorAll('.faq-item').forEach(o => { if (o !== d) o.open = false; });
      }
    });
  });

  // Scroll reveal
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  // Pequeña animación en el icono de reservas al agregar un item
  function flashBookingIcon() {
    const icon = document.getElementById('booking-toggle');
    if (!icon) return;
    icon.classList.add('booking-added');
    setTimeout(() => icon.classList.remove('booking-added'), 800);
  }

  // Inicializa panel
  renderBookings();
});

// === Carrusel Portafolio ===
const track = document.querySelector('.carousel-track');
const prevBtn = document.querySelector('.carousel-btn.prev');
const nextBtn = document.querySelector('.carousel-btn.next');
let index = 0;

nextBtn.addEventListener('click', () => {
  if (index < track.children.length - 1) {
    index++;
  } else {
    index = 0; // vuelve al inicio
  }
  track.style.transform = `translateX(-${index * 100}%)`;
});

prevBtn.addEventListener('click', () => {
  if (index > 0) {
    index--;
  } else {
    index = track.children.length - 1; // va al final
  }
  track.style.transform = `translateX(-${index * 100}%)`;
});
