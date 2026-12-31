namespace BrowserMusicPlayer.Models;

public class UserFavorite
{
    public Guid UserId { get; set; }

    public string SongId { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation property
    public MusicUser User { get; set; } = null!;
}