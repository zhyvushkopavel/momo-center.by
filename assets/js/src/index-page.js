import {tns} from "tiny-slider";

window.addEventListener('DOMContentLoaded', ()=> {
    mobilePromoSliderInit();
    indexSectionSlidersInit();
    newsCarouselInit();

});

const mobilePromoSliderInit = ()=> {
    if (!document.getElementById('indexPromoMobileCarousel')) {
        return;
    }

    const slider = tns({
        container: '#indexPromoMobileCarousel',
        prevButton: '#indexPromoCarouselPrevButton',
        nextButton: '#indexPromoCarouselNextButton',
        items: 1,
        loop: false,
        gutter: 0,
        nav: false
    });

    const getActiveItem = (isInitial = false)=> {
        if (isInitial) {
            document.getElementById('indexPromoCarouselTotalSlides').innerHTML = `${slider.getInfo().slideCount}`;
        }

        document.getElementById('indexPromoCarouselCurrentSlide').innerHTML = `${slider.getInfo().index + 1}`;
    }

    getActiveItem(true);

    slider.events.on('indexChanged', ()=> {
        getActiveItem();
    });
}

const indexSectionSlidersInit = ()=> {
    const sections = document.querySelectorAll('.js-main-section');

    sections.forEach(section => {
        const slider = section.querySelector('.js-main-section-carousel');
        const prevButton = section.querySelector('.js-main-section-prev');
        const nextButton = section.querySelector('.js-main-section-next');

        tns({
            container: slider,
            items: 1,
            prevButton: prevButton,
            nextButton: nextButton,
            nav: false,
            gutter: 10,
            lazyload: true,
            fixedWidth: 240,
            responsive: {
                750: {
                    items: 3,
                    fixedWidth: false,
                    edgePadding: 9
                },
                992: {
                    items: 4
                },
                1100: {
                    items: 5
                }
            }
        })
    });
}

const newsCarouselInit = ()=> {
    if (!document.getElementById('newsSectionCarousel')) {
        return;
    }

    tns({
       container: '#newsSectionCarousel',
        items: 1,
        prevButton: '#newsSectionCarouselPrev',
        nextButton: '#newsSectionCarouselNext',
        nav: false,
        gutter: 10,
        lazyload: true,
        fixedWidth: 260,
        responsive: {
            750: {
                items: 5,
                fixedWidth: false,
                edgePadding: 9
            }
        }
    });
}