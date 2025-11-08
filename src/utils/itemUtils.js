/**
 * Validate item form data
 */
export const validateItemForm = (item) => {
  if (!item.name || !item.number) {
    return { valid: false, message: 'Please fill in name and number' };
  }
  return { valid: true };
};

/**
 * Create a new item
 */
export const createNewItem = (items, newItem) => {
  const newId = items.length > 0 ? Math.max(...items.map(i => i.id)) + 1 : 1;
  return [...items, { ...newItem, id: newId }];
};

/**
 * Update an existing item
 */
export const updateExistingItem = (items, itemId, updatedItem) => {
  return items.map(item => item.id === itemId ? { ...updatedItem, id: item.id } : item);
};

/**
 * Delete an item
 */
export const deleteItemById = (items, itemId) => {
  return items.filter(item => item.id !== itemId);
};

/**
 * Get empty item form
 */
export const getEmptyItemForm = () => ({
  name: '',
  number: '',
  type: 'machine',
  status: 'active',
  location: '',
  hourlyRate: 35000,
  pricePerLoad: 75000
});

/**
 * Filter items based on search criteria
 */
export const filterItems = (items, filters) => {
  return items.filter(item => {
    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesName = item.name.toLowerCase().includes(searchLower);
      const matchesNumber = item.number.toLowerCase().includes(searchLower);
      if (!matchesName && !matchesNumber) return false;
    }

    // Type filter
    if (filters.type !== 'all' && item.type !== filters.type) {
      return false;
    }

    // Status filter
    if (filters.status !== 'all' && item.status !== filters.status) {
      return false;
    }

    return true;
  });
};

/**
 * Get type color class for UI
 */
export const getTypeColor = (type) => {
  const colors = {
    machine: 'bg-blue-100 text-blue-800',
    employee: 'bg-green-100 text-green-800',
    tool: 'bg-yellow-100 text-yellow-800',
    tipper: 'bg-purple-100 text-purple-800'
  };
  return colors[type] || 'bg-gray-100 text-gray-800';
};

/**
 * Get status color class for UI
 */
export const getStatusColor = (status) => {
  const colors = {
    active: 'bg-green-100 text-green-800',
    inactive: 'bg-gray-100 text-gray-800',
    maintenance: 'bg-orange-100 text-orange-800'
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
};
