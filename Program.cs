
using BrowserMusicPlayer.Data;
using BrowserMusicPlayer.Models;
using BrowserMusicPlayer.Services;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.OpenIdConnect;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Protocols.OpenIdConnect;
using System.Net;

var envPath = Path.Combine(Directory.GetCurrentDirectory(), ".env");

if (File.Exists(envPath))
{
    DotNetEnv.Env.Load(envPath);
}

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<MusicPlayerDbContext>(options =>
    options.UseNpgsql(
        builder.Configuration.GetConnectionString("MusicPlayerDb")
    ));

builder.Services.AddScoped<IFavoritesService, FavoritesService>();

builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders =
        ForwardedHeaders.XForwardedFor |
        ForwardedHeaders.XForwardedProto |
        ForwardedHeaders.XForwardedHost;

    options.KnownNetworks.Clear();
    options.KnownProxies.Clear();

    options.KnownNetworks.Add(
        new Microsoft.AspNetCore.HttpOverrides.IPNetwork(
            IPAddress.Parse("172.19.0.0"), 16));
});

// Read music folder based on environment.
string? musicFolder;

if (builder.Environment.IsDevelopment())
{
    // Read directly from appsettings.json, ignoring environment variable overrides.
    var appSettings = new ConfigurationBuilder()
        .SetBasePath(builder.Environment.ContentRootPath)
        .AddJsonFile("appsettings.json", optional: false)
        .Build();

    musicFolder = appSettings["MusicSettings:MusicFolder"];
}
else
{
    // Read from environment variable in production.
    musicFolder = Environment.GetEnvironmentVariable(
        "MusicSettings__MusicFolder");
}

if (string.IsNullOrWhiteSpace(musicFolder))
{
    throw new InvalidOperationException(
        "Music folder path is not configured.");
}

// Override the configuration value used by MusicLibraryService.
builder.Configuration["MusicSettings:MusicFolder"] = musicFolder;

var clientSecret = builder.Configuration["MUSIC_PLAYER_OIDC_CLIENT_SECRET"];

if (string.IsNullOrWhiteSpace(clientSecret))
{
    throw new InvalidOperationException(
        "Missing MUSIC_PLAYER_OIDC_CLIENT_SECRET environment variable.");
}

var authority = builder.Environment.IsDevelopment()
    ? "https://localhost:7227/"
    : "https://sso.kaifahmi.dev/";

builder.Services.AddSingleton<IMusicLibraryService, MusicLibraryService>();

builder.Services.AddControllersWithViews();

builder.Services
    .AddAuthentication(options =>
    {
        options.DefaultScheme = CookieAuthenticationDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme = OpenIdConnectDefaults.AuthenticationScheme;
    })
    .AddCookie()
    .AddOpenIdConnect(options =>
    {
        options.SignInScheme = CookieAuthenticationDefaults.AuthenticationScheme;

        options.Authority = authority;
        options.ClientId = "browser-music-player";
        options.ClientSecret = clientSecret;

        options.ResponseType = OpenIdConnectResponseType.Code;
        options.UsePkce = true;

        options.MapInboundClaims = false;
        options.GetClaimsFromUserInfoEndpoint = false;
        options.SaveTokens = true;

        options.Scope.Clear();
        options.Scope.Add("openid");
        options.Scope.Add("profile");
        options.Scope.Add("email");
        options.Scope.Add("roles");

        options.TokenValidationParameters.NameClaimType = "name";
        options.TokenValidationParameters.RoleClaimType = "role";

        options.Events.OnTokenValidated = async context =>
        {
            var subject = context.Principal?.FindFirst("sub")?.Value;

            if (string.IsNullOrWhiteSpace(subject))
            {
                context.Fail("SSO subject claim is missing.");
                return;
            }

            var dbContext = context.HttpContext.RequestServices
                .GetRequiredService<MusicPlayerDbContext>();

            var userExists = await dbContext.MusicUsers
                .AnyAsync(u => u.Subject == subject);

            if (!userExists)
            {
                var newUser = new MusicUser
                {
                    Subject = subject
                };

                dbContext.MusicUsers.Add(newUser);

                await dbContext.SaveChangesAsync();
            }
        };
    });

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider
        .GetRequiredService<MusicPlayerDbContext>();

    dbContext.Database.Migrate();
}

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}

app.UseForwardedHeaders();

app.UseHttpsRedirection();
app.UseStaticFiles();

app.UseRouting();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Music}/{action=Index}/{id?}");

app.Run();
