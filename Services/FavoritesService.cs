using BrowserMusicPlayer.Data;
using Microsoft.EntityFrameworkCore;

namespace BrowserMusicPlayer.Services;

public class FavoritesService : IFavoritesService
{
    private readonly MusicPlayerDbContext _dbContext;

    public FavoritesService(MusicPlayerDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<List<string>> GetFavoritesAsync(string subject)
    {
        return await _dbContext.UserFavorites
            .Where(f => f.User.Subject == subject)
            .Select(f => f.SongId)
            .ToListAsync();
    }

    public async Task AddFavoriteAsync(string subject, string songId)
    {
        var user = await _dbContext.MusicUsers
            .FirstOrDefaultAsync(u => u.Subject == subject);

        if (user == null)
            throw new InvalidOperationException("User not found.");

        var favoriteExists = await _dbContext.UserFavorites
            .AnyAsync(f => f.UserId == user.Id && f.SongId == songId);

        if (favoriteExists)
            return;

        _dbContext.UserFavorites.Add(new Models.UserFavorite
        {
            UserId = user.Id,
            SongId = songId
        });

        await _dbContext.SaveChangesAsync();
    }

    public async Task RemoveFavoriteAsync(string subject, string songId)
    {
        var favorite = await _dbContext.UserFavorites
            .FirstOrDefaultAsync(f =>
                f.User.Subject == subject &&
                f.SongId == songId);

        if (favorite == null)
            return;

        _dbContext.UserFavorites.Remove(favorite);

        await _dbContext.SaveChangesAsync();
    }
}