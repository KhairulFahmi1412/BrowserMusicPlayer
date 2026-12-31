namespace BrowserMusicPlayer.Models;

public class MusicUser
{
    public Guid Id { get; set; }

    public string Subject { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}