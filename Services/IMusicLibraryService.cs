using BrowserMusicPlayer.Models;

namespace BrowserMusicPlayer.Services
{
    public interface IMusicLibraryService
    {
        IReadOnlyList<Song> GetAllSongs();

        Song? GetSongById(string id);

        void ScanLibrary();
    }
}