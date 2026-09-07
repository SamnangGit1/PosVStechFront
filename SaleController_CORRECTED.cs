using Eletronic_Api.Data;
using Eletronic_Api.Model;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Eletronic_Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SaleController : ControllerBase
    {
        private readonly APIContext _context;

        public SaleController(APIContext context)
        {
            _context = context;
        }

        // =========================
        // GET: api/Sale
        // =========================
        [HttpGet]
        public IActionResult Index()
        {
            var orders = _context.Sale
                .AsNoTracking()
                .Where(o => !o.IsDeleted)
                .Include(o => o.Customers)
                .Include(o => o.Staff)
                .Include(o => o.SaleDetails)
                    .ThenInclude(d => d.Product)
                        .ThenInclude(p => p.Category)
                .Select(o => new
                {
                    o.SaleID,
                    o.InvoiceNo,
                    o.SaleDate,
                    o.CustomerID,
                    o.StuffID,
                    o.PaymentMethod,
                    o.IsPay,
                    o.PaymenthDate,
                    o.Note,
                    Customers = o.Customers == null ? null : new
                    {
                        o.Customers.CustomerID,
                        o.Customers.CustomerName,
                        o.Customers.Phone,
                        o.Customers.Address
                    },
                    Staff = o.Staff == null ? null : new
                    {
                        o.Staff.StaffID,
                        o.Staff.StaffName,
                        o.Staff.Email
                    },
                    SaleDetails = o.SaleDetails.Select(d => new
                    {
                        d.SaleDetailID,
                        d.ProductID,
                        d.Quantity,
                        d.Price,
                        d.Discount,
                        d.IsPromotion,
                        d.Description,
                        Product = d.Product == null ? null : new
                        {
                            d.Product.ProductID,
                            d.Product.ProductName,
                            d.Product.Image,
                            d.Product.Price,
                            Category = d.Product.Category == null ? null : new
                            {
                                d.Product.Category.CategoryID,
                                d.Product.Category.CategoryName
                            }
                        }
                    })
                })
                .ToList();

            return Ok(orders);
        }

        // =========================
        // GET SOFT DELETED SALES: api/Sale/soft-deleted
        // ⚠️ IMPORTANT: This must come BEFORE the {id} route to avoid routing conflict
        // =========================
        [HttpGet("soft-deleted")]
        public IActionResult GetSoftDeletedSales()
        {
            try
            {
                var sales = _context.Sale
                    .AsNoTracking()
                    .Where(s => s.IsDeleted == true)  // Explicit check
                    .OrderByDescending(s => s.DeletedAt)  // Most recent first
                    .Select(s => new
                    {
                        SaleID = s.SaleID,
                        InvoiceNo = s.InvoiceNo,
                        SaleDate = s.SaleDate,
                        DeletedAt = s.DeletedAt
                    })
                    .ToList();

                Console.WriteLine($"Found {sales.Count} deleted sales");
                return Ok(sales);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error: {ex.Message}");
                return StatusCode(500, new { message = ex.Message });
            }
        }

        // =========================
        // GET: api/Sale/5
        // =========================
        [HttpGet("{id}")]
        public IActionResult Get(int id)
        {
            var order = _context.Sale
                .AsNoTracking()
                .Where(o => o.SaleID == id && !o.IsDeleted)
                .Include(o => o.Customers)
                .Include(o => o.Staff)
                .Include(o => o.SaleDetails)
                    .ThenInclude(d => d.Product)
                        .ThenInclude(p => p.Category)
                .Select(o => new
                {
                    o.SaleID,
                    o.InvoiceNo,
                    o.SaleDate,
                    o.CustomerID,
                    o.StuffID,
                    o.PaymentMethod,
                    o.IsPay,
                    o.PaymenthDate,
                    o.Note,
                    Customers = o.Customers == null ? null : new
                    {
                        o.Customers.CustomerID,
                        o.Customers.CustomerName,
                        o.Customers.Phone,
                        o.Customers.Address
                    },
                    Staff = o.Staff == null ? null : new
                    {
                        o.Staff.StaffID,
                        o.Staff.StaffName,
                        o.Staff.Email
                    },
                    SaleDetails = o.SaleDetails.Select(d => new
                    {
                        d.SaleDetailID,
                        d.ProductID,
                        d.Quantity,
                        d.Price,
                        d.Discount,
                        d.IsPromotion,
                        d.Description
                    })
                })
                .FirstOrDefault();

            if (order == null)
                return NotFound(new { message = "Order not found" });

            return Ok(order);
        }

        // =========================
        // POST: api/Sale
        // =========================
        [HttpPost]
        public async Task<IActionResult> Post([FromBody] SaleRequest request)
        {
            var strategy = _context.Database.CreateExecutionStrategy();
            IActionResult response = null;

            await strategy.ExecuteAsync(async () =>
            {
                await using var transaction = await _context.Database.BeginTransactionAsync();
                try
                {
                    // Validate stock
                    foreach (var d in request.Details)
                    {
                        var product = await _context.Products.FindAsync(d.ProductID);
                        if (product == null || product.StockQuantity < d.Quantity)
                        {
                            response = BadRequest(new { message = "Insufficient stock" });
                            return;
                        }
                    }

                    // Create sale
                    var sale = new Sale
                    {
                        SaleDate = DateTime.Now,
                        CustomerID = request.CustomerID,
                        StuffID = request.StuffID,
                        PaymentMethod = request.PaymentMethod,
                        IsPay = request.IsPay,
                        PaymenthDate = request.PaymentDate ?? DateTime.Now,
                        Note = request.Note,
                        IsDeleted = false
                    };

                    _context.Sale.Add(sale);
                    await _context.SaveChangesAsync();

                    // Invoice number
                    sale.InvoiceNo = $"INV{DateTime.Now:yy-MM}-{sale.SaleID:D5}";
                    await _context.SaveChangesAsync();

                    // Sale details + stock update
                    foreach (var d in request.Details)
                    {
                        _context.SaleDetails.Add(new SaleDetail
                        {
                            SaleID = sale.SaleID,
                            ProductID = d.ProductID,
                            Quantity = d.Quantity,
                            Price = d.Price,
                            Discount = d.Discount,
                            IsPromotion = d.Discount > 0,
                            Description = d.Description
                        });

                        var product = await _context.Products.FindAsync(d.ProductID);
                        product.StockQuantity -= d.Quantity;
                        if (product.StockQuantity <= 0)
                        {
                            product.StockQuantity = 0;
                            product.IsActive = false;
                        }
                    }

                    await _context.SaveChangesAsync();
                    await transaction.CommitAsync();

                    response = Ok(new
                    {
                        message = "Sale created successfully",
                        saleID = sale.SaleID,
                        invoiceNo = sale.InvoiceNo
                    });
                }
                catch (Exception ex)
                {
                    await transaction.RollbackAsync();
                    response = BadRequest(new { message = ex.Message });
                }
            });

            return response!;
        }

        // =========================
        // PUT: api/Sale/5
        // =========================
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] SaleRequest request)
        {
            var strategy = _context.Database.CreateExecutionStrategy();
            IActionResult response = null;

            await strategy.ExecuteAsync(async () =>
            {
                await using var transaction = await _context.Database.BeginTransactionAsync();
                try
                {
                    var sale = await _context.Sale
                        .Include(o => o.SaleDetails)
                        .FirstOrDefaultAsync(o => o.SaleID == id && !o.IsDeleted);

                    if (sale == null)
                    {
                        response = NotFound(new { message = "Order not found" });
                        return;
                    }

                    // Restore old stock
                    foreach (var d in sale.SaleDetails)
                    {
                        var p = await _context.Products.FindAsync(d.ProductID);
                        if (p != null)
                        {
                            p.StockQuantity += d.Quantity;
                            p.IsActive = true;
                        }
                    }

                    _context.SaleDetails.RemoveRange(sale.SaleDetails);
                    await _context.SaveChangesAsync();

                    // Validate new stock
                    foreach (var d in request.Details)
                    {
                        var p = await _context.Products.FindAsync(d.ProductID);
                        if (p == null || p.StockQuantity < d.Quantity)
                        {
                            response = BadRequest(new { message = "Insufficient stock" });
                            return;
                        }
                    }

                    // Update sale
                    sale.CustomerID = request.CustomerID;
                    sale.StuffID = request.StuffID;
                    sale.PaymentMethod = request.PaymentMethod;
                    sale.IsPay = request.IsPay;
                    sale.PaymenthDate = request.PaymentDate ?? sale.PaymenthDate;
                    sale.Note = request.Note;

                    foreach (var d in request.Details)
                    {
                        _context.SaleDetails.Add(new SaleDetail
                        {
                            SaleID = sale.SaleID,
                            ProductID = d.ProductID,
                            Quantity = d.Quantity,
                            Price = d.Price,
                            Discount = d.Discount,
                            IsPromotion = d.Discount > 0,
                            Description = d.Description
                        });

                        var p = await _context.Products.FindAsync(d.ProductID);
                        p.StockQuantity -= d.Quantity;
                        if (p.StockQuantity <= 0)
                        {
                            p.StockQuantity = 0;
                            p.IsActive = false;
                        }
                    }

                    await _context.SaveChangesAsync();
                    await transaction.CommitAsync();

                    response = Ok(new { message = "Sale updated successfully" });
                }
                catch (Exception ex)
                {
                    await transaction.RollbackAsync();
                    response = BadRequest(new { message = ex.Message });
                }
            });

            return response!;
        }

        // =========================
        // DELETE (SOFT DELETE): api/Sale/5
        // =========================
        [HttpDelete("{id}")]
        public IActionResult Delete(int id)
        {
            var sale = _context.Sale
                .Include(o => o.SaleDetails)
                .FirstOrDefault(o => o.SaleID == id && !o.IsDeleted);

            if (sale == null)
                return NotFound(new { message = "Order not found" });

            foreach (var d in sale.SaleDetails)
            {
                var product = _context.Products.Find(d.ProductID);
                if (product != null)
                {
                    product.StockQuantity += d.Quantity;
                    product.IsActive = true;
                }
            }

            sale.IsDeleted = true;
            sale.DeletedAt = DateTime.Now;

            _context.SaveChanges();

            return Ok(new { message = "Sale deleted (soft delete) successfully" });
        }

        // =========================
        // PUT RESTORE: api/Sale/restore/5
        // =========================
        [HttpPut("restore/{id}")]
        public IActionResult Restore(int id)
        {
            var sale = _context.Sale
                .FirstOrDefault(s => s.SaleID == id && s.IsDeleted);

            if (sale == null)
                return NotFound(new { message = "Deleted sale not found" });

            sale.IsDeleted = false;
            sale.DeletedAt = null;

            _context.SaveChanges();

            return Ok(new
            {
                message = "Sale restored successfully",
                saleID = sale.SaleID
            });
        }
    }
}
