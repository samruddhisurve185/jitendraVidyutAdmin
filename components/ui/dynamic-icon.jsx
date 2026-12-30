'use client'

import * as LucideIcons from 'lucide-react'

/**
 * Get Lucide icon component by name (case-insensitive)
 */
const getLucideIcon = (iconName) => {
  if (!iconName) return null
  
  // Convert to PascalCase (e.g., "search" -> "Search", "user-plus" -> "UserPlus")
  const formatIconName = (name) => {
    return name
      .toLowerCase()
      .split(/[-_\s]/) // Split by hyphen, underscore, or space
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join('')
  }
  
  const formattedName = formatIconName(iconName)
  const IconComponent = LucideIcons[formattedName]
  
  return IconComponent || null
}

/**
 * Dynamic Icon Component for API icon names
 */
export const DynamicIcon = ({ 
  iconName, 
  size = 16, 
  className = "",
  showFallback = true 
}) => {
  const IconComponent = getLucideIcon(iconName)
  
  if (!IconComponent) {
    if (!showFallback) return null
    
    return (
      <div className={`flex items-center justify-center text-gray-400 ${className}`}>
        <div 
          className="flex items-center justify-center text-sm"
          style={{ width: size, height: size, fontSize: Math.max(16, size * 0.4) }}
        >
          -
        </div>
      </div>
    )
  }
  
  return <IconComponent size={size} className={className} />
}
