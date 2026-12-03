/**
 * Nestify - Favorites Management
 * Supports both AJAX server session update and localStorage fallback
 */

document.addEventListener('DOMContentLoaded', () => {
  const LOCAL_STORAGE_KEY = 'nestify_user_favorites';

  // Retrieve cached local favorites if session empty
  function getLocalFavorites() {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function saveLocalFavorites(favs) {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(favs));
    } catch (e) {
      console.warn('localStorage unavailable');
    }
  }

  function updateHeaderBadge(count) {
    const badges = document.querySelectorAll('.fav-badge');
    badges.forEach(b => {
      b.textContent = count;
      if (count > 0) {
        b.style.display = 'inline-block';
      }
    });
  }

  // Attach click listeners to all favorite buttons
  const favButtons = document.querySelectorAll('.fav-btn');

  favButtons.forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();

      const propId = btn.getAttribute('data-id');
      if (!propId) return;

      const isCurrentlyFav = btn.classList.contains('is-favorite');
      const targetState = !isCurrentlyFav;

      // Optimistic UI update
      btn.classList.toggle('is-favorite', targetState);
      btn.innerHTML = targetState ? '❤️' : '🤍';

      // Update local storage
      let localFavs = getLocalFavorites();
      if (targetState) {
        if (!localFavs.includes(propId)) localFavs.push(propId);
      } else {
        localFavs = localFavs.filter(id => id !== propId);
      }
      saveLocalFavorites(localFavs);

      // Send to server session
      try {
        const response = await fetch('/favorites/toggle', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify({ id: propId }),
        });

        if (response.ok) {
          const data = await response.json();
          updateHeaderBadge(data.count);
        } else {
          // If server call fails, fallback to local count
          updateHeaderBadge(localFavs.length);
        }
      } catch (err) {
        console.log('Server toggle fallback to client storage:', err);
        updateHeaderBadge(localFavs.length);
      }
    });
  });
});
