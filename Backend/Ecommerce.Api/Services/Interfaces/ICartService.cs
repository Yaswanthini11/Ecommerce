
using Ecommerce.Api.DTOs;

namespace Ecommerce.Api.Services.Interfaces;

public interface ICartService
{
    Task<CartResponseDto> GetCartAsync(int userId);

    Task<CartResponseDto> AddItemAsync(
        int userId, AddCartItemDto dto);

    Task<CartResponseDto> UpdateQuantityAsync(
        int userId, int cartItemId, UpdateCartItemDto dto);

    Task<bool> RemoveItemAsync(int userId, int cartItemId);
}
