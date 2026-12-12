// The cover and every spread, in the order they appear in the book
const views = document.querySelectorAll(".cover, .spread");
const prevButton = document.querySelector(".arrow-prev");
const nextButton = document.querySelector(".arrow-next");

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

showView(0);
