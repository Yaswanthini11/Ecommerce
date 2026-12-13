using System.ComponentModel.DataAnnotations;

namespace Ecommerce.Api.DTOs.Order;

public class CheckoutRequestDto
{
    [Required(ErrorMessage = "Delivery address is required.")]
    [StringLength(500, MinimumLength = 10,
        ErrorMessage = "Delivery address must be between 10 and 500 characters.")]
    public string DeliveryAddress { get; set; } = string.Empty;

    [Required(ErrorMessage = "Payment method is required.")]
    [StringLength(30, ErrorMessage = "Payment method cannot exceed 30 characters.")]
    [RegularExpression(@"^(UPI|Card|Cash on Delivery)$",
        ErrorMessage = "Payment method must be UPI, Card, or Cash on Delivery.")]
    public string PaymentMethod { get; set; } = string.Empty;
}