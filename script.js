
(() => {
  "use strict";

  const STORAGE_KEY = "medicare_appointments_v1";
  const MAX_DAYS_AHEAD = 90;

  const doctors = [
    {
      id: "d1",
      name: "Dr. Ananya Sharma",
      specialty: "General Physician",
      category: "General",
      experience: "12 years",
      rating: "4.9",
      fee: 500,
      image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=600&q=80",
      description: "Experienced in general health checkups, fever, infections and preventive healthcare."
    },
    {
      id: "d2",
      name: "Dr. Rahul Mehta",
      specialty: "Cardiologist",
      category: "Cardiology",
      experience: "15 years",
      rating: "4.9",
      fee: 800,
      image: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=600&q=80",
      description: "Specialist in heart health, blood pressure management and cardiovascular care."
    },
    {
      id: "d3",
      name: "Dr. Priya Nair",
      specialty: "Dermatologist",
      category: "Dermatology",
      experience: "10 years",
      rating: "4.8",
      fee: 600,
      image: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=600&q=80",
      description: "Provides care for skin conditions, acne, allergies and hair-related concerns."
    },
    {
      id: "d4",
      name: "Dr. Arjun Kumar",
      specialty: "Pediatrician",
      category: "Pediatrics",
      experience: "11 years",
      rating: "4.9",
      fee: 550,
      image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=600&q=80",
      description: "Focused on child wellness, growth monitoring and general pediatric care."
    },
    {
      id: "d5",
      name: "Dr. Meera Iyer",
      specialty: "Gynecologist",
      category: "Gynecology",
      experience: "14 years",
      rating: "4.9",
      fee: 700,
      image: "https://images.unsplash.com/photo-1551601651-2a8555f1a136?auto=format&fit=crop&w=600&q=80",
      description: "Specialist in women's health, wellness consultations and preventive care."
    },
    {
      id: "d6",
      name: "Dr. Karthik Rao",
      specialty: "Neurologist",
      category: "Neurology",
      experience: "13 years",
      rating: "4.8",
      fee: 900,
      image: "https://images.unsplash.com/photo-1612531386530-97286d97c2d2?auto=format&fit=crop&w=600&q=80",
      description: "Provides consultations for headaches, nerve conditions and neurological health."
    }
  ];

  const specialties = [
    { name: "General Physician", category: "General", icon: "fa-stethoscope", description: "Everyday health and checkups" },
    { name: "Cardiology", category: "Cardiology", icon: "fa-heart-pulse", description: "Heart and cardiovascular care" },
    { name: "Dermatology", category: "Dermatology", icon: "fa-hand-dots", description: "Skin, hair and nail care" },
    { name: "Pediatrics", category: "Pediatrics", icon: "fa-baby", description: "Healthcare for children" },
    { name: "Gynecology", category: "Gynecology", icon: "fa-person-pregnant", description: "Women's health and wellness" },
    { name: "Neurology", category: "Neurology", icon: "fa-brain", description: "Brain and nervous system care" }
  ];

  const timeSlots = [
    "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM",
    "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM",
    "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM",
    "04:00 PM", "04:30 PM", "05:00 PM", "05:30 PM"
  ];

  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

  const bookingForm = $("#bookingForm");
  const doctorSelect = $("#doctorSelect");
  const dateInput = $("#appointmentDate");
  const timeSelect = $("#appointmentTime");
  const doctorGrid = $("#doctorGrid");
  const specGrid = $("#specGrid");
  const apptList = $("#apptList");
  const successModal = $("#successModal");
  const confirmModal = $("#confirmModal");

  let appointments = loadAppointments();
  let doctorFilter = "All";
  let appointmentFilter = "all";
  let pendingAction = null;

  function loadAppointments() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const data = saved ? JSON.parse(saved) : [];
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error("Unable to load appointments:", error);
      return [];
    }
  }

  function saveAppointments() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
      return true;
    } catch (error) {
      console.error("Unable to save appointments:", error);
      showToast("Unable to save data. Check browser storage.", "error");
      return false;
    }
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  function todayString() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function dateAfterDays(days) {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() + days);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function parseDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return null;
    const date = new Date(`${value}T12:00:00`);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function formatDate(value) {
    const date = parseDate(value);
    if (!date) return "Invalid date";
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  function getDateParts(value) {
    const date = parseDate(value);
    if (!date) return { day: "--", month: "---" };
    return {
      day: date.getDate(),
      month: date.toLocaleDateString("en-IN", { month: "short" })
    };
  }

  function getDoctor(id) {
    return doctors.find(doctor => doctor.id === id);
  }

  function isSunday(value) {
    const date = parseDate(value);
    return date ? date.getDay() === 0 : false;
  }

  function isPastDate(value) {
    return value < todayString();
  }

  function isValidDate(value) {
    return Boolean(
      value &&
      parseDate(value) &&
      !isPastDate(value) &&
      value <= dateAfterDays(MAX_DAYS_AHEAD) &&
      !isSunday(value)
    );
  }

  function isSlotTaken(doctorId, date, time) {
    return appointments.some(item =>
      item.doctorId === doctorId &&
      item.date === date &&
      item.time === time &&
      item.status !== "cancelled"
    );
  }

  function getAppointmentStatus(item) {
    if (item.status === "cancelled") return "cancelled";
    if (item.date < todayString()) return "completed";
    return "upcoming";
  }

  function showToast(message, type = "success") {
    const container = $("#toastContainer");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;

    const icons = {
      success: "fa-circle-check",
      error: "fa-circle-exclamation",
      info: "fa-circle-info"
    };

    const icon = document.createElement("i");
    icon.className = `fa-solid ${icons[type] || icons.info}`;

    const text = document.createElement("span");
    text.textContent = message;

    toast.append(icon, text);
    container.appendChild(toast);

    window.setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(20px)";
      window.setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  function renderSpecialties() {
    if (!specGrid) return;

    specGrid.innerHTML = specialties.map(item => `
      <button class="spec-card" type="button" data-specialty="${escapeHTML(item.category)}">
        <span class="spec-icon"><i class="fa-solid ${escapeHTML(item.icon)}"></i></span>
        <span>
          <h3>${escapeHTML(item.name)}</h3>
          <p>${escapeHTML(item.description)}</p>
        </span>
        <i class="fa-solid fa-arrow-right spec-arrow"></i>
      </button>
    `).join("");
  }

  function renderDoctorFilters() {
    const container = $("#doctorFilters");
    if (!container) return;

    const filters = ["All", ...specialties.map(item => item.category)];

    container.innerHTML = filters.map(filter => `
      <button
        type="button"
        class="chip ${doctorFilter === filter ? "active" : ""}"
        data-doctor-filter="${escapeHTML(filter)}"
        aria-pressed="${doctorFilter === filter}"
      >${escapeHTML(filter)}</button>
    `).join("");
  }

  function renderDoctors() {
    if (!doctorGrid) return;

    const filtered = doctorFilter === "All"
      ? doctors
      : doctors.filter(doctor => doctor.category === doctorFilter);

    if (!filtered.length) {
      doctorGrid.innerHTML = `<div class="empty-doctors">No doctors found in this specialty.</div>`;
      return;
    }

    doctorGrid.innerHTML = filtered.map(doctor => `
      <article class="doctor-card">
        <div class="doctor-image-wrap">
          <img
            class="doctor-image"
            src="${escapeHTML(doctor.image)}"
            alt="${escapeHTML(doctor.name)}"
            loading="lazy"
            onerror="this.style.display='none'"
          >
          <span class="doctor-availability"><i class="fa-solid fa-circle-check"></i> Available</span>
        </div>
        <div class="doctor-content">
          <span class="doctor-specialty">${escapeHTML(doctor.specialty)}</span>
          <h3>${escapeHTML(doctor.name)}</h3>
          <div class="doctor-meta">
            <span><i class="fa-solid fa-star"></i> ${escapeHTML(doctor.rating)}</span>
            <span><i class="fa-regular fa-clock"></i> ${escapeHTML(doctor.experience)}</span>
          </div>
          <p class="doctor-description">${escapeHTML(doctor.description)}</p>
          <div class="doctor-bottom">
            <span class="doctor-fee">₹${doctor.fee}<small>Consultation fee</small></span>
            <button class="btn btn-primary" type="button" data-book-doctor="${doctor.id}">
              Book Now <i class="fa-solid fa-arrow-right"></i>
            </button>
          </div>
        </div>
      </article>
    `).join("");
  }

  function populateDoctorSelect() {
    if (!doctorSelect) return;

    doctorSelect.innerHTML = `
      <option value="">Choose a doctor</option>
      ${doctors.map(doctor => `
        <option value="${doctor.id}">${escapeHTML(doctor.name)} — ${escapeHTML(doctor.specialty)}</option>
      `).join("")}
    `;
  }

  function updateDoctorPreview() {
    const preview = $("#doctorPreview");
    if (!preview) return;

    const doctor = getDoctor(doctorSelect.value);

    if (!doctor) {
      preview.hidden = true;
      preview.textContent = "";
      return;
    }

    preview.hidden = false;
    preview.textContent = `${doctor.specialty} • ${doctor.experience} experience • ₹${doctor.fee} consultation`;
  }

  function updateTimeSlots() {
    if (!timeSelect) return;

    const doctorId = doctorSelect.value;
    const date = dateInput.value;

    timeSelect.innerHTML = "";
    timeSelect.disabled = true;

    if (!doctorId || !date) {
      timeSelect.innerHTML = `<option value="">Select doctor & date first</option>`;
      updateSlotHint("Choose a doctor and appointment date first.");
      return;
    }

    if (!isValidDate(date)) {
      timeSelect.innerHTML = `<option value="">Choose a valid date</option>`;
      updateSlotHint(isSunday(date) ? "Clinic is closed on Sundays." : "Choose a date within the next 90 days.");
      return;
    }

    const available = timeSlots.filter(slot => !isSlotTaken(doctorId, date, slot));

    if (!available.length) {
      timeSelect.innerHTML = `<option value="">No slots available</option>`;
      updateSlotHint("All time slots are booked for this date. Try another date.");
      return;
    }

    timeSelect.innerHTML = `
      <option value="">Select a time slot</option>
      ${available.map(slot => `<option value="${slot}">${slot}</option>`).join("")}
    `;

    timeSelect.disabled = false;
    updateSlotHint(`${available.length} time slots available.`);
  }

  function updateSlotHint(message) {
    const hint = $("#slotHint");
    if (hint) hint.textContent = message;
  }

  function clearFieldError(name) {
    const field = $(`[data-field="${name}"]`);
    if (field) {
      field.classList.remove("error");
      const error = $(".error-msg", field);
      if (error) error.textContent = "";
    }
  }

  function setFieldError(name, message) {
    const field = $(`[data-field="${name}"]`);
    if (!field) return;

    field.classList.add("error");
    const error = $(".error-msg", field);
    if (error) error.textContent = message;
  }

  function clearAllErrors() {
    $$(".field").forEach(field => {
      field.classList.remove("error");
      const error = $(".error-msg", field);
      if (error) error.textContent = "";
    });
  }

  function validateForm() {
    clearAllErrors();

    let valid = true;

    const name = $("#patientName").value.trim();
    const phone = $("#patientPhone").value.trim();
    const doctorId = doctorSelect.value;
    const date = dateInput.value;
    const time = timeSelect.value;

    if (name.length < 2 || !/^[\p{L}\s.'-]+$/u.test(name)) {
      setFieldError("name", "Enter a valid full name.");
      valid = false;
    }

    const cleanPhone = phone.replace(/[\s-]/g, "");
    if (!/^(?:\+91)?[6-9]\d{9}$/.test(cleanPhone)) {
      setFieldError("phone", "Enter a valid 10-digit Indian mobile number.");
      valid = false;
    }

    if (!getDoctor(doctorId)) {
      setFieldError("doctor", "Please select a doctor.");
      valid = false;
    }

    if (!isValidDate(date)) {
      setFieldError("date", isSunday(date) ? "Clinic is closed on Sundays." : "Choose a valid date within the next 90 days.");
      valid = false;
    }

    if (!time || !timeSlots.includes(time)) {
      setFieldError("time", "Please select an available time slot.");
      valid = false;
    } else if (isSlotTaken(doctorId, date, time)) {
      setFieldError("time", "This slot has just been booked. Please choose another.");
      updateTimeSlots();
      valid = false;
    }

    if (!valid) {
      const firstError = $(".field.error input, .field.error select");
      if (firstError) firstError.focus();
    }

    return valid;
  }

  function createAppointment() {
    const doctor = getDoctor(doctorSelect.value);
    if (!doctor) return;

    const appointment = {
      id: `MC-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
      name: $("#patientName").value.trim(),
      phone: $("#patientPhone").value.trim(),
      doctorId: doctor.id,
      doctorName: doctor.name,
      specialty: doctor.specialty,
      fee: doctor.fee,
      date: dateInput.value,
      time: timeSelect.value,
      reason: $("#reason").value.trim(),
      status: "upcoming",
      createdAt: new Date().toISOString()
    };

    appointments.push(appointment);

    if (!saveAppointments()) {
      appointments.pop();
      return;
    }

    renderAppointments();
    showSuccessModal(appointment);

    bookingForm.reset();
    clearAllErrors();
    updateDoctorPreview();
    updateTimeSlots();
  }

  function showSuccessModal(item) {
    const summary = $("#successSummary");
    if (!summary) return;

    const rows = [
      ["Booking ID", item.id],
      ["Patient", item.name],
      ["Doctor", item.doctorName],
      ["Date", formatDate(item.date)],
      ["Time", item.time],
      ["Consultation fee", `₹${item.fee}`]
    ];

    summary.innerHTML = rows.map(([label, value]) => `
      <div class="summary-row">
        <span>${escapeHTML(label)}</span>
        <strong>${escapeHTML(value)}</strong>
      </div>
    `).join("");

    openModal(successModal);
  }

  function openModal(modal) {
    if (!modal) return;
    modal.hidden = false;
    document.body.style.overflow = "hidden";

    const card = $(".modal-card", modal);
    if (card) card.focus();
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.hidden = true;

    if (!successModal || successModal.hidden) {
      if (!confirmModal || confirmModal.hidden) {
        document.body.style.overflow = "";
      }
    }
  }

  function askConfirmation(message, callback) {
    const text = $("#confirmText");
    if (text) text.textContent = message;

    pendingAction = callback;
    openModal(confirmModal);
  }

  function renderAppointments() {
    if (!apptList) return;

    const counts = {
      all: appointments.length,
      upcoming: 0,
      completed: 0,
      cancelled: 0
    };

    appointments.forEach(item => {
      counts[getAppointmentStatus(item)]++;
    });

    Object.entries(counts).forEach(([key, value]) => {
      const element = $(`[data-count="${key}"]`);
      if (element) element.textContent = value;
    });

    const badge = $("#navBadge");
    if (badge) {
      badge.textContent = counts.upcoming;
      badge.hidden = counts.upcoming === 0;
    }

    const historyButton = $("#clearHistoryBtn");
    if (historyButton) {
      historyButton.hidden = counts.completed + counts.cancelled === 0;
    }

    const filtered = appointments
      .map(item => ({ ...item, currentStatus: getAppointmentStatus(item) }))
      .filter(item => appointmentFilter === "all" || item.currentStatus === appointmentFilter)
      .sort((a, b) => {
        if (a.currentStatus === "upcoming" && b.currentStatus !== "upcoming") return -1;
        if (b.currentStatus === "upcoming" && a.currentStatus !== "upcoming") return 1;
        return new Date(a.date) - new Date(b.date);
      });

    if (!filtered.length) {
      const messages = {
        all: ["No appointments yet", "Your bookings will appear here after you schedule a visit."],
        upcoming: ["No upcoming appointments", "You do not have any upcoming visits right now."],
        completed: ["No completed appointments", "Your completed visits will appear here."],
        cancelled: ["No cancelled appointments", "You have no cancelled appointments."]
      };

      const [heading, description] = messages[appointmentFilter];

      apptList.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon"><i class="fa-regular fa-calendar-check"></i></div>
          <h3>${heading}</h3>
          <p>${description}</p>
          ${appointmentFilter === "all" || appointmentFilter === "upcoming"
            ? `<a href="#book" class="btn btn-primary">Book an Appointment</a>`
            : ""}
        </div>
      `;
      return;
    }

    apptList.innerHTML = filtered.map(item => {
      const dateParts = getDateParts(item.date);
      const canCancel = item.currentStatus === "upcoming";

      return `
        <article class="appt-card">
          <div class="appt-date-box">
            <strong>${dateParts.day}</strong>
            <span>${dateParts.month}</span>
          </div>
          <div class="appt-details">
            <h3>${escapeHTML(item.doctorName || "Doctor")}</h3>
            <p><i class="fa-solid fa-stethoscope"></i> ${escapeHTML(item.specialty || "Specialist")}</p>
            <p><i class="fa-regular fa-clock"></i> ${escapeHTML(item.time)} &nbsp; <i class="fa-solid fa-indian-rupee-sign"></i> ${item.fee}</p>
            <p><i class="fa-regular fa-user"></i> ${escapeHTML(item.name)}</p>
            ${item.reason ? `<p class="appt-reason"><i class="fa-regular fa-comment"></i> ${escapeHTML(item.reason)}</p>` : ""}
            <p><i class="fa-solid fa-hashtag"></i> ${escapeHTML(item.id)}</p>
          </div>
          <div class="appt-actions">
            <span class="status ${item.currentStatus}">${item.currentStatus}</span>
            ${canCancel ? `<button type="button" data-cancel="${escapeHTML(item.id)}"><i class="fa-regular fa-calendar-xmark"></i> Cancel booking</button>` : ""}
          </div>
        </article>
      `;
    }).join("");
  }

  function cancelAppointment(id) {
    const item = appointments.find(appointment => appointment.id === id);
    if (!item || getAppointmentStatus(item) !== "upcoming") return;

    askConfirmation(
      `Cancel your appointment with ${item.doctorName} on ${formatDate(item.date)} at ${item.time}?`,
      () => {
        item.status = "cancelled";

        if (saveAppointments()) {
          renderAppointments();
          updateTimeSlots();
          showToast("Appointment cancelled successfully.", "success");
        }
      }
    );
  }

  function clearHistory() {
    const oldAppointments = appointments;
    appointments = appointments.filter(item => getAppointmentStatus(item) === "upcoming");

    if (!saveAppointments()) {
      appointments = oldAppointments;
      return;
    }

    renderAppointments();
    showToast("Completed and cancelled history cleared.", "success");
  }

  function setDoctorAndBook(id) {
    const doctor = getDoctor(id);
    if (!doctor) return;

    doctorSelect.value = id;
    updateDoctorPreview();
    updateTimeSlots();

    $("#book").scrollIntoView({ behavior: "smooth" });
    showToast(`${doctor.name} selected. Choose a date and time.`, "info");
  }

  function setupDateLimits() {
    if (!dateInput) return;

    dateInput.min = todayString();
    dateInput.max = dateAfterDays(MAX_DAYS_AHEAD);
  }

  function setupHeroAvatars() {
    const container = $("#heroAvatars");
    if (!container) return;

    container.innerHTML = doctors.slice(0, 3).map(doctor => `
      <img src="${escapeHTML(doctor.image)}" alt="" loading="lazy" onerror="this.style.display='none'">
    `).join("");
  }

  function setupCounts() {
    $$("[data-doctor-count]").forEach(element => {
      element.textContent = doctors.length;
    });

    $$("[data-specialty-count]").forEach(element => {
      element.textContent = specialties.length;
    });

    const year = $("#year");
    if (year) year.textContent = new Date().getFullYear();
  }

  function setupNavigation() {
    const toggle = $("#navToggle");
    const nav = $("#nav");

    if (toggle && nav) {
      toggle.addEventListener("click", () => {
        const isOpen = nav.classList.toggle("open");
        toggle.setAttribute("aria-expanded", String(isOpen));
        toggle.innerHTML = isOpen
          ? '<i class="fa-solid fa-xmark"></i>'
          : '<i class="fa-solid fa-bars"></i>';
      });

      $$(".nav-link, .nav-cta", nav).forEach(link => {
        link.addEventListener("click", () => {
          nav.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
        });
      });
    }

    window.addEventListener("scroll", () => {
      const header = $("#header");
      if (header) {
        header.style.boxShadow = window.scrollY > 15
          ? "0 5px 22px rgba(20,58,71,.07)"
          : "none";
      }
    }, { passive: true });
  }

  function setupReveal() {
    const elements = $$(".reveal");

    if (!("IntersectionObserver" in window)) {
      elements.forEach(element => element.classList.add("visible"));
      return;
    }

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    elements.forEach(element => observer.observe(element));
  }

  function setupEvents() {
    if (bookingForm) {
      bookingForm.addEventListener("submit", event => {
        event.preventDefault();

        if (!validateForm()) {
          showToast("Please correct the highlighted fields.", "error");
          return;
        }

        createAppointment();
      });

      bookingForm.addEventListener("input", event => {
        const field = event.target.closest(".field");
        if (field) {
          field.classList.remove("error");
          const error = $(".error-msg", field);
          if (error) error.textContent = "";
        }
      });
    }

    if (doctorSelect) {
      doctorSelect.addEventListener("change", () => {
        updateDoctorPreview();
        updateTimeSlots();
        clearFieldError("doctor");
        clearFieldError("time");
      });
    }

    if (dateInput) {
      dateInput.addEventListener("change", () => {
        updateTimeSlots();
        clearFieldError("date");
        clearFieldError("time");
      });
    }

    if (specGrid) {
      specGrid.addEventListener("click", event => {
        const button = event.target.closest("[data-specialty]");
        if (!button) return;

        doctorFilter = button.dataset.specialty;
        renderDoctorFilters();
        renderDoctors();

        $("#doctors").scrollIntoView({ behavior: "smooth" });
      });
    }

    const filters = $("#doctorFilters");
    if (filters) {
      filters.addEventListener("click", event => {
        const button = event.target.closest("[data-doctor-filter]");
        if (!button) return;

        doctorFilter = button.dataset.doctorFilter;
        renderDoctorFilters();
        renderDoctors();
      });
    }

    if (doctorGrid) {
      doctorGrid.addEventListener("click", event => {
        const button = event.target.closest("[data-book-doctor]");
        if (!button) return;

        setDoctorAndBook(button.dataset.bookDoctor);
      });
    }

    const apptFilters = $("#apptFilters");
    if (apptFilters) {
      apptFilters.addEventListener("click", event => {
        const button = event.target.closest("[data-filter]");
        if (!button) return;

        appointmentFilter = button.dataset.filter;

        $$("[data-filter]", apptFilters).forEach(item => {
          const active = item === button;
          item.classList.toggle("active", active);
          item.setAttribute("aria-pressed", String(active));
        });

        renderAppointments();
      });
    }

    if (apptList) {
      apptList.addEventListener("click", event => {
        const button = event.target.closest("[data-cancel]");
        if (button) cancelAppointment(button.dataset.cancel);
      });
    }

    const clearButton = $("#clearHistoryBtn");
    if (clearButton) {
      clearButton.addEventListener("click", () => {
        askConfirmation(
          "This will permanently clear all completed and cancelled appointment history from this browser.",
          clearHistory
        );
      });
    }

    [successModal, confirmModal].forEach(modal => {
      if (!modal) return;

      modal.addEventListener("click", event => {
        if (event.target.matches("[data-close]")) {
          closeModal(modal);
          if (modal === confirmModal) pendingAction = null;
        }
      });
    });

    const confirmYes = $("#confirmYes");
    if (confirmYes) {
      confirmYes.addEventListener("click", () => {
        const action = pendingAction;
        pendingAction = null;
        closeModal(confirmModal);
        if (typeof action === "function") action();
      });
    }

    const confirmNo = $("#confirmNo");
    if (confirmNo) {
      confirmNo.addEventListener("click", () => {
        pendingAction = null;
        closeModal(confirmModal);
      });
    }

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        [successModal, confirmModal].forEach(modal => {
          if (modal && !modal.hidden) closeModal(modal);
        });
        pendingAction = null;
      }
    });
  }

  function init() {
    renderSpecialties();
    renderDoctorFilters();
    renderDoctors();
    populateDoctorSelect();
    setupDateLimits();
    setupHeroAvatars();
    setupCounts();
    setupNavigation();
    setupReveal();
    setupEvents();
    updateDoctorPreview();
    updateTimeSlots();
    renderAppointments();

    console.log("MediCare Healthcare Appointment System initialized successfully.");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
