
namespace Ecommerce.Api.Models;

public class Inventory
{
    public int InventoryId { get; set; }

    public int ProductId { get; set; }

    public Product? Product { get; set; }

    public int AvailableStock { get; set; }

    public int ReorderLevel { get; set; }

    public DateTime LastUpdated { get; set; } = DateTime.UtcNow;
    public byte[] RowVersion { get; set; } = [];
}
