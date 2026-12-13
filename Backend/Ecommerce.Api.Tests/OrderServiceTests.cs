
using Ecommerce.Api.DTOs.Order;
using Ecommerce.Api.Models;
using Ecommerce.Api.Repositories.Interfaces;
using Ecommerce.Api.Services;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.EntityFrameworkCore;
using Moq;
using Xunit;

namespace Ecommerce.Api.Tests;

public class OrderServiceTests
{
    private readonly Mock<IOrderRepository> _orderRepository;
    private readonly OrderService _orderService;

    public OrderServiceTests()
    {
        _orderRepository = new Mock<IOrderRepository>();
        _orderService = new OrderService(
            _orderRepository.Object,
            NullLogger<OrderService>.Instance);
    }

    private static Cart CreateCart()
    {
        var cart = new Cart
        {
            CartId = 1,
            UserId = 10,
            Items = new List<CartItem>
            {
                new CartItem
                {
                    CartItemId = 1,
                    ProductId = 1,
                    Quantity = 2,
                    Product = new Product
                    {
                        ProductId = 1,
                        ProductName = "Keyboard",
                        Price = 100m,
                        StockQuantity = 10,
                        IsActive = true,
                        Inventory = new Inventory
                        {
                            AvailableStock = 10,
                            ReorderLevel = 5
                        }
                    }
                },
                new CartItem
                {
                    CartItemId = 2,
                    ProductId = 2,
                    Quantity = 2,
                    Product = new Product
                    {
                        ProductId = 2,
                        ProductName = "Mouse",
                        Price = 150m,
                        StockQuantity = 8,
                        IsActive = true,
                        Inventory = new Inventory
                        {
                            AvailableStock = 8,
                            ReorderLevel = 5
                        }
                    }
                }
            }
        };

        return cart;
    }

    [Fact]
    public async Task CheckoutAsync_CreatesOrder_WhenCartIsValid()
    {
        var cart = CreateCart();

        _orderRepository
            .Setup(x => x.GetCartByUserIdAsync(10))
            .ReturnsAsync(cart);

        _orderRepository
            .Setup(x => x.AddOrderAsync(It.IsAny<Order>()))
            .Callback<Order>(order => order.OrderId = 1)
            .Returns(Task.CompletedTask);

        _orderRepository
            .Setup(x => x.SaveChangesAsync())
            .Returns(Task.CompletedTask);

        var request = new CheckoutRequestDto
        {
            DeliveryAddress = "12 Main Road, Chennai",
            PaymentMethod = "UPI"
        };

        var result = await _orderService.CheckoutAsync(10, request);

        Assert.Equal(1, result.OrderId);
        Assert.Equal(500m, result.TotalAmount);
        Assert.Equal("Confirmed", result.OrderStatus);
        Assert.Equal("Paid", result.PaymentStatus);

        Assert.Equal(8, cart.Items.First().Product!.StockQuantity);
        Assert.Equal(6, cart.Items.Last().Product!.StockQuantity);

        _orderRepository.Verify(
            x => x.ClearCart(cart), Times.Once);

        _orderRepository.Verify(
            x => x.CommitTransactionAsync(), Times.Once);
    }

    [Fact]
    public async Task CheckoutAsync_ThrowsException_WhenCartIsEmpty()
    {
        var cart = new Cart
        {
            CartId = 1,
            UserId = 10,
            Items = new List<CartItem>()
        };

        _orderRepository
            .Setup(x => x.GetCartByUserIdAsync(10))
            .ReturnsAsync(cart);

        var request = new CheckoutRequestDto
        {
            DeliveryAddress = "12 Main Road, Chennai",
            PaymentMethod = "UPI"
        };

        await Assert.ThrowsAsync<ArgumentException>(
            () => _orderService.CheckoutAsync(10, request));

        _orderRepository.Verify(
            x => x.RollbackTransactionAsync(), Times.Once);
    }

    [Fact]
    public async Task CheckoutAsync_ThrowsException_WhenQuantityIsInvalid()
    {
        var cart = CreateCart();
        cart.Items.First().Quantity = 0;

        _orderRepository
            .Setup(x => x.GetCartByUserIdAsync(10))
            .ReturnsAsync(cart);

        var request = new CheckoutRequestDto
        {
            DeliveryAddress = "12 Main Road, Chennai",
            PaymentMethod = "UPI"
        };

        await Assert.ThrowsAsync<ArgumentException>(
            () => _orderService.CheckoutAsync(10, request));

        _orderRepository.Verify(
            x => x.RollbackTransactionAsync(), Times.Once);
    }

    [Fact]
    public async Task CheckoutAsync_ThrowsException_WhenStockIsInsufficient()
    {
        var cart = CreateCart();
        cart.Items.First().Quantity = 20;

        _orderRepository
            .Setup(x => x.GetCartByUserIdAsync(10))
            .ReturnsAsync(cart);

        var request = new CheckoutRequestDto
        {
            DeliveryAddress = "12 Main Road, Chennai",
            PaymentMethod = "UPI"
        };

        await Assert.ThrowsAsync<ArgumentException>(
            () => _orderService.CheckoutAsync(10, request));

        _orderRepository.Verify(
            x => x.RollbackTransactionAsync(), Times.Once);
    }

    [Fact]
    public async Task CheckoutAsync_ReturnsBadRequestError_WhenStockConcurrencyFails()
    {
        var cart = CreateCart();

        _orderRepository
            .Setup(x => x.GetCartByUserIdAsync(10))
            .ReturnsAsync(cart);

        _orderRepository
            .Setup(x => x.SaveChangesAsync())
            .ThrowsAsync(new DbUpdateConcurrencyException(
                "Stock row changed.",
                new Exception("Conflict")));

        var request = new CheckoutRequestDto
        {
            DeliveryAddress = "12 Main Road, Chennai",
            PaymentMethod = "UPI"
        };

        var error = await Assert.ThrowsAsync<ArgumentException>(
            () => _orderService.CheckoutAsync(10, request));

        Assert.Contains("try again", error.Message);
        _orderRepository.Verify(
            x => x.RollbackTransactionAsync(), Times.Once);
    }

    [Fact]
    public async Task CheckoutAsync_ThrowsException_WhenInventoryStockIsInsufficient()
    {
        var cart = CreateCart();
        cart.Items.First().Product!.Inventory!.AvailableStock = 1;

        _orderRepository
            .Setup(x => x.GetCartByUserIdAsync(10))
            .ReturnsAsync(cart);

        var request = new CheckoutRequestDto
        {
            DeliveryAddress = "12 Main Road, Chennai",
            PaymentMethod = "UPI"
        };

        await Assert.ThrowsAsync<ArgumentException>(
            () => _orderService.CheckoutAsync(10, request));

        _orderRepository.Verify(
            x => x.RollbackTransactionAsync(), Times.Once);
    }

    [Fact]
    public async Task CheckoutAsync_SetsCashOnDeliveryPaymentToPending()
    {
        var cart = CreateCart();

        _orderRepository
            .Setup(x => x.GetCartByUserIdAsync(10))
            .ReturnsAsync(cart);

        _orderRepository
            .Setup(x => x.AddOrderAsync(It.IsAny<Order>()))
            .Callback<Order>(order => order.OrderId = 1)
            .Returns(Task.CompletedTask);

        _orderRepository
            .Setup(x => x.SaveChangesAsync())
            .Returns(Task.CompletedTask);

        var request = new CheckoutRequestDto
        {
            DeliveryAddress = "12 Main Road, Chennai",
            PaymentMethod = "Cash on Delivery"
        };

        var result = await _orderService.CheckoutAsync(10, request);

        Assert.Equal("Pending", result.PaymentStatus);
    }

    [Fact]
    public async Task CheckoutAsync_ThrowsException_WhenDeliveryAddressIsMissing()
    {
        var request = new CheckoutRequestDto
        {
            DeliveryAddress = "",
            PaymentMethod = "UPI"
        };

        await Assert.ThrowsAsync<ArgumentException>(
            () => _orderService.CheckoutAsync(10, request));

        _orderRepository.Verify(
            x => x.BeginTransactionAsync(), Times.Never);
    }

    [Fact]
    public async Task GetMyOrdersAsync_ReturnsCustomerOrders()
    {
        var orders = new List<Order>
        {
            new Order
            {
                OrderId = 1,
                UserId = 10,
                TotalAmount = 500m,
                OrderStatus = "Confirmed",
                OrderDate = DateTime.UtcNow
            }
        };

        _orderRepository
            .Setup(x => x.GetOrdersByUserIdAsync(10))
            .ReturnsAsync(orders);

        var result = await _orderService.GetMyOrdersAsync(10);

        Assert.Single(result);
        Assert.Equal(1, result[0].OrderId);
        Assert.Equal(500m, result[0].TotalAmount);
        Assert.Equal("Confirmed", result[0].OrderStatus);
    }

    [Fact]
    public async Task GetOrderDetailsAsync_ReturnsOrderDetails_WhenOrderBelongsToCustomer()
    {
        var order = new Order
        {
            OrderId = 1,
            UserId = 10,
            TotalAmount = 200m,
            OrderStatus = "Confirmed",
            DeliveryAddress = "Chennai",
            Payment = new Payment
            {
                PaymentMethod = "UPI",
                Amount = 200m,
                PaymentStatus = "Paid"
            },
            Items = new List<OrderItem>
            {
                new OrderItem
                {
                    OrderItemId = 1,
                    ProductId = 1,
                    Quantity = 2,
                    UnitPrice = 100m,
                    Product = new Product
                    {
                        ProductName = "Keyboard"
                    }
                }
            }
        };

        _orderRepository
            .Setup(x => x.GetOrderByIdAsync(1, 10))
            .ReturnsAsync(order);

        var result = await _orderService.GetOrderDetailsAsync(1, 10);

        Assert.NotNull(result);
        Assert.Equal(1, result.OrderId);
        Assert.Equal("Chennai", result.DeliveryAddress);
        Assert.Equal("UPI", result.PaymentMethod);
        Assert.Equal("Paid", result.PaymentStatus);
        Assert.Single(result.Items);
        Assert.Equal("Keyboard", result.Items[0].ProductName);
        Assert.Equal(200m, result.Items[0].Subtotal);
    }

    [Fact]
    public async Task GetOrderDetailsAsync_ReturnsNull_WhenOrderDoesNotBelongToCustomer()
    {
        _orderRepository
            .Setup(x => x.GetOrderByIdAsync(1, 20))
            .ReturnsAsync((Order?)null);

        var result = await _orderService.GetOrderDetailsAsync(1, 20);

        Assert.Null(result);
    }

    [Fact]
    public async Task CancelOrderAsync_CancelsOrderAndRestoresStock()
    {
        var order = new Order
        {
            OrderId = 1,
            UserId = 10,
            OrderStatus = "Confirmed",
            Items = new List<OrderItem>
            {
                new OrderItem
                {
                    Quantity = 2,
                    Product = new Product
                    {
                        ProductId = 1,
                        StockQuantity = 5,
                        Inventory = new Inventory
                        {
                            ProductId = 1,
                            AvailableStock = 5
                        }
                    }
                }
            }
        };

        _orderRepository
            .Setup(x => x.GetOrderForManagementAsync(1))
            .ReturnsAsync(order);

        _orderRepository
            .Setup(x => x.SaveChangesAsync())
            .Returns(Task.CompletedTask);

        var result = await _orderService.CancelOrderAsync(1, 10);

        Assert.True(result);
        Assert.Equal("Cancelled", order.OrderStatus);
        Assert.Equal(7, order.Items.First().Product!.StockQuantity);
        Assert.Equal(7, order.Items.First().Product!.Inventory!.AvailableStock);

        _orderRepository.Verify(
            x => x.BeginTransactionAsync(), Times.Once);
        _orderRepository.Verify(
            x => x.SaveChangesAsync(), Times.Once);
        _orderRepository.Verify(
            x => x.CommitTransactionAsync(), Times.Once);
    }

    [Fact]
    public async Task CancelOrderAsync_AgainAfterCancellation_DoesNotRestoreStockTwice()
    {
        var order = new Order
        {
            OrderId = 1,
            UserId = 10,
            OrderStatus = "Confirmed",
            Items =
            [
                new OrderItem
                {
                    Quantity = 2,
                    Product = new Product
                    {
                        ProductId = 1,
                        StockQuantity = 5,
                        Inventory = new Inventory
                        {
                            ProductId = 1,
                            AvailableStock = 5
                        }
                    }
                }
            ]
        };

        _orderRepository
            .Setup(x => x.GetOrderForManagementAsync(1))
            .ReturnsAsync(order);

        _orderRepository
            .Setup(x => x.SaveChangesAsync())
            .Returns(Task.CompletedTask);

        var firstResult = await _orderService.CancelOrderAsync(1, 10);
        var secondResult = await Assert.ThrowsAsync<ArgumentException>(
            () => _orderService.CancelOrderAsync(1, 10));

        Assert.True(firstResult);
        Assert.Equal("This order cannot be cancelled.", secondResult.Message);
        Assert.Equal(7, order.Items.First().Product!.StockQuantity);
        Assert.Equal(7, order.Items.First().Product!.Inventory!.AvailableStock);

        _orderRepository.Verify(
            x => x.SaveChangesAsync(), Times.Once);
        _orderRepository.Verify(
            x => x.CommitTransactionAsync(), Times.Once);
        _orderRepository.Verify(
            x => x.RollbackTransactionAsync(), Times.Exactly(2));
    }

    [Fact]
    public async Task CancelOrderAsync_SimultaneousCalls_RestoreStockOnlyOnce()
    {
        var order = new Order
        {
            OrderId = 1,
            UserId = 10,
            OrderStatus = "Confirmed",
            Items =
            [
                new OrderItem
                {
                    Quantity = 2,
                    Product = new Product
                    {
                        ProductId = 1,
                        StockQuantity = 5,
                        Inventory = new Inventory
                        {
                            ProductId = 1,
                            AvailableStock = 5
                        }
                    }
                }
            ]
        };

        _orderRepository
            .Setup(x => x.GetOrderForManagementAsync(1))
            .ReturnsAsync(order);

        _orderRepository
            .Setup(x => x.SaveChangesAsync())
            .Returns(Task.CompletedTask);

        var firstCancellation = _orderService.CancelOrderAsync(1, 10);
        var secondCancellation = _orderService.CancelOrderAsync(1, 10);

        Assert.True(await firstCancellation);
        await Assert.ThrowsAsync<ArgumentException>(async () =>
            await secondCancellation);

        Assert.Equal(7, order.Items.First().Product!.StockQuantity);
        Assert.Equal(7, order.Items.First().Product!.Inventory!.AvailableStock);
        _orderRepository.Verify(
            x => x.SaveChangesAsync(), Times.Once);
        _orderRepository.Verify(
            x => x.CommitTransactionAsync(), Times.Once);
    }

    [Fact]
    public async Task CancelOrderAsync_SaveFailure_RollsBackAndDoesNotCommit()
    {
        var order = new Order
        {
            OrderId = 1,
            UserId = 10,
            OrderStatus = "Confirmed",
            Items =
            [
                new OrderItem
                {
                    Quantity = 2,
                    Product = new Product
                    {
                        ProductId = 1,
                        StockQuantity = 5,
                        Inventory = new Inventory
                        {
                            ProductId = 1,
                            AvailableStock = 5
                        }
                    }
                }
            ]
        };

        _orderRepository
            .Setup(x => x.GetOrderForManagementAsync(1))
            .ReturnsAsync(order);

        _orderRepository
            .Setup(x => x.SaveChangesAsync())
            .ThrowsAsync(new DbUpdateException("Forced cancellation failure."));

        await Assert.ThrowsAsync<DbUpdateException>(
            () => _orderService.CancelOrderAsync(1, 10));

        _orderRepository.Verify(
            x => x.RollbackTransactionAsync(), Times.Once);
        _orderRepository.Verify(
            x => x.CommitTransactionAsync(), Times.Never);
    }

    [Fact]
    public async Task CancelOrderAsync_ReturnsFalse_WhenOrderBelongsToAnotherCustomer()
    {
        var order = new Order
        {
            OrderId = 1,
            UserId = 10,
            OrderStatus = "Confirmed"
        };

        _orderRepository
            .Setup(x => x.GetOrderForManagementAsync(1))
            .ReturnsAsync(order);

        var result = await _orderService.CancelOrderAsync(1, 20);

        Assert.False(result);

        _orderRepository.Verify(
            x => x.SaveChangesAsync(), Times.Never);
    }

    [Fact]
    public async Task CancelOrderAsync_ThrowsException_WhenOrderIsDelivered()
    {
        var order = new Order
        {
            OrderId = 1,
            UserId = 10,
            OrderStatus = "Delivered"
        };

        _orderRepository
            .Setup(x => x.GetOrderForManagementAsync(1))
            .ReturnsAsync(order);

        await Assert.ThrowsAsync<ArgumentException>(
            () => _orderService.CancelOrderAsync(1, 10));
    }

    [Fact]
    public async Task UpdateOrderStatusAsync_UpdatesStatus_WhenValid()
    {
        var order = new Order
        {
            OrderId = 1,
            UserId = 10,
            OrderStatus = "Processing"
        };

        _orderRepository
            .Setup(x => x.GetOrderForManagementAsync(1))
            .ReturnsAsync(order);

        _orderRepository
            .Setup(x => x.SaveChangesAsync())
            .Returns(Task.CompletedTask);

        var result = await _orderService.UpdateOrderStatusAsync(1, "Shipped");

        Assert.True(result);
        Assert.Equal("Shipped", order.OrderStatus);
    }

    [Fact]
    public async Task UpdateOrderStatusAsync_RejectsInvalidTransition()
    {
        var order = new Order
        {
            OrderId = 1,
            UserId = 10,
            OrderStatus = "Confirmed"
        };

        _orderRepository
            .Setup(x => x.GetOrderForManagementAsync(1))
            .ReturnsAsync(order);

        await Assert.ThrowsAsync<ArgumentException>(
            () => _orderService.UpdateOrderStatusAsync(1, "Shipped"));

        _orderRepository.Verify(
            x => x.SaveChangesAsync(), Times.Never);
    }

    [Fact]
    public async Task UpdateOrderStatusAsync_ThrowsException_WhenStatusIsInvalid()
    {
        await Assert.ThrowsAsync<ArgumentException>(
            () => _orderService.UpdateOrderStatusAsync(1, "Unknown"));
    }
}
