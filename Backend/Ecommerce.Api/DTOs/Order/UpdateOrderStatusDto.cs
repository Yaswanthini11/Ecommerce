using System.ComponentModel.DataAnnotations;

namespace Ecommerce.Api.DTOs.Order;

public class UpdateOrderStatusDto
{
    [Required(ErrorMessage = "Order status is required.")]
    [StringLength(30)]
    [RegularExpression(@"^(Processing|Shipped|Delivered)$",
        ErrorMessage = "Order status must be Processing, Shipped, or Delivered.")]
    public string OrderStatus { get; set; } = string.Empty;
}