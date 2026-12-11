
using Ecommerce.Api.DTOs.Inventory;
using Ecommerce.Api.Models;
using Ecommerce.Api.Repositories.Interfaces;
using Ecommerce.Api.Services.Interfaces;

namespace Ecommerce.Api.Services;

public class InventoryService(IInventoryRepository inventoryRepository)
    : IInventoryService
{
    public async Task<List<InventoryResponseDto>> GetAllAsync()
    {
        var inventory = await inventoryRepository.GetAllAsync();
        return MapInventory(inventory);
    }

    public async Task<List<InventoryResponseDto>> GetLowStockAsync()
    {
        var inventory = await inventoryRepository.GetLowStockAsync();
        return MapInventory(inventory);
    }

    public async Task<List<InventoryResponseDto>> GetOutOfStockAsync()
    {
        var inventory = await inventoryRepository.GetOutOfStockAsync();
        return MapInventory(inventory);
    }

    public async Task<bool> AdjustStockAsync(
        int productId,
        StockAdjustmentDto dto)
    {
        if (dto.QuantityChange == 0)
        {
            throw new ArgumentException(
                "Stock adjustment cannot be zero.");
        }

        var inventory =
            await inventoryRepository.GetByProductIdAsync(productId);

        if (inventory is null || inventory.Product is null)
            return false;

        int updatedStock =
            inventory.AvailableStock + dto.QuantityChange;

        if (updatedStock < 0)
        {
            throw new ArgumentException(
                "Insufficient stock. Stock cannot be negative.");
        }

        inventory.AvailableStock = updatedStock;
        inventory.Product.StockQuantity = updatedStock;
        inventory.LastUpdated = DateTime.UtcNow;

        await inventoryRepository.SaveChangesAsync();

        return true;
    }

    private static List<InventoryResponseDto> MapInventory(
        List<Inventory> inventory)
    {
        return inventory.Select(x => new InventoryResponseDto
        {
            InventoryId = x.InventoryId,
            ProductId = x.ProductId,
            ProductName = x.Product?.ProductName ?? string.Empty,
            AvailableStock = x.AvailableStock,
            ReorderLevel = x.ReorderLevel,
            LastUpdated = x.LastUpdated
        }).ToList();
    }
}
