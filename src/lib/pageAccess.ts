// Page access control configuration
// This defines which pages require specific permissions

export const PAGE_ACCESS = {
  '/dashboard': {
    requiresAuth: true,
    requiredPermission: '/dashboard',
    label: 'Dashboard'
  },
  '/members': {
    requiresAuth: true,
    requiredPermission: '/members',
    label: 'Members'
  },
  '/subscriptions': {
    requiresAuth: true,
    requiredPermission: '/subscriptions',
    label: 'Subscriptions'
  },
  '/plans': {
    requiresAuth: true,
    requiredPermission: '/plans',
    label: 'Plans'
  },
  '/staff': {
    requiresAuth: true,
    requiredPermission: '/staff',
    label: 'Staff'
  },
  '/outlets': {
    requiresAuth: true,
    requiredPermission: '/outlets',
    label: 'Outlets'
  },
  '/pos': {
    requiresAuth: true,
    requiredPermission: '/pos',
    label: 'POS & Sales'
  },
  '/finance': {
    requiresAuth: true,
    requiredPermission: '/finance',
    label: 'Finance'
  },
  '/billing': {
    requiresAuth: true,
    requiredPermission: '/billing',
    label: 'Billing'
  },
  '/lockers': {
    requiresAuth: true,
    requiredPermission: '/lockers',
    label: 'Lockers'
  },
  '/settings': {
    requiresAuth: true,
    requiredPermission: '/settings',
    label: 'Settings'
  }
} as const

export type PagePath = keyof typeof PAGE_ACCESS

// Helper function to check if user has access to a page
export function hasPageAccess(pagePath: string, userPermissions?: string[]): boolean {
  const pageConfig = PAGE_ACCESS[pagePath as PagePath]
  
  if (!pageConfig) {
    // If page is not in config, allow access by default
    return true
  }
  
  // If permissions is undefined (not a staff member), allow all access (owner/admin)
  if (userPermissions === undefined) {
    return true
  }
  
  // If permissions is an empty array or has values, check if user has the required permission
  return userPermissions.includes(pageConfig.requiredPermission)
}

// Get all accessible pages for a user
export function getAccessiblePages(userPermissions?: string[]): string[] {
  if (userPermissions === undefined) {
    return Object.keys(PAGE_ACCESS)
  }
  
  return Object.keys(PAGE_ACCESS).filter(page => 
    hasPageAccess(page, userPermissions)
  )
}
