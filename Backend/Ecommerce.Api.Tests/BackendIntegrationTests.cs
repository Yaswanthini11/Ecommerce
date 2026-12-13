using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using Ecommerce.Api.Data;
using Ecommerce.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace Ecommerce.Api.Tests;

public class BackendIntegrationTests
{
    [Fact]
    public async Task RegistrationAndLoginWork()
    {
        using var factory = new IntegrationTestFactory();
        using var client = factory.CreateClient();
        var email = $"customer-{Guid.NewGuid()}@test.local";

        var registration = await client.PostAsJsonAsync(
            "/api/Auth/register",
            new { name = "Integration Customer", email,
                password = "Password123!" });
        Assert.Equal(HttpStatusCode.OK, registration.StatusCode);

        var login = await client.PostAsJsonAsync(
            "/api/Auth/login",
            new { email, password = "Password123!" });
        Assert.Equal(HttpStatusCode.OK, login.StatusCode);

        var response =
            await login.Content.ReadFromJsonAsync<AuthResponse>();
        Assert.NotNull(response);
        Assert.False(string.IsNullOrWhiteSpace(response.Token));
        Assert.Equal("Customer", response.Role);
    }

    [Fact]
    public async Task InvalidLoginReturnsUnauthorized()
    {
        using var factory = new IntegrationTestFactory();
        using var client = factory.CreateClient();

        var response = await client.PostAsJsonAsync(
            "/api/Auth/login",
            new { email = "missing@test.local", password = "wrong" });

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task InvalidJwtAndAdminRoleAuthorizationWork()
    {
        using var factory = new IntegrationTestFactory();
        using var client = factory.CreateClient();

        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", "not-a-valid-jwt");
        Assert.Equal(HttpStatusCode.Unauthorized,
            (await client.GetAsync("/api/Cart")).StatusCode);

        var customer = await RegisterAndLogin(
            client,
            $"customer-{Guid.NewGuid()}@test.local");
        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", customer.Token);

        Assert.Equal(HttpStatusCode.Forbidden,
            (await client.GetAsync("/api/Dashboard/summary")).StatusCode);

        var adminToken = await LoginAdmin(client);
        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", adminToken);

        Assert.Equal(HttpStatusCode.OK,
            (await client.GetAsync("/api/Dashboard/summary")).StatusCode);
    }

    [Fact]
    public async Task CustomerCannotReadAnotherCustomersOrder()
    {
        using var factory = new IntegrationTestFactory();
        using var client = factory.CreateClient();
        var first = await RegisterAndLogin(
            client, $"first-{Guid.NewGuid()}@test.local");
        var second = await RegisterAndLogin(
            client, $"second-{Guid.NewGuid()}@test.local");
        var orderId = await SeedOrderAsync(factory, first.UserId);

        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", second.Token);
        var response = await client.GetAsync($"/api/Orders/{orderId}");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task InsufficientStockReturnsBadRequest()
    {
        using var factory = new IntegrationTestFactory();
        using var client = factory.CreateClient();
        var customer = await RegisterAndLogin(
            client, $"stock-{Guid.NewGuid()}@test.local");
        var productId = await SeedProductAsync(
            factory, stock: 1, inventoryStock: 1);
        await SeedCartAsync(
            factory, customer.UserId, productId, quantity: 2);

        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", customer.Token);
        var response = await client.PostAsJsonAsync(
            "/api/Orders/checkout",
            new
            {
                deliveryAddress = "12 Main Road, Chennai",
                paymentMethod = "UPI"
            });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("Insufficient stock",
            await response.Content.ReadAsStringAsync());
    }

    [Fact]
    public async Task InvalidDtoReturnsProblemDetails400()
    {
        using var factory = new IntegrationTestFactory();
        using var client = factory.CreateClient();
        var customer = await RegisterAndLogin(
            client, $"dto-{Guid.NewGuid()}@test.local");
        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", customer.Token);

        var response = await client.PostAsJsonAsync(
            "/api/Cart/items",
            new { productId = 0, quantity = 0 });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal("application/problem+json",
            response.Content.Headers.ContentType?.MediaType);
    }

    [Fact]
    public async Task CancellationRestoresProductAndInventoryStock()
    {
        using var factory = new IntegrationTestFactory();
        using var client = factory.CreateClient();
        var customer = await RegisterAndLogin(
            client, $"cancel-{Guid.NewGuid()}@test.local");
        var (orderId, productId) =
            await SeedCancelableOrderAsync(factory, customer.UserId);

        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", customer.Token);
        var response = await client.PutAsync(
            $"/api/Orders/{orderId}/cancel", null);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        using var scope = factory.Services.CreateScope();
        var context = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();
        var product = await context.Products.FindAsync(productId);
        var inventory = await context.Inventories
            .SingleAsync(item => item.ProductId == productId);

        Assert.NotNull(product);
        Assert.Equal(5, product.StockQuantity);
        Assert.Equal(5, inventory.AvailableStock);
    }

    [Fact]
    public async Task RepeatedCancellationDoesNotRestoreStockTwice()
    {
        using var factory = new IntegrationTestFactory();
        using var client = factory.CreateClient();
        var customer = await RegisterAndLogin(
            client, $"repeat-cancel-{Guid.NewGuid()}@test.local");
        var (orderId, productId) =
            await SeedCancelableOrderAsync(factory, customer.UserId);

        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", customer.Token);

        var firstResponse = await client.PutAsync(
            $"/api/Orders/{orderId}/cancel", null);
        Assert.Equal(HttpStatusCode.OK, firstResponse.StatusCode);

        var secondResponse = await client.PutAsync(
            $"/api/Orders/{orderId}/cancel", null);
        Assert.Equal(HttpStatusCode.BadRequest, secondResponse.StatusCode);

        using var scope = factory.Services.CreateScope();
        var context = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();
        var product = await context.Products.FindAsync(productId);
        var inventory = await context.Inventories
            .SingleAsync(item => item.ProductId == productId);

        Assert.NotNull(product);
        Assert.Equal(5, product.StockQuantity);
        Assert.Equal(5, inventory.AvailableStock);
    }

    [Fact]
    public async Task FailedCancellationRollsBackStockAndOrderStatus()
    {
        using var factory = new IntegrationTestFactory();
        using var client = factory.CreateClient();
        var customer = await RegisterAndLogin(
            client, $"failed-cancel-{Guid.NewGuid()}@test.local");
        var (orderId, productId) =
            await SeedCancelableOrderAsync(factory, customer.UserId);

        using (var scope = factory.Services.CreateScope())
        {
            var context = scope.ServiceProvider
                .GetRequiredService<ApplicationDbContext>();
            await context.Database.ExecuteSqlRawAsync(
                """
                CREATE TRIGGER fail_order_cancellation
                BEFORE UPDATE OF OrderStatus ON Orders
                WHEN NEW.OrderStatus = 'Cancelled'
                BEGIN
                    SELECT RAISE(ABORT, 'forced cancellation failure');
                END;
                """);
        }

        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", customer.Token);
        var response = await client.PutAsync(
            $"/api/Orders/{orderId}/cancel", null);

        Assert.Equal(HttpStatusCode.InternalServerError, response.StatusCode);

        using var verifyScope = factory.Services.CreateScope();
        var verifyContext = verifyScope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();
        var product = await verifyContext.Products.FindAsync(productId);
        var inventory = await verifyContext.Inventories
            .SingleAsync(item => item.ProductId == productId);
        var order = await verifyContext.Orders.FindAsync(orderId);

        Assert.NotNull(product);
        Assert.Equal(3, product.StockQuantity);
        Assert.Equal(3, inventory.AvailableStock);
        Assert.NotNull(order);
        Assert.Equal("Confirmed", order.OrderStatus);
    }

    [Fact]
    public async Task UnknownApiRouteReturnsNotFound()
    {
        using var factory = new IntegrationTestFactory();
        using var client = factory.CreateClient();

        var response = await client.GetAsync("/api/not-a-real-route");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    private static async Task<AuthResponse> RegisterAndLogin(
        HttpClient client,
        string email)
    {
        client.DefaultRequestHeaders.Authorization = null;
        var registration = await client.PostAsJsonAsync(
            "/api/Auth/register",
            new
            {
                name = "Test Customer",
                email,
                password = "Password123!"
            });
        registration.EnsureSuccessStatusCode();

        var login = await client.PostAsJsonAsync(
            "/api/Auth/login",
            new { email, password = "Password123!" });
        login.EnsureSuccessStatusCode();

        return await login.Content.ReadFromJsonAsync<AuthResponse>()
            ?? throw new InvalidOperationException(
                "Login returned no response.");
    }

    private static async Task<string> LoginAdmin(HttpClient client)
    {
        var response = await client.PostAsJsonAsync(
            "/api/Auth/login",
            new
            {
                email = "integration-admin@ecommerce.test",
                password = "IntegrationAdmin123!"
            });
        response.EnsureSuccessStatusCode();
        var auth =
            await response.Content.ReadFromJsonAsync<AuthResponse>();
        return auth?.Token
            ?? throw new InvalidOperationException(
                "Admin login returned no token.");
    }

    private static async Task<int> SeedProductAsync(
        IntegrationTestFactory factory,
        int stock,
        int inventoryStock)
    {
        using var scope = factory.Services.CreateScope();
        var context = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();
        var category = new Category
        {
            CategoryName = $"Category-{Guid.NewGuid()}",
            IsActive = true
        };
        context.Categories.Add(category);
        await context.SaveChangesAsync();

        var product = new Product
        {
            CategoryId = category.CategoryId,
            ProductName = $"Product-{Guid.NewGuid()}",
            Price = 100m,
            StockQuantity = stock,
            IsActive = true,
            RowVersion = new byte[8]
        };
        context.Products.Add(product);
        await context.SaveChangesAsync();
        context.Inventories.Add(new Inventory
        {
            ProductId = product.ProductId,
            AvailableStock = inventoryStock,
            ReorderLevel = 2,
            RowVersion = new byte[8]
        });
        await context.SaveChangesAsync();
        return product.ProductId;
    }

    private static async Task SeedCartAsync(
        IntegrationTestFactory factory,
        int userId,
        int productId,
        int quantity)
    {
        using var scope = factory.Services.CreateScope();
        var context = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();
        var cart = new Cart { UserId = userId };
        context.Carts.Add(cart);
        await context.SaveChangesAsync();
        context.CartItems.Add(new CartItem
        {
            CartId = cart.CartId,
            ProductId = productId,
            Quantity = quantity
        });
        await context.SaveChangesAsync();
    }

    private static async Task<int> SeedOrderAsync(
        IntegrationTestFactory factory,
        int userId)
    {
        using var scope = factory.Services.CreateScope();
        var context = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();
        var category = new Category
        {
            CategoryName = $"Owned-{Guid.NewGuid()}",
            IsActive = true
        };
        context.Categories.Add(category);
        await context.SaveChangesAsync();
        var product = new Product
        {
            CategoryId = category.CategoryId,
            ProductName = "Owned Product",
            Price = 100m,
            StockQuantity = 10,
            IsActive = true,
            RowVersion = new byte[8]
        };
        context.Products.Add(product);
        await context.SaveChangesAsync();
        var order = new Order
        {
            UserId = userId,
            OrderDate = DateTime.UtcNow,
            TotalAmount = 100m,
            OrderStatus = "Confirmed",
            DeliveryAddress = "12 Main Road",
            Items =
            [
                new OrderItem
                {
                    ProductId = product.ProductId,
                    Quantity = 1,
                    UnitPrice = 100m
                }
            ],
            Payment = new Payment
            {
                PaymentMethod = "UPI",
                Amount = 100m,
                PaymentStatus = "Paid"
            }
        };
        context.Orders.Add(order);
        await context.SaveChangesAsync();
        return order.OrderId;
    }

    private static async Task<(int OrderId, int ProductId)>
        SeedCancelableOrderAsync(
            IntegrationTestFactory factory,
            int userId)
    {
        using var scope = factory.Services.CreateScope();
        var context = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();
        var category = new Category
        {
            CategoryName = $"Cancel-{Guid.NewGuid()}",
            IsActive = true
        };
        context.Categories.Add(category);
        await context.SaveChangesAsync();
        var product = new Product
        {
            CategoryId = category.CategoryId,
            ProductName = "Cancelable Product",
            Price = 100m,
            StockQuantity = 3,
            IsActive = true,
            RowVersion = new byte[8]
        };
        context.Products.Add(product);
        await context.SaveChangesAsync();
        context.Inventories.Add(new Inventory
        {
            ProductId = product.ProductId,
            AvailableStock = 3,
            ReorderLevel = 1,
            RowVersion = new byte[8]
        });
        var order = new Order
        {
            UserId = userId,
            OrderDate = DateTime.UtcNow,
            TotalAmount = 200m,
            OrderStatus = "Confirmed",
            DeliveryAddress = "12 Main Road",
            Items =
            [
                new OrderItem
                {
                    ProductId = product.ProductId,
                    Quantity = 2,
                    UnitPrice = 100m
                }
            ],
            Payment = new Payment
            {
                PaymentMethod = "UPI",
                Amount = 200m,
                PaymentStatus = "Paid"
            }
        };
        context.Orders.Add(order);
        await context.SaveChangesAsync();

        product.StockQuantity = 3;
        var inventory = await context.Inventories
            .SingleAsync(item => item.ProductId == product.ProductId);
        inventory.AvailableStock = 3;
        await context.SaveChangesAsync();
        return (order.OrderId, product.ProductId);
    }

    private sealed class AuthResponse
    {
        public int UserId { get; set; }
        public string Role { get; set; } = string.Empty;
        public string Token { get; set; } = string.Empty;
    }
}
