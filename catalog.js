document.querySelectorAll('.catalog-card__color').forEach((colorButton) => {
    colorButton.addEventListener('click', function (event) {
        event.preventDefault();
        event.stopPropagation();

        const card = this.closest('.catalog-card');
        const image = card.querySelector('.catalog-card__image');
        const newImage = this.dataset.image;

        if (!image || !newImage) return;

        image.src = newImage;

        const allColors = card.querySelectorAll('.catalog-card__color');
        allColors.forEach((color) => {
            color.classList.remove('is-active');
        });

        this.classList.add('is-active');
    });
});
const priceFilters = document.querySelectorAll('.price-filter');
const catalogFilters = document.querySelectorAll('.catalog-filter-checkbox');
const catalogCards = document.querySelectorAll('.catalog-card');
const searchInput = document.querySelector('.catalog-search__input');

function getActiveValues(filterName) {
    return Array.from(catalogFilters)
        .filter((filter) => filter.checked && filter.dataset.filter === filterName)
        .map((filter) => filter.dataset.value);
}

function isGroupMatch(card, filterName) {
    const activeValues = getActiveValues(filterName);

    if (activeValues.length === 0) {
        return true;
    }

    return activeValues.includes(card.dataset[filterName]);
}

function filterCatalogCards() {
    const activePriceFilters = Array.from(priceFilters).filter((filter) => filter.checked);
    const searchValue = searchInput ? searchInput.value.trim().toLowerCase() : '';

    catalogCards.forEach((card) => {
        const cardPrice = Number(card.dataset.price);

        const title = card.querySelector('.catalog-card__title')?.textContent.toLowerCase() || '';
        const text = card.querySelector('.catalog-card__text')?.textContent.toLowerCase() || '';

        const cardContent = title + ' ' + text;

        let isPriceMatch = true;

        if (activePriceFilters.length > 0) {
            isPriceMatch = activePriceFilters.some((filter) => {
                const min = Number(filter.dataset.min);
                const max = Number(filter.dataset.max);

                return cardPrice >= min && cardPrice <= max;
            });
        }

        const isPlannerMatch = isGroupMatch(card, 'planner');
        const isBindingMatch = isGroupMatch(card, 'binding');
        const isMaterialMatch = isGroupMatch(card, 'material');
        const isLiningMatch = isGroupMatch(card, 'lining');

        const isSearchMatch = searchValue === '' || cardContent.includes(searchValue);

        const isVisible =
            isPriceMatch &&
            isPlannerMatch &&
            isBindingMatch &&
            isMaterialMatch &&
            isLiningMatch &&
            isSearchMatch;

        card.style.display = isVisible ? '' : 'none';
    });
}

priceFilters.forEach((filter) => {
    filter.addEventListener('change', filterCatalogCards);
});

catalogFilters.forEach((filter) => {
    filter.addEventListener('change', filterCatalogCards);
});

if (searchInput) {
    searchInput.addEventListener('input', filterCatalogCards);
}

filterCatalogCards();

// Переход по карточкам каталога, у которых в разметке нет отдельной ссылки.
document.querySelectorAll('.catalog-card[data-favorite-url]').forEach((card) => {
    card.addEventListener('click', (event) => {
        if (event.target.closest('a, button, .catalog-card__color')) return;
        window.location.href = card.dataset.favoriteUrl;
    });

    card.addEventListener('keydown', (event) => {
        if ((event.key === 'Enter' || event.key === ' ') && !event.target.closest('a, button')) {
            event.preventDefault();
            window.location.href = card.dataset.favoriteUrl;
        }
    });
});
