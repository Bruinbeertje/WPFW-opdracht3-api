using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using System.Net.Http.Json;
using System.Text.Json;
using WPFW_opdracht;
using WPFW_opdracht.Data.Entities;
// alle testklassen delen één testdatabase, dus niet tegelijk opstarten
[assembly: CollectionBehavior(DisableTestParallelization = true)]

namespace WPFW.Tests;

public class TestApiFactory : WebApplicationFactory<Program>
{
    public TestApiFactory()
    {
        // buiten Development zijn de cookies Secure, en die stuurt de client alleen mee via https
        ClientOptions.BaseAddress = new Uri("https://localhost");
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
    }

    // haalt een CSRF-token op; DefaultRequestHeaders stuurt het daarna mee met elk request van deze client
    public static async Task AddCsrfTokenAsync(HttpClient client)
    {
        var csrf = await client.GetFromJsonAsync<JsonElement>("/api/security/csrf");
        client.DefaultRequestHeaders.Remove("X-CSRF-TOKEN");
        client.DefaultRequestHeaders.Add("X-CSRF-TOKEN", csrf.GetProperty("token").GetString());
    }

    public async Task<HttpClient> CreateClientWithRoleAsync(string? role)
    {
        var client = CreateClient();
        await AddCsrfTokenAsync(client);
        var email = $"{Guid.NewGuid()}@test.local";
        var password = $"Tt-{Guid.NewGuid()}!1";

        await client.PostAsJsonAsync("/api/Auth/register", new { email, password });

        if (role is not null)
        {
            using var scope = Services.CreateScope();
            var userManager = scope.ServiceProvider.GetRequiredService<UserManager<User>>();
            var user = await userManager.FindByEmailAsync(email);
            await userManager.AddToRoleAsync(user!, role);
        }
        await client.PostAsJsonAsync("/api/Auth/login", new { email, password });
        await AddCsrfTokenAsync(client); // na inloggen hoort het token bij de gebruiker, dus een nieuw token

        return client;
    }
}
