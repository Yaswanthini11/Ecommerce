namespace Ecommerce.Api.DTOs.Order;

public class CheckoutRequestDto
{
    public string DeliveryAddress { get; set; } = string.Empty;

    public string PaymentMethod { get; set; } = string.Empty;
}