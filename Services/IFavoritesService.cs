namespace BrowserMusicPlayer.Services;

public interface IFavoritesService
{
    Task<List<string>> GetFavoritesAsync(string subject);

    Task AddFavoriteAsync(string subject, string songId);

    Task RemoveFavoriteAsync(string subject, string songId);
}