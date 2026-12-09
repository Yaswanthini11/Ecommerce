
using Ecommerce.Api.DTOs;
using Ecommerce.Api.Models;
using Ecommerce.Api.Repositories.Interfaces;
using Ecommerce.Api.Services.Interfaces;

namespace Ecommerce.Api.Services;

public class CartService(ICartRepository cartRepository) : ICartService
{
    public async Task<CartResponseDto> GetCartAsync(int userId)
    {
        var cart = await cartRepository.GetByUserIdAsync(userId);

        if (cart is null)
            return new CartResponseDto();

        return MapToResponseDto(cart);
    }

    public async Task<CartResponseDto> AddItemAsync(
        int userId, AddCartItemDto dto)
    {
        if (dto.Quantity <= 0)
            throw new ArgumentException("Quantity must be positive.");

        var product = await cartRepository.GetProductByIdAsync(dto.ProductId);

        if (product is null || !product.IsActive)
            throw new ArgumentException("Product is unavailable.");

        var cart = await cartRepository.GetByUserIdAsync(userId);

        if (cart is null)
        {
            cart = new Cart { UserId = userId };

            await cartRepository.AddCartAsync(cart);
            await cartRepository.SaveChangesAsync();
        }

        var existingItem = cart.Items
            .FirstOrDefault(i => i.ProductId == dto.ProductId);

        int requestedQuantity =
            dto.Quantity + (existingItem?.Quantity ?? 0);

        if (requestedQuantity > product.StockQuantity)
            throw new ArgumentException("Insufficient product stock.");

        if (existingItem is not null)
        {
            existingItem.Quantity = requestedQuantity;
        }
        else
        {
            await cartRepository.AddCartItemAsync(new CartItem
            {
                CartId = cart.CartId,
                ProductId = dto.ProductId,
                Quantity = dto.Quantity
            });
        }

        await cartRepository.SaveChangesAsync();

        return await GetCartAsync(userId);
    }

    public async Task<CartResponseDto> UpdateQuantityAsync(
        int userId, int cartItemId, UpdateCartItemDto dto)
    {
        if (dto.Quantity <= 0)
            throw new ArgumentException("Quantity must be positive.");

        var item = await cartRepository.GetCartItemAsync(
            cartItemId, userId);

        if (item is null)
            throw new KeyNotFoundException("Cart item not found.");

        if (item.Product is null || !item.Product.IsActive)
            throw new ArgumentException("Product is unavailable.");

        if (dto.Quantity > item.Product.StockQuantity)
            throw new ArgumentException("Insufficient product stock.");

        item.Quantity = dto.Quantity;

        await cartRepository.SaveChangesAsync();

        return await GetCartAsync(userId);
    }

    public async Task<bool> RemoveItemAsync(
        int userId, int cartItemId)
    {
        var item = await cartRepository.GetCartItemAsync(
            cartItemId, userId);

        if (item is null)
            return false;

        cartRepository.RemoveCartItem(item);
        await cartRepository.SaveChangesAsync();

        return true;
    }

    private static CartResponseDto MapToResponseDto(Cart cart)
    {
        var items = cart.Items.Select(item =>
            new CartItemResponseDto
            {
                CartItemId = item.CartItemId,
                ProductId = item.ProductId,
                ProductName = item.Product?.ProductName ?? string.Empty,
                UnitPrice = item.Product?.Price ?? 0,
                Quantity = item.Quantity,
                Subtotal = (item.Product?.Price ?? 0) * item.Quantity
            }).ToList();

        return new CartResponseDto
        {
            CartId = cart.CartId,
            Items = items,
            TotalAmount = items.Sum(i => i.Subtotal)
        };
    }
}
