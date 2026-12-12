using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Mvc;
using WPFW_opdracht.Data.Entities;
using WPFW_opdracht.Data;
using WPFW_opdracht.Services;
namespace WPFW_opdracht;

public class Program
{
    public static async Task Main(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);

        // Add services to the container.

        // controleert het CSRF-token bij POST, PUT en DELETE; GET valt erbuiten
        builder.Services.AddControllersWithViews(options =>
            options.Filters.Add(new AutoValidateAntiforgeryTokenAttribute()));

        builder.Services.AddScoped<IProjectService, ProjectService>();
        builder.Services.AddScoped<IBlogPostService, BlogPostService>();
        builder.Services.AddScoped<IAuthService, AuthService>();

        builder.Services.AddSwaggerGen();

        builder.Services.AddAuthorizationBuilder()
            .AddPolicy("CanEdit", policy => policy.RequireRole("Editor", "Admin"));  //betekent: de CanEdit policy kan alleen uitgevoerd worden door een user met de rol Editor of Admin

        builder.Services.AddDbContext<PortfolioDb>(options =>
        {
            options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection"));
        });

        builder.Services.AddIdentityApiEndpoints<User>() // Identity & cookie
            .AddRoles<IdentityRole>() // Rollen aanzetten
            .AddEntityFrameworkStores<PortfolioDb>(); // opslaan in de database

        // online alleen via https, lokaal ook via http
        var securePolicy = builder.Environment.IsDevelopment()
            ? CookieSecurePolicy.SameAsRequest : CookieSecurePolicy.Always;

        builder.Services.ConfigureApplicationCookie(options =>
        {
            options.Cookie.HttpOnly = true;
            options.Cookie.SameSite = SameSiteMode.Lax;
            options.Cookie.SecurePolicy = securePolicy;
        });

        builder.Services.AddAntiforgery(options =>
        {
            options.HeaderName = "X-CSRF-TOKEN";
            options.Cookie.SecurePolicy = securePolicy;
        });

        // sleutels in de database: cookie en token blijven geldig na een nieuwe container
        builder.Services.AddDataProtection()
            .SetApplicationName("Portfolio")
            .PersistKeysToDbContext<PortfolioDb>();

        var app = builder.Build();

        using (var scope = app.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<PortfolioDb>();
            await db.Database.MigrateAsync(); // migraties toepassen bij het opstarten (lokaal, Docker en Azure)

            var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
            foreach (var role in new[] { "Gast", "Editor", "Admin" })
            {
                if (!await roleManager.RoleExistsAsync(role))
                    await roleManager.CreateAsync(new IdentityRole(role));
            }
        }
            // Configure the HTTP request pipeline.
            if (app.Environment.IsDevelopment())
            {
                app.UseSwagger();
                app.UseSwaggerUI();
            }

        app.UseHttpsRedirection();

        app.UseAuthentication(); // wie ben je
        app.UseAuthorization(); // mag je dit doen


        app.MapControllers();

        app.Run();
    }
}