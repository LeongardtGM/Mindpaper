(function () {
    const STORAGE_KEY = 'mindpaperFavorites';
    const EMPTY_ICON = 'images/icon_like_empty.png';
    const FULL_ICON = 'images/icon_like_full.png';

    function readFavorites() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
            return Array.isArray(saved) ? saved : [];
        } catch (error) {
            return [];
        }
    }

    function saveFavorites(items) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        updateHeaderCount(items.length);
    }

    function normalizeText(value, fallback = '') {
        return (value || fallback || '').toString().trim();
    }

    function getCurrentPageUrl() {
        const fileName = window.location.pathname.split('/').pop() || 'index.html';
        return fileName + window.location.search;
    }

    function getItemFromButton(button) {
        const card = button.closest('.catalog-card');
        const productPage = button.closest('.green-rectangle');
        const customPage = button.closest('.custom-panel');

        const id = normalizeText(
            button.dataset.favoriteId ||
            card?.dataset.favoriteId ||
            productPage?.dataset.favoriteId ||
            customPage?.dataset.favoriteId,
            'favorite-' + Date.now()
        );

        const title = normalizeText(
            button.dataset.favoriteTitle ||
            card?.dataset.favoriteTitle ||
            card?.querySelector('.catalog-card__title')?.textContent ||
            document.getElementById('productTitle')?.textContent ||
            'Кастомный ежедневник MindPaper'
        );

        const price = normalizeText(
            button.dataset.favoritePrice ||
            card?.dataset.favoritePrice ||
            card?.querySelector('.catalog-card__price')?.textContent ||
            document.getElementById('productPrice')?.textContent ||
            document.querySelector('.product-price')?.textContent ||
            '2.222 р.'
        );

        const image = normalizeText(
            button.dataset.favoriteImage ||
            card?.dataset.favoriteImage ||
            card?.querySelector('.catalog-card__image')?.getAttribute('src') ||
            document.querySelector('.main-image img')?.getAttribute('src') ||
            document.querySelector('.product-main-img')?.getAttribute('src') ||
            'images/img_product_card_1_1.png'
        );

        const url = normalizeText(
            button.dataset.favoriteUrl ||
            card?.dataset.favoriteUrl ||
            card?.querySelector('.catalog-card__link')?.getAttribute('href') ||
            getCurrentPageUrl()
        );

        return { id, title, price, image, url };
    }

    function isFavorite(id) {
        return readFavorites().some((item) => item.id === id);
    }

    function updateHeaderCount(count = readFavorites().length) {
        document.querySelectorAll('[data-favorites-count]').forEach((badge) => {
            badge.textContent = count;
        });
    }

    function updateButtonView(button) {
        const item = getItemFromButton(button);
        const active = isFavorite(item.id);
        const icon = button.querySelector('.favorite-button__icon, .catalog-card__like-img, img');
        const text = button.querySelector('.favorite-button__text');

        button.classList.toggle('is-favorite', active);
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', active ? 'true' : 'false');
        button.setAttribute('aria-label', active ? 'Убрать из избранного' : 'Добавить в избранное');

        if (icon) {
            icon.src = active ? FULL_ICON : EMPTY_ICON;
        }

        if (text) {
            text.textContent = active ? 'В избранном' : 'В избранное';
        }
    }

    function syncButtons() {
        updateHeaderCount();
        document.querySelectorAll('[data-favorite-button]').forEach(updateButtonView);
    }

    function addOrUpdateFavorite(item) {
        const favorites = readFavorites();
        const index = favorites.findIndex((savedItem) => savedItem.id === item.id);

        if (index >= 0) {
            favorites[index] = item;
        } else {
            favorites.push(item);
        }

        saveFavorites(favorites);
    }

    function removeFavorite(id) {
        saveFavorites(readFavorites().filter((item) => item.id !== id));
    }

    function toggleFavorite(button) {
        const item = getItemFromButton(button);

        button.classList.add('is-changing');

        if (isFavorite(item.id)) {
            removeFavorite(item.id);
        } else {
            addOrUpdateFavorite(item);
        }

        setTimeout(() => {
            button.classList.remove('is-changing');
            syncButtons();
            renderFavoritesPage();
        }, 120);
    }

    function keepActiveButtonsFresh() {
        document.querySelectorAll('[data-favorite-button]').forEach((button) => {
            const item = getItemFromButton(button);
            if (isFavorite(item.id)) {
                addOrUpdateFavorite(item);
            }
        });
        syncButtons();
        renderFavoritesPage();
    }

    function renderFavoritesPage() {
        const list = document.querySelector('[data-favorites-list]');
        const empty = document.querySelector('[data-favorites-empty]');
        const total = document.querySelector('[data-favorites-total]');

        if (!list) return;

        const favorites = readFavorites();
        list.innerHTML = '';

        if (total) {
            total.textContent = String(favorites.length);
        }

        if (empty) {
            empty.hidden = favorites.length !== 0;
        }

        list.hidden = favorites.length === 0;

        favorites.forEach((item) => {
            const card = document.createElement('article');
            card.className = 'favorites-card';

            const link = document.createElement('a');
            link.className = 'favorites-card__link';
            link.href = item.url;

            const imageBox = document.createElement('div');
            imageBox.className = 'favorites-card__image-box';

            const image = document.createElement('img');
            image.className = 'favorites-card__image';
            image.src = item.image;
            image.alt = item.title;

            const content = document.createElement('div');
            content.className = 'favorites-card__content';

            const title = document.createElement('h2');
            title.className = 'favorites-card__title';
            title.textContent = item.title;

            const price = document.createElement('div');
            price.className = 'favorites-card__price';
            price.textContent = item.price;

            const hint = document.createElement('p');
            hint.className = 'favorites-card__hint';
            hint.textContent = 'Открыть карточку товара';

            const removeButton = document.createElement('button');
            removeButton.className = 'favorites-card__remove';
            removeButton.type = 'button';
            removeButton.textContent = 'Убрать';
            removeButton.setAttribute('aria-label', `Убрать ${item.title} из избранного`);
            removeButton.addEventListener('click', () => {
                removeFavorite(item.id);
                renderFavoritesPage();
                syncButtons();
            });

            imageBox.append(image);
            content.append(title, price, hint);
            link.append(imageBox, content);
            card.append(link, removeButton);
            list.append(card);
        });
    }

    document.addEventListener('click', (event) => {
        const button = event.target.closest('[data-favorite-button]');
        if (!button) return;

        event.preventDefault();
        event.stopPropagation();
        toggleFavorite(button);
    });

    ['input', 'change'].forEach((eventName) => {
        document.addEventListener(eventName, () => {
            setTimeout(keepActiveButtonsFresh, 220);
        });
    });

    document.addEventListener('DOMContentLoaded', () => {
        syncButtons();
        renderFavoritesPage();
    });

    window.MindPaperFavorites = {
        read: readFavorites,
        save: saveFavorites,
        sync: syncButtons,
        render: renderFavoritesPage
    };
})();
