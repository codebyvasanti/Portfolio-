(function () {
  "use strict";

  var layers = Array.prototype.slice.call(document.querySelectorAll("[data-window-layer]"));
  var openWindows = [];
  var validWindowIds = ["about", "works", "skills", "contact"];

  if (layers.length === 0) {
    return;
  }

  function getLayer(id) {
    return layers.find(function (layer) {
      return layer.getAttribute("data-window-layer") === id;
    });
  }

  function focusableElements(dialog) {
    return Array.prototype.slice.call(dialog.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter(function (element) {
      return !element.hidden && element.getAttribute("aria-hidden") !== "true";
    });
  }

  function updateLayerOrder() {
    openWindows.forEach(function (item, index) {
      var layer = getLayer(item.id);
      if (layer) {
        layer.style.zIndex = String(20 + index);
        layer.inert = index !== openWindows.length - 1;
      }
    });
  }

  function showWindow(id, trigger, shouldUpdateHash) {
    var layer = getLayer(id);
    if (!layer) {
      return;
    }

    var existingIndex = openWindows.findIndex(function (item) {
      return item.id === id;
    });
    if (existingIndex !== -1) {
      var existing = openWindows.splice(existingIndex, 1)[0];
      if (trigger) {
        existing.trigger = trigger;
      }
      openWindows.push(existing);
    } else {
      openWindows.push({ id: id, trigger: trigger || null });
      layer.hidden = false;
    }

    updateLayerOrder();
    var dialog = layer.querySelector('[role="dialog"]');
    if (dialog) {
      dialog.focus();
    }

    if (shouldUpdateHash && window.location.hash !== "#" + id) {
      window.history.pushState({ portfolioWindow: id }, "", "#" + id);
    }
  }

  function removeWindow(id) {
    var index = openWindows.findIndex(function (item) {
      return item.id === id;
    });
    if (index === -1) {
      return null;
    }

    var item = openWindows.splice(index, 1)[0];
    var layer = getLayer(id);
    if (layer) {
      layer.hidden = true;
      layer.style.zIndex = "";
      layer.inert = false;
    }
    updateLayerOrder();
    return item;
  }

  function restoreFocus(item) {
    if (item && item.trigger && item.trigger.isConnected) {
      item.trigger.focus();
      return;
    }
    var homeLink = document.querySelector(".site-brand");
    if (homeLink) {
      homeLink.focus();
    }
  }

  function closeTopWindow() {
    if (openWindows.length === 0) {
      return;
    }
    var top = openWindows[openWindows.length - 1];
    var canGoBack = window.location.hash === "#" + top.id &&
      window.history.state &&
      window.history.state.portfolioWindow === top.id;
    var item = removeWindow(top.id);
    restoreFocus(item);

    if (canGoBack) {
      window.history.back();
    } else {
      var previous = openWindows.length ? openWindows[openWindows.length - 1].id : "";
      window.history.replaceState(
        previous ? { portfolioWindow: previous } : null,
        "",
        previous ? "#" + previous : window.location.pathname + window.location.search
      );
    }
  }

  function syncWindowsToHash() {
    var requestedId = window.location.hash.slice(1);
    if (validWindowIds.indexOf(requestedId) === -1) {
      while (openWindows.length) {
        var closed = removeWindow(openWindows[openWindows.length - 1].id);
        restoreFocus(closed);
      }
      return;
    }

    var requestedIndex = openWindows.findIndex(function (item) {
      return item.id === requestedId;
    });
    if (requestedIndex === -1) {
      showWindow(requestedId, null, false);
      return;
    }
    while (openWindows.length - 1 > requestedIndex) {
      var removed = removeWindow(openWindows[openWindows.length - 1].id);
      restoreFocus(removed);
    }
    updateLayerOrder();
    var layer = getLayer(requestedId);
    var dialog = layer && layer.querySelector('[role="dialog"]');
    if (dialog) {
      dialog.focus();
    }
  }

  document.querySelectorAll("[data-open-window]").forEach(function (button) {
    button.addEventListener("click", function () {
      showWindow(button.getAttribute("data-open-window"), button, true);
    });
  });

  document.querySelectorAll("[data-window-link]").forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      showWindow(link.getAttribute("data-window-link"), link, true);
    });
  });

  document.querySelectorAll("[data-close-window]").forEach(function (button) {
    button.addEventListener("click", closeTopWindow);
  });

  layers.forEach(function (layer) {
    layer.addEventListener("click", function (event) {
      if (event.target === layer && openWindows.length && openWindows[openWindows.length - 1].id === layer.getAttribute("data-window-layer")) {
        closeTopWindow();
      }
    });
  });

  document.addEventListener("keydown", function (event) {
    if (openWindows.length === 0) {
      return;
    }
    var top = openWindows[openWindows.length - 1];
    var layer = getLayer(top.id);
    var dialog = layer && layer.querySelector('[role="dialog"]');
    if (!dialog) {
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      closeTopWindow();
      return;
    }

    if (event.key === "Tab") {
      var focusable = focusableElements(dialog);
      if (focusable.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  window.addEventListener("hashchange", syncWindowsToHash);

  var mainWindow = document.querySelector(".hero-window");
  var restoreButton = document.querySelector("[data-main-restore]");
  var minimizeButton = document.querySelector("[data-main-close]");
  if (mainWindow && restoreButton && minimizeButton) {
    minimizeButton.addEventListener("click", function () {
      mainWindow.hidden = true;
      restoreButton.hidden = false;
      restoreButton.focus();
    });
    restoreButton.addEventListener("click", function () {
      mainWindow.hidden = false;
      restoreButton.hidden = true;
      minimizeButton.focus();
    });
  }

  document.querySelectorAll(".portrait-placeholder img").forEach(function (image) {
    function showPlaceholder() {
      image.closest(".portrait-placeholder").classList.add("is-missing");
    }
    image.addEventListener("error", showPlaceholder);
    if (image.complete && image.naturalWidth === 0) {
      showPlaceholder();
    }
  });

  document.querySelectorAll(".content-window .window-titlebar").forEach(function (titlebar) {
    var dialog = titlebar.closest(".content-window");
    var pointerStartX;
    var pointerStartY;
    var initialLeft;
    var initialTop;

    titlebar.addEventListener("pointerdown", function (event) {
      if (event.target.closest("button") || window.matchMedia("(max-width: 1023px)").matches || event.button !== 0) {
        return;
      }
      pointerStartX = event.clientX;
      pointerStartY = event.clientY;
      initialLeft = parseFloat(dialog.style.left) || 0;
      initialTop = parseFloat(dialog.style.top) || 0;
      titlebar.setPointerCapture(event.pointerId);
    });

    titlebar.addEventListener("pointermove", function (event) {
      if (!titlebar.hasPointerCapture(event.pointerId)) {
        return;
      }
      dialog.style.position = "relative";
      dialog.style.left = (initialLeft + event.clientX - pointerStartX) + "px";
      dialog.style.top = (initialTop + event.clientY - pointerStartY) + "px";
    });

    titlebar.addEventListener("pointerup", function (event) {
      if (titlebar.hasPointerCapture(event.pointerId)) {
        titlebar.releasePointerCapture(event.pointerId);
      }
    });
  });

  if (validWindowIds.indexOf(window.location.hash.slice(1)) !== -1) {
    showWindow(window.location.hash.slice(1), null, false);
  }
})();
