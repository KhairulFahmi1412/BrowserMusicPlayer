using BrowserMusicPlayer.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BrowserMusicPlayer.Controllers
{
    [Authorize]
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

        [HttpGet]
        public IActionResult Stream(string id)
        {
            if (string.IsNullOrWhiteSpace(id))
                return BadRequest();

            var song = _musicLibrary.GetSongById(id);

            if (song == null)
                return NotFound();

            if (!System.IO.File.Exists(song.FilePath))
                return NotFound();

            var contentType = GetContentType(song.Extension);

            return PhysicalFile(
                song.FilePath,
                contentType,
                enableRangeProcessing: true
            );
        }

        private static string GetContentType(string extension)
        {
            return extension.ToLowerInvariant() switch
            {
                ".mp3" => "audio/mpeg",
                ".wav" => "audio/wav",
                ".flac" => "audio/flac",
                ".m4a" => "audio/mp4",
                ".aac" => "audio/aac",
                ".wma" => "audio/x-ms-wma",
                ".ogg" => "audio/ogg",
                _ => "application/octet-stream"
            };
        }

        [HttpGet]
        public IActionResult GetSongs()
        {
            var songs = _musicLibrary.GetAllSongs()
                .Select(song => new
                {
                    song.Id,
                    song.Title,
                    song.Folder,
                    song.Extension
                });

            return Json(songs);
        }

        [HttpGet]
        public IActionResult GetFolders()
        {
            var folders = _musicLibrary.GetAllSongs()
                .Select(s => s.Folder)
                .Where(f => !string.IsNullOrEmpty(f))
                .Distinct()
                .OrderBy(f => f)
                .ToList();

            return Json(folders);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult RescanLibrary()
        {
            _musicLibrary.ScanLibrary();

            return RedirectToAction("Index");
        }
    }
}