using Cartly_BE.DTOs;
using Cartly_BE.Models;
using Cartly_BE.Repositories;
using Cartly_BE.Exceptions;

using Microsoft.EntityFrameworkCore;

namespace Cartly_BE.Services
{
    // Mengatur aturan bisnis produk. Controller meneruskan permintaan ke sini, lalu repository mengakses database melalui EF Core.
    public class ProductService : IProductService
    {
        private readonly IRepository<Product> _productRepository;
        private readonly IRepository<Category> _categoryRepository;
        private readonly ILogger<ProductService> _logger;
        private readonly IWebHostEnvironment _environment;

        public ProductService(
            IRepository<Product> productRepository,
            IRepository<Category> categoryRepository,
            ILogger<ProductService> logger,
              IWebHostEnvironment environment)
        {
            _productRepository = productRepository;
            _categoryRepository = categoryRepository;
            _logger = logger;
            _environment = environment;

        }


        // Menerima JPG/PNG maksimal 5 MB, memeriksa penanda format pada isi file, lalu menyimpan dengan nama unik.
        // URL relatif yang dikembalikan disimpan pada produk dan digunakan frontend untuk menampilkan gambar.
        public async Task<string> UploadProductImageAsync(IFormFile file)
        {
            if (file == null || file.Length == 0)
            {
                throw new BadRequestException("Please select an image");
            }

            if (file.Length > 5 * 1024 * 1024)
            {
                throw new BadRequestException("Maximum image size is 5 MB");
            }

            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();

            var allowedExtension = new[] { ".jpg", ".jpeg", ".png" };

            if (!allowedExtension.Contains(extension))
            {
                throw new BadRequestException("Only Jpg and Png images are allowed");
            }

            byte[] header = new byte[8];

            using (var stream = file.OpenReadStream())
            {
                int read = await stream.ReadAsync(header.AsMemory(0, 8));

                bool isJpeg = read >= 3 &&
                    header[0] == 0xFF &&
                    header[1] == 0xD8 &&
                    header[2] == 0xFF;

                bool isPng = read == 8 &&
                    header.SequenceEqual(new byte[]
                    {
                137, 80, 78, 71, 13, 10, 26, 10
                    });

                if ((extension == ".png" && !isPng) ||
                    ((extension == ".jpg" || extension == ".jpeg") && !isJpeg))
                {
                    throw new BadRequestException("Invalid image file");
                }
            }

            string webRoot = _environment.WebRootPath
                ?? Path.Combine(_environment.ContentRootPath, "wwroot");

            string uploadsFolder = Path.Combine(webRoot, "uploads", "products");

            Console.WriteLine($"UPLOAD DIRECTORY: {uploadsFolder}");

            Directory.CreateDirectory(uploadsFolder);

            string fileName = $"{Guid.NewGuid():N}{extension}";
            string filePath = Path.Combine(uploadsFolder, fileName);

            await using (var stream = new FileStream(
                filePath,
                FileMode.CreateNew))
            {
                await file.CopyToAsync(stream);
            }

            return $"/uploads/products/{fileName}";
        }


        // Mengambil produk aktif untuk pembeli. AsNoTracking digunakan karena data hanya dibaca, bukan diubah.
        public async Task<List<ProductResponse>> getAllAsync()
        {


            return await _productRepository
                .GetQueryable()
                .AsNoTracking()
                .Where(p => p.status)
                .Select(p => new ProductResponse
                {
                    productId = p.productId,
                    categoryId = p.categoryId,
                    userId = p.userId,
                    name = p.name,
                    sellerName = p.User != null? p.User.name : "Unknown seller",
                    price = p.price,
                    weight = p.weight,
                    description = p.description,
                    stock = p.stock,
                    status = p.status,
                    image = p.image,
                    createdAt = p.createdAt
                })
                .ToListAsync();
        }


        // Mengambil empat produk aktif terbaru untuk beranda; ID menjadi pembanding jika tanggalnya sama.
        public async Task<List<ProductResponse>> GetFeaturedAsync()
        {
            return await _productRepository.GetQueryable()
                .Where(p => p.status)
                .OrderByDescending(p => p.createdAt)
                .ThenByDescending(p => p.productId)
                .Take(4)
                .Select(p => new ProductResponse
                {
                    productId = p.productId,
                    categoryId = p.categoryId,
                    userId = p.userId,
                    name = p.name,
                    sellerName = p.User != null ? p.User.name : "Unknown seller",
                    price = p.price,
                    weight = p.weight,
                    description = p.description,
                    stock = p.stock,
                    status = p.status,
                    image = p.image,
                    createdAt = p.createdAt
                })
                .ToListAsync();
        }
        // Menggunakan alur pencarian yang sama dengan membatasi hasil pada satu kategori.
        public Task<List<ProductResponse>> GetByCategoryAsync(long categoryId, ProductSearchRequest? request = null)
        {
            request ??= new ProductSearchRequest();
            request.categoryIds = new[] { categoryId };
            return SearchAsync(request);
        }

        // Mengambil harga tertinggi produk aktif untuk batas slider harga; mengembalikan nol jika katalog kosong.
        public async Task<decimal> GetMaxPriceAsync()
        {
            return await _productRepository.GetQueryable().Where(p => p.status)
                .MaxAsync(p => (decimal?)p.price) ?? 0;
        }

        // Menyusun filter melalui IQueryable agar pencarian dan pengurutan dijalankan PostgreSQL sebelum data dikirim ke Angular.
        public async Task<List<ProductResponse>> SearchAsync(ProductSearchRequest request)
        {
            IQueryable<Product> query = _productRepository.GetQueryable().AsNoTracking().Where(p => p.status);
            if (!string.IsNullOrWhiteSpace(request.keyword))
            {
                // Meloloskan karakter khusus LIKE agar tanda persen dan garis bawah dicari sebagai teks biasa.
                // ILike melakukan pencocokan nama dan deskripsi tanpa membedakan huruf besar dan kecil.
                string keyword = request.keyword.Trim().Replace("!", "!!").Replace("%", "!%").Replace("_", "!_");
                query = query.Where(p => EF.Functions.ILike(p.name, $"%{keyword}%", "!") ||
                    EF.Functions.ILike(p.description, $"%{keyword}%", "!"));
            }
            if (request.categoryIds.Length > 0)
                query = query.Where(p => request.categoryIds.Contains(p.categoryId));
            if (request.maxPrice.HasValue)
                query = query.Where(p => p.price <= request.maxPrice.Value);
            // Filter stok berlaku jika hanya satu pilihan aktif; memilih keduanya atau tidak memilih apa pun menampilkan kedua kelompok.
            if (request.inStock != request.madeToOrder)
                query = request.inStock ? query.Where(p => p.stock > 0) : query.Where(p => p.stock <= 0);
            query = request.sort switch
            {
                "priceAsc" => query.OrderBy(p => p.price).ThenBy(p => p.productId),
                "priceDesc" => query.OrderByDescending(p => p.price).ThenBy(p => p.productId),
                "newest" => query.OrderByDescending(p => p.createdAt).ThenByDescending(p => p.productId),
                _ => query.OrderBy(p => p.productId)
            };
            return await query.Select(p => new ProductResponse
            {
                productId = p.productId, 
                categoryId = p.categoryId, 
                userId = p.userId,
                sellerName = p.User != null ? p.User.name : "Unknown seller",
                name = p.name, 
                price = p.price, weight = p.weight, 
                description = p.description,
                stock = p.stock, 
                status = p.status, 
                image = p.image, 
                createdAt = p.createdAt
            }).ToListAsync();
        }


        // Mengambil detail produk beserta penjualnya; produk yang tidak aktif ditolak pada halaman pembelian.
        public async Task<ProductResponse> GetByIdAsync(long id)
        {
            Product? product = await _productRepository
                .GetQueryable()
                .AsNoTracking()
                .Include(p => p.User)
                .FirstOrDefaultAsync(p => p.productId == id);

            if (product == null)
            {
                throw new NotFoundException("Product Not Found");
            }

            if (!product.status)
            {
                throw new ConflictException("Product is Unavailable");
            }

            return toResponse(product);
        }


        // Mengambil semua produk milik penjual, termasuk yang sudah tidak ditampilkan di katalog.
        public async Task<List<ProductResponse>> GetMyProductsAsync(long userId)
        {
            return await _productRepository
                .GetQueryable()
                .AsNoTracking()
                .Where(p => p.userId == userId)
                .OrderByDescending(p => p.createdAt)
                .ThenByDescending(p => p.productId)
                .Select(p => new ProductResponse
                {
                    productId = p.productId,
                    userId = p.userId,
                    categoryId = p.categoryId,
                    name = p.name,
                    sellerName = p.User != null ? p.User.name : "Unknown seller",
                    description = p.description,
                    price = p.price,
                    weight = p.weight,
                    stock = p.stock,
                    image = p.image,
                    status = p.status,
                    createdAt = p.createdAt
                })
                .ToListAsync();
        }


        // Membatasi pengambilan data edit hanya pada produk milik pengguna yang sedang login.
        public async Task<ProductResponse> GetMyProductByIdAsync(
            long productId,
            long userId)
        {
            Product? product = await _productRepository
                .GetQueryable()
                .AsNoTracking()
                .FirstOrDefaultAsync(p =>
                    p.productId == productId &&
                    p.userId == userId
                );

            if (product == null)
            {
                throw new NotFoundException(
                    "Product not found or does not belong to this seller."
                );
            }

            return toResponse(product);
        }


        // Memeriksa kategori, membuat produk atas nama pengguna yang login, lalu mengembalikan data untuk ditampilkan.
        public async Task<ProductResponse> CreateAsync(ProductCreateRequest request, long userId)
            {
                if (string.IsNullOrWhiteSpace(request.name))
                {
                    throw new BadRequestException("Product name cannot be empty");
                }

                if (string.IsNullOrWhiteSpace(request.description))
                {
                    throw new BadRequestException("Product description cannot be empty");
                }

                await _productRepository.BeginTransactionAsync();

                try
                {
                    bool categoryExists = await _categoryRepository.AnyAsync(
                        c => c.categoryId == request.categoryId
                    );

                    if (!categoryExists)
                    {
                        throw new NotFoundException("Category Not Found");
                    }

                    Product product = new Product
                    {
                        userId = userId,

                        categoryId = request.categoryId,
                        name = request.name.Trim(),
                        description = request.description.Trim(),
                        price = request.price,
                        weight = request.weight,
                        stock = request.stock,
                        image = request.image?.Trim() ?? string.Empty,
                        status = true,
                        createdAt = DateTime.UtcNow
                    };

                    await _productRepository.AddAsync(product);
                    await _productRepository.SaveChangesAsync();
                    await _productRepository.CommitTransactionAsync();

                    _logger.LogInformation(
                        "Product Created Successfully: {ProductId}",
                        product.productId
                    );

                Product? createdProduct = await _productRepository
                .GetQueryable()
                .AsNoTracking()
                .Include(p => p.User)
                .FirstAsync(p => p.productId == product.productId);

                return toResponse(createdProduct);
                }
                catch (Exception ex)
                {
                    await _productRepository.RollbackTransactionAsync();

                    _logger.LogError(
                        ex,
                        "Failed to create Product: {ProductName}",
                        request.name
                    );

                    throw;
                }
            }


            // Hanya pemilik produk yang boleh mengubah data; status=false menyembunyikan produk dari pencarian publik.
            public async Task<ProductUpdateRequest> Update (long id, ProductUpdateRequest request, long userId)
            {
                Product? product = await _productRepository.GetByIdAsync(id);

                if(product == null)
                {
                    throw new NotFoundException("Item Not Found");
                }
                if (product.userId != userId)
                {
                    throw new ForbiddenException(
                        "You cannot modify another user's product"
                    );
                }

                product.name = request.name.Trim();
                product.price = request.price;
                product.weight = request.weight;
                product.description = request.description.Trim();
                product.stock = request.stock;
                product.status = request.status;
                product.image = request.image.Trim();
                await _productRepository.SaveChangesAsync();
                return toUpdateResponse(product);
            }

            // Menonaktifkan produk tanpa menghapus record agar referensi pada keranjang dan riwayat pesanan tetap ada.
            public async Task Unlist(long id, long userId)
            {
                Product? product = await _productRepository.GetByIdAsync(id);

                if (product == null)
                {
                    throw new NotFoundException("Product Not Found");
                }

                if (product.userId != userId)
                {
                    throw new ForbiddenException(
                        "You cannot modify another user's product"
                    );
                }

                if (product.status == false)
                {
                    throw new ConflictException("Product is already Unlisted");
                }

                product.status = false;

                await _productRepository.SaveChangesAsync();
            }

        public ProductUpdateRequest toUpdateResponse(Product product)
        {
            return new ProductUpdateRequest
            {
                name = product.name,
                price = product.price,
                weight = product.weight,
                description = product.description,
                stock = product.stock,
                status = product.status,
                image = product.image,
            };
        }

        // Mengubah entity database menjadi DTO untuk frontend, termasuk nama penjual.
        public ProductResponse toResponse(Product product)
        {
            return new ProductResponse
            {
                productId = product.productId,
                categoryId = product.categoryId,
                userId = product.userId,
                name = product.name,
                sellerName = product.User?.name ?? "Unknown seller",
                description = product.description,
                weight = product.weight,
                price = product.price,
                stock = product.stock,
                status = product.status,
                image = product.image,
                createdAt = product.createdAt
            };
        }
    }
}
