/**
 * Extracts standard pagination options from the request query.
 * @param {Object} query - Express req.query
 * @param {number} defaultLimit - Default number of items per page
 * @returns {Object} { page, limit, skip, sortBy, sortOrder }
 */
const getPaginationOptions = (query, defaultLimit = 10) => {
  const page = parseInt(query.page, 10) || 1;
  const limit = parseInt(query.limit, 10) || defaultLimit;
  const skip = (page - 1) * limit;
  const sortBy = query.sortBy || 'createdAt';
  const sortOrder = query.sortOrder === 'asc' ? 1 : -1;

  // Enforce max limit to prevent huge queries
  const maxLimit = 100;
  const finalLimit = limit > maxLimit ? maxLimit : limit;

  return { page, limit: finalLimit, skip, sortBy, sortOrder };
};

/**
 * Formats a paginated response.
 */
const formatPaginatedResponse = (data, totalCount, page, limit) => {
  return {
    items: data,
    pagination: {
      totalItems: totalCount,
      currentPage: page,
      totalPages: Math.ceil(totalCount / limit),
      pageSize: limit
    }
  };
};

module.exports = {
  getPaginationOptions,
  formatPaginatedResponse
};
