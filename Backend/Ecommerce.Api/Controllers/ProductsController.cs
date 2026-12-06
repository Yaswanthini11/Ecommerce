using Ecommerce.Api.Models;
using Ecommerce.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController(IService<Product> service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<Product>>> GetAll() =>
        Ok(await service.GetAllAsync());

    [HttpGet("{id:int}")]
    public async Task<ActionResult<Product>> GetById(int id)
    {
        var product = await service.GetByIdAsync(id);
        return product is null ? NotFound() : Ok(product);
    }

    [HttpPost]
    public async Task<ActionResult> Create(Product product)
    {
        await service.AddAsync(product);
        return CreatedAtAction(nameof(GetById), new { id = product.ProductId }, product);
    }
}
