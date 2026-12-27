document.addEventListener('DOMContentLoaded', () => {
    // ================= MENU MOBILE =================
    const header = document.getElementById('header');
    const menuToggle = document.getElementById('menu-toggle');
    const navLinks = document.getElementById('nav-links');
    const navItems = document.querySelectorAll('.nav-item');

    function setMenuState(isOpen) {
        navLinks.classList.toggle('open', isOpen);
        menuToggle.classList.toggle('open', isOpen);
        menuToggle.setAttribute('aria-expanded', String(isOpen));
        menuToggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
    }

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            const isOpen = !navLinks.classList.contains('open');
            setMenuState(isOpen);
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navLinks.classList.contains('open')) {
                setMenuState(false);
                menuToggle.focus();
            }
        });
    }

    navItems.forEach((item) => {
        item.addEventListener('click', () => {
            navItems.forEach((link) => link.classList.remove('active'));
            item.classList.add('active');

            if (navLinks && navLinks.classList.contains('open')) {
                setMenuState(false);
            }
        });
    });

    // Destaque automático do link ativo ao rolar
    const sectionsToTrack = [
        { id: 'pratos-da-casa', href: '#pratos-da-casa' },
        { id: 'especial-do-dia', href: '#especial-do-dia' },
        { id: 'bebidas', href: '#bebidas' }
    ];

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const match = sectionsToTrack.find((s) => s.id === entry.target.id);
                    if (!match) return;
                    navItems.forEach((link) => {
                        link.classList.toggle('active', link.getAttribute('href') === match.href);
                    });
                });
            },
            { rootMargin: '-25% 0px -55% 0px', threshold: 0.1 }
        );

        sectionsToTrack.forEach(({ id }) => {
            const el = document.getElementById(id);
            if (el) observer.observe(el);
        });
    }

    if (header) {
        window.addEventListener('scroll', () => {
            header.classList.toggle('scrolled', window.scrollY > 15);
        }, { passive: true });
    }

    // ================= CARROSSEL SEC-PRINCIPAL =================
    const carousel = document.getElementById('hero-carousel');
    const slides = document.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('.dot');
    const prevBtn = document.getElementById('arrow-prev');
    const nextBtn = document.getElementById('arrow-next');
    const progressBar = document.getElementById('progress-bar');

    if (carousel && slides.length > 0) {
        let currentIndex = 0;
        const intervalTime = 5000;
        let autoPlayTimer = null;

        function resetProgress() {
            if (!progressBar) return;
            progressBar.style.transition = 'none';
            progressBar.style.width = '0%';
            void progressBar.offsetWidth;
            progressBar.style.transition = `width ${intervalTime}ms linear`;
            progressBar.style.width = '100%';
        }

        function showSlide(index) {
            currentIndex = (index + slides.length) % slides.length;

            slides.forEach((slide, i) => {
                slide.classList.toggle('active', i === currentIndex);
            });

            dots.forEach((dot, i) => {
                dot.classList.toggle('active', i === currentIndex);
            });

            resetProgress();
        }

        function nextSlide() {
            showSlide(currentIndex + 1);
        }

        function prevSlide() {
            showSlide(currentIndex - 1);
        }

        function startAutoPlay() {
            stopAutoPlay();
            resetProgress();
            autoPlayTimer = setInterval(nextSlide, intervalTime);
        }

        function stopAutoPlay() {
            if (autoPlayTimer) {
                clearInterval(autoPlayTimer);
                autoPlayTimer = null;
            }
            if (progressBar) {
                progressBar.style.transition = 'none';
                progressBar.style.width = '0%';
            }
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                nextSlide();
                startAutoPlay();
            });
        }

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                prevSlide();
                startAutoPlay();
            });
        }

        dots.forEach((dot) => {
            dot.addEventListener('click', () => {
                const targetIndex = Number(dot.dataset.slide);
                if (!Number.isNaN(targetIndex)) {
                    showSlide(targetIndex);
                    startAutoPlay();
                }
            });
        });

        carousel.addEventListener('mouseenter', stopAutoPlay);
        carousel.addEventListener('mouseleave', startAutoPlay);

        let touchStartX = 0;

        carousel.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            stopAutoPlay();
        }, { passive: true });

        carousel.addEventListener('touchend', (e) => {
            const touchEndX = e.changedTouches[0].screenX;
            const diff = touchStartX - touchEndX;
            if (Math.abs(diff) > 45) {
                if (diff > 0) {
                    nextSlide();
                } else {
                    prevSlide();
                }
            }
            startAutoPlay();
        }, { passive: true });

        startAutoPlay();
    }

    // ================= INTERAÇÃO BOTÕES DOS CARDS =================
    const addButtons = document.querySelectorAll('.btn-add');
    const toast = document.getElementById('toast-feedback');
    let toastTimer = null;
    let totalSelecionados = 0;

    function showToast(message) {
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove('show');
        }, 2200);
    }

    addButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const itemName = btn.dataset.item || 'Marmitex';
            const price = Number(btn.dataset.price || 0).toLocaleString('pt-BR', {
                style: 'currency',
                currency: 'BRL'
            });

            totalSelecionados += 1;
            btn.classList.add('added');
            btn.textContent = '✓ Adicionado';

            showToast(`${itemName} (${price}) adicionado • ${totalSelecionados} no pedido`);

            clearTimeout(btn._resetTimer);
            btn._resetTimer = setTimeout(() => {
                btn.classList.remove('added');
                btn.textContent = 'Pedir Agora';
            }, 1400);
        });
    });

    // ================= FILTRO DE BEBIDAS =================
    const filterButtons = document.querySelectorAll('.filter-btn');
    const drinkCards = document.querySelectorAll('.drink-card');
    const drinkGrids = document.querySelectorAll('.cards-bebidas .cards-grid');

    if (filterButtons.length > 0 && drinkCards.length > 0) {
        filterButtons.forEach((button) => {
            button.addEventListener('click', () => {
                const selectedFilter = button.dataset.filter || 'all';

                filterButtons.forEach((btn) => {
                    btn.classList.toggle('active', btn === button);
                });

                drinkCards.forEach((card) => {
                    const category = card.dataset.category;
                    const shouldShow = selectedFilter === 'all' || category === selectedFilter;
                    card.classList.toggle('drink-card--hidden', !shouldShow);
                });

                drinkGrids.forEach((grid) => {
                    const visibleCardsInGrid = grid.querySelectorAll('.drink-card:not(.drink-card--hidden)').length;
                    grid.classList.toggle('cards-grid--empty', visibleCardsInGrid === 0);
                });
            });
        });
    }

    // ================= FOOTER: MODALIDADE E PIX =================
    const fulfillmentButtons = document.querySelectorAll('.fulfillment-btn');
    const copyPixBtn = document.getElementById('btn-copy-pix');
    const pixKeyEl = document.getElementById('pix-key');

    fulfillmentButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const mode = button.dataset.mode || 'Entrega';
            fulfillmentButtons.forEach((btn) => {
                btn.classList.toggle('active', btn === button);
            });
            showToast(`Modalidade selecionada: ${mode}`);
        });
    });

    if (copyPixBtn && pixKeyEl) {
        copyPixBtn.addEventListener('click', async () => {
            const pixKey = pixKeyEl.textContent.trim();
            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(pixKey);
                }
                const originalLabel = copyPixBtn.textContent;
                copyPixBtn.textContent = 'Copiado!';
                showToast(`Chave Pix copiada: ${pixKey}`);
                setTimeout(() => {
                    copyPixBtn.textContent = originalLabel;
                }, 1600);
            } catch {
                showToast(`Chave Pix: ${pixKey}`);
            }
        });
    }
});
