using BrowserMusicPlayer.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace BrowserMusicPlayer.Controllers;

[Authorize]
public class FavoritesController : Controller
{
    private readonly IFavoritesService _favoritesService;

    public FavoritesController(IFavoritesService favoritesService)
    {
        _favoritesService = favoritesService;
    }

    [HttpGet]
    public async Task<IActionResult> Get()
    {
        var subject = User.FindFirst("sub")?.Value;

        if (string.IsNullOrEmpty(subject))
            return Unauthorized();

        var favorites = await _favoritesService.GetFavoritesAsync(subject);

        return Ok(favorites);
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Add([FromBody] FavoriteRequest request)
    {
        var subject = User.FindFirst("sub")?.Value;

        if (string.IsNullOrEmpty(subject))
            return Unauthorized();

        await _favoritesService.AddFavoriteAsync(subject, request.SongId);

        return Ok();
    }

    [HttpDelete]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Remove([FromBody] FavoriteRequest request)
    {
        var subject = User.FindFirst("sub")?.Value;

        if (string.IsNullOrEmpty(subject))
            return Unauthorized();

        await _favoritesService.RemoveFavoriteAsync(subject, request.SongId);

        return Ok();
    }
}

public class FavoriteRequest
{
    public string SongId { get; set; } = string.Empty;
}