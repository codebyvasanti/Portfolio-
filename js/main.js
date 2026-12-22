/**
 * Minimal vanilla JavaScript for Vasanti S portfolio.
 * Scope: color theme, mobile navigation, and contact form validation.
 */

(function () {
  "use strict";

  document.documentElement.classList.add("has-js");

  var themeButton = document.getElementById("theme-toggle");
  var themeStorageKey = "vasanti-portfolio-theme";
  var themePreference;
  var hasSavedTheme = false;
  var systemThemeQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  try {
    var savedTheme = window.localStorage.getItem(themeStorageKey);
    if (savedTheme === "light" || savedTheme === "dark") {
      themePreference = savedTheme;
      hasSavedTheme = true;
    }
  } catch (error) {
    console.warn("Unable to read the saved color theme preference.", error);
  }

  function applyTheme(theme) {
    var isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");

    if (themeButton) {
      var label = isDark ? "Switch to light theme" : "Switch to dark theme";
      themeButton.setAttribute("aria-pressed", String(isDark));
      themeButton.setAttribute("aria-label", label);
      themeButton.setAttribute("title", label);
    }

    var themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta && document.body) {
      themeColorMeta.setAttribute("content", window.getComputedStyle(document.body).backgroundColor);
    }
  }

  applyTheme(themePreference || (systemThemeQuery && systemThemeQuery.matches ? "dark" : "light"));

  if (themeButton) {
    themeButton.addEventListener("click", function () {
      var nextTheme = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      themePreference = nextTheme;
      hasSavedTheme = true;
      applyTheme(nextTheme);

      try {
        window.localStorage.setItem(themeStorageKey, nextTheme);
      } catch (error) {
        console.warn("Unable to save the color theme preference.", error);
      }
    });
  }

  if (systemThemeQuery && systemThemeQuery.addEventListener) {
    systemThemeQuery.addEventListener("change", function (event) {
      if (!hasSavedTheme) {
        applyTheme(event.matches ? "dark" : "light");
      }
    });
  }

  /* ------------------------------------------------------------------------
     1. Mobile Navigation Toggle & Escape-to-Close
     ------------------------------------------------------------------------ */
  var menuButton = document.getElementById("menu-toggle");
  var siteNav = document.getElementById("site-nav");

  function setMenuState(isOpen, shouldReturnFocus) {
    if (!menuButton || !siteNav) {
      return;
    }

    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    siteNav.setAttribute("data-open", String(isOpen));

    if (!isOpen && shouldReturnFocus) {
      menuButton.focus();
    }
  }

  if (menuButton && siteNav) {
    setMenuState(false, false);

    menuButton.addEventListener("click", function () {
      var currentlyOpen = menuButton.getAttribute("aria-expanded") === "true";
      setMenuState(!currentlyOpen, false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        var currentlyOpen = menuButton.getAttribute("aria-expanded") === "true";
        if (currentlyOpen) {
          setMenuState(false, true);
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Accessible Contact Form Validation
     ------------------------------------------------------------------------ */
  var contactForm = document.getElementById("contact-form");

  if (!contactForm) {
    return;
  }

  var errorSummary = document.getElementById("error-summary");
  var formStatus = document.getElementById("form-status");
  var fullNameInput = document.getElementById("full-name");
  var emailInput = document.getElementById("email");
  var messageInput = document.getElementById("message");

  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function clearFieldError(input, errorId) {
    var errorEl = document.getElementById(errorId);
    if (errorEl) {
      errorEl.textContent = "";
      errorEl.hidden = true;
      errorEl.removeAttribute("role");
    }

    if (input) {
      input.removeAttribute("aria-invalid");
      var baseDescribedBy = input.getAttribute("data-base-describedby");
      if (baseDescribedBy) {
        input.setAttribute("aria-describedby", baseDescribedBy);
      } else {
        input.removeAttribute("aria-describedby");
      }
    }
  }

  function setFieldError(input, errorId, message) {
    var errorEl = document.getElementById(errorId);
    if (errorEl) {
      errorEl.textContent = "Error: " + message;
      errorEl.hidden = false;
      errorEl.setAttribute("role", "alert");
    }

    if (input) {
      input.setAttribute("aria-invalid", "true");
      var baseDescribedBy = input.getAttribute("data-base-describedby");
      var ids = baseDescribedBy ? baseDescribedBy + " " + errorId : errorId;
      input.setAttribute("aria-describedby", ids);
    }
  }

  function clearAllErrors() {
    clearFieldError(fullNameInput, "full-name-error");
    clearFieldError(emailInput, "email-error");
    clearFieldError(messageInput, "message-error");

    if (errorSummary) {
      errorSummary.innerHTML = "";
      errorSummary.hidden = true;
      errorSummary.removeAttribute("role");
    }
  }

  function showErrorSummary(errors) {
    if (!errorSummary) {
      return;
    }

    var heading = document.createElement("h2");
    heading.textContent = "Please fix the following " + errors.length + (errors.length === 1 ? " error" : " errors") + ":";

    var list = document.createElement("ul");
    errors.forEach(function (err) {
      var item = document.createElement("li");
      var link = document.createElement("a");
      link.href = "#" + err.fieldId;
      link.textContent = err.message;
      item.appendChild(link);
      list.appendChild(item);
    });

    errorSummary.innerHTML = "";
    errorSummary.appendChild(heading);
    errorSummary.appendChild(list);
    errorSummary.setAttribute("role", "alert");
    errorSummary.hidden = false;
    errorSummary.focus();
  }

  contactForm.addEventListener("submit", function (event) {
    event.preventDefault();
    clearAllErrors();

    if (formStatus) {
      formStatus.innerHTML = "";
      formStatus.hidden = true;
    }

    var errors = [];

    var nameValue = fullNameInput ? fullNameInput.value.trim() : "";
    if (!nameValue) {
      var nameMsg = "Enter your full name.";
      setFieldError(fullNameInput, "full-name-error", nameMsg);
      errors.push({ fieldId: "full-name", message: nameMsg });
    }

    var emailValue = emailInput ? emailInput.value.trim() : "";
    if (!emailValue) {
      var emailMissingMsg = "Enter your email address.";
      setFieldError(emailInput, "email-error", emailMissingMsg);
      errors.push({ fieldId: "email", message: emailMissingMsg });
    } else if (!emailPattern.test(emailValue)) {
      var emailFormatMsg = "Enter a valid email address, such as name@example.com.";
      setFieldError(emailInput, "email-error", emailFormatMsg);
      errors.push({ fieldId: "email", message: emailFormatMsg });
    }

    var messageValue = messageInput ? messageInput.value.trim() : "";
    if (!messageValue) {
      var msgMissing = "Enter a message.";
      setFieldError(messageInput, "message-error", msgMissing);
      errors.push({ fieldId: "message", message: msgMissing });
    } else if (messageValue.length < 10) {
      var msgShort = "Enter a message that is at least 10 characters long.";
      setFieldError(messageInput, "message-error", msgShort);
      errors.push({ fieldId: "message", message: msgShort });
    }

    if (errors.length > 0) {
      showErrorSummary(errors);
      return;
    }

    /*
     * TODO: Connect a form backend endpoint here when deploying (for example,
     * Formspree, Netlify Forms, or a serverless function) using fetch() to send
     * new FormData(contactForm) before showing the confirmation message.
     */
    if (formStatus) {
      var statusParagraph = document.createElement("p");
      statusParagraph.textContent = "Thank you! Your message passed validation. Since this is a static demo form without a backend, no data was sent—please email vasantipawar.63@gmail.com directly.";
      formStatus.innerHTML = "";
      formStatus.appendChild(statusParagraph);
      formStatus.hidden = false;
      formStatus.focus();
    }

    contactForm.reset();
  });
})();
