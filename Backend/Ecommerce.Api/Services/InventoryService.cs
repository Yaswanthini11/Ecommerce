
using Ecommerce.Api.DTOs.Inventory;
using Ecommerce.Api.Models;
using Ecommerce.Api.Repositories.Interfaces;
using Ecommerce.Api.Services.Interfaces;
using Microsoft.Extensions.Logging;

namespace Ecommerce.Api.Services;

public class InventoryService(
    IInventoryRepository inventoryRepository,
    ILogger<InventoryService> logger)
    : IInventoryService
{
    public async Task<List<InventoryResponseDto>> GetAllAsync()
    {
        var inventory = await inventoryRepository.GetAllAsync();

        logger.LogInformation(
            "Retrieved all inventory records. Count: {Count}",
            inventory.Count);

        return MapInventory(inventory);
    }

    public async Task<List<InventoryResponseDto>> GetLowStockAsync()
    {
        var inventory = await inventoryRepository.GetLowStockAsync();

        logger.LogWarning(
            "Retrieved low-stock inventory records. Count: {Count}",
            inventory.Count);

        return MapInventory(inventory);
    }

    public async Task<List<InventoryResponseDto>> GetOutOfStockAsync()
    {
        var inventory = await inventoryRepository.GetOutOfStockAsync();

        logger.LogWarning(
            "Retrieved out-of-stock inventory records. Count: {Count}",
            inventory.Count);

        return MapInventory(inventory);
    }

    public async Task<bool> AdjustStockAsync(
        int productId,
        StockAdjustmentDto dto)
    {
        if (dto.QuantityChange == 0)
        {
            logger.LogWarning(
                "Zero stock adjustment attempted for Product {ProductId}",
                productId);

            throw new ArgumentException(
                "Stock adjustment cannot be zero.");
        }

        var inventory =
            await inventoryRepository.GetByProductIdAsync(productId);

        if (inventory is null || inventory.Product is null)
        {
            logger.LogWarning(
                "Inventory not found for Product {ProductId}",
                productId);

            return false;
        }

        int updatedStock =
            inventory.AvailableStock + dto.QuantityChange;

        if (updatedStock < 0)
        {
            logger.LogWarning(
                "Insufficient stock for Product {ProductId}. Requested change: {QuantityChange}",
                productId, dto.QuantityChange);

            throw new ArgumentException(
                "Insufficient stock. Stock cannot be negative.");
        }

        inventory.AvailableStock = updatedStock;
        inventory.Product.StockQuantity = updatedStock;
        inventory.LastUpdated = DateTime.UtcNow;

        await inventoryRepository.SaveChangesAsync();

        logger.LogInformation(
            "Stock updated for Product {ProductId}. New stock: {AvailableStock}",
            productId, updatedStock);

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
