
using Ecommerce.Api.DTOs.Order;

namespace Ecommerce.Api.Services.Interfaces;

public interface IOrderService
{
    Task<OrderResponseDto> CheckoutAsync(
        int userId, CheckoutRequestDto dto);

    Task<List<OrderHistoryDto>> GetMyOrdersAsync(int userId);

    Task<bool> CancelOrderAsync(int orderId, int userId);

    Task<bool> UpdateOrderStatusAsync(int orderId, string orderStatus);
    Task<OrderDetailsDto?> GetOrderDetailsAsync(
        int orderId, int userId);
}
