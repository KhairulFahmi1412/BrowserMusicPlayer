using BrowserMusicPlayer.Models;

namespace BrowserMusicPlayer.Services
{
    public class MusicLibraryService : IMusicLibraryService
    {
        private readonly IConfiguration _configuration;

        private List<Song> _songs = new();

        private readonly string[] _supportedExtensions =
        {
            ".mp3",
            ".wav",
            ".flac",
            ".m4a",
            ".aac",
            ".wma",
            ".ogg"
        };

        public MusicLibraryService(IConfiguration configuration)
        {
            _configuration = configuration;

            ScanLibrary();
        }

        public IReadOnlyList<Song> GetAllSongs()
        {
            return _songs.AsReadOnly();
        }

        public Song? GetSongById(string id)
        {
            return _songs.FirstOrDefault(s =>
                string.Equals(s.Id, id, StringComparison.OrdinalIgnoreCase));
        }

        public void ScanLibrary()
        {
            var musicFolder = _configuration["MusicSettings:MusicFolder"];

            if (string.IsNullOrWhiteSpace(musicFolder) ||
                !Directory.Exists(musicFolder))
            {
                _songs = new List<Song>();
                return;
            }

            var files = Directory.GetFiles(
                musicFolder,
                "*.*",
                SearchOption.AllDirectories
            );

            _songs = files
                .Where(file => _supportedExtensions.Contains(
                    Path.GetExtension(file),
                    StringComparer.OrdinalIgnoreCase))
                .Select(file => new Song
                {
                    Id = Path.GetRelativePath(musicFolder, file)
                        .Replace('\\', '/'),

                    Title = Path.GetFileNameWithoutExtension(file),

                    FilePath = file,

                    Folder = Path.GetDirectoryName(
                        Path.GetRelativePath(musicFolder, file)
                    )?.Replace('\\', '/') ?? "",

                    Extension = Path.GetExtension(file)
                })
                .ToList();
        }
    }
}