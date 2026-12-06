namespace Ecommerce.Api.Models;
public class ProductImage
{
    public int ImageId { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public int ProductId { get; set; }
    public Product? Product { get; set; }
}
