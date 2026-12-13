using System.ComponentModel.DataAnnotations;
using Ecommerce.Api.DTOs;
using Ecommerce.Api.DTOs.Inventory;
using Ecommerce.Api.DTOs.Order;
using Xunit;

namespace Ecommerce.Api.Tests;

public class DtoValidationTests
{
    [Fact]
    public void CheckoutRequestRejectsMissingAddressAndPayment()
    {
        var dto = new CheckoutRequestDto();

        var errors = Validate(dto);

        Assert.Contains(errors,
            error => error.MemberNames.Contains("DeliveryAddress"));
        Assert.Contains(errors,
            error => error.MemberNames.Contains("PaymentMethod"));
    }

    [Fact]
    public void CartDtosRejectInvalidIdsAndQuantities()
    {
        Assert.Contains(Validate(new AddCartItemDto
        {
            ProductId = 0,
            Quantity = -1
        }), error => error.MemberNames.Contains("ProductId"));

        Assert.Contains(Validate(new UpdateCartItemDto
        {
            Quantity = 0
        }), error => error.MemberNames.Contains("Quantity"));
    }

    [Fact]
    public void StockAdjustmentRejectsZero()
    {
        var dto = new StockAdjustmentDto { QuantityChange = 0 };

        var errors = dto.Validate(
            new ValidationContext(dto)).ToList();

        Assert.Contains(errors,
            error => error.MemberNames.Contains("QuantityChange"));
    }

    [Fact]
    public void OrderStatusRejectsUnsupportedValue()
    {
        var dto = new UpdateOrderStatusDto
        {
            OrderStatus = "Cancelled"
        };

        var errors = Validate(dto);

        Assert.NotEmpty(errors);
    }

    [Fact]
    public void CheckoutRequestRejectsPartiallyMatchingPaymentMethod()
    {
        var dto = new CheckoutRequestDto
        {
            DeliveryAddress = "12 Main Road, Chennai",
            PaymentMethod = "UPIExtra"
        };

        var errors = Validate(dto);

        Assert.Contains(errors,
            error => error.MemberNames.Contains("PaymentMethod"));
    }

    [Fact]
    public void OrderStatusRejectsPartiallyMatchingStatus()
    {
        var dto = new UpdateOrderStatusDto
        {
            OrderStatus = "ShippedExtra"
        };

        var errors = Validate(dto);

        Assert.Contains(errors,
            error => error.MemberNames.Contains("OrderStatus"));
    }

    private static List<ValidationResult> Validate(object dto)
    {
        var results = new List<ValidationResult>();
        Validator.TryValidateObject(
            dto,
            new ValidationContext(dto),
            results,
            validateAllProperties: true);
        return results;
    }
}
