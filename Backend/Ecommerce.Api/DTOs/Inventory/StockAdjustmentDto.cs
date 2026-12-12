using System.ComponentModel.DataAnnotations;

namespace Ecommerce.Api.DTOs.Inventory;

public class StockAdjustmentDto : IValidatableObject
{
    public int QuantityChange { get; set; }

    public IEnumerable<ValidationResult> Validate(
        ValidationContext validationContext)
    {
        if (QuantityChange == 0)
        {
            yield return new ValidationResult(
                "Stock adjustment cannot be zero.",
                [nameof(QuantityChange)]);
        }
    }
}
