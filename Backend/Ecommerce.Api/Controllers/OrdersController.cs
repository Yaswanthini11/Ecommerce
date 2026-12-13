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
    private bool TryGetUserId(out int userId)
    {
        var value = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return int.TryParse(value, out userId);
    }

    private IActionResult UnauthorizedProblem()
    {
        return Problem(
            detail: "Invalid user token.",
            statusCode: StatusCodes.Status401Unauthorized,
            title: "Unauthorized");
    }

    // POST: api/Orders/checkout
    [HttpPost("checkout")]
    public async Task<IActionResult> Checkout(
        [FromBody] CheckoutRequestDto dto)
    {
        try
        {
            if (!TryGetUserId(out var userId))
                return UnauthorizedProblem();

            var order = await orderService.CheckoutAsync(userId, dto);

            return CreatedAtAction(
                nameof(GetOrderDetails),
                new { orderId = order.OrderId },
                order
            );
        }
        catch (ArgumentException ex)
        {
            return Problem(
                detail: ex.Message,
                statusCode: StatusCodes.Status400BadRequest,
                title: "Invalid checkout request");
        }
    }

    // GET: api/Orders/my-orders
    [HttpGet("my-orders")]
    public async Task<IActionResult> GetMyOrders()
    {
        if (!TryGetUserId(out var userId))
            return UnauthorizedProblem();

        var orders = await orderService.GetMyOrdersAsync(userId);

        return Ok(orders);
    }

    // PUT: api/Orders/{orderId}/cancel
    [HttpPut("{orderId:int}/cancel")]
    public async Task<IActionResult> CancelOrder(int orderId)
    {
        try
        {
            if (!TryGetUserId(out var userId))
                return UnauthorizedProblem();

            var result = await orderService.CancelOrderAsync(
                orderId,
                userId
            );

            if (!result)
                return Problem(
                    detail: "Order not found.",
                    statusCode: StatusCodes.Status404NotFound,
                    title: "Not found");

            return Ok(new { message = "Order cancelled successfully." });
        }
        catch (ArgumentException ex)
        {
            return Problem(
                detail: ex.Message,
                statusCode: StatusCodes.Status400BadRequest,
                title: "Invalid cancellation request");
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
                return Problem(
                    detail: "Order not found.",
                    statusCode: StatusCodes.Status404NotFound,
                    title: "Not found");

            return Ok(new { message = "Order status updated successfully." });
        }
        catch (ArgumentException ex)
        {
            return Problem(
                detail: ex.Message,
                statusCode: StatusCodes.Status400BadRequest,
                title: "Invalid order status");
        }
    }

    // GET: api/Orders/{orderId}
    [HttpGet("{orderId:int}")]
    public async Task<IActionResult> GetOrderDetails(int orderId)
    {
        if (!TryGetUserId(out var userId))
            return UnauthorizedProblem();

        var order = await orderService.GetOrderDetailsAsync(
            orderId,
            userId
        );

        if (order is null)
        {
            return Problem(
                detail: "Order not found.",
                statusCode: StatusCodes.Status404NotFound,
                title: "Not found");
        }

        return Ok(order);
    }
}