namespace BrowserMusicPlayer.Models;

public class MusicUser
{
    public Guid Id { get; set; }

    public string Subject { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<UserFavorite> Favorites { get; set; }
    = new List<UserFavorite>();
}