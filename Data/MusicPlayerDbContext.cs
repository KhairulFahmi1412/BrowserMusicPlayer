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

    public DbSet<UserFavorite> UserFavorites { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<MusicUser>(entity =>
        {
            entity.HasKey(u => u.Id);

            entity.Property(u => u.Subject)
                .IsRequired()
                .HasMaxLength(255);

            entity.HasIndex(u => u.Subject)
                .IsUnique();

            entity.Property(u => u.CreatedAt)
                .IsRequired()
                .HasDefaultValueSql("CURRENT_TIMESTAMP");
        });

        modelBuilder.Entity<UserFavorite>(entity =>
        {
            // Composite primary key
            entity.HasKey(f => new { f.UserId, f.SongId });

            entity.Property(f => f.SongId)
                .IsRequired()
                .HasMaxLength(1024);

            entity.Property(f => f.CreatedAt)
                .IsRequired()
                .HasDefaultValueSql("CURRENT_TIMESTAMP");

            // Foreign key relationship
            entity.HasOne(f => f.User)
                .WithMany(u => u.Favorites)
                .HasForeignKey(f => f.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}