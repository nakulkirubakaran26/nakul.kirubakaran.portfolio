document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       NEURAL NETWORK CANVAS BACKGROUND
       ========================================================================== */
    const canvas = document.getElementById('neural-canvas');
    const ctx = canvas.getContext('2d');

    let particles = [];
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    // Mouse interaction configurations
    let mouse = {
        x: null,
        y: null,
        radius: 120,
        active: false
    };

    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        initParticles();
    });

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.active = true;
    });

    window.addEventListener('touchmove', (e) => {
        if (e.touches.length > 0) {
            mouse.x = e.touches[0].clientX;
            mouse.y = e.touches[0].clientY;
            mouse.active = true;
        }
    }, { passive: true });

    window.addEventListener('touchstart', (e) => {
        if (e.touches.length > 0) {
            mouse.x = e.touches[0].clientX;
            mouse.y = e.touches[0].clientY;
            mouse.active = true;
        }
    }, { passive: true });

    window.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
        mouse.active = false;
    });

    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            // Velocity vectors (slow floating movements)
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
            this.radius = Math.random() * 2 + 1;
            // Alternating particle colors (mostly teal, some muted slate)
            this.color = Math.random() > 0.3 ? '#ffffff' : '#8892b0';
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        }

        update() {
            // Collision check against edges
            if (this.x < 0 || this.x > width) this.vx = -this.vx;
            if (this.y < 0 || this.y > height) this.vy = -this.vy;

            // Move particle
            this.x += this.vx;
            this.y += this.vy;

            // Pull towards mouse if mouse is near
            if (mouse.active && mouse.x !== null) {
                const dx = mouse.x - this.x;
                const dy = mouse.y - this.y;
                const distance = Math.hypot(dx, dy);
                if (distance < mouse.radius) {
                    const force = (mouse.radius - distance) / mouse.radius;
                    // Subtle attractive drift
                    this.x += (dx / distance) * force * 0.8;
                    this.y += (dy / distance) * force * 0.8;
                }
            }
        }
    }

    function initParticles() {
        particles = [];
        // Calculate density based on viewport area
        const density = Math.floor((width * height) / 12000);
        const count = Math.min(density, 120); // Cap at 120 to preserve performance
        for (let i = 0; i < count; i++) {
            particles.push(new Particle());
        }
    }

    let animationId;
    let isCanvasVisible = true;

    function animate() {
        if (!isCanvasVisible) return;
        ctx.clearRect(0, 0, width, height);

        // Draw connections
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();

            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distance = Math.hypot(dx, dy);

                // Draw connecting lines between close particles
                if (distance < 90) {
                    const opacity = (90 - distance) / 90 * 0.12;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }

        animationId = requestAnimationFrame(animate);
    }

    initParticles();
    
    // Intersection Observer to pause animation when hero section is out of view
    const heroSection = document.getElementById('home');
    if (heroSection) {
        const canvasObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    if (!isCanvasVisible) {
                        isCanvasVisible = true;
                        animate();
                    }
                } else {
                    isCanvasVisible = false;
                    if (animationId) {
                        cancelAnimationFrame(animationId);
                    }
                }
            });
        }, { threshold: 0 });
        canvasObserver.observe(heroSection);
    } else {
        animate(); // fallback
    }


    /* ==========================================================================
       ANIMATED TYPING EFFECT
       ========================================================================== */
    const typingSpan = document.getElementById('typing-text');
    if (typingSpan) {
        const roles = ["AI Engineer", "Startup Co-Founder", "Tech Innovator", "Student Developer"];
        let roleIndex = 0;
        let charIndex = 0;
        let isDeleting = false;
        let typingSpeed = 100;

        function typeEffect() {
            const currentRole = roles[roleIndex];
            
            if (isDeleting) {
                charIndex--;
                typingSpeed = 50; // Speed up deletion
            } else {
                charIndex++;
                typingSpeed = 100; // Normal typing speed
            }

            typingSpan.textContent = currentRole.substring(0, charIndex);

            if (!isDeleting && charIndex === currentRole.length) {
                // Finished typing word, pause at the end
                isDeleting = true;
                typingSpeed = 2000; 
            } else if (isDeleting && charIndex === 0) {
                // Finished deleting word, move to the next role
                isDeleting = false;
                roleIndex = (roleIndex + 1) % roles.length;
                typingSpeed = 500; // Short pause before next word
            }

            setTimeout(typeEffect, typingSpeed);
        }

        setTimeout(typeEffect, 1000);
    }


    /* ==========================================================================
       MOBILE NAVIGATION DRAWER
       ========================================================================== */
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-item-link');

    function toggleMenu() {
        hamburgerBtn.classList.toggle('active');
        navMenu.classList.toggle('active');
        
        // Prevent background scrolling when menu is active on mobile
        if (navMenu.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    }

    function closeMenu() {
        hamburgerBtn.classList.remove('active');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
    }

    hamburgerBtn.addEventListener('click', toggleMenu);

    navLinks.forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    // Close mobile menu if clicked outside
    document.addEventListener('click', (e) => {
        if (navMenu.classList.contains('active') && 
            !navMenu.contains(e.target) && 
            !hamburgerBtn.contains(e.target)) {
            closeMenu();
        }
    });


    /* ==========================================================================
       TAB SELECTORS - EXPERIENCE/JOURNEY SECTION
       ========================================================================== */
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');

    tabButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetControls = e.target.getAttribute('aria-controls');

            // Deactivate all buttons
            tabButtons.forEach(button => {
                button.classList.remove('active');
                button.setAttribute('aria-selected', 'false');
            });

            // Deactivate all panels
            tabPanels.forEach(panel => {
                panel.classList.remove('active');
            });

            // Activate clicked button and matching panel
            e.target.classList.add('active');
            e.target.setAttribute('aria-selected', 'true');
            
            const activePanel = document.getElementById(targetControls);
            if (activePanel) {
                activePanel.classList.add('active');
            }
        });
    });


    /* ==========================================================================
       LIGHTBOX CERTIFICATE MODAL
       ========================================================================== */
    const certCards = document.querySelectorAll('.cert-card');
    const lightboxModal = document.getElementById('cert-lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxTitle = document.getElementById('lightbox-title');
    const lightboxCloseBtn = document.getElementById('lightbox-close-btn');

    function openLightbox(card) {
        const imgSrc = card.getAttribute('data-img-src');
        const titleText = card.getAttribute('data-title');

        lightboxImg.src = imgSrc;
        lightboxTitle.textContent = titleText;
        
        lightboxModal.classList.add('active');
        lightboxModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        lightboxModal.classList.remove('active');
        lightboxModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        // Clear image src to avoid flashing next time
        setTimeout(() => { lightboxImg.src = ''; }, 300);
    }

    certCards.forEach(card => {
        card.addEventListener('click', () => openLightbox(card));
        // Keyboard support
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openLightbox(card);
            }
        });
    });

    lightboxCloseBtn.addEventListener('click', closeLightbox);

    // Close on click outside image
    lightboxModal.addEventListener('click', (e) => {
        if (e.target === lightboxModal) {
            closeLightbox();
        }
    });

    // Close on Escape keypress
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightboxModal.classList.contains('active')) {
            closeLightbox();
        }
    });


    /* ==========================================================================
       CONTACT FORM - COLLAPSE & SUBMIT LOGIC (WITH BUG FIX)
       ========================================================================== */
    const contactToggleBtn = document.getElementById('contact-toggle-btn');
    const contactFormContainer = document.getElementById('contact-form-container');
    const contactForm = document.getElementById('portfolio-contact-form');
    const formSubmitBtn = document.getElementById('form-submit-btn');
    const formFeedback = document.getElementById('form-feedback');

    // Toggle form collapse/expand
    contactToggleBtn.addEventListener('click', () => {
        const isCollapsed = !contactFormContainer.classList.contains('active');
        contactFormContainer.classList.toggle('active');

        if (isCollapsed) {
            contactToggleBtn.textContent = "Close Form";
            // Smooth scroll to form viewport offset after transition completes
            setTimeout(() => {
                contactFormContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 300);
        } else {
            contactToggleBtn.textContent = "Say Hello";
        }
    });

    // Form submit validation & mockup feedback
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // 1. Clear previous state classes
        formFeedback.classList.remove('success', 'error');
        formFeedback.textContent = '';
        
        // 2. IMPORTANT FIX: Explicitly set inline display to block so the element is shown
        formFeedback.style.display = 'block';

        const nameInput = document.getElementById('form-name').value.trim();
        const emailInput = document.getElementById('form-email').value.trim();
        const subjectInput = document.getElementById('form-subject').value.trim();
        const messageInput = document.getElementById('form-message').value.trim();

        // Validate fields
        if (!nameInput || !emailInput || !subjectInput || !messageInput) {
            formFeedback.classList.add('error');
            formFeedback.textContent = "Please fill in all fields before sending.";
            return;
        }

        // Email validation format check
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailInput)) {
            formFeedback.classList.add('error');
            formFeedback.textContent = "Please enter a valid email address.";
            return;
        }

        // Disable form inputs and show loading state
        formSubmitBtn.disabled = true;
        formSubmitBtn.textContent = "Sending...";
        formFeedback.classList.add('success');
        formFeedback.textContent = "Processing message transmission...";

        // Web3Forms API submission
        const formData = {
            access_key: "7d9c6c74-49e4-4d7a-a7ba-5b4a7b607de0",
            name: nameInput,
            email: emailInput,
            subject: subjectInput,
            message: messageInput
        };

        fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(formData)
        })
        .then(async (response) => {
            let json = await response.json();
            if (response.status == 200) {
                // Success response feedback
                formFeedback.classList.remove('error');
                formFeedback.classList.add('success');
                formFeedback.textContent = "Thank you! Your message has been sent successfully. I will get back to you shortly.";
                // Reset form fields
                contactForm.reset();
            } else {
                console.log(response);
                formFeedback.classList.remove('success');
                formFeedback.classList.add('error');
                formFeedback.textContent = json.message || "Something went wrong. Please try again.";
            }
        })
        .catch(error => {
            console.log(error);
            formFeedback.classList.remove('success');
            formFeedback.classList.add('error');
            formFeedback.textContent = "Network error. Please try again later.";
        })
        .finally(() => {
            // Re-enable send button
            formSubmitBtn.disabled = false;
            formSubmitBtn.textContent = "Send Message";

            // Hide feedback block automatically after 8 seconds
            setTimeout(() => {
                formFeedback.style.transition = "opacity 0.3s ease";
                formFeedback.style.opacity = "0";
                setTimeout(() => {
                    formFeedback.style.display = 'none';
                    formFeedback.style.opacity = '';
                    formFeedback.classList.remove('success', 'error');
                }, 300);
            }, 8000);
        });
    });

    /* ==========================================================================
       SCROLL ANIMATION OBSERVER
       ========================================================================== */
    const animatedElements = document.querySelectorAll('.animate-on-scroll');
    
    if (animatedElements.length > 0) {
        const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.15
        };

        const scrollObserver = new IntersectionObserver((entries, observer) => {
            const intersectingEntries = entries.filter(entry => entry.isIntersecting);
            
            intersectingEntries.forEach((entry, index) => {
                if (intersectingEntries.length > 1) {
                    entry.target.style.transitionDelay = `${index * 150}ms`;
                }
                
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
                
                setTimeout(() => {
                    entry.target.style.transitionDelay = '';
                    entry.target.classList.remove('animate-on-scroll', 'is-visible');
                }, 850 + (index * 150));
            });
        }, observerOptions);

        animatedElements.forEach(el => scrollObserver.observe(el));
    }

    /* ==========================================================================
       PARALLAX SCROLLING
       ========================================================================== */
    const parallaxImages = document.querySelectorAll('.project-img, .about-img');
    
    if (parallaxImages.length > 0) {
        window.addEventListener('scroll', () => {
            requestAnimationFrame(() => {
                parallaxImages.forEach(img => {
                    const container = img.parentElement;
                    const rect = container.getBoundingClientRect();
                    
                    if (rect.top < window.innerHeight && rect.bottom > 0) {
                        const centerOffset = (window.innerHeight / 2) - (rect.top + rect.height / 2);
                        const parallaxY = centerOffset * 0.1;
                        img.style.setProperty('--parallax-y', `${parallaxY}px`);
                    }
                });
            });
        }, { passive: true });
    }

    /* ==========================================================================
       CUSTOM CURSOR ANIMATION
       ========================================================================== */
    const cursor = document.querySelector('.custom-cursor');
    const cursorFollower = document.querySelector('.custom-cursor-follower');

    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (cursor && cursorFollower && window.matchMedia("(hover: hover) and (pointer: fine)").matches && !prefersReducedMotion) {
        // Explicitly enable custom cursor via class, providing a fallback if JS fails or reduced motion is preferred
        document.body.classList.add('custom-cursor-enabled');
        
        let mouseX = 0, mouseY = 0;
        let followerX = 0, followerY = 0;

        window.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            
            // Move inner dot instantly
            cursor.style.left = mouseX + 'px';
            cursor.style.top = mouseY + 'px';
        });

        // Smooth trailing for follower
        function animateCursor() {
            followerX += (mouseX - followerX) * 0.15;
            followerY += (mouseY - followerY) * 0.15;
            
            cursorFollower.style.left = followerX + 'px';
            cursorFollower.style.top = followerY + 'px';
            
            requestAnimationFrame(animateCursor);
        }
        animateCursor();

        // Add hover effects to interactive elements
        const interactiveElements = document.querySelectorAll('a, button, input, textarea, select, .cert-card, .project-card, .image-wrapper, .mobile-toggle');
        
        interactiveElements.forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursor.classList.add('hover-active');
                cursorFollower.classList.add('hover-active');
            });
            el.addEventListener('mouseleave', () => {
                cursor.classList.remove('hover-active');
                cursorFollower.classList.remove('hover-active');
            });
        });
    }

    /* ==========================================================================
       VANILLA TILT 3D HOVER EFFECTS
       ========================================================================== */
    if (typeof VanillaTilt !== 'undefined') {
        VanillaTilt.init(document.querySelectorAll(".project-card"), {
            max: 5,
            speed: 400,
            glare: true,
            "max-glare": 0.1,
            scale: 1.02
        });

        VanillaTilt.init(document.querySelectorAll(".other-project-card"), {
            max: 8,
            speed: 400,
            glare: true,
            "max-glare": 0.1
        });

        VanillaTilt.init(document.querySelectorAll(".skill-category-card"), {
            max: 10,
            speed: 400,
            glare: true,
            "max-glare": 0.05
        });
    }

    /* ==========================================================================
       SMOOTH SCROLLING (ANCHOR LINKS)
       ========================================================================== */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#' || targetId === '') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                
                const headerOffset = 80; // matches var(--header-height)
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
  
                window.scrollTo({
                     top: offsetPosition,
                     behavior: "smooth"
                });
            }
        });
    });
});

/* ==========================================================================
   PRELOADER LOGIC
   ========================================================================== */
window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    if (preloader) {
        // Minimum visible time of 800ms for effect
        setTimeout(() => {
            preloader.classList.add('loaded');
            // Re-enable body scroll
            document.body.style.overflow = '';
        }, 800); 
    }
});
