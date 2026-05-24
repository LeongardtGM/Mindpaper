const mainImage = document.querySelector('.product-main-img');
const previewButtons = document.querySelectorAll('.product-thumb');
const previewImages = document.querySelectorAll('.product-thumb img');

const coverButtons = document.querySelectorAll('.cover-swatch');
const hardwareButtons = document.querySelectorAll('.hardware-card');
const metalButtons = document.querySelectorAll('.metal');
const optionGroups = document.querySelectorAll('.custom-group');

const cartButton = document.querySelector('.cart-button');
const orderModal = document.querySelector('.order-modal');
const orderCloseButtons = document.querySelectorAll('[data-order-close]');
const orderForm = document.querySelector('.order-form');
const orderProductImage = document.querySelector('.order-product__img');
const orderProductPrice = document.querySelector('.order-form__price');

let selectedColor = 1;
let selectedHardware = 1;



let basePrice = 2222;

const priceElement = document.querySelector('.product-price');

/* Доплаты за параметры */
const priceOptions = {
    color: {
        1: 0,
        2: 0,
        3: 0
    },

    hardware: {
        1: 300,
        2: 0
    },

    metal: {
        gold: 0,
        copper: 0,
        silver: 0
    },

    binding: {
        glue: 0,
        rings: 250,
        spiral: 350
    },

    lines: {
        line: 0,
        grid: 0,
        dot: 0
    },

    cover: {
        fabric: 300,
        cardboard: 0
    }
};

let selectedMetal = 'gold';
let selectedBinding = 'glue';
let selectedLines = 'line';
let selectedCover = 'fabric';

function formatPrice(price) {
    return price.toLocaleString('ru-RU').replace(/\s/g, '.') + ' р.';
}

function updatePrice() {
    const totalPrice =
        basePrice +
        priceOptions.color[selectedColor] +
        priceOptions.hardware[selectedHardware] +
        priceOptions.metal[selectedMetal] +
        priceOptions.binding[selectedBinding] +
        priceOptions.lines[selectedLines] +
        priceOptions.cover[selectedCover];

    if (priceElement) {
        priceElement.textContent = formatPrice(totalPrice);
    }

    if (orderProductPrice) {
        orderProductPrice.textContent = formatPrice(totalPrice);
    }
}




function getProductImages() {
    return [
        `images/img_product_card_${selectedColor}_${selectedHardware}.png`,
        `images/img_product_card_${selectedColor}_2_${selectedHardware}.png`,
        `images/img_product_card_${selectedColor}_3_${selectedHardware}.png`
    ];
}

function updateImages(activePreviewIndex = 0) {
    const images = getProductImages();

    previewImages.forEach((img, index) => {
        img.src = images[index];
    });

    mainImage.classList.add('is-changing');

    setTimeout(() => {
        mainImage.src = images[activePreviewIndex];
        mainImage.classList.remove('is-changing');
    }, 160);

    previewButtons.forEach((button) => {
        button.classList.remove('is-active');
    });

    previewButtons[activePreviewIndex].classList.add('is-active');
}

previewButtons.forEach((button, index) => {
    button.addEventListener('click', () => {
        const images = getProductImages();

        mainImage.classList.add('is-changing');

        setTimeout(() => {
            mainImage.src = images[index];
            mainImage.classList.remove('is-changing');
        }, 160);

        previewButtons.forEach((item) => item.classList.remove('is-active'));
        button.classList.add('is-active');
    });
});

coverButtons.forEach((button) => {
    button.addEventListener('click', () => {
        selectedColor = Number(button.dataset.color);

        coverButtons.forEach((item) => item.classList.remove('is-active'));
        button.classList.add('is-active');

        updateImages(0);
        updatePrice();
    });
});

hardwareButtons.forEach((button) => {
    button.addEventListener('click', () => {
        selectedHardware = Number(button.dataset.hardware);

        hardwareButtons.forEach((item) => item.classList.remove('is-active'));
        button.classList.add('is-active');

        updateImages(0);
        updatePrice();
    });
});

metalButtons.forEach((button) => {
    button.addEventListener('click', () => {
        selectedMetal = button.dataset.metal;

        metalButtons.forEach((item) => item.classList.remove('is-active'));
        button.classList.add('is-active');

        updatePrice();
    });
});

optionGroups.forEach((group) => {
    const buttons = group.querySelectorAll('.option-pill');

    buttons.forEach((button) => {
        button.addEventListener('click', () => {
            buttons.forEach((item) => item.classList.remove('is-active'));
            button.classList.add('is-active');

            if (button.dataset.binding) {
                selectedBinding = button.dataset.binding;
            }

            if (button.dataset.lines) {
                selectedLines = button.dataset.lines;
            }

            if (button.dataset.cover) {
                selectedCover = button.dataset.cover;
            }

            updatePrice();
        });
    });
});

function openOrderModal() {
    if (!orderModal) return;

    if (orderProductImage && mainImage) {
        orderProductImage.src = mainImage.src;
    }

    if (orderProductPrice) {
        orderProductPrice.textContent = document.querySelector('.product-price').textContent;
    }

    orderModal.classList.add('is-open');
    orderModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-modal-open');
}

function closeOrderModal() {
    if (!orderModal) return;

    orderModal.classList.remove('is-open');
    orderModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-modal-open');
}

if (cartButton) {
    cartButton.addEventListener('click', openOrderModal);
}

orderCloseButtons.forEach((button) => {
    button.addEventListener('click', closeOrderModal);
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        closeOrderModal();
    }
});

if (orderForm) {
    orderForm.addEventListener('submit', (event) => {
        event.preventDefault();

        closeOrderModal();
        alert('Спасибо! Ваш заказ оформлен. Мы свяжемся с вами в ближайшее время для уточнения деталей.');
        orderForm.reset();
    });
}

updateImages(0);
updatePrice();

function syncCustomFavoriteButton() {
    const favoriteButton = document.querySelector('.custom-favorite[data-favorite-button]');
    if (!favoriteButton) return;

    favoriteButton.dataset.favoriteId = 'custom-planner';
    favoriteButton.dataset.favoriteTitle = 'Кастомный ежедневник MindPaper';
    favoriteButton.dataset.favoritePrice = document.querySelector('.product-price')?.textContent.trim() || '2.222 р.';
    favoriteButton.dataset.favoriteImage = document.querySelector('.product-main-img')?.getAttribute('src') || 'images/img_product_card_1_1.png';
    favoriteButton.dataset.favoriteUrl = 'custom.html';
}

['click', 'input', 'change'].forEach((eventName) => {
    document.addEventListener(eventName, () => {
        setTimeout(syncCustomFavoriteButton, 180);
    });
});

syncCustomFavoriteButton();
