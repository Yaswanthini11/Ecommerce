using Ecommerce.Api.Data;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Data.Sqlite;

namespace Ecommerce.Api.Tests;

public sealed class IntegrationTestFactory :
    WebApplicationFactory<Program>, IAsyncDisposable
{
    private readonly SqliteConnection _connection =
        new("Data Source=:memory:");

    public IntegrationTestFactory()
    {
        _connection.Open();
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("IntegrationTests");
        builder.ConfigureAppConfiguration((_, configuration) =>
        {
            configuration.AddInMemoryCollection(
                new Dictionary<string, string?>
                {
                    ["Jwt:Key"] =
                        "YourSecretKeyAtLeast32CharactersLong!",
                    ["Jwt:Issuer"] = "Ecommerce.Api",
                    ["Jwt:Audience"] = "Ecommerce.Client",
                    ["SeedAdmin:Email"] =
                        "integration-admin@ecommerce.test",
                    ["SeedAdmin:Password"] =
                        "IntegrationAdmin123!"
                });
        });

        builder.ConfigureServices(services =>
        {
            services.RemoveAll<
                IDbContextOptionsConfiguration<ApplicationDbContext>>();
            var dbContextOptionsDescriptor =
                services.SingleOrDefault(descriptor =>
                    descriptor.ServiceType ==
                    typeof(DbContextOptions<ApplicationDbContext>));
            if (dbContextOptionsDescriptor is not null)
            {
                services.Remove(dbContextOptionsDescriptor);
            }

            services.RemoveAll<ApplicationDbContext>();
            services.AddDbContext<ApplicationDbContext>(options =>
                options.UseSqlite(_connection));
        });
    }

    public override async ValueTask DisposeAsync()
    {
        await base.DisposeAsync();
        await _connection.DisposeAsync();
    }
}
