(function () {
    "use strict";

    const track = document.getElementById("bestsellersTrack");
    const prevBtn = document.getElementById("bestPrevBtn");
    const nextBtn = document.getElementById("bestNextBtn");
    const slider = document.getElementById("bestsellersSlider");
    const dotsWrap = document.getElementById("bestsellersDots");

    if (!track || !prevBtn || !nextBtn || !slider || !dotsWrap) return;

    const originalCards = Array.from(track.querySelectorAll(".planner-card")).map((card) => card.cloneNode(true));
    const total = originalCards.length;

    if (total === 0) return;

    let cloneCount = 0;
    let currentIndex = 0;
    let realIndex = 0;
    let step = 0;
    let isLocked = false;

    function getGap() {
        const styles = window.getComputedStyle(track);
        return parseFloat(styles.columnGap || styles.gap || 0) || 0;
    }

    function getCardWidth() {
        const firstCard = track.querySelector(".planner-card");
        return firstCard ? firstCard.getBoundingClientRect().width : 0;
    }

    function calcVisibleCount() {
        if (window.innerWidth <= 420) return 1;
        if (window.innerWidth <= 640) return 2;
        if (window.innerWidth <= 900) return 3;
        if (window.innerWidth <= 1200) return 4;
        return 5;
    }

    function setTransition(enabled) {
        track.style.transition = enabled ? "" : "none";
    }

    function moveTo(index, animated) {
        currentIndex = index;
        setTransition(animated);
        track.style.transform = `translate3d(${-currentIndex * step}px, 0, 0)`;

        if (!animated) {
            track.offsetHeight;
            setTransition(true);
        }
    }

    function normalizeRealIndex() {
        realIndex = (currentIndex - cloneCount) % total;
        if (realIndex < 0) realIndex += total;
    }

    function updateDots() {
        dotsWrap.querySelectorAll(".bestsellers__dot").forEach((dot, index) => {
            dot.classList.toggle("is-active", index === realIndex);
        });
    }

    function renderDots() {
        dotsWrap.innerHTML = "";

        if (total <= 1) return;

        for (let i = 0; i < total; i += 1) {
            const dot = document.createElement("span");
            dot.className = "bestsellers__dot" + (i === realIndex ? " is-active" : "");
            dot.addEventListener("click", () => {
                realIndex = i;
                moveTo(cloneCount + realIndex, true);
                updateDots();
            });
            dotsWrap.appendChild(dot);
        }
    }

    function makeClone(card) {
        const clone = card.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        return clone;
    }

    function rebuildTrack() {
        cloneCount = Math.min(calcVisibleCount(), total);
        track.innerHTML = "";

        originalCards.slice(-cloneCount).forEach((card) => track.appendChild(makeClone(card)));
        originalCards.forEach((card) => track.appendChild(card.cloneNode(true)));
        originalCards.slice(0, cloneCount).forEach((card) => track.appendChild(makeClone(card)));

        step = getCardWidth() + getGap();
        currentIndex = cloneCount + realIndex;

        moveTo(currentIndex, false);
        renderDots();
        prevBtn.disabled = total <= 1;
        nextBtn.disabled = total <= 1;
    }

    function next() {
        if (isLocked || total <= 1) return;
        isLocked = true;
        moveTo(currentIndex + 1, true);
    }

    function prev() {
        if (isLocked || total <= 1) return;
        isLocked = true;
        moveTo(currentIndex - 1, true);
    }

    track.addEventListener("transitionend", (event) => {
        if (event.propertyName !== "transform") return;

        if (currentIndex >= total + cloneCount) {
            currentIndex = cloneCount;
            moveTo(currentIndex, false);
        }

        if (currentIndex < cloneCount) {
            currentIndex = total + cloneCount - 1;
            moveTo(currentIndex, false);
        }

        normalizeRealIndex();
        updateDots();
        isLocked = false;
    });

    prevBtn.addEventListener("click", prev);
    nextBtn.addEventListener("click", next);

    slider.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") {
            e.preventDefault();
            next();
        }

        if (e.key === "ArrowLeft") {
            e.preventDefault();
            prev();
        }
    });

    let startX = 0;
    let deltaX = 0;
    let isDragging = false;

    track.addEventListener("touchstart", (e) => {
        startX = e.changedTouches[0].clientX;
        deltaX = 0;
        isDragging = true;
    }, { passive: true });

    track.addEventListener("touchmove", (e) => {
        if (!isDragging) return;
        deltaX = e.changedTouches[0].clientX - startX;
    }, { passive: true });

    track.addEventListener("touchend", () => {
        if (!isDragging) return;

        if (Math.abs(deltaX) > 40) {
            deltaX < 0 ? next() : prev();
        }

        isDragging = false;
    });

    let resizeTimer = null;
    window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(rebuildTrack, 120);
    });

    rebuildTrack();
})();
