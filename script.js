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

// Page-turn animation
const book = document.querySelector(".book");
let isTurning = false;

// Copies a page for the animation, without its id so ids stay unique
function copyPage(page) {
    const copy = page.cloneNode(true);
    copy.removeAttribute("id");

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
    isTurning = true;

    if (current === 0) {
        openCover(index);
    } else if (index === 0) {
        closeCover();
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

// The cover swings open, then the first spread fades in
function openCover(index) {
    cover.classList.add("opening");

    cover.addEventListener("animationend", function () {
        cover.classList.remove("opening");
        showView(index);

        const spread = views[index];
        spread.classList.add("fade-in");
        spread.addEventListener("animationend", function () {
            spread.classList.remove("fade-in");
            isTurning = false;
        }, { once: true });
    }, { once: true });
}

// The spread fades out, then the cover swings shut
function closeCover() {
    const spread = views[current];
    spread.classList.add("fade-out");

    spread.addEventListener("animationend", function () {
        spread.classList.remove("fade-out");
        showView(0);

        cover.classList.add("closing");
        cover.addEventListener("animationend", function () {
            cover.classList.remove("closing");
            isTurning = false;
        }, { once: true });
    }, { once: true });
}

nextButton.addEventListener("click", function () {
    turnTo(current + 1);
});

prevButton.addEventListener("click", function () {
    turnTo(current - 1);
});

// Opening the book goes to the first spread, closing it goes back to the cover
cover.addEventListener("click", function () {
    turnTo(1);
});

openButton.addEventListener("click", function () {
    turnTo(1);
});

closeButton.addEventListener("click", function () {
    turnTo(0);
});

// Clicking near the outer edge of a page turns it, like grabbing real paper
const edgeWidth = 32;

book.addEventListener("click", function (event) {
    // The cover has its own click, and links and buttons keep theirs
    if (current === 0 || event.target.closest("a, button")) {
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

// The left and right arrow keys turn pages too
document.addEventListener("keydown", function (event) {
    if (event.key === "ArrowRight") {
        turnTo(current + 1);
    } else if (event.key === "ArrowLeft") {
        turnTo(current - 1);
    }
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
        turnTo(findViewIndex(target));
    });
}

showView(0);
