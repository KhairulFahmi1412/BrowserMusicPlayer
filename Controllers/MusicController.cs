using BrowserMusicPlayer.Services;
using Microsoft.AspNetCore.Mvc;

namespace BrowserMusicPlayer.Controllers
{
    public class MusicController : Controller
    {
        private readonly IMusicLibraryService _musicLibrary;

        public MusicController(IMusicLibraryService musicLibrary)
        {
            _musicLibrary = musicLibrary;
        }

        public IActionResult Index()
        {
            var songs = _musicLibrary.GetAllSongs();

            return View(songs);
        }
    }
}