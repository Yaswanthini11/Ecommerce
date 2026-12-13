
using Ecommerce.Api.DTOs.Order;
using Ecommerce.Api.Models;
using Ecommerce.Api.Repositories.Interfaces;
using Ecommerce.Api.Services.Interfaces;
using Microsoft.Extensions.Logging;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Services;

public class OrderService(
    IOrderRepository orderRepository,
    ILogger<OrderService> logger)
    : IOrderService
{
    public async Task<OrderResponseDto> CheckoutAsync(
        int userId, CheckoutRequestDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.DeliveryAddress))
            throw new ArgumentException("Delivery address is required.");

        if (string.IsNullOrWhiteSpace(dto.PaymentMethod))
            throw new ArgumentException("Payment method is required.");

        await orderRepository.BeginTransactionAsync();

        try
        {
            var cart = await orderRepository.GetCartByUserIdAsync(userId);

            if (cart is null || !cart.Items.Any())
                throw new ArgumentException("Your cart is empty.");

            decimal totalAmount = 0;

            foreach (var item in cart.Items)
            {
                if (item.Quantity <= 0)
                    throw new ArgumentException("Invalid cart quantity.");

                if (item.Product is null || !item.Product.IsActive)
                    throw new ArgumentException("A product is unavailable.");

                if (item.Product.Inventory is null)
                    throw new ArgumentException(
                        $"Inventory is unavailable for {item.Product.ProductName}.");

                if (item.Quantity > item.Product.StockQuantity ||
                    item.Quantity > item.Product.Inventory.AvailableStock)
                {
                    logger.LogWarning(
                        "Insufficient stock for Product {ProductId}, User {UserId}",
                        item.ProductId, userId);

                    throw new ArgumentException(
                        $"Insufficient stock for {item.Product.ProductName}.");
                }

                totalAmount += item.Product.Price * item.Quantity;
            }

            var order = new Order
            {
                UserId = userId,
                OrderDate = DateTime.UtcNow,
                TotalAmount = totalAmount,
                OrderStatus = "Confirmed",
                DeliveryAddress = dto.DeliveryAddress,

                Items = cart.Items.Select(item => new OrderItem
                {
                    ProductId = item.ProductId,
                    Quantity = item.Quantity,
                    UnitPrice = item.Product!.Price
                }).ToList(),

                Payment = new Payment
                {
                    PaymentMethod = dto.PaymentMethod,
                    Amount = totalAmount,
                    PaymentStatus = dto.PaymentMethod == "Cash on Delivery"
                        ? "Pending"
                        : "Paid"
                }
            };

            // Reduce both Product and Inventory stock.
            foreach (var item in cart.Items)
            {
                item.Product!.StockQuantity -= item.Quantity;

                if (item.Product.Inventory is null)
                {
                    item.Product.Inventory = new Inventory
                    {
                        ProductId = item.ProductId,
                        AvailableStock = item.Product.StockQuantity,
                        ReorderLevel = 5,
                        LastUpdated = DateTime.UtcNow
                    };
                }
                else
                {
                    item.Product.Inventory.AvailableStock -= item.Quantity;
                    item.Product.Inventory.LastUpdated = DateTime.UtcNow;
                }
            }

            await orderRepository.AddOrderAsync(order);

            orderRepository.ClearCart(cart);

            await orderRepository.SaveChangesAsync();

            await orderRepository.CommitTransactionAsync();

            logger.LogInformation(
                "Order {OrderId} successfully created for User {UserId}",
                order.OrderId, userId);

            return new OrderResponseDto
            {
                OrderId = order.OrderId,
                OrderDate = order.OrderDate,
                TotalAmount = order.TotalAmount,
                OrderStatus = order.OrderStatus,
                PaymentStatus = order.Payment.PaymentStatus
            };
        }
        catch (Exception ex)
        {
            logger.LogError(
                ex,
                "Checkout failed for User {UserId}",
                userId);

            await orderRepository.RollbackTransactionAsync();

            if (ex is DbUpdateConcurrencyException)
            {
                throw new ArgumentException(
                    "Stock changed while the checkout was processing. Please try again.");
            }

            throw;
        }
    }

    public async Task<List<OrderHistoryDto>> GetMyOrdersAsync(int userId)
    {
        var orders = await orderRepository.GetOrdersByUserIdAsync(userId);

        return orders.Select(order => new OrderHistoryDto
        {
            OrderId = order.OrderId,
            OrderDate = order.OrderDate,
            TotalAmount = order.TotalAmount,
            OrderStatus = order.OrderStatus
        }).ToList();
    }

    public async Task<bool> CancelOrderAsync(int orderId, int userId)
    {
        await orderRepository.BeginTransactionAsync();

        try
        {
            var order = await orderRepository.GetOrderForManagementAsync(orderId);

            if (order is null || order.UserId != userId)
            {
                await orderRepository.RollbackTransactionAsync();
                return false;
            }

            if (order.OrderStatus != "Pending" &&
                order.OrderStatus != "Confirmed")
            {
                await orderRepository.RollbackTransactionAsync();
                throw new ArgumentException(
                    "This order cannot be cancelled."
                );
            }

            foreach (var item in order.Items)
            {
                if (item.Product != null)
                {
                    item.Product.StockQuantity += item.Quantity;

                    if (item.Product.Inventory is null)
                    {
                        item.Product.Inventory = new Inventory
                        {
                            ProductId = item.ProductId,
                            AvailableStock = item.Product.StockQuantity,
                            ReorderLevel = 5,
                            LastUpdated = DateTime.UtcNow
                        };
                    }
                    else
                    {
                        item.Product.Inventory.AvailableStock += item.Quantity;
                        item.Product.Inventory.LastUpdated = DateTime.UtcNow;
                    }
                }
            }

            order.OrderStatus = "Cancelled";

            await orderRepository.SaveChangesAsync();
            await orderRepository.CommitTransactionAsync();

            logger.LogInformation(
                "Order {OrderId} cancelled by User {UserId}. Stock restored.",
                orderId, userId);

            return true;
        }
        catch (Exception ex)
        {
            await orderRepository.RollbackTransactionAsync();

            if (ex is DbUpdateConcurrencyException)
            {
                throw new ArgumentException(
                    "The order changed while cancellation was processing. Please try again.");
            }

            throw;
        }
    }

    public async Task<bool> UpdateOrderStatusAsync(
        int orderId,
        string orderStatus)
    {
        var allowedStatuses = new[]
        {
            "Processing",
            "Shipped",
            "Delivered"
        };

        if (!allowedStatuses.Contains(orderStatus))
        {
            throw new ArgumentException("Invalid order status.");
        }

        var order = await orderRepository.GetOrderForManagementAsync(orderId);

        if (order is null)
            return false;

        if (order.OrderStatus == "Cancelled" ||
            order.OrderStatus == "Delivered")
        {
            throw new ArgumentException(
                "This order status cannot be changed."
            );
        }

        var isValidTransition =
            (order.OrderStatus == "Pending" && orderStatus == "Processing") ||
            (order.OrderStatus == "Confirmed" && orderStatus == "Processing") ||
            (order.OrderStatus == "Processing" && orderStatus == "Shipped") ||
            (order.OrderStatus == "Shipped" && orderStatus == "Delivered");

        if (!isValidTransition)
        {
            throw new ArgumentException(
                $"Invalid order status transition from {order.OrderStatus} to {orderStatus}."
            );
        }

        order.OrderStatus = orderStatus;

        await orderRepository.SaveChangesAsync();

        logger.LogInformation(
            "Order {OrderId} status updated to {OrderStatus}",
            orderId, orderStatus);

        return true;
    }

    public async Task<OrderDetailsDto?> GetOrderDetailsAsync(
        int orderId, int userId)
    {
        var order = await orderRepository.GetOrderByIdAsync(
            orderId, userId);

        if (order is null)
            return null;

        return new OrderDetailsDto
        {
            OrderId = order.OrderId,
            OrderDate = order.OrderDate,
            TotalAmount = order.TotalAmount,
            OrderStatus = order.OrderStatus,
            DeliveryAddress = order.DeliveryAddress,
            PaymentMethod = order.Payment?.PaymentMethod ?? string.Empty,
            PaymentAmount = order.Payment?.Amount ?? 0,
            PaymentStatus = order.Payment?.PaymentStatus ?? string.Empty,

            Items = order.Items.Select(item => new OrderItemResponseDto
            {
                OrderItemId = item.OrderItemId,
                ProductId = item.ProductId,
                ProductName = item.Product?.ProductName ?? string.Empty,
                Quantity = item.Quantity,
                UnitPrice = item.UnitPrice,
                Subtotal = item.Quantity * item.UnitPrice
            }).ToList()
        };
    }
}
