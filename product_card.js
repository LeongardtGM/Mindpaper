const products = {

    1: {
        title: "Ежедневник на 2026",
        price: "2.222 р.",
        description: "Цветочный тканевый ежедневник на 2026 с датированными страницами по неделям.",
        image: "images/img_pl_1.png"
    },

    19: {
        title: "19 аркан",
        price: "2.222 р.",
        description: "Планер — ежедневник на 2026",
        image: "images/img_pl_1.png"
    },

    2: {
        title: "Дневник self-care",
        price: "2.490 р.",
        description: "Планер заботы о себе",
        image: "images/img_pl_2.png"
    },

    3: {
        title: "Дневник снов",
        price: "2.150 р.",
        description: "Планер сновидений",
        image: "images/img_pl_3.png"
    },

    4: {
        title: "20 аркан",
        price: "3.000 р.",
        description: "Планер — ежедневник на 2026",
        image: "images/img_pl_4.png"
    },

    5: {
        title: "18 аркан",
        price: "1.999 р.",
        description: "Планер — ежедневник в твердом переплете, 2026",
        image: "images/img_pl_5.png"
    },

    6: {
        title: "Flower",
        price: "1.990 р.",
        description: "Лёгкий цветочный блокнот",
        image: "images/img_pl_6.png"
    },

    7: {
        title: "Lucinda Dean",
        price: "2.890 р.",
        description: "Авторский планер с паттерном",
        image: "images/img_pl_7.png"
    },

    8: {
        title: "Wood notebook",
        price: "2.222 р.",
        description: "Планер с природным мотивом обложки",
        image: "images/img_pl_8.png"
    }
};


const params = new URLSearchParams(window.location.search);
const productId = params.get('id') || '1';

const product = products[productId];

if (product) {
    document.getElementById('productTitle').textContent = product.title;

    document.getElementById('productPrice').textContent = product.price;

    document.getElementById('productDescription').textContent = product.description;

    document.querySelector('.main-image img').src = product.image;
}


// Главное изображение
const mainImage = document.querySelector('.main-image img');

// Малые изображения под главным
const smallSquares = document.querySelectorAll('.white-small-squares div img');

// Группы выбора
const colorChoices = document.querySelectorAll('.options .choices:first-of-type div');
const bindingChoices = document.querySelectorAll('.options .choices:nth-of-type(2) div');

// Дефолтные значения
let selectedColor = 0;      // индекс цвета по умолчанию
let selectedBinding = 0;    // индекс крепления по умолчанию


// Базовая цена товара
let basePrice = 2222;

if (product) {
    const parsedBasePrice = Number(product.price.replace(/\D/g, ''));
    if (!Number.isNaN(parsedBasePrice) && parsedBasePrice > 0) {
        basePrice = parsedBasePrice;
    }
}

// Доплата за тип крепления
const bindingPriceOptions = {
    0: 0,     // первое крепление
    1: 300    // второе крепление
};

function formatPrice(price) {
    return price.toLocaleString('ru-RU').replace(/\s/g, '.') + ' р.';
}

function updateProductPrice() {
    const totalPrice = basePrice + bindingPriceOptions[selectedBinding];

    const productPriceElement = document.getElementById('productPrice');
    const orderProductPriceElement = document.getElementById('orderProductPrice');

    if (productPriceElement) {
        productPriceElement.textContent = formatPrice(totalPrice);
    }

    if (orderProductPriceElement) {
        orderProductPriceElement.textContent = formatPrice(totalPrice);
    }
}



// Подсветка дефолтных вариантов при загрузке
colorChoices[selectedColor].classList.add('is-active');
bindingChoices[selectedBinding].classList.add('is-active');

// Функция обновления всех изображений
function updateAllImages() {
    // Главное изображение
    mainImage.src = `images/img_product_card_${selectedColor+1}_${selectedBinding+1}.png`;

    // Малые изображения
    smallSquares.forEach((img, index) => {
        img.src = `images/img_product_card_${selectedColor+1}_${index+2}_${selectedBinding+1}.png`;
    });
}

/* Выбор цвета */
colorChoices.forEach((choice, index) => {
    choice.addEventListener('click', () => {

        colorChoices.forEach(c => {
            c.classList.remove('is-active');
        });

        choice.classList.add('is-active');

        selectedColor = index;
        updateAllImages();
    });
});

/* Выбор крепления */
bindingChoices.forEach((choice, index) => {
    choice.addEventListener('click', () => {

        bindingChoices.forEach(c => {
            c.classList.remove('is-active');
        });

        choice.classList.add('is-active');

        selectedBinding = index;
        updateAllImages();
        updateProductPrice();
    });
});

/* ОКНО ЗАКАЗА */

const orderButton = document.querySelector('.button-add');
const orderModal = document.querySelector('.order-modal');
const orderCloseButtons = document.querySelectorAll('[data-order-close]');
const orderForm = document.querySelector('.order-form');

const orderProductImage = document.querySelector('.order-product__img');
const orderProductName = document.getElementById('orderProductName');
const orderProductPrice = document.getElementById('orderProductPrice');

function openOrderModal() {
    if (!orderModal) return;

    if (orderProductImage && mainImage) {
        orderProductImage.src = mainImage.src;
    }

    if (orderProductName) {
        orderProductName.textContent = document.getElementById('productTitle').textContent;
    }

    if (orderProductPrice) {
        orderProductPrice.textContent = document.getElementById('productPrice').textContent;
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

if (orderButton) {
    orderButton.addEventListener('click', openOrderModal);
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

// Инициализация при загрузке
updateAllImages();
updateProductPrice();

function syncProductFavoriteButton() {
    const favoriteButton = document.getElementById('productFavoriteButton');
    if (!favoriteButton) return;

    const currentProduct = products[productId] || products[1];
    favoriteButton.dataset.favoriteId = `product-${productId}`;
    favoriteButton.dataset.favoriteTitle = document.getElementById('productTitle')?.textContent.trim() || currentProduct.title;
    favoriteButton.dataset.favoritePrice = document.getElementById('productPrice')?.textContent.trim() || currentProduct.price;
    favoriteButton.dataset.favoriteImage = productId === '1'
        ? (document.querySelector('.main-image img')?.getAttribute('src') || currentProduct.image)
        : currentProduct.image;
    favoriteButton.dataset.favoriteUrl = `product_card.html?id=${productId}`;
}

['click', 'change'].forEach((eventName) => {
    document.addEventListener(eventName, () => {
        setTimeout(syncProductFavoriteButton, 0);
    });
});

syncProductFavoriteButton();

if (product && productId !== '1') {
    if (mainImage) {
        mainImage.src = product.image;
    }

    if (smallSquares[0]) {
        smallSquares[0].src = product.image;
    }

    syncProductFavoriteButton();
}
