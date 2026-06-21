// CleanCo - Premium Luxury Cleaning Website Script

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  /*--------------------------------------------------------------
  # 1. Custom Cursor logic
  --------------------------------------------------------------*/
  const cursorDot = document.getElementById('customCursor');
  const cursorRing = document.getElementById('customCursorRing');
  
  if (cursorDot && cursorRing) {
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      
      // Instantly position the dot
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
    });

    // Smoothly lag the outer ring
    const animateRing = () => {
      const delay = 8; // speed divider
      ringX += (mouseX - ringX) / delay;
      ringY += (mouseY - ringY) / delay;

      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;

      requestAnimationFrame(animateRing);
    };
    animateRing();

    // Hover triggers: Scale up ring on hoverable tags
    const hoverables = 'a, button, .wizard-selector-card, .pill-btn, .freq-card, .checkbox-card, input, textarea, select';
    
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(hoverables)) {
        cursorRing.classList.add('hovered');
      }
    });

    document.addEventListener('mouseout', (e) => {
      if (!e.target.closest(hoverables)) {
        cursorRing.classList.remove('hovered');
      }
    });
  }


  /*--------------------------------------------------------------
  # 2. Header scroll transitions & active link highlighters
  --------------------------------------------------------------*/
  const header = document.getElementById('header');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  const handleScroll = () => {
    // Glassmorphism state toggler
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // Scroll Spy active navigation indicator
    let currentSectionId = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 150;
      const sectionHeight = section.offsetHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        currentSectionId = section.getAttribute('id');
      }
    });

    if (currentSectionId) {
      navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentSectionId}`) {
          link.classList.add('active');
        }
      });
    }
  };

  window.addEventListener('scroll', handleScroll);
  handleScroll();


  /*--------------------------------------------------------------
  # 3. Mobile Hamburger menu Overlay
  --------------------------------------------------------------*/
  const mobileMenuToggle = document.getElementById('mobileMenuToggle');
  const mobileNavOverlay = document.getElementById('mobileNavOverlay');
  const mobileOverlayLinks = document.querySelectorAll('.mobile-nav-link');

  const toggleMobileNav = () => {
    const isOpen = mobileMenuToggle.getAttribute('aria-expanded') === 'true';
    mobileMenuToggle.setAttribute('aria-expanded', !isOpen);
    mobileNavOverlay.classList.toggle('open');
    document.body.style.overflow = isOpen ? '' : 'hidden'; // lock page scroll
  };

  mobileMenuToggle.addEventListener('click', toggleMobileNav);

  mobileOverlayLinks.forEach(link => {
    link.addEventListener('click', () => {
      mobileMenuToggle.setAttribute('aria-expanded', 'false');
      mobileNavOverlay.classList.remove('open');
      document.body.style.overflow = '';
    });
  });


  /*--------------------------------------------------------------
  # 4. Scroll-Trigger Animation Controller
  --------------------------------------------------------------*/
  const animatedElements = document.querySelectorAll('.fade-up');

  if ('IntersectionObserver' in window) {
    const fadeObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animated');
          observer.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      threshold: 0.05,
      rootMargin: '0px 0px -60px 0px'
    });

    animatedElements.forEach(elem => fadeObserver.observe(elem));
  } else {
    animatedElements.forEach(elem => elem.classList.add('animated'));
  }


  /*--------------------------------------------------------------
  # 5. Interactive Before & After comparison slider
  --------------------------------------------------------------*/
  const sliderContainer = document.getElementById('sliderContainer');
  const afterContainer = document.getElementById('afterContainer');
  const dragHandle = document.getElementById('dragHandle');
  
  if (sliderContainer && afterContainer && dragHandle) {
    let isDragging = false;

    // Custom cursor text hover listener
    sliderContainer.addEventListener('mouseenter', () => {
      if (cursorRing) cursorRing.classList.add('slider-hover');
    });

    sliderContainer.addEventListener('mouseleave', () => {
      if (!isDragging && cursorRing) {
        cursorRing.classList.remove('slider-hover');
      }
    });

    const setPosition = (clientX) => {
      const rect = sliderContainer.getBoundingClientRect();
      const relativeX = clientX - rect.left;
      let percentage = (relativeX / rect.width) * 100;
      
      // Clamp between 0 and 100%
      percentage = Math.max(0, Math.min(100, percentage));

      // Clip After image overlay and position slider handle line
      afterContainer.style.clipPath = `polygon(0 0, ${percentage}% 0, ${percentage}% 100%, 0 100%)`;
      dragHandle.style.left = `${percentage}%`;
    };

    // Drag Actions
    const startDrag = (e) => {
      isDragging = true;
      setPosition(e.clientX || e.touches[0].clientX);
    };

    const dragMove = (e) => {
      if (!isDragging) return;
      if (e.cancelable) {
        e.preventDefault();
      }
      setPosition(e.clientX || (e.touches && e.touches[0].clientX));
    };

    const stopDrag = () => {
      isDragging = false;
      const isHovered = document.querySelector('#sliderContainer:hover');
      if (!isHovered && cursorRing) {
        cursorRing.classList.remove('slider-hover');
      }
    };

    // Mouse Listeners
    sliderContainer.addEventListener('mousedown', startDrag);
    window.addEventListener('mousemove', dragMove);
    window.addEventListener('mouseup', stopDrag);

    // Touch Listeners
    sliderContainer.addEventListener('touchstart', startDrag, { passive: true });
    window.addEventListener('touchmove', dragMove, { passive: false });
    window.addEventListener('touchend', stopDrag);

    // Auto-demo Intro Animation: wiggles slider on mount to prompt interaction
    const introAnimation = () => {
      let step = 0;
      const animateDemo = () => {
        step++;
        if (isDragging) return; // cancel intro if user takes control
        
        let targetPercent = 50;
        if (step < 25) {
          // Slide left to 30%
          targetPercent = 50 - (20 * (step / 25));
        } else if (step < 75) {
          // Slide right to 70%
          targetPercent = 30 + (40 * ((step - 25) / 50));
        } else if (step < 100) {
          // Slide back to center (50%)
          targetPercent = 70 - (20 * ((step - 75) / 25));
        } else {
          return; // done
        }

        afterContainer.style.clipPath = `polygon(0 0, ${targetPercent}% 0, ${targetPercent}% 100%, 0 100%)`;
        dragHandle.style.left = `${targetPercent}%`;
        
        requestAnimationFrame(animateDemo);
      };
      // Start after short delay
      setTimeout(animateDemo, 1200);
    };
    introAnimation();
  }

  /* Category tabs room switcher */
  const tabButtons = document.querySelectorAll('.tab-btn');
  const beforeImg = document.getElementById('beforeImg');
  const afterImg = document.getElementById('afterImg');

  const imagesSources = {
    kitchen: { before: '/images/before-kitchen.png', after: '/images/after-kitchen.png' },
    bathroom: { before: '/images/before-bathroom.png', after: '/images/after-bathroom.png' },
    living: { before: '/images/before-living.png', after: '/images/after-living.png' },
    office: { before: '/images/before-office.png', after: '/images/after-office.png' }
  };

  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      const category = button.getAttribute('data-category');
      if (!imagesSources[category]) return;

      // Remove active from all tabs, add to current
      tabButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');

      // Simple transitions: fade out, swap source, fade back in
      if (sliderContainer) {
        sliderContainer.style.opacity = '0.3';
        sliderContainer.style.transition = 'opacity 0.2s';
        
        setTimeout(() => {
          beforeImg.src = imagesSources[category].before;
          afterImg.src = imagesSources[category].after;
          sliderContainer.style.opacity = '1';
        }, 200);
      }
    });
  });


  /*--------------------------------------------------------------
  # 6. Booking Wizard Form Panel
  --------------------------------------------------------------*/
  const wizardForm = document.getElementById('wizardForm');
  const successState = document.getElementById('successState');
  const wizardSteps = document.querySelectorAll('.wizard-step');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const submitBtn = document.getElementById('submitBtn');

  // Estimate labels
  const estimatePrice = document.getElementById('estimatePrice');
  const progressText = document.getElementById('progressText');
  const progressFill = document.getElementById('progressFill');

  let currentStep = 1;
  const totalSteps = wizardSteps.length;

  /* Form Selection State Variables */
  let selectedService = 'home';
  let basePrice = 120;
  let bedroomAddPrice = 0;
  let bathroomAddPrice = 0;
  let extrasPrice = 0;
  let frequencyDiscount = 1;

  // Recalculates estimated price live
  const updatePriceEstimate = () => {
    const rawTotal = (basePrice + bedroomAddPrice + bathroomAddPrice + extrasPrice) * frequencyDiscount;
    const finalTotal = Math.round(rawTotal);
    
    // Create estimate range (+/- $15 for realism)
    const minRange = Math.round(finalTotal * 0.95);
    const maxRange = Math.round(finalTotal * 1.05);

    estimatePrice.textContent = `$${minRange}–$${maxRange}`;
  };

  // Step Indicator update
  const updateWizardIndicator = () => {
    progressText.textContent = `Step ${currentStep} of ${totalSteps}`;
    const fillPercent = (currentStep / totalSteps) * 100;
    progressFill.style.width = `${fillPercent}%`;

    // Button states
    if (currentStep === 1) {
      prevBtn.style.display = 'none';
      nextBtn.style.display = 'inline-flex';
      submitBtn.style.display = 'none';
    } else if (currentStep === totalSteps) {
      prevBtn.style.display = 'inline-flex';
      nextBtn.style.display = 'none';
      submitBtn.style.display = 'inline-flex';
    } else {
      prevBtn.style.display = 'inline-flex';
      nextBtn.style.display = 'inline-flex';
      submitBtn.style.display = 'none';
    }
  };

  // Navigation handlers
  const goToStep = (stepNumber) => {
    wizardSteps.forEach(step => {
      step.classList.remove('active');
      if (parseInt(step.getAttribute('data-step')) === stepNumber) {
        step.classList.add('active');
      }
    });

    currentStep = stepNumber;
    updateWizardIndicator();
  };

  /* Step 1 Selector Handlers */
  const serviceCards = document.querySelectorAll('.wizard-selector-card');
  serviceCards.forEach(card => {
    card.addEventListener('click', () => {
      serviceCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      selectedService = card.getAttribute('data-value');
      basePrice = parseInt(card.getAttribute('data-price'));
      updatePriceEstimate();
    });
  });

  /* Step 2 Counter/Pill Handlers */
  const setupPillSelection = (groupContainerId, callback) => {
    const pills = document.querySelectorAll(`#${groupContainerId} .pill-btn`);
    pills.forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll(`#${groupContainerId} .pill-btn`).forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        callback(pill.getAttribute('data-value'), parseInt(pill.getAttribute('data-addprice') || 0));
      });
    });
  };

  setupPillSelection('propertyTypeGroup', () => {});
  
  setupPillSelection('bedroomsGroup', (val, addPrice) => {
    bedroomAddPrice = addPrice;
    updatePriceEstimate();
  });

  setupPillSelection('bathroomsGroup', (val, addPrice) => {
    bathroomAddPrice = addPrice;
    updatePriceEstimate();
  });

  /* Extras Checkbox changes */
  const extrasCheckboxes = document.querySelectorAll('.extras-checkbox-grid input[type="checkbox"]');
  extrasCheckboxes.forEach(cb => {
    cb.addEventListener('change', () => {
      extrasPrice = 0;
      extrasCheckboxes.forEach(c => {
        if (c.checked) {
          extrasPrice += parseInt(c.getAttribute('data-price'));
        }
      });
      updatePriceEstimate();
    });
  });

  /* Step 3 scheduling and frequency selectors */
  setupPillSelection('timeSlotGroup', () => {});

  const freqCards = document.querySelectorAll('.frequency-grid .freq-card');
  freqCards.forEach(card => {
    card.addEventListener('click', () => {
      freqCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      frequencyDiscount = parseFloat(card.getAttribute('data-discount'));
      updatePriceEstimate();
    });
  });

  // Check date bounds (must choose upcoming date)
  const bookingDateInput = document.getElementById('bookingDate');
  if (bookingDateInput) {
    const todayStr = new Date().toISOString().split('T')[0];
    bookingDateInput.min = todayStr; // Set min tag bounds to today
  }

  /* Form Step Validations */
  const validateStep = (stepNum) => {
    let isValid = true;

    if (stepNum === 3) {
      // Validate Date Input
      const dateVal = bookingDateInput.value;
      const group = bookingDateInput.closest('.form-field-group');
      if (!dateVal) {
        group.classList.add('invalid');
        isValid = false;
      } else {
        const chosenDate = new Date(dateVal + 'T00:00:00');
        const today = new Date();
        today.setHours(0,0,0,0);
        if (chosenDate < today) {
          group.classList.add('invalid');
          isValid = false;
        } else {
          group.classList.remove('invalid');
        }
      }
    }

    if (stepNum === 4) {
      // Validate contact fields
      const name = document.getElementById('fullName');
      const email = document.getElementById('email');
      const tel = document.getElementById('tel');
      const addr = document.getElementById('address');

      const validateField = (input, testFn) => {
        const group = input.closest('.form-field-group');
        if (!input.value.trim() || (testFn && !testFn(input.value.trim()))) {
          group.classList.add('invalid');
          isValid = false;
        } else {
          group.classList.remove('neutral');
          group.classList.remove('invalid');
        }
      };

      validateField(name);
      
      validateField(email, (val) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(val);
      });
      
      validateField(tel, (val) => {
        const phoneDigits = val.replace(/\D/g, '');
        return phoneDigits.length >= 10;
      });

      validateField(addr);
    }

    return isValid;
  };

  // Real-time input listeners to remove error classes
  const formFields = wizardForm.querySelectorAll('input, select, textarea');
  formFields.forEach(field => {
    field.addEventListener('input', () => {
      const group = field.closest('.form-field-group');
      if (group) group.classList.remove('invalid');
    });
  });

  // Next Click handler
  nextBtn.addEventListener('click', () => {
    if (validateStep(currentStep)) {
      goToStep(currentStep + 1);
    }
  });

  // Prev Click handler
  prevBtn.addEventListener('click', () => {
    goToStep(currentStep - 1);
  });

  // Wizard Submit booking
  wizardForm.addEventListener('submit', (e) => {
    e.preventDefault();

    if (validateStep(4)) {
      const clientName = document.getElementById('fullName').value;
      const clientEmail = document.getElementById('email').value;
      const chosenDateStr = bookingDateInput.value;

      // Format date for visual output
      const dateObj = new Date(chosenDateStr + 'T00:00:00');
      const formattedDate = dateObj.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      // Populate Success Labels
      document.getElementById('confName').textContent = clientName;
      document.getElementById('confDate').textContent = formattedDate;
      document.getElementById('confEmail').textContent = clientEmail;

      // Hide wizard headers and form
      document.querySelector('.form-wizard-header').style.display = 'none';
      wizardForm.style.display = 'none';

      // Show success screen
      successState.style.display = 'block';

      // Save reservation to local storage
      localStorage.setItem('cleancoBooking', JSON.stringify({
        name: clientName,
        email: clientEmail,
        phone: document.getElementById('tel').value,
        address: document.getElementById('address').value,
        service: selectedService,
        date: chosenDateStr,
        timestamp: new Date().toISOString()
      }));
    } else {
      // scroll to error
      const firstInvalid = wizardForm.querySelector('.form-field-group.invalid');
      if (firstInvalid) {
        firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  });

  // Restart Booking Wizard
  const restartBtn = document.getElementById('btnRestartWizard');
  if (restartBtn) {
    restartBtn.addEventListener('click', () => {
      // Reset form variables
      wizardForm.reset();
      selectedService = 'home';
      basePrice = 120;
      bedroomAddPrice = 0;
      bathroomAddPrice = 0;
      extrasPrice = 0;
      frequencyDiscount = 1;

      // Reset selection cards
      serviceCards.forEach(c => c.classList.remove('active'));
      document.querySelector('.wizard-selector-card[data-value="home"]').classList.add('active');

      // Reset pills
      const resetPills = (pillsContainerId) => {
        const pills = document.querySelectorAll(`#${pillsContainerId} .pill-btn`);
        pills.forEach(p => p.classList.remove('active'));
        if (pills.length > 0) pills[0].classList.add('active');
      };
      resetPills('propertyTypeGroup');
      resetPills('bedroomsGroup');
      resetPills('bathroomsGroup');
      resetPills('timeSlotGroup');

      // Reset freq cards
      freqCards.forEach(c => c.classList.remove('active'));
      document.querySelector('.frequency-grid .freq-card[data-value="onetime"]').classList.add('active');

      // Restore wizard form panels visibility
      successState.style.display = 'none';
      document.querySelector('.form-wizard-header').style.display = 'flex';
      wizardForm.style.display = 'flex';

      updatePriceEstimate();
      goToStep(1);
    });
  }

  // Calendar click actions
  const setupCalendarLinks = () => {
    const cals = ['addGoogleCal', 'addAppleCal', 'addOutlookCal'];
    cals.forEach(calId => {
      const btn = document.getElementById(calId);
      if (btn) {
        btn.addEventListener('click', () => {
          alert('Event calendar invite simulated! (ICS export in production)');
        });
      }
    });
  };
  setupCalendarLinks();


  /*--------------------------------------------------------------
  # 7. Count-Up Stats banner & Before/After stats observer
  --------------------------------------------------------------*/
  const statsElements = document.querySelectorAll('.stat-number, .banner-stat-num');

  const startCountUp = (element) => {
    const target = parseFloat(element.getAttribute('data-target'));
    const duration = 1500; // ms
    const decimals = parseInt(element.getAttribute('data-decimals') || 0);
    const startTime = performance.now();

    const updateCount = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // easeOutQuad transition
      const easeProgress = progress * (2 - progress);
      const currentVal = easeProgress * target;

      if (decimals > 0) {
        element.textContent = currentVal.toFixed(decimals);
      } else {
        element.textContent = Math.floor(currentVal).toLocaleString();
      }

      if (progress < 1) {
        requestAnimationFrame(updateCount);
      } else {
        // ensure target is exact
        if (decimals > 0) {
          element.textContent = target.toFixed(decimals);
        } else {
          element.textContent = target.toLocaleString();
        }
      }
    };

    requestAnimationFrame(updateCount);
  };

  if ('IntersectionObserver' in window) {
    const statsObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          startCountUp(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    statsElements.forEach(elem => statsObserver.observe(elem));
  } else {
    statsElements.forEach(elem => {
      const decimals = parseInt(elem.getAttribute('data-decimals') || 0);
      const target = parseFloat(elem.getAttribute('data-target'));
      elem.textContent = decimals > 0 ? target.toFixed(decimals) : target.toLocaleString();
    });
  }


  /*--------------------------------------------------------------
  # 8. Newsletter Signup Simulation
  --------------------------------------------------------------*/
  const newsletterForm = document.getElementById('newsletterForm');
  const newsletterSuccess = document.getElementById('newsletterSuccess');

  if (newsletterForm && newsletterSuccess) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailVal = document.getElementById('newsletterEmail').value;
      if (emailVal) {
        newsletterForm.style.display = 'none';
        document.querySelector('.newsletter-label').style.display = 'none';
        newsletterSuccess.style.display = 'block';
      }
    });
  }
});
