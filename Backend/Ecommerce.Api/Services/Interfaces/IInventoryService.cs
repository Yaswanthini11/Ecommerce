
using Ecommerce.Api.DTOs.Inventory;

namespace Ecommerce.Api.Services.Interfaces;

public interface IInventoryService
{
    Task<List<InventoryResponseDto>> GetAllAsync();

    Task<List<InventoryResponseDto>> GetLowStockAsync();

    Task<List<InventoryResponseDto>> GetOutOfStockAsync();

    Task<bool> AdjustStockAsync(
        int productId,
        StockAdjustmentDto dto);
}
