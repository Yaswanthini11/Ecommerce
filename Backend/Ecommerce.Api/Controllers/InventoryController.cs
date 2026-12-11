
using Ecommerce.Api.DTOs.Inventory;
using Ecommerce.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class InventoryController(IInventoryService inventoryService)
    : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var inventory = await inventoryService.GetAllAsync();
        return Ok(inventory);
    }

    [HttpGet("low-stock")]
    public async Task<IActionResult> GetLowStock()
    {
        var inventory = await inventoryService.GetLowStockAsync();
        return Ok(inventory);
    }

    [HttpGet("out-of-stock")]
    public async Task<IActionResult> GetOutOfStock()
    {
        var inventory = await inventoryService.GetOutOfStockAsync();
        return Ok(inventory);
    }

    [HttpPut("{productId}/adjust")]
    public async Task<IActionResult> AdjustStock(
        int productId,
        StockAdjustmentDto dto)
    {
        try
        {
            var result = await inventoryService.AdjustStockAsync(
                productId, dto);

            if (!result)
                return NotFound("Inventory record not found.");

            return Ok(new
            {
                message = "Stock updated successfully."
            });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
