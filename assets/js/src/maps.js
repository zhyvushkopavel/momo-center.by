const initMapScaling = (defaultIndex = 0) => {
    const root = document.getElementById('mapSectionContainer');
    const box = document.getElementById('mapBox');
    const btnZoomIn = document.getElementById('mapZoomIn');
    const btnZoomOut = document.getElementById('mapZoomOut');

    const mapLinks = document.querySelectorAll('.js-map-link');
    const mapFloors = document.querySelectorAll('.js-map-floor');

    if (!root) return;

    const ORIG_W = 1190;
    let origH = 775;

    let baseScale = 1;
    let currentScale = 1;
    const ZOOM_STEP = 0.3;
    const MAX_SCALE = 3;

    const updateActiveOrigH = () => {
        const activeFloor = document.querySelector('.js-map-floor[style*="display: block"]') || mapFloors[0];

        if (!activeFloor) return;

        // 1. Проверяем, является ли элемент SVG и есть ли у него viewBox
        const svgElement = activeFloor.tagName.toLowerCase() === 'svg' ? activeFloor : activeFloor.querySelector('svg');

        if (svgElement && svgElement.viewBox && svgElement.viewBox.baseVal && svgElement.viewBox.baseVal.height) {
            origH = svgElement.viewBox.baseVal.height;
            return;
        }

        // 2. Проверяем явный атрибут height у SVG или контейнера
        const attrHeight = activeFloor.getAttribute('height') || (svgElement && svgElement.getAttribute('height'));
        if (attrHeight && !attrHeight.includes('%')) {
            origH = parseFloat(attrHeight);
            return;
        }

        // 3. Фолбэк: вычисляем естественную высоту элемента
        const computedHeight = activeFloor.offsetHeight || activeFloor.getBoundingClientRect().height;
        if (computedHeight > 0) {
            origH = computedHeight;
        }
    };

    const switchMap = (index) => {
        mapFloors.forEach((map, i) => {
            map.style.display = (i === parseInt(index)) ? 'block' : 'none';
        });

        mapLinks.forEach((link, i) => {
            if (i === parseInt(index)) {
                link.classList.add('is-state-active');
            } else {
                link.classList.remove('is-state-active');
            }
        });

        updateActiveOrigH();
        handleResize();
    };

    let position = { x: 0, y: 0 };
    let isDragging = false;
    let startMousePos = { x: 0, y: 0 };
    let startObjPos = { x: 0, y: 0 };

    const updateView = () => {
        box.style.transform = `translate(${position.x}px, ${position.y}px) scale(${currentScale})`;
    };

    const getEventClientX = (e) => e.clientX || (e.touches && e.touches[0].clientX);
    const getEventClientY = (e) => e.clientY || (e.touches && e.touches[0].clientY);

    let initialPinchDistance = 0;
    let initialPinchScale = 1;

    const getDistance = (touch1, touch2) => {
        return Math.hypot(touch2.clientX - touch1.clientX, touch2.clientY - touch1.clientY);
    };

    const onStart = (e) => {
        const isTouch = e.type === 'touchstart';
        const touchCount = isTouch ? e.touches.length : 1;

        closeShopTooltip();

        if (isTouch && e.touches.length === 2) {
            isDragging = false;
            initialPinchDistance = getDistance(e.touches[0], e.touches[1]);
            initialPinchScale = currentScale;
        } else {
            isDragging = true;
            const clientX = isTouch ? e.touches[0].clientX : e.clientX;
            const clientY = isTouch ? e.touches[0].clientY : e.clientY;
            startMousePos = { x: clientX, y: clientY };
            startObjPos = { ...position };
        }
    };

    const onMove = (e) => {
        const isTouch = e.type === 'touchmove';

        if (isTouch && e.touches.length === 2) {
            e.preventDefault();
            const currentDist = getDistance(e.touches[0], e.touches[1]);
            const ratio = currentDist / initialPinchDistance;
            let nextScale = initialPinchScale * ratio;

            if (nextScale < baseScale) nextScale = baseScale;
            if (nextScale > MAX_SCALE) nextScale = MAX_SCALE;

            applyZoomWithCenter(nextScale);
        }
        else if (isDragging) {
            if (isTouch) e.preventDefault();
            const clientX = isTouch ? e.touches[0].clientX : e.clientX;
            const clientY = isTouch ? e.touches[0].clientY : e.clientY;

            position.x = startObjPos.x + (clientX - startMousePos.x);
            position.y = startObjPos.y + (clientY - startMousePos.y);

            updateView();
        }
    };

    const forceRepaint = () => {
        box.style.transform += ' translateZ(0)';
    };

    const onEnd = (e) => {
        isDragging = false;
        initialPinchDistance = 0;
        forceRepaint();
    };

    root.addEventListener('mousedown', onStart);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onEnd);

    root.addEventListener('touchstart', onStart, { passive: false });
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onEnd);
    window.addEventListener('touchcancel', onEnd);

    const handleResize = () => {
        const availableW = root.clientWidth;

        baseScale = availableW / ORIG_W;
        currentScale = baseScale;

        position.x = (availableW - ORIG_W * baseScale) / 2;
        position.y = 0;

        root.style.height = `${origH * baseScale}px`;
        updateView();
    };

    mapLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const index = e.target.getAttribute('data-index');

            const type = link.closest('#mapSection').dataset.type;

            if (type === 'main') {
                sessionStorage.setItem('currentFloorIndex', index);
            }

            switchMap(index);
        });
    });

    const applyZoomWithCenter = (newScale) => {
        const rootW = root.clientWidth;
        const rootH = root.clientHeight;

        const centerX = (rootW / 2 - position.x) / currentScale;
        const centerY = (rootH / 2 - position.y) / currentScale;

        currentScale = newScale;

        position.x = rootW / 2 - centerX * currentScale;
        position.y = rootH / 2 - centerY * currentScale;

        if (currentScale <= baseScale + 0.01) {
            position.x = (rootW - ORIG_W * baseScale) / 2;
            position.y = 0;
        }

        updateView();
    };

    const zoomIn = () => {
        let nextScale = currentScale + ZOOM_STEP;
        if (nextScale > MAX_SCALE) nextScale = MAX_SCALE;

        if (currentScale < MAX_SCALE) {
            applyZoomWithCenter(nextScale);
        }
    };

    const zoomOut = () => {
        let nextScale = currentScale - ZOOM_STEP;
        if (nextScale < baseScale) nextScale = baseScale;

        if (currentScale > baseScale) {
            applyZoomWithCenter(nextScale);
        }
    };

    window.addEventListener('resize', handleResize);

    btnZoomIn.addEventListener('click', zoomIn);
    btnZoomOut.addEventListener('click', zoomOut);

    switchMap(sessionStorage.getItem('currentFloorIndex') || defaultIndex);
};

let shopsInfoList = {};

const closeShopTooltip = () => {
    const tooltip = document.getElementById('tooltipShopItem');
    if (tooltip && tooltip.style.display !== 'none') {
        tooltip.style.display = 'none';
    }
};

const closeTooltipClick = () => {
    link = document.getElementById('tooltipShopItemClose');

    if (!link) {
        return;
    }

    link.addEventListener('click', (e) => {
        closeShopTooltip();
    })
}

const initShopClicks = () => {
    const tooltip = document.getElementById('tooltipShopItem');
    const mapBox = document.getElementById('mapBox');

    if (!tooltip || !mapBox) return;

    // Глобальные клики/скролл для закрытия тултипа
    document.addEventListener('click', (event) => {
        const isShopClick = event.target.closest('.js-map-shop');
        const isTooltipClick = event.target.closest('#tooltipShopItem');

        if (!isShopClick && !isTooltipClick) {
            closeShopTooltip();
        }
    });

    window.addEventListener('scroll', closeShopTooltip, { passive: true });
    window.addEventListener('resize', closeShopTooltip, { passive: true });

    // Переменные для фиксации координат нажатия
    let startX = 0;
    let startY = 0;

    // 1. Фиксируем точку старта нажатия на ВСЕМ контейнере карты
    const handlePointerDown = (e) => {
        const isShop = e.target.closest('.js-map-shop');
        if (!isShop) return;

        startX = e.pageX || (e.touches && e.touches[0] ? e.touches[0].pageX : 0);
        startY = e.pageY || (e.touches && e.touches[0] ? e.touches[0].pageY : 0);
    };

    mapBox.addEventListener('mousedown', handlePointerDown);
    mapBox.addEventListener('touchstart', handlePointerDown, { passive: true });

    // 2. ДЕЛЕГИРОВАНИЕ: Один обработчик клика на родительском блоке mapBox
    mapBox.addEventListener('click', (event) => {
        // Определяем, был ли клик внутри магазина .js-map-shop
        const shop = event.target.closest('.js-map-shop');
        if (!shop) return;

        // Отсекаем сдвиг при перетаскивании (drag) карты
        const diffX = Math.abs(event.pageX - startX);
        const diffY = Math.abs(event.pageY - startY);
        if (diffX > 5 || diffY > 5) return;

        const shopId = shop.getAttribute('id');
        const shopData = shopsInfoListView[shopId];

        if (!shopData) {
            console.warn(`Данные для магазина с ID "${shopId}" не найдены в shopsInfoListView.`);
            return;
        }

        const tooltipLabel = tooltip.querySelector('.js-tooltip-shop-label');
        const tooltipImage = tooltip.querySelector('.js-tooltip-shop-picture');
        const tooltipLink = tooltip.querySelector('.js-tooltip-shop-link');

        if (shopData.image) {
            tooltipImage.src = shopData.image;
            tooltipLabel.innerHTML = '';
        } else {
            tooltipImage.src = '';
            tooltipLabel.innerHTML = shopData.name;
        }

        tooltipLink.href = shopData.link;

        const tooltipWidth = 176;

        tooltip.style.position = 'fixed';
        tooltip.style.display = 'block';
        tooltip.style.visibility = 'hidden';

        const tooltipHeight = tooltip.offsetHeight || 120;
        tooltip.style.visibility = 'visible';

        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;
        const padding = 15;

        const clickX = event.clientX;
        const clickY = event.clientY;

        let targetLeft = clickX - (tooltipWidth / 2);

        if (targetLeft < padding) targetLeft = padding;
        if (targetLeft + tooltipWidth > screenWidth - padding) {
            targetLeft = screenWidth - tooltipWidth - padding;
        }

        let targetTop = clickY - 12;
        let transformY = '-100%';

        const spaceAtTop = clickY - padding;

        if (spaceAtTop < tooltipHeight) {
            targetTop = clickY + 12;
            transformY = '0%';

            if (targetTop + tooltipHeight > screenHeight - padding) {
                targetTop = screenHeight - tooltipHeight - padding;
            }
        } else {
            if (targetTop - tooltipHeight < padding) {
                targetTop = tooltipHeight + padding;
            }
        }

        tooltip.style.left = `${targetLeft}px`;
        tooltip.style.top = `${targetTop}px`;
        tooltip.style.transform = `translateY(${transformY})`;
        tooltip.style.zIndex = '1000';
    });
};

const initMapSection= () => {
    const mapSection = document.getElementById('mapSection');
    const mapType = mapSection.dataset.type;

    const checkCurrentShop = () => {
        if (mapType === 'shop') {
            const currentShopId = mapSection.dataset.shopId;
            const shopData = shopsInfoListView[currentShopId];

            document.getElementById(currentShopId).classList.add(`is-theme-${shopData.theme}`);
        }
    }

    const checkAvailableShops = () => {
        Object.keys(shopsInfoListView).forEach(shopId => {
            const shopData = shopsInfoListView[shopId];
            const shopElement = document.getElementById(shopId);

            if (!shopElement) {
                return;
            }

            if (!shopData) {
                console.warn(`Данные для магазина с ID "${shopId}" не найдены в shopsInfoListView.`);
                return;
            }

            const shopLabel = shopElement.querySelector('.js-map-shop-label');
            shopLabel.innerHTML = shopData.name;
            //shopLabel.innerHTML = 'YES';

            if (shopData.nameFontSize) {
                shopLabel.setAttribute('font-size', shopData.nameFontSize);
            }

            if (shopData.nameRotate && Number(shopData.nameRotate) !== 0) {
                shopLabel.setAttribute(
                    'transform',
                    `rotate(${shopData.nameRotate}, ${shopLabel.getAttribute('x')}, ${shopLabel.getAttribute('y')})`);
            }

            if(mapType === 'main') {
                shopElement.classList.add(`is-theme-${shopData.theme}`);
            }

            if (mapType === 'rent') {
                if (shopData.isAvailable === true) {
                    shopElement.classList.add(`is-theme-${shopData.theme}`);
                }
            }
        });
    };

    checkAvailableShops();
    checkCurrentShop();
}

document.addEventListener('DOMContentLoaded', ()=> {
    const mapSection = document.getElementById('mapSection');

    if (!mapSection) {
        return;
    }

    const mapInitIndex= mapSection.getAttribute('data-index');

    initMapScaling(Number(mapInitIndex));

    shopsInfoList = shopsInfoListView;

    initShopClicks();
    closeTooltipClick();
    initMapSection();
});
