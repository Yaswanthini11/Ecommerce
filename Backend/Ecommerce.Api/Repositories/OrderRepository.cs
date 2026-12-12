
using Ecommerce.Api.Data;
using Ecommerce.Api.Models;
using Ecommerce.Api.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using System.Data;

namespace Ecommerce.Api.Repositories;

public class OrderRepository(ApplicationDbContext context)
    : IOrderRepository
{
    private IDbContextTransaction? transaction;

    public async Task<Cart?> GetCartByUserIdAsync(int userId)
    {
        return await context.Carts
            .Include(c => c.Items)
            .ThenInclude(i => i.Product)
            .ThenInclude(p => p!.Inventory)
            .FirstOrDefaultAsync(c => c.UserId == userId);
    }

    public async Task<Order?> GetOrderByIdAsync(
        int orderId, int userId)
    {
        return await context.Orders
            .Include(o => o.Items)
            .ThenInclude(i => i.Product)
            .Include(o => o.Payment)
            .FirstOrDefaultAsync(o =>
                o.OrderId == orderId &&
                o.UserId == userId);
    }

    public async Task<List<Order>> GetOrdersByUserIdAsync(int userId)
    {
        return await context.Orders
            .Where(o => o.UserId == userId)
            .OrderByDescending(o => o.OrderDate)
            .ToListAsync();
    }

    public async Task AddOrderAsync(Order order)
    {
        await context.Orders.AddAsync(order);
    }

    public async Task SaveChangesAsync()
    {
        await context.SaveChangesAsync();
    }

    public async Task BeginTransactionAsync()
    {
        transaction = await context.Database.BeginTransactionAsync(
            IsolationLevel.Serializable);
    }

    public async Task CommitTransactionAsync()
    {
        if (transaction is not null)
        {
            await transaction.CommitAsync();
            await transaction.DisposeAsync();
            transaction = null;
        }
    }

    public async Task<Order?> GetOrderForManagementAsync(int orderId)
    {
        return await context.Orders
            .Include(o => o.Items)
            .ThenInclude(i => i.Product)
            .ThenInclude(p => p!.Inventory)
            .FirstOrDefaultAsync(o => o.OrderId == orderId);
    }

    public async Task RollbackTransactionAsync()
    {
        if (transaction is not null)
        {
            await transaction.RollbackAsync();
            await transaction.DisposeAsync();
            transaction = null;
        }
    }

    public void ClearCart(Cart cart)
    {
        context.CartItems.RemoveRange(cart.Items);
    }
}
