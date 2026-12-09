
using System.Security.Claims;
using Ecommerce.Api.DTOs;
using Ecommerce.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CartController(ICartService cartService) : ControllerBase
{
    private int GetUserId()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!int.TryParse(userId, out int id))
            throw new UnauthorizedAccessException("Invalid user token.");

        return id;
    }

    [HttpGet]
    public async Task<IActionResult> GetCart()
    {
        return Ok(await cartService.GetCartAsync(GetUserId()));
    }

    [HttpPost("items")]
    public async Task<IActionResult> AddItem(AddCartItemDto dto)
    {
        try
        {
            return Ok(await cartService.AddItemAsync(GetUserId(), dto));
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPut("items/{cartItemId}")]
    public async Task<IActionResult> UpdateQuantity(
        int cartItemId, UpdateCartItemDto dto)
    {
        try
        {
            return Ok(await cartService.UpdateQuantityAsync(
                GetUserId(), cartItemId, dto));
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    [HttpDelete("items/{cartItemId}")]
    public async Task<IActionResult> RemoveItem(int cartItemId)
    {
        var removed = await cartService.RemoveItemAsync(
            GetUserId(), cartItemId);

        if (!removed)
            return NotFound(new { message = "Cart item not found." });

        return Ok(new { message = "Cart item removed successfully." });
    }
}
