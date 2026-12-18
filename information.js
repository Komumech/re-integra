(function () {
  var menu = document.getElementById("menu");
  var burger = document.getElementById("burger");
  var joinModal = document.getElementById("joinModal");
  if (!menu || !burger) return;

  var menuOpen = false;
  menu.querySelectorAll(".m-it").forEach(function (item, index) {
    item.style.setProperty("--i", index);
  });

  function toggleMenu(open) {
    menuOpen = open;
    menu.classList.toggle("open", open);
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("menu-open", open);
  }

  function closeJoinModal() {
    if (!joinModal) return;
    joinModal.hidden = true;
    document.body.style.overflow = "";
  }

  burger.addEventListener("click", function () {
    toggleMenu(!menuOpen);
  });

  document.querySelectorAll(".join-integra").forEach(function (button) {
    button.addEventListener("click", function (event) {
      if (!joinModal) return;
      if (button.tagName === "A") event.preventDefault();
      joinModal.hidden = false;
      document.body.style.overflow = "hidden";
      var close = joinModal.querySelector(".join-modal-close");
      if (close) close.focus();
    });
  });

  if (joinModal) {
    joinModal.querySelectorAll(".join-modal-close, .join-modal-backdrop").forEach(function (button) {
      button.addEventListener("click", closeJoinModal);
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (joinModal && !joinModal.hidden) closeJoinModal();
    else if (menuOpen) toggleMenu(false);
  });
})();