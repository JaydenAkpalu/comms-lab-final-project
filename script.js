const prevButton = document.querySelector(".arrow-prev");
const nextButton = document.querySelector(".arrow-next");
const pageCounter = document.querySelector(".page-counter");
const hint = document.querySelector(".hint");
const cover = document.querySelector(".cover");
const closeButton = document.querySelector(".close-button");
const book = document.querySelector(".book");

const spreads = document.querySelectorAll(".spread");
const pages = document.querySelectorAll(".spread .page");
const tabs = document.querySelectorAll(".book-tabs a");
const desktopHint = hint.textContent;

// On phones the book shows one page at a time instead of a two-page spread
const phoneScreen = window.matchMedia("(max-width: 820px)");

// People who turn off animations in their system settings get instant page changes
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// The cover and every spread (or every page on phones), in book order
let views = [];
let current = 0;

function isPhone() {
    return phoneScreen.matches;
}

function buildViews() {
    views = [cover];

    if (isPhone()) {
        for (let i = 0; i < pages.length; i++) {
            views.push(pages[i]);
        }
        hint.textContent = "Swipe or tap the arrows to turn";
    } else {
        for (let i = 0; i < spreads.length; i++) {
            views.push(spreads[i]);
        }
        hint.textContent = desktopHint;
    }
}

// Hide everything, then show only the view at this index
function showView(index) {
    cover.classList.remove("is-visible");
    for (let i = 0; i < spreads.length; i++) {
        spreads[i].classList.remove("is-visible");
    }
    for (let i = 0; i < pages.length; i++) {
        pages[i].classList.remove("is-current");
    }

    const view = views[index];

    if (view.classList.contains("page")) {
        // A single page on phones: show its spread, but only this page in it
        view.parentElement.classList.add("is-visible");
        view.classList.add("is-current");
    } else {
        view.classList.add("is-visible");
    }

    current = index;

    // No going back from the cover, and no going forward from the last page
    prevButton.disabled = current === 0;
    nextButton.disabled = current === views.length - 1;

    updateCounter();
    updateTabs();
}

// Not shown on screen, only read out by screen readers
function updateCounter() {
    if (current === 0) {
        pageCounter.textContent = "Cover";
    } else if (isPhone()) {
        pageCounter.textContent = "Page " + current + " of " + pages.length;
    } else {
        // Spread 1 holds pages 1-2, spread 2 holds pages 3-4, and so on
        const leftPage = current * 2 - 1;
        const rightPage = current * 2;
        pageCounter.textContent = "Pages " + leftPage + "–" + rightPage + " of " + pages.length;
    }
}

// Highlights the tab for the section you're looking at
function updateTabs() {
    const view = views[current];

    for (let i = 0; i < tabs.length; i++) {
        const target = document.getElementById(tabs[i].getAttribute("href").substring(1));

        if (view.contains(target) || target.contains(view)) {
            tabs[i].classList.add("is-active");
        } else {
            tabs[i].classList.remove("is-active");
        }
    }
}

// When the screen crosses the phone size, keep the reader on the same page
phoneScreen.addEventListener("change", function () {
    let index = current;

    if (current !== 0) {
        if (isPhone()) {
            index = current * 2 - 1;
        } else {
            index = Math.ceil(current / 2);
        }
    }

    buildViews();
    showView(index);
});

// Page-turn animation
let isTurning = false;

// Copies a page for the animation, without its id so ids stay unique
function copyPage(page) {
    const copy = page.cloneNode(true);
    copy.removeAttribute("id");
    copy.classList.remove("is-current");

    const inner = copy.querySelectorAll("[id]");
    for (let i = 0; i < inner.length; i++) {
        inner[i].removeAttribute("id");
    }
    return copy;
}

// Turns to a view with the right animation, ignoring clicks mid-turn
function turnTo(index) {
    if (isTurning || index === current || index < 0 || index >= views.length) {
        return;
    }

    if (reducedMotion.matches) {
        showView(index);
        return;
    }

    isTurning = true;

    if (current === 0) {
        openCover(index);
    } else if (index === 0) {
        closeCover();
    } else if (isPhone()) {
        turnSinglePage(index);
    } else {
        flipPage(index);
    }
}

// One page swings over the spine. Its front is the page you're leaving,
// its back is the page you're turning to.
function flipPage(index) {
    const goingForward = index > current;
    const from = views[current];
    const to = views[index];

    const flipper = document.createElement("div");
    const under = document.createElement("div");
    let front;
    let back;

    if (goingForward) {
        flipper.className = "flipper forward";
        under.className = "under left";
        under.appendChild(copyPage(from.querySelector(".page-left")));
        front = copyPage(from.querySelector(".page-right"));
        back = copyPage(to.querySelector(".page-left"));
    } else {
        flipper.className = "flipper backward";
        under.className = "under right";
        under.appendChild(copyPage(from.querySelector(".page-right")));
        front = copyPage(from.querySelector(".page-left"));
        back = copyPage(to.querySelector(".page-right"));
    }

    back.classList.add("page-back");
    flipper.appendChild(front);
    flipper.appendChild(back);

    // The new spread sits underneath while the page turns over it
    showView(index);
    book.appendChild(under);
    book.appendChild(flipper);

    flipper.addEventListener("animationend", function () {
        flipper.remove();
        under.remove();
        isTurning = false;
    });
}

// On phones: going forward, the old page swings away to show the new one.
// Going back, the previous page swings in over the current one.
function turnSinglePage(index) {
    const goingForward = index > current;
    const flipper = document.createElement("div");

    if (goingForward) {
        flipper.className = "flipper single forward";
        flipper.appendChild(copyPage(views[current]));
        showView(index);
    } else {
        flipper.className = "flipper single backward";
        flipper.appendChild(copyPage(views[index]));
    }

    book.appendChild(flipper);

    flipper.addEventListener("animationend", function () {
        if (!goingForward) {
            showView(index);
        }
        flipper.remove();
        isTurning = false;
    });
}

// Copies the cover for the animation
function copyCover() {
    const copy = cover.cloneNode(true);
    copy.removeAttribute("id");
    copy.removeAttribute("tabindex");
    copy.removeAttribute("role");
    copy.removeAttribute("aria-label");
    copy.classList.remove("is-visible");
    copy.classList.add("cover-copy");
    return copy;
}

// Opening the book: the cover turns over the spine like a page,
// with the first pages already lying underneath
function openCover(index) {
    // On phones the cover swings away to show the first page
    if (isPhone()) {
        const flipper = document.createElement("div");
        flipper.className = "flipper single forward";
        flipper.appendChild(copyCover());

        showView(index);
        book.appendChild(flipper);

        flipper.addEventListener("animationend", function () {
            flipper.remove();
            isTurning = false;
        });
        return;
    }

    // First the closed book slides over so its spine sits in the middle
    cover.classList.add("slide-right");

    cover.addEventListener("animationend", function () {
        cover.classList.remove("slide-right");

        const spread = views[index];
        const flipper = document.createElement("div");
        flipper.className = "flipper forward";

        // Front of the turning page is the cover, its back is the first left page
        const back = copyPage(spread.querySelector(".page-left"));
        back.classList.add("page-back");
        flipper.appendChild(copyCover());
        flipper.appendChild(back);

        // The left side stays empty until the cover lands there
        showView(index);
        spread.classList.add("left-empty");
        book.appendChild(flipper);

        flipper.addEventListener("animationend", function () {
            spread.classList.remove("left-empty");
            flipper.remove();
            isTurning = false;
        });
    }, { once: true });
}

// Closing the book: the left page turns back over the spine and becomes the cover,
// then the closed book slides back to the middle
function closeCover() {
    // On phones the cover swings back in over the page
    if (isPhone()) {
        const flipper = document.createElement("div");
        flipper.className = "flipper single backward";
        flipper.appendChild(copyCover());
        book.appendChild(flipper);

        flipper.addEventListener("animationend", function () {
            showView(0);
            flipper.remove();
            isTurning = false;
        });
        return;
    }

    const spread = views[current];
    const flipper = document.createElement("div");
    flipper.className = "flipper backward";

    const back = copyCover();
    back.classList.add("page-back");
    flipper.appendChild(copyPage(spread.querySelector(".page-left")));
    flipper.appendChild(back);

    spread.classList.add("left-empty");
    book.appendChild(flipper);

    flipper.addEventListener("animationend", function () {
        flipper.remove();
        spread.classList.remove("left-empty");
        showView(0);

        cover.classList.add("slide-center");
        cover.addEventListener("animationend", function () {
            cover.classList.remove("slide-center");
            isTurning = false;
        }, { once: true });
    });
}

nextButton.addEventListener("click", function () {
    turnTo(current + 1);
});

prevButton.addEventListener("click", function () {
    turnTo(current - 1);
});

// Opening the book goes to the first page, closing it goes back to the cover
cover.addEventListener("click", function () {
    turnTo(1);
});

// Keyboard users can open the cover with Enter or Space
cover.addEventListener("keydown", function (event) {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        turnTo(1);
    }
});

closeButton.addEventListener("click", function () {
    turnTo(0);
});

// Clicking near the outer edge of a page turns it, like grabbing real paper
const edgeWidth = 32;

book.addEventListener("click", function (event) {
    // Not on phones, not on the cover, and links and buttons keep their own clicks
    if (isPhone() || current === 0 || event.target.closest("a, button")) {
        return;
    }

    const box = book.getBoundingClientRect();
    const x = event.clientX - box.left;

    if (x > box.width - edgeWidth) {
        turnTo(current + 1);
    } else if (x < edgeWidth) {
        turnTo(current - 1);
    }
});

// Swiping left or right on a touch screen turns pages
const minSwipe = 50;
let touchStartX = 0;
let touchStartY = 0;

book.addEventListener("touchstart", function (event) {
    touchStartX = event.changedTouches[0].clientX;
    touchStartY = event.changedTouches[0].clientY;
}, { passive: true });

book.addEventListener("touchend", function (event) {
    const moveX = event.changedTouches[0].clientX - touchStartX;
    const moveY = event.changedTouches[0].clientY - touchStartY;

    // Only count it as a swipe if it is long enough and mostly sideways,
    // so scrolling up and down doesn't turn the page
    if (Math.abs(moveX) < minSwipe || Math.abs(moveX) < Math.abs(moveY)) {
        return;
    }

    if (moveX < 0) {
        turnTo(current + 1);
    } else {
        turnTo(current - 1);
    }
});

// The left and right arrow keys turn pages too
document.addEventListener("keydown", function (event) {
    if (event.key === "ArrowRight") {
        turnTo(current + 1);
    } else if (event.key === "ArrowLeft") {
        turnTo(current - 1);
    }
});

// Links like #about or #d2 turn to the view that holds that section
const pageLinks = document.querySelectorAll('a[href^="#"]');

function findViewIndex(element) {
    // On phones a project link points at a whole spread, so use its first page
    if (isPhone() && element.classList.contains("spread")) {
        element = element.querySelector(".page");
    }

    for (let i = 0; i < views.length; i++) {
        if (views[i].contains(element)) {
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
        turnTo(findViewIndex(target));

        // Once the page has turned, move keyboard focus to where the link pointed,
        // so keyboard and screen reader users carry on from the right place
        target.setAttribute("tabindex", "-1");
        setTimeout(function () {
            target.focus({ preventScroll: true });
        }, 1200);
    });
}

buildViews();
showView(0);
