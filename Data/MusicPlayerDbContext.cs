using BrowserMusicPlayer.Models;
using Microsoft.EntityFrameworkCore;

namespace BrowserMusicPlayer.Data;

public class MusicPlayerDbContext : DbContext
{
    public MusicPlayerDbContext(
        DbContextOptions<MusicPlayerDbContext> options)
        : base(options)
    {
    }

    public DbSet<MusicUser> MusicUsers { get; set; }
}