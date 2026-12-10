namespace Ecommerce.Api.DTOs.Order;

public class OrderDetailsDto
{
    public int OrderId { get; set; }

    public DateTime OrderDate { get; set; }

    public decimal TotalAmount { get; set; }

    public string OrderStatus { get; set; } = string.Empty;

    public string DeliveryAddress { get; set; } = string.Empty;

    public string PaymentMethod { get; set; } = string.Empty;

    public decimal PaymentAmount { get; set; }

    public string PaymentStatus { get; set; } = string.Empty;

    public List<OrderItemResponseDto> Items { get; set; } = new();
}