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

  var communityPage = document.querySelector(".community-page");
  if (communityPage && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var revealTargets = communityPage.querySelectorAll(
      ".community-intro .intro-grid, .community-events .event-image, .community-events .event-grid > div:last-child, .how-section .info-wrap, .testimonial-section .section-heading, .testimonial-section .quote-card, .saver-section .section-heading, .saver-card, .info-cta .info-wrap",
    );
    var quoteIndex = 0;
    revealTargets.forEach(function (element) {
      element.classList.add("community-reveal");
      if (element.classList.contains("quote-card")) {
        element.style.setProperty("--reveal-delay", quoteIndex++ * 90 + "ms");
      }
    });

    if ("IntersectionObserver" in window) {
      var revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
      revealTargets.forEach(function (element) {
        revealObserver.observe(element);
      });
    } else {
      revealTargets.forEach(function (element) {
        element.classList.add("is-visible");
      });
    }
  }

  if (communityPage) {
    var communityStoryTrack = communityPage.querySelector(".community-story-track");
    if (communityStoryTrack) {
      var communityVideos = communityStoryTrack.querySelectorAll("video");
      var posterObserver = "IntersectionObserver" in window
        ? new IntersectionObserver(function (entries, observer) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                entry.target.poster = entry.target.dataset.poster;
                observer.unobserve(entry.target);
              }
            });
          }, { rootMargin: "500px" })
        : null;
      communityVideos.forEach(function (video) {
        var card = video.closest(".quote-card");
        var button = card.querySelector(".story-play");
        var status = card.querySelector(".story-video-status");
        var playLabel = button.getAttribute("aria-label");
        var pauseLabel = playLabel.replace(/^Play /, "Pause ");

        if (video.dataset.poster) {
          if (posterObserver) posterObserver.observe(video);
          else video.poster = video.dataset.poster;
        }

        function setStatus(message, loading) {
          status.textContent = message;
          card.classList.toggle("is-loading", Boolean(loading));
        }

        function setPlaying(isPlaying) {
          card.classList.toggle("is-playing", isPlaying);
          button.setAttribute(
            "aria-label",
            isPlaying || card.classList.contains("is-loading") ? pauseLabel : playLabel,
          );
          if (!isPlaying && !video.error) setStatus("", false);
        }

        video.addEventListener("canplay", function () {
          if (!video.paused) {
            setStatus("", false);
            setPlaying(true);
          }
        });
        video.addEventListener("playing", function () {
          setStatus("", false);
          setPlaying(true);
        });
        video.addEventListener("waiting", function () {
          if (!video.paused) setStatus("Loading video...", true);
        });
        video.addEventListener("pause", function () {
          setPlaying(false);
        });
        video.addEventListener("ended", function () {
          video.dataset.playRequested = "false";
          setPlaying(false);
        });
        video.addEventListener("error", function () {
          if (video.dataset.playRequested !== "true") return;
          setStatus("This video could not be loaded. Tap to retry.", false);
          card.classList.remove("is-playing");
          button.setAttribute("aria-label", playLabel);
        });
        video.addEventListener("click", function () {
          button.click();
        });
        button.addEventListener("click", function () {
          if (!video.paused || card.classList.contains("is-loading")) {
            video.dataset.playRequested = "false";
            video.pause();
            setStatus("", false);
            setPlaying(false);
            return;
          }

          communityVideos.forEach(function (otherVideo) {
            if (otherVideo !== video) {
              otherVideo.dataset.playRequested = "false";
              otherVideo.pause();
            }
          });
          video.dataset.playRequested = "true";
          if (video.dataset.poster && !video.poster) {
            video.poster = video.dataset.poster;
          }
          if (!video.getAttribute("src")) {
            video.preload = "metadata";
            video.src = video.dataset.src;
            video.load();
          }
          var startAt = Number(video.dataset.startAt);
          if (startAt > 0) {
            var seekToStart = function () {
              if (video.dataset.playRequested === "true") {
                video.currentTime = Math.min(startAt, video.duration || startAt);
              }
            };
            if (video.readyState >= 1) seekToStart();
            else video.addEventListener("loadedmetadata", seekToStart, { once: true });
          }
          setStatus("Loading video...", true);
          button.setAttribute("aria-label", pauseLabel);
          video.play().catch(function () {
            if (video.error) {
              setStatus("This video could not be loaded. Tap to retry.", false);
              button.setAttribute("aria-label", playLabel);
            } else {
              setStatus("Playback was blocked. Tap play to try again.", false);
            }
          });
        });
      });

      communityPage.querySelectorAll("[data-community-story-direction]").forEach(function (button) {
        button.addEventListener("click", function () {
          var card = communityStoryTrack.querySelector(".quote-card");
          var gap = parseFloat(getComputedStyle(communityStoryTrack).gap) || 0;
          var direction = Number(button.dataset.communityStoryDirection);
          communityStoryTrack.scrollBy({
            left: direction * (card.getBoundingClientRect().width + gap),
            behavior: "auto",
          });
        });
      });
    }

    var saverTrack = communityPage.querySelector(".saver-track");
    if (saverTrack) {
      communityPage.querySelectorAll("[data-saver-direction]").forEach(function (button) {
        button.addEventListener("click", function () {
          var card = saverTrack.querySelector(".saver-card");
          if (!card) return;
          var gap = parseFloat(getComputedStyle(saverTrack).gap) || 0;
          var direction = Number(button.dataset.saverDirection);
          saverTrack.scrollBy({
            left: direction * (card.getBoundingClientRect().width + gap),
            behavior: "auto",
          });
        });
      });
    }
  }

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (joinModal && !joinModal.hidden) closeJoinModal();
    else if (menuOpen) toggleMenu(false);
  });
})();