
namespace Ecommerce.Api.DTOs;

public class PagedProductResponseDto
{
    public List<ProductResponseDto> Products { get; set; } = new();

    public int TotalRecords { get; set; }
    public int PageNumber { get; set; }
    public int PageSize { get; set; }
    public int TotalPages { get; set; }
}
