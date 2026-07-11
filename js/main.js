document.addEventListener('DOMContentLoaded', () => {
    // Dynamic Element Injection
    loadSharedElements();

    async function loadSharedElements() {
        try {
            const isServicesPage = window.location.pathname.includes('/services/');
            const isResourcesPage = window.location.pathname.includes('/resources/');
            const isSubPage = isServicesPage || isResourcesPage;
            const pathPrefix = isSubPage ? '../' : '';

            // Load Header
            const headerPlaceholder = document.getElementById('header-placeholder');
            if (headerPlaceholder) {
                const headerRes = await fetch(pathPrefix + 'components/header.html');
                if (headerRes.ok) {
                    let headerHTML = await headerRes.text();
                    if (isSubPage) {
                        headerHTML = headerHTML.replace(/href="([^"]+)"/g, (match, p1) => {
                            if (p1.startsWith('http') || p1.startsWith('#') || p1.startsWith('javascript:')) return match;
                            if (isServicesPage && p1.startsWith('services/')) {
                                return `href="${p1.substring(9)}"`;
                            }
                            if (isResourcesPage && p1.startsWith('resources/')) {
                                return `href="${p1.substring(10)}"`;
                            }
                            return `href="../${p1}"`;
                        });
                        headerHTML = headerHTML.replace(/src="([^"]+)"/g, (match, p1) => {
                            if (p1.startsWith('http') || p1.startsWith('#')) return match;
                            return `src="../${p1}"`;
                        });
                    }
                    headerPlaceholder.innerHTML = headerHTML;
                    initHeader();
                }
            }

            // Load Footer (which contains the chat widget HTML)
            const footerPlaceholder = document.getElementById('footer-placeholder');
            if (footerPlaceholder) {
                const footerRes = await fetch(pathPrefix + 'components/footer.html');
                if (footerRes.ok) {
                    let footerHTML = await footerRes.text();
                    if (isSubPage) {
                        footerHTML = footerHTML.replace(/href="([^"]+)"/g, (match, p1) => {
                            if (p1.startsWith('http') || p1.startsWith('#') || p1.startsWith('javascript:')) return match;
                            if (isServicesPage && p1.startsWith('services/')) {
                                return `href="${p1.substring(9)}"`;
                            }
                            if (isResourcesPage && p1.startsWith('resources/')) {
                                return `href="${p1.substring(10)}"`;
                            }
                            return `href="../${p1}"`;
                        });
                        footerHTML = footerHTML.replace(/src="([^"]+)"/g, (match, p1) => {
                            if (p1.startsWith('http') || p1.startsWith('#')) return match;
                            return `src="../${p1}"`;
                        });
                    }
                    footerPlaceholder.innerHTML = footerHTML;
                    initChatWidget();
                }
            }
            
            // Post-load initialization
            highlightActiveNavLink();
            initSmoothScrolling();
            initContactForm();
            // Wire up all dashboard redirect buttons now that header/footer are in the DOM
            if (typeof initDashboardLinks === 'function') {
                initDashboardLinks();
            }
        } catch (e) {
            console.error("Error loading shared elements:", e);
        }
    }

    // Initialize Header (mobile toggle & dropdowns)
    function initHeader() {
        const burgerMenu = document.getElementById('burger-menu');
        const navLinks = document.getElementById('nav-links');
        const body = document.body;

        if (burgerMenu && navLinks) {
            burgerMenu.addEventListener('click', () => {
                burgerMenu.classList.toggle('active');
                navLinks.classList.toggle('active');
                body.classList.toggle('no-scroll');
            });

            // Close menu when a link is clicked
            navLinks.querySelectorAll('a').forEach(link => {
                link.addEventListener('click', () => {
                    burgerMenu.classList.remove('active');
                    navLinks.classList.remove('active');
                    body.classList.remove('no-scroll');
                });
            });
        }

        // Mobile dropdown click toggle
        const dropdownBtns = document.querySelectorAll('.nav-dropdown-btn');
        dropdownBtns.forEach(btn => {
            btn.addEventListener('click', function(e) {
                if (window.innerWidth <= 768) {
                    e.preventDefault();
                    const parent = this.parentElement;
                    parent.classList.toggle('open');
                }
            });
        });

        // Header style on scroll (with transparent header support on Home page)
        const header = document.getElementById('header-placeholder');
        if (header) {
            const hasTransparentHero = document.querySelector('.hero-fullbleed') !== null || document.querySelector('.about-hero') !== null;
            if (hasTransparentHero) {
                // starting transparency
                header.classList.add('header-transparent');
                
                // Add initial check in case user loaded the page scrolled
                if (window.scrollY > 80) {
                    header.classList.remove('header-transparent');
                    header.classList.add('scrolled');
                }
                
                window.addEventListener('scroll', () => {
                    if (window.scrollY > 80) {
                        header.classList.remove('header-transparent');
                        header.classList.add('scrolled');
                    } else {
                        header.classList.add('header-transparent');
                        header.classList.remove('scrolled');
                    }
                });
            } else {
                // Non-home pages solid scroll styling
                window.addEventListener('scroll', () => {
                    if (window.scrollY > 20) {
                        header.classList.add('scrolled');
                    } else {
                        header.classList.remove('scrolled');
                    }
                });
            }
        }
    }

    // Active Navigation Highlight based on pathname
    function highlightActiveNavLink() {
        const pathname = window.location.pathname;
        const page = pathname.split("/").pop() || "index.html";
        const navLinksList = document.querySelectorAll('.nav-links a');

        navLinksList.forEach(link => {
            const href = link.getAttribute('href');
            // If the href points to the current page file
            if (href && (href === page || href.startsWith(page + '#') || (page === 'index.html' && href === 'index.html'))) {
                link.classList.add('active');
                
                // Add active style to parent dropdown button if link is in a dropdown
                const dropdown = link.closest('.nav-dropdown');
                if (dropdown) {
                    const btn = dropdown.querySelector('.nav-dropdown-btn');
                    if (btn) btn.style.color = 'var(--primary)';
                }
            } else {
                link.classList.remove('active');
            }
        });
    }

    // Smooth Scroll handler
    function initSmoothScrolling() {
        document.querySelectorAll('a[href*="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                const href = this.getAttribute('href');
                const parts = href.split('#');
                const page = parts[0];
                const targetId = parts[1];
                
                const currentPage = window.location.pathname.split("/").pop() || "index.html";
                
                // If it is an anchor on the same page, scroll smoothly
                if (!page || page === currentPage || (currentPage === 'index.html' && page === '')) {
                    if (targetId) {
                        const targetElement = document.getElementById(targetId);
                        if (targetElement) {
                            e.preventDefault();
                            targetElement.scrollIntoView({
                                behavior: 'smooth',
                                block: 'start'
                            });
                        }
                    }
                }
            });
        });

        // Handle jump scroll on load (if URL has a hash like services.html#b2b-booking)
        if (window.location.hash) {
            const targetId = window.location.hash.substring(1);
            setTimeout(() => {
                const targetElement = document.getElementById(targetId);
                if (targetElement) {
                    targetElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }, 300);
        }
    }

    // FAQ Accordions
    function initFAQAccordion() {
        const faqQuestions = document.querySelectorAll('.faq-question');
        faqQuestions.forEach(question => {
            question.addEventListener('click', function() {
                const answer = this.nextElementSibling;
                const isActive = this.classList.contains('active');
                
                // Close all other panels
                faqQuestions.forEach(q => {
                    q.classList.remove('active');
                    q.nextElementSibling.style.maxHeight = null;
                });
                
                // Open current panel if it wasn't already open
                if (!isActive) {
                    this.classList.add('active');
                    answer.style.maxHeight = answer.scrollHeight + 'px';
                }
            });
        });
    }

    // Contact Form submission
    function initContactForm() {
        const contactForm = document.getElementById('contact-form-element');
        const successMsg = document.getElementById('contact-success-msg');

        if (contactForm && successMsg) {
            contactForm.addEventListener('submit', (e) => {
                e.preventDefault();
                // Hide Form and show success badge card
                contactForm.style.display = 'none';
                successMsg.style.display = 'flex';
                successMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
            });
        }
    }

    // Floating AI Chat Widget Logic
    function initChatWidget() {
        const chatWidget = document.getElementById('chat-widget');
        const chatTriggerBtn = document.getElementById('chat-trigger-btn');
        const chatMessages = document.getElementById('chat-messages');
        const chatInputField = document.getElementById('chat-input-field');
        const chatInputForm = document.getElementById('chat-input-form');
        const quickReplyBtns = document.querySelectorAll('.quick-reply-btn');

        if (chatTriggerBtn && chatWidget) {
            chatTriggerBtn.addEventListener('click', () => {
                chatWidget.classList.toggle('active');
                scrollToBottom();
            });
        }

        function scrollToBottom() {
            if (chatMessages) {
                chatMessages.scrollTop = chatMessages.scrollHeight;
            }
        }

        function showTypingIndicator() {
            const typingDiv = document.createElement('div');
            typingDiv.className = 'chat-msg bot-msg typing-indicator-wrapper';
            typingDiv.innerHTML = `
                <div class="chat-msg-bubble typing-dots">
                    <span class="typing-dot"></span>
                    <span class="typing-dot"></span>
                    <span class="typing-dot"></span>
                </div>
            `;
            chatMessages.appendChild(typingDiv);
            scrollToBottom();
        }

        function removeTypingIndicator() {
            const indicator = chatMessages.querySelector('.typing-indicator-wrapper');
            if (indicator) {
                indicator.remove();
            }
        }

        function appendMessage(text, sender) {
            const msgDiv = document.createElement('div');
            msgDiv.className = `chat-msg ${sender === 'user' ? 'user-msg' : 'bot-msg'}`;
            msgDiv.innerHTML = `
                <div class="chat-msg-bubble">
                    ${text}
                </div>
            `;
            chatMessages.appendChild(msgDiv);
            scrollToBottom();
        }

        const botScripts = {
            "How do I book a consultation?": "To book a consultation, simply sign up or log in to your dashboard, navigate to the Consultations panel, and choose your preferred doctor.",
            "What is Ayurveda?": "Ayurveda is a 5,000-year-old system of natural healing. It focuses on balance between your mind, body, and spirit by tuning habits (Dinacharya) and diets to your specific dosha type.",
            "Tell me about the AI Diet Planner": "Our AI Diet Planner tracks your meals, matches ingredients to Vata, Pitta, and Kapha configurations, and alerts you to seasonal diet patterns."
        };

        function toggleChatControls(enable) {
            quickReplyBtns.forEach(b => b.disabled = !enable);
            if (chatInputField) chatInputField.disabled = !enable;
            const sendBtn = chatInputForm ? chatInputForm.querySelector('.chat-send-btn') : null;
            if (sendBtn) sendBtn.disabled = !enable;
        }

        quickReplyBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                const question = this.getAttribute('data-question');
                const answer = botScripts[question];

                appendMessage(question, 'user');
                toggleChatControls(false);
                showTypingIndicator();

                setTimeout(() => {
                    removeTypingIndicator();
                    appendMessage(answer, 'bot');
                    toggleChatControls(true);
                }, 1000);
            });
        });

        if (chatInputForm) {
            chatInputForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const text = chatInputField.value.trim();
                if (!text) return;

                appendMessage(text, 'user');
                chatInputField.value = '';

                toggleChatControls(false);
                showTypingIndicator();

                setTimeout(() => {
                    removeTypingIndicator();
                    const fallbackMessage = "For personalized guidance, please <a href='http://localhost:3000/signup' style='color:#D9A441;font-weight:bold;text-decoration:underline;'>sign up</a> or <a href='http://localhost:3000/login' style='color:#D9A441;font-weight:bold;text-decoration:underline;'>log in</a> to chat with our full AI Wellness Assistant.";
                    appendMessage(fallbackMessage, 'bot');
                    toggleChatControls(true);
                }, 1400);
            });
        }
    }

    // Initialize specialties infinite carousel
    initSpecialtiesInfiniteCarousel();

    function initSpecialtiesInfiniteCarousel() {
        const track = document.getElementById('specialties-track');
        const prevBtn = document.getElementById('specialties-prev');
        const nextBtn = document.getElementById('specialties-next');
        
        if (!track) return;
        
        // Get original cards
        const originalCards = Array.from(track.children);
        if (originalCards.length === 0) return;
        
        const originalLength = originalCards.length;
        const cardsToClone = 3;
        
        // Clear track and rebuild with clones
        track.innerHTML = '';
        
        // Clones from the end (prepended)
        const prependedClones = originalCards.slice(-cardsToClone).map(card => card.cloneNode(true));
        // Clones from the start (appended)
        const appendedClones = originalCards.slice(0, cardsToClone).map(card => card.cloneNode(true));
        
        // Append all to track
        prependedClones.forEach(clone => {
            clone.classList.add('carousel-clone');
            track.appendChild(clone);
        });
        
        originalCards.forEach(card => track.appendChild(card));
        
        appendedClones.forEach(clone => {
            clone.classList.add('carousel-clone');
            track.appendChild(clone);
        });
        
        const allCards = Array.from(track.children);
        let currentIndex = cardsToClone; // starts at the first original card
        let isTransitioning = false;
        
        function getCardsPerView() {
            if (window.innerWidth <= 768) return 1;
            if (window.innerWidth <= 991) return 2;
            return 3;
        }
        
        function updateCarousel(animate = true) {
            if (allCards.length === 0) return;
            
            const gap = 32; // Cards gap: 32px
            const cardWidth = allCards[0].getBoundingClientRect().width;
            
            if (animate) {
                track.style.transition = 'transform 350ms cubic-bezier(0.25, 0.46, 0.45, 0.94)';
            } else {
                track.style.transition = 'none';
            }
            
            const moveAmount = currentIndex * (cardWidth + gap);
            track.style.transform = `translateX(-${moveAmount}px)`;
        }
        
        function handleTransitionEnd() {
            isTransitioning = false;
            
            // If we scrolled past the original cards to the end clones
            if (currentIndex >= originalLength + cardsToClone) {
                currentIndex = cardsToClone + (currentIndex - (originalLength + cardsToClone));
                updateCarousel(false);
            }
            // If we scrolled past to the start clones
            else if (currentIndex < cardsToClone) {
                currentIndex = originalLength + currentIndex;
                updateCarousel(false);
            }
        }
        
        track.addEventListener('transitionend', handleTransitionEnd);
        
        function slideNext() {
            if (isTransitioning) return;
            isTransitioning = true;
            currentIndex++;
            updateCarousel(true);
        }
        
        function slidePrev() {
            if (isTransitioning) return;
            isTransitioning = true;
            currentIndex--;
            updateCarousel(true);
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', slideNext);
        }
        
        if (prevBtn) {
            prevBtn.addEventListener('click', slidePrev);
        }
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            const rect = track.getBoundingClientRect();
            const inViewport = (rect.top >= -200 && rect.bottom <= window.innerHeight + 200);
            if (inViewport) {
                if (e.key === 'ArrowRight') {
                    slideNext();
                } else if (e.key === 'ArrowLeft') {
                    slidePrev();
                }
            }
        });
        
        // Swipe support
        let startX = 0;
        let isSwiping = false;
        
        track.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            isSwiping = true;
        }, { passive: true });
        
        track.addEventListener('touchmove', (e) => {
            if (!isSwiping) return;
            const diffX = e.touches[0].clientX - startX;
            if (Math.abs(diffX) > 60) {
                if (diffX < 0) {
                    slideNext();
                } else {
                    slidePrev();
                }
                isSwiping = false;
            }
        }, { passive: true });
        
        track.addEventListener('touchend', () => {
            isSwiping = false;
        });
        
        // Resize handler
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                updateCarousel(false);
            }, 100);
        });
        
        // Initial display positioning (without transition)
        setTimeout(() => {
            updateCarousel(false);
        }, 300);
    }

    // Initialize Swiper testimonials carousel
    initTestimonialsSwiper();

    function initTestimonialsSwiper() {
        if (!document.querySelector('.swiper-testimonials')) return;
        
        const testimonialSwiper = new Swiper('.swiper-testimonials', {
            slidesPerView: 3,
            spaceBetween: 32,
            loop: true,
            autoplay: {
                delay: 5000,
                disableOnInteraction: false,
                pauseOnMouseEnter: true
            },
            navigation: {
                nextEl: '#testimonials-next',
                prevEl: '#testimonials-prev',
            },
            breakpoints: {
                // Mobile: 1 testimonial
                0: {
                    slidesPerView: 1,
                    spaceBetween: 16
                },
                // Tablet: 2 testimonials
                768: {
                    slidesPerView: 2,
                    spaceBetween: 24
                },
                // Desktop: 3 testimonials
                1024: {
                    slidesPerView: 3,
                    spaceBetween: 32
                }
            }
        });
    }

    // Initialize FAQ Accordion
    initFAQAccordion();

    function initFAQAccordion() {
        const accordionLists = document.querySelectorAll('.faq-accordion-list');
        accordionLists.forEach(list => {
            if (list.hasAttribute('data-faq-initialized')) return;
            list.setAttribute('data-faq-initialized', 'true');

            const accordionItems = list.querySelectorAll('.faq-accordion-item');
            if (accordionItems.length === 0) return;

            // Initialize active item heights
            accordionItems.forEach(item => {
                const content = item.querySelector('.faq-accordion-content');
                const toggle = item.querySelector('.faq-accordion-toggle');
                if (!toggle || !content) return;

                if (item.classList.contains('active')) {
                    content.style.height = 'auto';
                    content.style.opacity = '1';
                    toggle.setAttribute('aria-expanded', 'true');
                } else {
                    content.style.height = '0px';
                    content.style.opacity = '0';
                    toggle.setAttribute('aria-expanded', 'false');
                }
            });

            accordionItems.forEach(item => {
                const toggle = item.querySelector('.faq-accordion-toggle');
                const content = item.querySelector('.faq-accordion-content');

                if (toggle && content) {
                    toggle.addEventListener('click', () => {
                        const isActive = item.classList.contains('active');

                        // Close all other items
                        accordionItems.forEach(otherItem => {
                            if (otherItem !== item && otherItem.classList.contains('active')) {
                                otherItem.classList.remove('active');
                                const otherContent = otherItem.querySelector('.faq-accordion-content');
                                const otherToggle = otherItem.querySelector('.faq-accordion-toggle');
                                if (otherContent) {
                                    // 1. Set explicit height in pixels first
                                    otherContent.style.height = otherContent.scrollHeight + 'px';
                                    // 2. Force reflow
                                    otherContent.offsetHeight;
                                    // 3. Animate to 0
                                    otherContent.style.height = '0px';
                                    otherContent.style.opacity = '0';
                                }
                                if (otherToggle) {
                                    otherToggle.setAttribute('aria-expanded', 'false');
                                }
                            }
                        });

                        // Toggle current item
                        if (isActive) {
                            item.classList.remove('active');
                            content.style.height = content.scrollHeight + 'px';
                            content.offsetHeight; // reflow
                            content.style.height = '0px';
                            content.style.opacity = '0';
                            toggle.setAttribute('aria-expanded', 'false');
                        } else {
                            item.classList.add('active');
                            content.style.height = content.scrollHeight + 'px';
                            content.style.opacity = '1';
                            toggle.setAttribute('aria-expanded', 'true');

                            // Set to height auto after expand transition finishes to support responsive wrapping
                            const handleTransitionEnd = (e) => {
                                if (e.propertyName === 'height' && item.classList.contains('active')) {
                                    content.style.height = 'auto';
                                    content.removeEventListener('transitionend', handleTransitionEnd);
                                }
                            };
                            content.addEventListener('transitionend', handleTransitionEnd);
                        }
                    });
                }
            });
        });
    }
});
