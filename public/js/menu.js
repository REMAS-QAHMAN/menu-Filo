const menuTop = document.querySelector('.menu-top');
const categoryNavigation = document.querySelector('.category-navigation');
const categoryLinks = document.querySelector('#category-links');
const categoryIndicator = categoryLinks.querySelector('.category-indicator');
const menuSections = document.querySelector('#menu-sections');
const dishTemplate = document.querySelector('#dish-card-template');
const emptyMenu = document.querySelector('#empty-menu');
const priceFormat = new Intl.NumberFormat(document.documentElement.lang, { maximumFractionDigits: 2 });
const loadDishImagesImmediately = window.matchMedia('(max-width: 37.5rem)').matches;

function createDishCard(dish) {
    const card = dishTemplate.content.firstElementChild.cloneNode(true);
    const image = card.querySelector('.dish-image');

    if (loadDishImagesImmediately) {
        image.loading = 'eager';
        image.decoding = 'auto';
    }
    image.src = `./public/images/menu/${dish.image}?v=3`;

    card.querySelector('.dish-name').textContent = dish.name;
    card.querySelector('.dish-price').textContent = `${priceFormat.format(dish.price)} ${menuData.currency}`;
    card.querySelector('.dish-description').textContent = dish.description;

    return card;
}

function createMenuSection(category, dishes) {
    const section = document.createElement('section');
    section.className = 'menu-section';
    section.id = `menu-${category.id}`;

    const title = document.createElement('h2');
    title.className = 'menu-section-title';
    title.id = `${section.id}-title`;
    title.textContent = category.name;
    section.setAttribute('aria-labelledby', title.id);

    const dishList = document.createElement('ul');
    dishList.className = 'dish-grid';
    dishList.setAttribute('role', 'list');
    dishList.append(...dishes.map(createDishCard));
    section.append(title, dishList);

    const link = document.createElement('a');
    link.className = 'category-link';
    link.href = `#${section.id}`;
    link.textContent = category.name;

    return { section, link };
}

const sections = [];
for (const category of menuData.categories) {
    const dishes = menuData.dishes.filter(dish => dish.category === category.id);
    if (dishes.length > 0) {
        sections.push(createMenuSection(category, dishes));
    }
}

function connectSectionNavigation() {
    let activeSection;
    let linkedScrollPosition;
    let scrollFrame;

    function positionIndicator() {
        const link = activeSection.link;
        categoryIndicator.style.setProperty('--indicator-width', `${link.offsetWidth}px`);
        categoryIndicator.style.setProperty('--indicator-x', `${link.offsetLeft}px`);
        categoryIndicator.style.setProperty('--indicator-y', `${link.offsetTop + link.offsetHeight - categoryIndicator.offsetHeight}px`);
    }

    function setActive(entry) {
        if (entry !== activeSection) {
            if (activeSection) {
                activeSection.link.removeAttribute('aria-current');
            }
            entry.link.setAttribute('aria-current', 'location');
            activeSection = entry;
            positionIndicator();
        }
    }

    function updateFromScroll() {
        if (window.scrollY === linkedScrollPosition) {
            return;
        }
        linkedScrollPosition = undefined;

        const readingStart = categoryNavigation.getBoundingClientRect().bottom + 16;
        const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
        const distanceToEnd = Math.max(0, scrollRange - window.scrollY);
        const endRange = Math.max(1, Math.min(window.innerHeight, scrollRange));
        const endProgress = scrollRange > 0 ? Math.max(0, 1 - distanceToEnd / endRange) : 0;

        // Near the page end, titles can still become active if they cannot reach the sticky bar.
        const lastHeadingTop = sections[sections.length - 1].section.getBoundingClientRect().top;
        const readingLine = readingStart + Math.max(0, lastHeadingTop - distanceToEnd - readingStart) * endProgress + 1;
        let current = sections[0];
        for (const entry of sections) {
            if (entry.section.getBoundingClientRect().top > readingLine) {
                break;
            }
            current = entry;
        }
        setActive(current);
    }

    function updateLayout() {
        menuSections.style.setProperty('--section-offset', `${menuTop.offsetHeight + 16}px`);
        updateFromScroll();
        positionIndicator();
    }

    menuSections.append(...sections.map(({ section }) => section));
    categoryLinks.append(...sections.map(({ link }) => link));
    categoryNavigation.hidden = false;
    updateLayout();

    for (const entry of sections) {
        entry.link.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
                return;
            }

            event.preventDefault();
            entry.section.scrollIntoView({ block: 'start' });
            linkedScrollPosition = window.scrollY;
            setActive(entry);
        });
    }

    window.addEventListener('scroll', () => {
        if (scrollFrame === undefined) {
            scrollFrame = requestAnimationFrame(() => {
                scrollFrame = undefined;
                updateFromScroll();
            });
        }
    }, { passive: true });

    if (typeof ResizeObserver === 'function') {
        const menuLayout = new ResizeObserver(updateLayout);
        menuLayout.observe(menuTop);
        menuLayout.observe(menuSections);
    } else {
        window.addEventListener('resize', updateLayout);
    }
}

if (sections.length > 0) {
    connectSectionNavigation();
} else {
    emptyMenu.hidden = false;
}
