// Mobile navigation: turns the main nav into a dropdown panel at phone widths.
// The CSS handles the layout change; this module only tracks the open state.

export function initNav() {
    const toggle = document.querySelector("#nav-toggle");
    const nav = document.querySelector("#main-nav");

    if (!toggle || !nav) {
        return;
    }

    const header = toggle.closest(".site-header");
    const toggleLabel = toggle.querySelector(".nav-toggle-label");

    function setOpen(open) {
        if (header) {
            header.classList.toggle("nav-open", open);
        }

        toggle.setAttribute("aria-expanded", String(open));

        if (toggleLabel) {
            toggleLabel.textContent = open ? "Close" : "Menu";
        }
    }

    toggle.addEventListener("click", function () {
        setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    // Choosing a link should collapse the panel again.
    nav.addEventListener("click", function (event) {
        if (event.target.closest("a")) {
            setOpen(false);
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            setOpen(false);
        }
    });

    const desktopQuery = window.matchMedia("(min-width: 700px)");

    desktopQuery.addEventListener("change", function (event) {
        if (event.matches) {
            setOpen(false);
        }
    });
}
