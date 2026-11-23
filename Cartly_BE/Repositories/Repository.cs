
using Cartly_BE.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using System;
using System.Linq.Expressions;

namespace Cartly_BE.Repositories
{
    // Akses database EF Core yang dapat dipakai berbagai entity; aturan bisnis tetap berada di service.
    public class Repository<T> : IRepository<T>
        where T : class
    {
        private readonly CartlyDbContext _context;
        private readonly DbSet<T> _dbSet;
        private IDbContextTransaction? _transaction;

        public Repository(CartlyDbContext context)
        {
            _context = context;
            _dbSet = context.Set<T>();
        }

        public async Task<List<T>> GetAllAsync()
        {
            return await _dbSet
                .AsNoTracking()
                .ToListAsync();
        }

        public async Task<List<T>> GetAllByConditionAsync(Expression<Func<T, bool>> predicate)
        {
            return await _dbSet.AsNoTracking().Where(predicate).ToListAsync();
        }

        // FindAsync menghasilkan entity yang dilacak sehingga perubahan propertinya dapat disimpan lewat SaveChangesAsync.
        public async Task<T?> GetByIdAsync(long id)
        {
            return await _dbSet.FindAsync(id);
        }
//
        public async Task<bool> AnyAsync(
            Expression<Func<T, bool>> predicate)
        {
            return await _dbSet.AnyAsync(predicate);
        }
//
        public async Task AddAsync(T entity)
        {
            await _dbSet.AddAsync(entity);
        }

        public void Update(T entity)
        {
            _dbSet.Update(entity);
        }

        public void Delete(T entity)
        {
            _dbSet.Remove(entity);
        }

        // Menyimpan penambahan, perubahan, dan penghapusan entity yang sedang dilacak ke database.
        public async Task<int> SaveChangesAsync()
        {
            return await _context.SaveChangesAsync();
        }

        public async Task BeginTransactionAsync()
        {
            if (_transaction != null)
            {
                throw new InvalidOperationException(
                    "A transaction is already active"
                );
            }

            _transaction = await _context.Database.BeginTransactionAsync();
        }

        public async Task CommitTransactionAsync()
        {
            if (_transaction != null)
            {
                await _transaction.CommitAsync();
                await _transaction.DisposeAsync();
                _transaction = null;
            }
            else
            {
                throw new InvalidOperationException("No active transaction to commit.");
            }
        }

        // Catatan belajar: implementasi saat ini memanggil CommitAsync di bawah, sehingga belum melakukan rollback sesuai namanya.
        public async Task RollbackTransactionAsync()
        {
            if (_transaction != null)
            {
                await _transaction.CommitAsync();
                await _transaction.DisposeAsync();
                _transaction = null;
            }
        }
        public async Task<T?> GetAsync(Expression<Func<T, bool>> predicate)
        {
            return await _dbSet.AsNoTracking().FirstOrDefaultAsync(predicate);
        }

        // Menyediakan query yang dapat ditambah Where/Select; SQL dijalankan saat hasilnya diminta oleh service.
        public IQueryable<T> GetQueryable()
        {
            return _dbSet.AsQueryable   ();
        }
    }
}
