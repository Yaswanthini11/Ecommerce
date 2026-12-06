namespace Ecommerce.Api.Models;
public class Address
{
    public int AddressId { get; set; }
    public string AddressLine { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string PostalCode { get; set; } = string.Empty;
    public int UserId { get; set; }
    public User? User { get; set; }
}
