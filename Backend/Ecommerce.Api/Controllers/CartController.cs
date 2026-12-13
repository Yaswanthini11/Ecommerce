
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
            return Problem(
                detail: ex.Message,
                statusCode: StatusCodes.Status400BadRequest,
                title: "Invalid cart request");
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
            return Problem(
                detail: ex.Message,
                statusCode: StatusCodes.Status400BadRequest,
                title: "Invalid cart request");
        }
        catch (KeyNotFoundException ex)
        {
            return Problem(
                detail: ex.Message,
                statusCode: StatusCodes.Status404NotFound,
                title: "Not found");
        }
    }

    [HttpDelete("items/{cartItemId}")]
    public async Task<IActionResult> RemoveItem(int cartItemId)
    {
        var removed = await cartService.RemoveItemAsync(
            GetUserId(), cartItemId);

        if (!removed)
            return Problem(
                detail: "Cart item not found.",
                statusCode: StatusCodes.Status404NotFound,
                title: "Not found");

        return Ok(new { message = "Cart item removed successfully." });
    }
}
