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
    }
}