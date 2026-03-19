let currentIndex = 0;
let currentImages = [];
let startX = 0;
let autoSlideTimer = null;
let isAutoPlaying = true;

function showImage(index) {
  const imgs = document.querySelectorAll("#milestone-gallery img");
  imgs.forEach((img, i) => img.classList.toggle("active", i === index));
}

function startAutoSlide() {
  clearInterval(autoSlideTimer);
  if (!currentImages.length) return;
  isAutoPlaying = true;
  document.getElementById("slideshow-toggle").innerText = "Pause ⏸";
  autoSlideTimer = setInterval(() => {
    currentIndex = (currentIndex + 1) % currentImages.length;
    showImage(currentIndex);
  }, 2500);
}

function stopAutoSlide() {
  clearInterval(autoSlideTimer);
  autoSlideTimer = null;
  isAutoPlaying = false;
  document.getElementById("slideshow-toggle").innerText = "Play ▶";
}

function toggleAutoSlide() {
  if (isAutoPlaying) {
    stopAutoSlide();
  } else {
    startAutoSlide();
  }
}

function getFallbackSrc(src) {
  if (src.endsWith(".jpeg")) return src.replace(/\.jpeg$/, ".jpg");
  if (src.endsWith(".jpg")) return src.replace(/\.jpg$/, ".jpeg");
  return src;
}

fetch("updates.json")
  .then(res => {
    if (!res.ok) throw new Error("Failed to load updates.json");
    return res.json();
  })
  .then(data => {
    const total = data.length;
    const completed = data.filter(m => m.done).length;
    const percent = Math.round((completed / total) * 100);

    const bar = document.getElementById("progress-bar");
    const text = document.getElementById("progress-text");
    setTimeout(() => {
      bar.style.width = percent + "%";
      text.innerText = "Project " + percent + "% complete";
    }, 300);

    // Milestones
    const milestonesContainer = document.querySelector(".milestones");
    milestonesContainer.innerHTML = "";
    data.forEach((milestone, index) => {
      const span = document.createElement("span");
      span.className = "milestone";
      span.style.left = (index / (total - 1)) * 100 + "%";
      span.innerText = milestone.icon || "✔️";

      span.addEventListener("click", () => {
        document.getElementById("milestone-title").innerText = milestone.title;
        document.getElementById("milestone-description").innerText = milestone.content || "No details yet.";

        const gallery = document.getElementById("milestone-gallery");
        gallery.innerHTML = "";
        currentImages = milestone.images || [];
        currentIndex = 0;

        const statusEl = document.getElementById("milestone-status");
        const thumbContainer = document.getElementById("milestone-thumbnails");
        statusEl.innerText = "Loading images...";
        thumbContainer.innerHTML = "";
        console.log("Opening milestone", milestone.title, "images", currentImages);
        if (!currentImages.length) {
          gallery.innerHTML = "<p>No photos available for this milestone.</p>";
          statusEl.innerText = "No images available.";
        } else {
          gallery.innerHTML = "";
          let loadedCount = 0;
          currentImages.forEach((img, i) => {
            const imageElement = document.createElement("img");
            imageElement.loading = "lazy";
            imageElement.alt = milestone.title + " photo " + (i + 1);
            imageElement.src = "images/" + img;
            imageElement.onload = () => {
              loadedCount += 1;
              statusEl.innerText = `Showing ${loadedCount} of ${currentImages.length} images.`;
            };
            imageElement.onerror = () => {
              if (!imageElement.dataset.fallbackTried) {
                imageElement.dataset.fallbackTried = "true";
                const fallback = getFallbackSrc(imageElement.src);
                if (fallback !== imageElement.src) {
                  imageElement.src = fallback;
                  return;
                }
              }
              console.warn("Image failed to load:", imageElement.src);
              imageElement.alt = "Image not available";
              imageElement.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='200'%3E%3Crect width='100%25' height='100%25' fill='%23ddd'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23777' font-size='16'%3EImage unavailable%3C/text%3E%3C/svg%3E";
              imageElement.style.display = "block";
              statusEl.innerText = `Loaded ${loadedCount} of ${currentImages.length}; some images missing.`;
            };
            if (i === 0) {
              imageElement.classList.add("active");
            }
            gallery.appendChild(imageElement);

            const thumb = document.createElement("img");
            thumb.src = "images/" + img;
            thumb.alt = "Thumbnail " + (i + 1);
            thumb.addEventListener("click", () => {
              currentIndex = i;
              showImage(currentIndex);
              thumbContainer.querySelectorAll("img").forEach(t => t.classList.remove("active-thumb"));
              thumb.classList.add("active-thumb");
            });
            if (i === 0) thumb.classList.add("active-thumb");
            thumbContainer.appendChild(thumb);
          });
        }
        document.getElementById("milestone-modal").style.display = "flex";
        startAutoSlide();
      });

      milestonesContainer.appendChild(span);
    });

    // Timeline view
    const timelineList = document.getElementById("timeline-list");
    data.forEach(milestone => {
      const div = document.createElement("div");
      div.className = "timeline-item";
      div.innerHTML = `<h3>${milestone.title}</h3><p>${milestone.content}</p>`;
      timelineList.appendChild(div);
    });

    // Modal controls
    document.getElementById("close-modal").onclick = () => {
      stopAutoSlide();
      document.getElementById("milestone-modal").style.display = "none";
    };
    document.getElementById("next-btn").onclick = () => {
      if (!currentImages.length) return;
      currentIndex = (currentIndex + 1) % currentImages.length;
      showImage(currentIndex);
      if (isAutoPlaying) startAutoSlide();
    };
    document.getElementById("prev-btn").onclick = () => {
      if (!currentImages.length) return;
      currentIndex = (currentIndex - 1 + currentImages.length) % currentImages.length;
      showImage(currentIndex);
      if (isAutoPlaying) startAutoSlide();
    };
    document.getElementById("slideshow-toggle").onclick = toggleAutoSlide;

      // Swipe support
      const gallery = document.getElementById("milestone-gallery");
      gallery.addEventListener("touchstart", e => { startX = e.touches[0].clientX; });
      gallery.addEventListener("touchend", e => {
        const endX = e.changedTouches[0].clientX;
        if (startX - endX > 50) {
          currentIndex = (currentIndex + 1) % currentImages.length;
          showImage(currentIndex);
        } else if (endX - startX > 50) {
          currentIndex = (currentIndex - 1 + currentImages.length) % currentImages.length;
          showImage(currentIndex);
        }
      });
    });

const navToggle = document.getElementById("nav-toggle");
const mainNav = document.getElementById("main-nav");
if (navToggle && mainNav) {
  navToggle.addEventListener("click", () => {
    mainNav.classList.toggle("open");
  });
  mainNav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
    });
  });
}

function initMap() {
  const projectLocation = { lat: 9.893056692823917, lng: 8.898725315331677 };
  const mapElement = document.getElementById("google-map");
  if (!mapElement) return;

  try {
    const map = new google.maps.Map(mapElement, {
      center: projectLocation,
      zoom: 15,
      styles: [
        { elementType: 'geometry', stylers: [{ color: '#f5f5f5' }] },
        { elementType: 'labels.text.fill', stylers: [{ color: '#616161' }] },
        { elementType: 'labels.text.stroke', stylers: [{ color: '#f5f5f5' }] },
        { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#c9c9c9' }] }
      ]
    });

    new google.maps.Marker({
      position: projectLocation,
      map,
      title: 'Faith Alive Children Hospital Jos'
    });
    const infoWindow = new google.maps.InfoWindow({
      content: '<strong>Faith Alive Children Hospital Jos</strong><br>Project site in Jos, Plateau State'
    });
    infoWindow.open(map);

    const directionBtn = document.getElementById('direction-btn');
    if (directionBtn) {
      directionBtn.addEventListener('click', () => {
        window.open('https://www.google.com/maps/dir/?api=1&destination=Faith+Alive+Children+Hospital+Jos+Plateau+State+Nigeria', '_blank');
      });
    }
  } catch (e) {
    document.getElementById("google-map").style.display = "none";
    const fallback = document.getElementById("map-fallback");
    if (fallback) fallback.style.display = "block";
    console.warn("Google Maps API failed to initialize, showing fallback map.", e);
  }
}

window.initMap = initMap;