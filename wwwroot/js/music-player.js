
let songs = [];

const audioPlayer = document.getElementById("audioPlayer");
const songList = document.getElementById("songList");
const searchInput = document.getElementById("searchInput");

// Load music library
async function loadSongs() {
    try {
        const response = await fetch("/Music/GetSongs");

        if (!response.ok) {
            throw new Error("Unable to load music library.");
        }

        songs = await response.json();

        document.getElementById("songCount").textContent =
            `${songs.length} songs`;

        renderSongs(songs);
    }
    catch (error) {
        console.error(error);
        document.getElementById("songCount").textContent =
            "Failed to load music library.";
    }
}

// Display songs
function renderSongs(songArray) {
    songList.innerHTML = "";

    songArray.forEach(song => {
        const row = document.createElement("tr");

        const playButton = document.createElement("button");
        playButton.className = "btn btn-sm btn-outline-primary";
        playButton.textContent = "▶";
        playButton.addEventListener("click", () => playSong(song));

        const buttonCell = document.createElement("td");
        buttonCell.appendChild(playButton);

        const titleCell = document.createElement("td");
        titleCell.textContent = song.title;

        const folderCell = document.createElement("td");
        folderCell.textContent = song.folder || "Root";

        const extensionCell = document.createElement("td");
        extensionCell.textContent = song.extension;

        row.append(
            buttonCell,
            titleCell,
            folderCell,
            extensionCell
        );

        songList.appendChild(row);
    });
}

// Play selected song
function playSong(song) {
    audioPlayer.src =
        `/Music/Stream?id=${encodeURIComponent(song.id)}`;

    audioPlayer.play();

    document.getElementById("currentSong").textContent =
        song.title;

    document.getElementById("currentFolder").textContent =
        song.folder || "Root";
}

// Search songs
searchInput.addEventListener("input", function () {
    const keyword = this.value.toLowerCase();

    const filteredSongs = songs.filter(song =>
        song.title.toLowerCase().includes(keyword) ||
        song.folder.toLowerCase().includes(keyword)
    );

    renderSongs(filteredSongs);
});

// Initialize
loadSongs();
