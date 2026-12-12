// The cover and every spread, in the order they appear in the book
const views = document.querySelectorAll(".cover, .spread");
const prevButton = document.querySelector(".arrow-prev");
const nextButton = document.querySelector(".arrow-next");
const pageCounter = document.querySelector(".page-counter");
const cover = document.querySelector(".cover");
const openButton = document.querySelector(".open-button");
const closeButton = document.querySelector(".close-button");

// Two pages per spread, and the cover doesn't count as a page
const totalPages = (views.length - 1) * 2;

let current = 0;

// Hide every view, then show only the one at this index
function showView(index) {
    for (let i = 0; i < views.length; i++) {
        views[i].classList.remove("is-visible");
    }

    views[index].classList.add("is-visible");
    current = index;

    // No going back from the cover, and no going forward from the last spread
    prevButton.disabled = current === 0;
    nextButton.disabled = current === views.length - 1;

    // "Open the book" only makes sense while the book is closed
    openButton.hidden = current !== 0;

    updateCounter();
}

// Spread 1 holds pages 1-2, spread 2 holds pages 3-4, and so on
function updateCounter() {
    if (current === 0) {
        pageCounter.textContent = "Cover";
    } else {
        const leftPage = current * 2 - 1;
        const rightPage = current * 2;
        pageCounter.textContent = "Pages " + leftPage + "–" + rightPage + " of " + totalPages;
    }
}

nextButton.addEventListener("click", function () {
    if (current < views.length - 1) {
        showView(current + 1);
    }
});

prevButton.addEventListener("click", function () {
    if (current > 0) {
        showView(current - 1);
    }
});

// Opening the book goes to the first spread, closing it goes back to the cover
cover.addEventListener("click", function () {
    showView(1);
});

openButton.addEventListener("click", function () {
    showView(1);
});

closeButton.addEventListener("click", function () {
    showView(0);
});

// Links like #about or #d2 turn to the spread that holds that section
const pageLinks = document.querySelectorAll('a[href^="#"]');

function findViewIndex(element) {
    const view = element.closest(".cover, .spread");

    for (let i = 0; i < views.length; i++) {
        if (views[i] === view) {
            return i;
        }
    }
    return -1;
}

for (let i = 0; i < pageLinks.length; i++) {
    pageLinks[i].addEventListener("click", function (event) {
        const id = this.getAttribute("href").substring(1);
        const target = document.getElementById(id);

        if (target === null) {
            return;
        }

        // Stop the browser from jumping, and turn the page instead
        event.preventDefault();
        showView(findViewIndex(target));
    });
}

showView(0);
