using System.Security.Claims;
using Ecommerce.Api.DTOs.Order;
using Ecommerce.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class OrdersController(IOrderService orderService) : ControllerBase
{
    private int GetUserId()
    {
        return int.Parse(
            User.FindFirstValue(ClaimTypes.NameIdentifier)!
        );
    }

    // POST: api/Orders/checkout
    [HttpPost("checkout")]
    public async Task<IActionResult> Checkout(
        [FromBody] CheckoutRequestDto dto)
    {
        try
        {
            int userId = GetUserId();

            var order = await orderService.CheckoutAsync(userId, dto);

            return CreatedAtAction(
                nameof(GetOrderDetails),
                new { orderId = order.OrderId },
                order
            );
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // GET: api/Orders/my-orders
    [HttpGet("my-orders")]
    public async Task<IActionResult> GetMyOrders()
    {
        int userId = GetUserId();

        var orders = await orderService.GetMyOrdersAsync(userId);

        return Ok(orders);
    }

    // PUT: api/Orders/{orderId}/cancel
    [HttpPut("{orderId:int}/cancel")]
    public async Task<IActionResult> CancelOrder(int orderId)
    {
        try
        {
            int userId = GetUserId();

            var result = await orderService.CancelOrderAsync(
                orderId,
                userId
            );

            if (!result)
                return NotFound(new { message = "Order not found." });

            return Ok(new { message = "Order cancelled successfully." });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }


    // PUT: api/Orders/admin/{orderId}/status
    [Authorize(Roles = "Admin")]
    [HttpPut("admin/{orderId:int}/status")]
    public async Task<IActionResult> UpdateOrderStatus(
        int orderId,
        [FromBody] UpdateOrderStatusDto dto)
    {
        try
        {
            var result = await orderService.UpdateOrderStatusAsync(
                orderId,
                dto.OrderStatus
            );

            if (!result)
                return NotFound(new { message = "Order not found." });

            return Ok(new { message = "Order status updated successfully." });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // GET: api/Orders/{orderId}
    [HttpGet("{orderId:int}")]
    public async Task<IActionResult> GetOrderDetails(int orderId)
    {
        int userId = GetUserId();

        var order = await orderService.GetOrderDetailsAsync(
            orderId,
            userId
        );

        if (order is null)
        {
            return NotFound(new
            {
                message = "Order not found."
            });
        }

        return Ok(order);
    }
}