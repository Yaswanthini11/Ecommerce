
using Ecommerce.Api.Models;

namespace Ecommerce.Api.Repositories.Interfaces;

public interface IInventoryRepository
{
    Task<List<Inventory>> GetAllAsync();

    Task<List<Inventory>> GetLowStockAsync();

    Task<List<Inventory>> GetOutOfStockAsync();

    Task<Inventory?> GetByProductIdAsync(int productId);

    Task SaveChangesAsync();
}
