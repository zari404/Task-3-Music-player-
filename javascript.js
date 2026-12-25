
// ======================================
// 1. MUSIC COLLECTION
// ======================================

const songs = [
    {
        id: 1,
        title: "Istanbul",
        artist: "Inplusmusic",
        category: "Turkish",
        image: "https://placehold.co/300x300/3c2f63/ffffff?text=Istanbul",
        audio: "songs/lnplusmusic-istanbul-turkish-turkey-615062.mp3"
    },
    {
        id: 2,
        title: "You & I",
        artist: "Nastelbom",
        category: "Pop",
        image: "https://placehold.co/300x300/3c2f63/ffffff?text=You+%26+I",
        audio: "songs/nastelbom-dance-upbeat-pop-647423.mp3"
    },
    {
        id: 3,
        title: "Do Not Wake the Snake",
        artist: "Paolo Argento",
        category: "Rock",
        image: "https://placehold.co/300x300/663c32/ffffff?text=Rock",
        audio: "songs/paoloargento-do-not-wake-the-snake-164474.mp3"
    },
    {
        id: 4,
        title: "Dandelions",
        artist: "Palle 1958",
        category: "Russian",
        image: "https://placehold.co/300x300/65465c/ffffff?text=Dandelions",
        audio: "songs/palle1958-russian-inspired-positive-5382.mp3"
    }
];


// ======================================
// 2. HTML ELEMENTS
// ======================================

const songList = document.querySelector(".song-list");

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");

const playBtn = document.getElementById("playBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

const currentSong = document.getElementById("currentSong");
const currentArtist = document.getElementById("currentArtist");

const volumeControl = document.getElementById("volumeControl");
const progressBar = document.getElementById("progressBar");

const currentTime = document.getElementById("currentTime");
const duration = document.getElementById("duration");

const homeLink = document.getElementById("homeLink");
const libraryLink = document.getElementById("libraryLink");
const playlistsLink = document.getElementById("playlistsLink");
const favoritesLink = document.getElementById("favoritesLink");
const recentLink = document.getElementById("recentLink");

const clearFavoritesBtn = document.getElementById("clearFavoritesBtn");
const clearRecentBtn = document.getElementById("clearRecentBtn");

const sectionTitle = document.getElementById("sectionTitle");

const playlistNameInput = document.getElementById("playlistNameInput");
const createPlaylistBtn = document.getElementById("createPlaylistBtn");
const playlistList = document.getElementById("playlistList");

const playlistCreator = document.querySelector(".playlist-creator");
const categoryButtonsContainer = document.querySelector(".category-buttons");

const navLinks = document.querySelectorAll(".sidebar nav a");


// ======================================
// 3. SAFE LOCAL STORAGE
// ======================================

function loadStorage(key, defaultValue) {

    try {
        const savedData = localStorage.getItem(key);

        return savedData ? JSON.parse(savedData) : defaultValue;

    } catch (error) {

        console.error("Storage error:", error);

        return defaultValue;
    }

}


// ======================================
// 4. PLAYER VARIABLES
// ======================================

const audio = new Audio();

let currentSongIndex = -1;
let isPlaying = false;

let favorites = loadStorage("favorites", []);

let recentlyPlayed = loadStorage("recentlyPlayed", []);

let playlists = loadStorage("playlists", []);

let selectedCategory = "All";

let currentView = "home";

let currentPlaylistId = null;

// Songs available in the current playback queue
let playbackQueue = [];

// Playback settings
let shuffleEnabled = false;

let repeatMode = "off";
// off = no repeat
// all = repeat queue
// one = repeat current song

audio.volume = Number(volumeControl.value);


// ======================================
// 5. SAVE DATA
// ======================================

function saveData() {

    localStorage.setItem("favorites", JSON.stringify(favorites));

    localStorage.setItem(
        "recentlyPlayed",
        JSON.stringify(recentlyPlayed)
    );

    localStorage.setItem("playlists", JSON.stringify(playlists));

}


// ======================================
// 6. NOTIFICATION SYSTEM
// ======================================

function showMessage(message) {

    let notification = document.querySelector(".toast-message");

    if (!notification) {

        notification = document.createElement("div");

        notification.className = "toast-message";

        document.body.appendChild(notification);

    }

    notification.textContent = message;

    notification.style.display = "block";

    clearTimeout(notification.timer);

    notification.timer = setTimeout(function() {

        notification.style.display = "none";

    }, 2500);

}


// ======================================
// 7. HTML TEXT SAFETY
// ======================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function(character) {

        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];

    });

}


// ======================================
// 8. PLAYLIST HELPERS
// ======================================

function findPlaylist(playlistId) {

    return playlists.find(function(playlist) {

        return playlist.id === playlistId;

    });

}


function getPlaylistSongs(playlist) {

    if (!playlist) return [];

    return playlist.songIds
        .map(function(id) {

            return songs.find(function(song) {

                return song.id === id;

            });

        })
        .filter(Boolean);

}


// ======================================
// 9. DISPLAY SONG CARDS
// ======================================

function displaySongs(songArray) {

    songList.innerHTML = "";

    sectionTitle.textContent =
        currentView === "favorites"
            ? `My Favorite Songs (${songArray.length})`
            : currentView === "recent"
            ? `Recently Played (${songArray.length})`
            : currentView === "playlist"
            ? `Playlist Songs (${songArray.length})`
            : currentView === "library"
            ? `My Library (${songArray.length})`
            : `All Songs (${songArray.length})`;


    if (songArray.length === 0) {

        let message = "No songs found.";

        if (currentView === "favorites") {
            message = "No Favorite Songs Yet";
        }

        else if (currentView === "recent") {
            message = "No Recently Played Songs";
        }

        else if (currentView === "playlist") {
            message = "This Playlist Is Empty";
        }

        songList.innerHTML = `
            <div class="empty-message">
                <h3>♡ ${message}</h3>
                <p>Explore your music collection and add some songs!</p>
            </div>
        `;

        return;
    }


    songArray.forEach(function(song) {

        const songCard = document.createElement("div");

        songCard.className = "song-card";

        songCard.dataset.id = song.id;

        const isFavorite = favorites.includes(song.id);

        let playlistOptions = `
            <option value="">Choose playlist</option>
        `;

        playlists.forEach(function(playlist) {

            playlistOptions += `
                <option value="${playlist.id}">
                    ${escapeHTML(playlist.name)}
                </option>
            `;

        });


        let playlistControls = "";

        if (currentView === "playlist") {

            playlistControls = `
                <button class="remove-playlist-song-btn"
                    data-id="${song.id}">
                    Remove from Playlist
                </button>
            `;

        } else {

            playlistControls = `
                <div class="playlist-song-actions">

                    <select class="playlist-select">
                        ${playlistOptions}
                    </select>

                    <button class="add-playlist-song-btn">
                        + Add to Playlist
                    </button>

                </div>
            `;

        }


        songCard.innerHTML = `

            <img
                src="${escapeHTML(song.image)}"
                alt="${escapeHTML(song.title)}"
            >

            <h3>${escapeHTML(song.title)}</h3>

            <p>${escapeHTML(song.artist)}</p>

            <small>${escapeHTML(song.category)}</small>

            <button class="favorite-btn" data-id="${song.id}">
                ${isFavorite ? "❤️" : "🤍"}
            </button>

            ${playlistControls}

        `;


        songCard.addEventListener("click", function(event) {

            if (event.target.closest("button, select")) {
                return;
            }

            playSong(song.id, songArray);

        });


        songList.appendChild(songCard);

    });

}


// ======================================
// 10. DISPLAY PLAYLISTS
// ======================================

function displayPlaylists() {

    playlistList.innerHTML = "";

    if (playlists.length === 0) {

        playlistList.innerHTML = `
            <div class="empty-message">
                <h3>No Playlists Yet</h3>
                <p>Create your first playlist above!</p>
            </div>
        `;

        return;
    }


    playlists.forEach(function(playlist) {

        const playlistCard = document.createElement("div");

        playlistCard.className = "playlist-card";

        playlistCard.innerHTML = `

            <h3>♫ ${escapeHTML(playlist.name)}</h3>

            <p>${playlist.songIds.length} Songs</p>

            <button class="open-playlist-btn"
                data-id="${playlist.id}">
                Open
            </button>

            <button class="rename-playlist-btn"
                data-id="${playlist.id}">
                Rename
            </button>

            <button class="delete-playlist-btn"
                data-id="${playlist.id}">
                Delete
            </button>

        `;

        playlistList.appendChild(playlistCard);

    });

}


// ======================================
// 11. RENDER CURRENT SECTION
// ======================================

function renderCurrentView() {

    const searchValue = searchInput.value.toLowerCase().trim();

    let displayedSongs = [];

    if (currentView === "home" || currentView === "library") {

        displayedSongs = songs;

    }

    else if (currentView === "favorites") {

        displayedSongs = songs.filter(function(song) {

            return favorites.includes(song.id);

        });

    }

    else if (currentView === "recent") {

        displayedSongs = recentlyPlayed
            .map(id => songs.find(song => song.id === id))
            .filter(Boolean);

    }

    else if (currentView === "playlist") {

        const playlist = findPlaylist(currentPlaylistId);

        displayedSongs = getPlaylistSongs(playlist);

    }


    // Search filtering

    displayedSongs = displayedSongs.filter(function(song) {

        const matchesSearch =
            song.title.toLowerCase().includes(searchValue) ||
            song.artist.toLowerCase().includes(searchValue) ||
            song.category.toLowerCase().includes(searchValue);

        const matchesCategory =
            selectedCategory === "All" ||
            song.category.toLowerCase() ===
            selectedCategory.toLowerCase();

        return matchesSearch && matchesCategory;

    });


    // Show or hide sections

    if (playlistCreator) {

        playlistCreator.style.display =
            currentView === "playlists" ? "block" : "none";

    }

    if (playlistList) {

        playlistList.style.display =
            currentView === "playlists" ? "grid" : "none";

    }

    if (categoryButtonsContainer) {

        categoryButtonsContainer.style.display =
            currentView === "playlists" ? "none" : "flex";

    }

    songList.style.display =
        currentView === "playlists" ? "none" : "grid";


    // Clear buttons

    clearFavoritesBtn.style.display =
        currentView === "favorites" ? "inline-block" : "none";

    clearRecentBtn.style.display =
        currentView === "recent" ? "inline-block" : "none";


    if (currentView === "playlists") {

        sectionTitle.textContent = "My Playlists";

        displayPlaylists();

    } else {

        displaySongs(displayedSongs);

    }

}


// ======================================
// 12. NAVIGATION
// ======================================

function setActiveLink(activeLink) {

    navLinks.forEach(function(link) {

        link.classList.remove("active");

    });

    activeLink.classList.add("active");

}


function openSection(view, link) {

    currentView = view;

    currentPlaylistId = null;

    selectedCategory = "All";

    searchInput.value = "";

    categoryButtons.forEach(function(button) {

        button.classList.remove("active");

    });

    setActiveLink(link);

    renderCurrentView();

}


// HOME

homeLink.addEventListener("click", function(event) {

    event.preventDefault();

    openSection("home", homeLink);

});


// MY LIBRARY

libraryLink.addEventListener("click", function(event) {

    event.preventDefault();

    openSection("library", libraryLink);

});


// PLAYLISTS

playlistsLink.addEventListener("click", function(event) {

    event.preventDefault();

    openSection("playlists", playlistsLink);

});


// FAVORITES

favoritesLink.addEventListener("click", function(event) {

    event.preventDefault();

    openSection("favorites", favoritesLink);

});


// RECENTLY PLAYED

recentLink.addEventListener("click", function(event) {

    event.preventDefault();

    openSection("recent", recentLink);

});


// ======================================
// 13. SEARCH
// ======================================

function filterSongs() {

    renderCurrentView();

}

searchInput.addEventListener("input", filterSongs);

searchBtn.addEventListener("click", filterSongs);


// ======================================
// 14. CATEGORY FILTER
// ======================================

const categoryButtons = document.querySelectorAll(".category-btn");

categoryButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        currentView = "library";

        currentPlaylistId = null;

        setActiveLink(libraryLink);

        selectedCategory = button.dataset.category;

        categoryButtons.forEach(function(btn) {

            btn.classList.remove("active");

        });

        button.classList.add("active");

        renderCurrentView();

    });

});


// ======================================
// 15. CREATE PLAYLIST
// ======================================

createPlaylistBtn.addEventListener("click", function() {

    const playlistName = playlistNameInput.value.trim();

    if (playlistName === "") {

        showMessage("Please enter a playlist name.");

        playlistNameInput.focus();

        return;

    }


    const alreadyExists = playlists.some(function(playlist) {

        return playlist.name.toLowerCase() ===
            playlistName.toLowerCase();

    });

    if (alreadyExists) {

        showMessage("A playlist with this name already exists.");

        return;

    }


    const newPlaylist = {

        id: Date.now(),

        name: playlistName,

        songIds: []

    };


    playlists.push(newPlaylist);

    saveData();

    playlistNameInput.value = "";

    displayPlaylists();

    showMessage("Playlist created successfully!");

});


playlistNameInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {

        createPlaylistBtn.click();

    }

});


// ======================================
// 16. PLAYLIST ACTIONS
// ======================================

playlistList.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) return;

    const playlistId = Number(button.dataset.id);

    const playlist = findPlaylist(playlistId);

    if (!playlist) return;


    // OPEN PLAYLIST

    if (button.classList.contains("open-playlist-btn")) {

        currentPlaylistId = playlistId;

        currentView = "playlist";

        searchInput.value = "";

        selectedCategory = "All";

        setActiveLink(playlistsLink);

        renderCurrentView();

        return;

    }


    // RENAME PLAYLIST

    if (button.classList.contains("rename-playlist-btn")) {

        const newName = prompt(
            "Enter the new playlist name:",
            playlist.name
        );

        if (newName === null) return;

        const trimmedName = newName.trim();

        if (trimmedName === "") {

            showMessage("Playlist name cannot be empty.");

            return;

        }

        const duplicate = playlists.some(function(item) {

            return item.id !== playlistId &&
                item.name.toLowerCase() === trimmedName.toLowerCase();

        });

        if (duplicate) {

            showMessage("This playlist name already exists.");

            return;

        }

        playlist.name = trimmedName;

        saveData();

        renderCurrentView();

        showMessage("Playlist renamed successfully!");

        return;

    }


    // DELETE PLAYLIST

    if (button.classList.contains("delete-playlist-btn")) {

        const confirmDelete = confirm(
            `Are you sure you want to delete "${playlist.name}"?`
        );

        if (!confirmDelete) return;

        playlists = playlists.filter(function(item) {

            return item.id !== playlistId;

        });

        if (currentPlaylistId === playlistId) {

            currentPlaylistId = null;

            currentView = "playlists";

        }

        saveData();

        renderCurrentView();

        showMessage("Playlist deleted successfully!");

    }

});


// ======================================
// 17. ADD SONG TO PLAYLIST
// ======================================

songList.addEventListener("click", function(event) {

    const button = event.target.closest(".add-playlist-song-btn");

    if (!button) return;

    const songCard = button.closest(".song-card");

    const songId = Number(songCard.dataset.id);

    const select = songCard.querySelector(".playlist-select");

    const playlistId = Number(select.value);

    if (!select.value) {

        showMessage("Please choose a playlist first.");

        return;

    }

    const playlist = findPlaylist(playlistId);

    if (!playlist) {

        showMessage("Playlist not found.");

        return;

    }

    if (playlist.songIds.includes(songId)) {

        showMessage("This song is already in that playlist.");

        return;

    }

    playlist.songIds.push(songId);

    saveData();

    displayPlaylists();

    showMessage("Song added to playlist!");

});


// ======================================
// 18. REMOVE SONG FROM PLAYLIST
// ======================================

songList.addEventListener("click", function(event) {

    const button = event.target.closest(".remove-playlist-song-btn");

    if (!button) return;

    const songId = Number(button.dataset.id);

    const playlist = findPlaylist(currentPlaylistId);

    if (!playlist) return;

    playlist.songIds = playlist.songIds.filter(function(id) {

        return id !== songId;

    });

    saveData();

    renderCurrentView();

    showMessage("Song removed from playlist!");

});


// ======================================
// 19. FAVORITES
// ======================================

songList.addEventListener("click", function(event) {

    const button = event.target.closest(".favorite-btn");

    if (!button) return;

    const songId = Number(button.dataset.id);

    if (favorites.includes(songId)) {

        favorites = favorites.filter(function(id) {

            return id !== songId;

        });

        showMessage("Removed from favorites.");

    } else {

        favorites.push(songId);

        showMessage("Added to favorites!");

    }

    saveData();

    renderCurrentView();

});


// ======================================
// 20. PLAY SELECTED SONG
// ======================================

function playSong(songId, queue = songs) {

    const songIndex = songs.findIndex(function(song) {

        return song.id === songId;

    });

    if (songIndex === -1) return;

    const song = songs[songIndex];

    currentSongIndex = songIndex;

    playbackQueue = queue.map(function(item) {

        return item.id;

    });

    if (!playbackQueue.includes(songId)) {

        playbackQueue.unshift(songId);

    }


    // Update Recently Played

    recentlyPlayed = recentlyPlayed.filter(function(id) {

        return id !== songId;

    });

    recentlyPlayed.unshift(songId);

    recentlyPlayed = recentlyPlayed.slice(0, 10);

    saveData();


    // Update player information

    currentSong.textContent = song.title;

    currentArtist.textContent = song.artist;

    audio.src = song.audio;

    audio.volume = Number(volumeControl.value);

    progressBar.value = 0;

    currentTime.textContent = "0:00";

    duration.textContent = "0:00";


    audio.play()
        .then(function() {

            isPlaying = true;

            playBtn.textContent = "⏸";

            document.querySelector(".vinyl-record")
                .classList.add("playing");

            showMessage("Now playing: " + song.title);

        })
        .catch(function(error) {

            console.error("Audio playback error:", error);

            isPlaying = false;

            playBtn.textContent = "▶";

            document.querySelector(".vinyl-record")
                .classList.remove("playing");

            showMessage("Unable to play this song. Check its audio file.");

        });

}


// ======================================
// 21. PLAY AND PAUSE
// ======================================

playBtn.addEventListener("click", function() {

    if (currentSongIndex === -1) {

        playSong(songs[0].id, songs);

        return;

    }

    if (isPlaying) {

        audio.pause();

    } else {

        audio.play()
            .catch(function(error) {

                console.error(error);

                showMessage("Unable to resume playback.");

            });

    }

});


audio.addEventListener("play", function() {

    isPlaying = true;

    playBtn.textContent = "⏸";

    document.querySelector(".vinyl-record")
        .classList.add("playing");

});


audio.addEventListener("pause", function() {

    isPlaying = false;

    playBtn.textContent = "▶";

    document.querySelector(".vinyl-record")
        .classList.remove("playing");

});


// ======================================
// 22. NEXT AND PREVIOUS SONG
// ======================================

function nextSong() {

    if (playbackQueue.length === 0) {

        playbackQueue = songs.map(song => song.id);

    }

    let nextId;

    if (shuffleEnabled && playbackQueue.length > 1) {

        const availableSongs = playbackQueue.filter(function(id) {

            return id !== songs[currentSongIndex]?.id;

        });

        nextId = availableSongs[
            Math.floor(Math.random() * availableSongs.length)
        ];

    } else {

        const currentId = songs[currentSongIndex]?.id;

        let currentPosition = playbackQueue.indexOf(currentId);

        currentPosition++;

        if (currentPosition >= playbackQueue.length) {

            currentPosition = 0;

        }

        nextId = playbackQueue[currentPosition];

    }

    if (nextId !== undefined) {

        playSong(nextId, playbackQueue.map(id =>
            songs.find(song => song.id === id)
        ).filter(Boolean));

    }

}


function previousSong() {

    if (audio.currentTime > 3) {

        audio.currentTime = 0;

        return;

    }

    if (playbackQueue.length === 0) {

        playbackQueue = songs.map(song => song.id);

    }

    const currentId = songs[currentSongIndex]?.id;

    let currentPosition = playbackQueue.indexOf(currentId);

    currentPosition--;

    if (currentPosition < 0) {

        currentPosition = playbackQueue.length - 1;

    }

    const previousId = playbackQueue[currentPosition];

    if (previousId !== undefined) {

        playSong(previousId, playbackQueue.map(id =>
            songs.find(song => song.id === id)
        ).filter(Boolean));

    }

}


nextBtn.addEventListener("click", nextSong);

prevBtn.addEventListener("click", previousSong);


// ======================================
// 23. SHUFFLE AND REPEAT CONTROLS
// ======================================

// Create buttons automatically

const shuffleBtn = document.createElement("button");

shuffleBtn.id = "shuffleBtn";

shuffleBtn.textContent = "🔀";

shuffleBtn.title = "Shuffle";


const repeatBtn = document.createElement("button");

repeatBtn.id = "repeatBtn";

repeatBtn.textContent = "🔁";

repeatBtn.title = "Repeat: Off";


const controls = document.querySelector(".controls");

controls.insertBefore(shuffleBtn, prevBtn);

controls.appendChild(repeatBtn);
// SHUFFLE
shuffleBtn.addEventListener("click", function() {
    shuffleEnabled = !shuffleEnabled;
    shuffleBtn.classList.toggle("active", shuffleEnabled);
    showMessage(
        shuffleEnabled ? "Shuffle enabled!" : "Shuffle disabled!"
    );
});
// REPEAT

repeatBtn.addEventListener("click", function() {

    if (repeatMode === "off") {

        repeatMode = "all";

        repeatBtn.textContent = "🔁";

        repeatBtn.title = "Repeat: All";

        showMessage("Repeat all enabled!");

    }

    else if (repeatMode === "all") {

        repeatMode = "one";

        repeatBtn.textContent = "🔂";

        repeatBtn.title = "Repeat: One";

        showMessage("Repeat one enabled!");

    }

    else {

        repeatMode = "off";

        repeatBtn.textContent = "🔁";

        repeatBtn.title = "Repeat: Off";

        showMessage("Repeat disabled!");

    }

});


// AUTOMATICALLY PLAY NEXT SONG

audio.addEventListener("ended", function() {

    if (repeatMode === "one") {

        audio.currentTime = 0;

        audio.play();

        return;

    }

    const currentId = songs[currentSongIndex]?.id;

    const currentPosition = playbackQueue.indexOf(currentId);

    const isLastSong =
        currentPosition === playbackQueue.length - 1;

    if (isLastSong && repeatMode === "off" && !shuffleEnabled) {

        isPlaying = false;

        playBtn.textContent = "▶";

        return;

    }

    nextSong();

});


// ======================================
// 24. VOLUME CONTROL
// ======================================

volumeControl.addEventListener("input", function() {

    audio.volume = Number(volumeControl.value);

});


// ======================================
// 25. PROGRESS BAR
// ======================================

function formatTime(time) {

    if (!Number.isFinite(time)) return "0:00";

    const minutes = Math.floor(time / 60);

    const seconds = Math.floor(time % 60);

    return minutes + ":" + String(seconds).padStart(2, "0");

}


audio.addEventListener("timeupdate", function() {

    if (audio.duration) {

        progressBar.value =
            (audio.currentTime / audio.duration) * 100;

        currentTime.textContent =
            formatTime(audio.currentTime);

    }

});


audio.addEventListener("loadedmetadata", function() {

    duration.textContent = formatTime(audio.duration);

});


progressBar.addEventListener("input", function() {

    if (audio.duration) {

        audio.currentTime =
            (progressBar.value / 100) * audio.duration;

    }

});


// ======================================
// 26. CLEAR FAVORITES
// ======================================

clearFavoritesBtn.addEventListener("click", function() {

    if (favorites.length === 0) {

        showMessage("You have no favorite songs.");

        return;

    }

    const confirmClear = confirm(
        "Are you sure you want to remove all favorite songs?"
    );

    if (!confirmClear) return;

    favorites = [];

    saveData();

    renderCurrentView();

    showMessage("All favorite songs removed!");

});


// ======================================
// 27. CLEAR RECENTLY PLAYED
// ======================================

clearRecentBtn.addEventListener("click", function() {

    if (recentlyPlayed.length === 0) {

        showMessage("Your listening history is already empty.");

        return;

    }

    const confirmClear = confirm(
        "Are you sure you want to clear your listening history?"
    );

    if (!confirmClear) return;

    recentlyPlayed = [];

    saveData();

    renderCurrentView();

    showMessage("Listening history cleared!");

});


// ======================================
// 28. KEYBOARD SHORTCUTS
// ======================================

document.addEventListener("keydown", function(event) {

    if (
        event.target.tagName === "INPUT" ||
        event.target.tagName === "TEXTAREA" ||
        event.target.tagName === "SELECT"
    ) {

        return;

    }

    // Space = Play / Pause

    if (event.code === "Space") {

        event.preventDefault();

        playBtn.click();

    }

    // Right Arrow = Next

    if (event.code === "ArrowRight") {

        nextSong();

    }

    // Left Arrow = Previous

    if (event.code === "ArrowLeft") {

        previousSong();

    }

});


// ======================================
// 29. INITIALIZE MUSIC PLAYER
// ======================================

// Show Home when the website opens

openSection("home", homeLink);

// Display all playlists in storage

displayPlaylists();

// Initial player volume

audio.volume = Number(volumeControl.value);

console.log("Melody Music Player initialized successfully!");
