
using Ecommerce.Api.Data;
using Ecommerce.Api.Models;
using Ecommerce.Api.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Repositories;

public class InventoryRepository(ApplicationDbContext context)
    : IInventoryRepository
{
    public async Task<List<Inventory>> GetAllAsync()
    {
        return await context.Inventories
            .Include(x => x.Product)
            .OrderBy(x => x.Product!.ProductName)
            .ToListAsync();
    }

    public async Task<List<Inventory>> GetLowStockAsync()
    {
        return await context.Inventories
            .Include(x => x.Product)
            .Where(x => x.AvailableStock > 0 &&
                        x.AvailableStock <= x.ReorderLevel)
            .ToListAsync();
    }

    public async Task<List<Inventory>> GetOutOfStockAsync()
    {
        return await context.Inventories
            .Include(x => x.Product)
            .Where(x => x.AvailableStock == 0)
            .ToListAsync();
    }

    public async Task<Inventory?> GetByProductIdAsync(int productId)
    {
        return await context.Inventories
            .Include(x => x.Product)
            .FirstOrDefaultAsync(x => x.ProductId == productId);
    }

    public async Task SaveChangesAsync()
    {
        await context.SaveChangesAsync();
    }
}
