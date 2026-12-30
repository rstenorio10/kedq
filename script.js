document.addEventListener('DOMContentLoaded', () => {
    const WHATSAPP_PIX_NUMBER = '5511991072765';
    const PIX_KEY_DISPLAY = '11991072765';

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

    // ================= CARROSSEL SEC-PRINCIPAL =================
    const carousel = document.getElementById('hero-carousel');
    const slides = document.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('.dot');
    const prevBtn = document.getElementById('arrow-prev');
    const nextBtn = document.getElementById('arrow-next');
    const progressBar = document.getElementById('progress-bar');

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
        if (!slides.length) return;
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

    if (carousel && slides.length > 0) {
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

    // Navegação do menu para a parte correspondente da página
    navItems.forEach((item) => {
        item.addEventListener('click', (e) => {
            const href = item.getAttribute('href') || '';
            if (!href.startsWith('#')) return;

            const targetId = href.slice(1);
            const targetEl = document.getElementById(targetId);

            navItems.forEach((link) => link.classList.remove('active'));
            item.classList.add('active');

            if (navLinks && navLinks.classList.contains('open')) {
                setMenuState(false);
            }

            if (targetId === 'especial-do-dia') {
                e.preventDefault();
                showSlide(1);
                startAutoPlay();
                if (carousel) {
                    carousel.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
                return;
            }

            if (targetEl) {
                e.preventDefault();
                targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // Destaque automático do link ativo ao rolar
    const sectionsToTrack = [
        { id: 'pratos-da-casa', href: '#pratos-da-casa' },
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

    // ================= BOTÃO VOLTAR AO INÍCIO =================
    const backTopBtn = document.getElementById('btn-back-top');
    if (backTopBtn) {
        backTopBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ================= PAINEL DE PEDIDO (DRAWER / MODAL) =================
    const orderOverlay = document.getElementById('order-overlay');
    const orderDrawer = document.getElementById('order-drawer');
    const orderCloseBtn = document.getElementById('order-close-btn');
    const orderContinueBtn = document.getElementById('order-continue-btn');
    const orderConfirmBtn = document.getElementById('order-confirm-btn');
    const orderClearBtn = document.getElementById('order-clear-btn');

    const orderFeaturedItem = document.getElementById('order-featured-item');
    const orderItemImg = document.getElementById('order-item-img');
    const orderItemName = document.getElementById('order-item-name');
    const orderItemDesc = document.getElementById('order-item-desc');
    const orderCartList = document.getElementById('order-cart-list');
    const orderTotalPrice = document.getElementById('order-total-price');

    const orderModeBtns = document.querySelectorAll('.order-mode-btn');
    const orderAddressBox = document.getElementById('order-address-box');
    const deliveryStreet = document.getElementById('delivery-street');
    const deliveryNumber = document.getElementById('delivery-number');
    const deliveryCep = document.getElementById('delivery-cep');
    const deliveryPhone = document.getElementById('delivery-phone');

    const paymentRadios = document.querySelectorAll('input[name="order-payment"]');
    const orderChangeBox = document.getElementById('order-change-box');
    const paymentChangeInput = document.getElementById('payment-change');
    const orderPixBox = document.getElementById('order-pix-box');
    const orderPixKey = document.getElementById('order-pix-key');
    const orderCopyPixBtn = document.getElementById('order-copy-pix-btn');

    const addButtons = document.querySelectorAll('.btn-add');
    const toast = document.getElementById('toast-feedback');
    let toastTimer = null;

    const cart = [];
    let activeItemName = null;
    let selectedMode = 'Retirar no local';

    function formatBRL(value) {
        return Number(value || 0).toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        });
    }

    function showToast(message) {
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove('show');
        }, 2800);
    }

    function getCartTotal() {
        return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    }

    function syncAddressVisibility() {
        if (!orderAddressBox) return;
        orderAddressBox.hidden = selectedMode !== 'Entrega';
    }

    function syncPaymentBoxes() {
        const selectedPayment =
            (document.querySelector('input[name="order-payment"]:checked') || {}).value || 'Pix';
        if (orderPixBox) {
            orderPixBox.hidden = selectedPayment !== 'Pix';
        }
        if (orderChangeBox) {
            orderChangeBox.hidden = selectedPayment !== 'Dinheiro';
        }
    }

    function renderOrderPanel() {
        if (!orderDrawer) return;

        if (!cart.length) {
            if (orderCartList) {
                orderCartList.innerHTML =
                    '<p class="order-cart-sub">Nenhum item no pedido. Clique em "Pedir Agora" para adicionar.</p>';
            }
            if (orderFeaturedItem) orderFeaturedItem.hidden = true;
            if (orderTotalPrice) orderTotalPrice.textContent = formatBRL(0);
            return;
        }

        const current = cart.find((item) => item.name === activeItemName) || cart[cart.length - 1];
        activeItemName = current.name;

        if (orderCartList) {
            orderCartList.innerHTML = cart
                .map(
                    (item, idx) => `
                    <div class="order-cart-card">
                        <img src="${item.img}" alt="${item.name}" class="order-cart-thumb">
                        <div class="order-cart-meta">
                            <div class="order-cart-title">${item.name}</div>
                            <div class="order-cart-sub">${formatBRL(item.price)} un. • Subtotal: <strong>${formatBRL(item.price * item.qty)}</strong></div>
                        </div>
                        <div class="order-cart-actions">
                            <div class="qty-control" aria-label="Quantidade de ${item.name}">
                                <button type="button" class="qty-btn" data-qty-action="minus" data-index="${idx}" aria-label="Diminuir ${item.name}">−</button>
                                <span>${item.qty}</span>
                                <button type="button" class="qty-btn" data-qty-action="plus" data-index="${idx}" aria-label="Aumentar ${item.name}">+</button>
                            </div>
                            <button type="button" class="order-cart-remove" data-remove-index="${idx}" aria-label="Remover ${item.name}">Remover</button>
                        </div>
                    </div>`
                )
                .join('');
        }

        if (orderFeaturedItem) {
            orderFeaturedItem.hidden = false;
            if (orderItemImg) {
                orderItemImg.src = current.img;
                orderItemImg.alt = current.name;
            }
            if (orderItemName) orderItemName.textContent = current.name;
            if (orderItemDesc) orderItemDesc.textContent = current.desc;
        }

        if (orderTotalPrice) {
            orderTotalPrice.textContent = formatBRL(getCartTotal());
        }
    }

    function openOrderDrawer() {
        if (!orderDrawer || !orderOverlay) return;
        syncAddressVisibility();
        syncPaymentBoxes();
        orderDrawer.classList.add('open');
        orderOverlay.classList.add('open');
        orderDrawer.setAttribute('aria-hidden', 'false');
        orderOverlay.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeOrderDrawer() {
        if (!orderDrawer || !orderOverlay) return;
        orderDrawer.classList.remove('open');
        orderOverlay.classList.remove('open');
        orderDrawer.setAttribute('aria-hidden', 'true');
        orderOverlay.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    function selectCardItem(card) {
        const btn = card.querySelector('.btn-add');
        const imgEl = card.querySelector('.card-img-box img');
        const titleEl = card.querySelector('.card-title');
        const descEl = card.querySelector('.card-desc');

        const name = (btn && btn.dataset.item) || (titleEl ? titleEl.textContent.trim() : 'Marmitex');
        const price = btn ? Number(btn.dataset.price || 0) : 0;
        const desc = descEl ? descEl.textContent.trim() : '';
        const img = imgEl ? (imgEl.currentSrc || imgEl.src) : '';

        const existing = cart.find((item) => item.name === name);
        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({ name, price, desc, img, qty: 1 });
        }

        activeItemName = name;
        renderOrderPanel();
        openOrderDrawer();
    }

    addButtons.forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const card = btn.closest('.marmita-card');
            if (card) {
                selectCardItem(card);
            }
        });
    });

    if (orderCartList) {
        orderCartList.addEventListener('click', (e) => {
            const qtyBtn = e.target.closest('[data-qty-action]');
            if (qtyBtn) {
                const idx = Number(qtyBtn.dataset.index);
                const item = cart[idx];
                if (!item) return;
                if (qtyBtn.dataset.qtyAction === 'plus') {
                    item.qty += 1;
                } else if (qtyBtn.dataset.qtyAction === 'minus' && item.qty > 1) {
                    item.qty -= 1;
                }
                activeItemName = item.name;
                renderOrderPanel();
                return;
            }

            const removeBtn = e.target.closest('[data-remove-index]');
            if (removeBtn) {
                const idx = Number(removeBtn.dataset.removeIndex);
                const removed = cart[idx];
                if (!removed) return;
                cart.splice(idx, 1);
                if (activeItemName === removed.name) {
                    activeItemName = cart.length ? cart[cart.length - 1].name : null;
                }
                renderOrderPanel();
                showToast(`${removed.name} removido do pedido`);
            }
        });
    }

    if (orderClearBtn) {
        orderClearBtn.addEventListener('click', () => {
            if (!cart.length) {
                closeOrderDrawer();
                return;
            }
            cart.length = 0;
            activeItemName = null;
            renderOrderPanel();
            closeOrderDrawer();
            showToast('Todos os itens foram removidos do pedido.');
        });
    }

    orderModeBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            selectedMode = btn.dataset.orderMode || 'Retirar no local';
            orderModeBtns.forEach((b) => {
                const isActive = b === btn;
                b.classList.toggle('active', isActive);
                b.setAttribute('aria-pressed', String(isActive));
            });
            syncAddressVisibility();
        });
    });

    syncAddressVisibility();

    paymentRadios.forEach((radio) => {
        radio.addEventListener('change', syncPaymentBoxes);
    });
    syncPaymentBoxes();

    if (orderCopyPixBtn) {
        orderCopyPixBtn.addEventListener('click', async () => {
            const pixValue = (orderPixKey && orderPixKey.textContent.trim()) || PIX_KEY_DISPLAY;
            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(pixValue);
                }
                const prevText = orderCopyPixBtn.textContent;
                orderCopyPixBtn.textContent = 'Copiado!';
                showToast(`Chave Pix ${pixValue} copiada!`);
                setTimeout(() => {
                    orderCopyPixBtn.textContent = prevText;
                }, 1600);
            } catch {
                showToast(`Chave Pix: ${pixValue}`);
            }
        });
    }

    if (deliveryCep) {
        deliveryCep.addEventListener('input', () => {
            const digits = deliveryCep.value.replace(/\D/g, '').slice(0, 8);
            deliveryCep.value = digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
        });
    }

    if (deliveryPhone) {
        deliveryPhone.addEventListener('input', () => {
            const digits = deliveryPhone.value.replace(/\D/g, '').slice(0, 11);
            if (digits.length > 6) {
                deliveryPhone.value = `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
            } else if (digits.length > 2) {
                deliveryPhone.value = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
            } else {
                deliveryPhone.value = digits;
            }
        });
    }

    if (orderCloseBtn) orderCloseBtn.addEventListener('click', closeOrderDrawer);
    if (orderContinueBtn) orderContinueBtn.addEventListener('click', closeOrderDrawer);
    if (orderOverlay) orderOverlay.addEventListener('click', closeOrderDrawer);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && orderDrawer && orderDrawer.classList.contains('open')) {
            closeOrderDrawer();
        }
    });

    if (orderConfirmBtn) {
        orderConfirmBtn.addEventListener('click', () => {
            if (!cart.length) {
                showToast('Selecione pelo menos um item.');
                return;
            }

            let addressText = '';
            if (selectedMode === 'Entrega') {
                const street = deliveryStreet ? deliveryStreet.value.trim() : '';
                const number = deliveryNumber ? deliveryNumber.value.trim() : '';
                const cep = deliveryCep ? deliveryCep.value.trim() : '';
                const phone = deliveryPhone ? deliveryPhone.value.trim() : '';

                if (!street || !number || !cep || !phone) {
                    showToast('Preencha rua, número, CEP e telefone para entrega.');
                    return;
                }
                addressText = `\n📍 Endereço: ${street}, nº ${number} • CEP: ${cep}\n📞 Contato: ${phone}`;
            }

            const selectedPayment =
                (document.querySelector('input[name="order-payment"]:checked') || {}).value || 'Pix';
            const totalValue = getCartTotal();
            const totalText = formatBRL(totalValue);
            const itemsLines = cart
                .map((i) => `• ${i.qty}x ${i.name} (${formatBRL(i.price * i.qty)})`)
                .join('\n');
            const changeLine =
                selectedPayment === 'Dinheiro' && paymentChangeInput && paymentChangeInput.value.trim()
                    ? `\n💵 Troco para: ${paymentChangeInput.value.trim()}`
                    : '';
            const pixLine =
                selectedPayment === 'Pix'
                    ? `\n💠 Chave Pix: ${PIX_KEY_DISPLAY}`
                    : '';

            const message = [
                '🌵 *Novo Pedido — Marmita Ké d Q*',
                '',
                '*Itens selecionados:*',
                itemsLines,
                '',
                `🚚 Modalidade: ${selectedMode}${addressText}`,
                `💳 Pagamento: ${selectedPayment}${pixLine}${changeLine}`,
                `💰 *Total: ${totalText}*`
            ].join('\n');

            const whatsappUrl = `https://wa.me/${WHATSAPP_PIX_NUMBER}?text=${encodeURIComponent(message)}`;
            closeOrderDrawer();
            showToast('Abrindo WhatsApp com o resumo do pedido...');
            window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
        });
    }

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
