namespace BrowserMusicPlayer.Models
{
    public class Song
    {
        public string Id { get; set; } = string.Empty;

        public string Title { get; set; } = string.Empty;

        public string FilePath { get; set; } = string.Empty;

        public string Folder { get; set; } = string.Empty;

        public string Extension { get; set; } = string.Empty;
    }
}