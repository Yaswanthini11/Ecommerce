using System.ComponentModel.DataAnnotations;

namespace Ecommerce.Api.DTOs;

public class UpdateCartItemDto
{
    [Range(1, int.MaxValue,
        ErrorMessage = "Quantity must be greater than 0.")]
    public int Quantity { get; set; }
}
