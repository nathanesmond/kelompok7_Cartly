using System.Linq.Expressions;

namespace Cartly_BE.Repositories
{
    public interface IRepository<T> where T : class
    {
        Task<List<T>> GetAllAsync();

        Task<T?> GetByIdAsync(long id);

        Task<bool> AnyAsync(
            Expression<Func<T, bool>> predicate);

        Task<List<T>> GetAllByConditionAsync(
            Expression<Func<T, bool>> predicate);

        Task AddAsync(T entity);

        void Update(T entity);

        void Delete(T entity);

        Task<int> SaveChangesAsync();

        Task BeginTransactionAsync();
        Task CommitTransactionAsync();
        Task RollbackTransactionAsync();


        Task<T?> GetAsync(Expression<Func<T, bool>> predicate);
        IQueryable<T> GetQueryable();

    }
}
