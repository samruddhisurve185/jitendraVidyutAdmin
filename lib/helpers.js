export const throttle = (func, limit) => {
  let lastFunc = null;
  let lastRan = null;

  return function (...args) {
    if (lastRan === null) {
      func.apply(this, args);
      lastRan = Date.now();
    } else {
      if (lastFunc !== null) {
        clearTimeout(lastFunc);
      }
      lastFunc = setTimeout(
        () => {
          if (Date.now() - lastRan >= limit) {
            func.apply(this, args);
            lastRan = Date.now();
          }
        },
        limit - (Date.now() - lastRan),
      );
    }
  };
};

export function debounce(func, wait) {
  let timeout = null;

  return function (...args) {
    if (timeout) {
      clearTimeout(timeout);
    }

    timeout = setTimeout(() => {
      func(...args);
    }, wait);
  };
}

export function createImageAlt(value = '', fallback = '') {
  const primary = typeof value === 'string' ? value.trim() : '';
  if (primary) return primary;
  return typeof fallback === 'string' ? fallback.trim() : '';
}

export function uid() {
  return (Date.now() + Math.floor(Math.random() * 1000)).toString();
}

export function getInitials(name, count) {
  if (!name || typeof name !== 'string') {
    return '';
  }

  const initials = name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0].toUpperCase());

  return count && count > 0
    ? initials.slice(0, count).join('')
    : initials.join('');
}

export function toAbsoluteUrl(pathname) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_PATH;

  if (baseUrl && baseUrl !== '/') {
    return process.env.NEXT_PUBLIC_BASE_PATH + pathname;
  } else {
    return pathname;
  }
}

export function timeAgo(date) {
  const now = new Date();
  const inputDate = typeof date === 'string' ? new Date(date) : date;
  const diff = Math.floor((now.getTime() - inputDate.getTime()) / 1000);

  if (diff < 60) return 'just now';
  if (diff < 3600)
    return `${Math.floor(diff / 60)} minute${Math.floor(diff / 60) > 1 ? 's' : ''} ago`;
  if (diff < 86400)
    return `${Math.floor(diff / 3600)} hour${Math.floor(diff / 3600) > 1 ? 's' : ''} ago`;
  if (diff < 604800)
    return `${Math.floor(diff / 86400)} day${Math.floor(diff / 86400) > 1 ? 's' : ''} ago`;
  if (diff < 2592000)
    return `${Math.floor(diff / 604800)} week${Math.floor(diff / 604800) > 1 ? 's' : ''} ago`;
  if (diff < 31536000)
    return `${Math.floor(diff / 2592000)} month${Math.floor(diff / 2592000) > 1 ? 's' : ''} ago`;

  return `${Math.floor(diff / 31536000)} year${Math.floor(diff / 31536000) > 1 ? 's' : ''} ago`;
}

export function formatDate(input) {
  const date = new Date(input);
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(input) {
  const date = new Date(input);
  return date.toLocaleString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hour12: true,
  });
}

export function transformApiDataToPermissions(apiData = {}) {
  const standardActions = [
    { verb: 'View', slug: 'view' },
    { verb: 'Add', slug: 'add' },
    { verb: 'Update', slug: 'update' },
    { verb: 'Delete', slug: 'delete' },
  ];

  return Object.entries(apiData).reduce((acc, [panelName, items]) => {
    console.log({ panelName, items });
    if (!acc[panelName]) {
      acc[panelName] = {};
    }

    Object.entries(items).forEach(([key, item]) => {
      const { displayTabName, slug: baseSlug } = item;

      acc[panelName][displayTabName] = standardActions.map(action => ({
        label: `${action.verb}`, // e.g., "View Role"
        value: `${action.slug}-${baseSlug}`,   // e.g., "view-user-role"
      }));
    });

    return acc;
  }, {});
};

export async function imageUrlToFile(imageUrl, filename) {
  try {
    const response = await fetch(imageUrl);

    if (!response.ok) {
      throw new Error(`Failed to fetch image from ${imageUrl}: ${response.statusText}`);
    }

    const blob = await response.blob();

    // Derive filename if not provided
    const defaultFilename = 'image.jpg';
    let finalFilename = filename;
    if (!finalFilename) {
      const urlParts = imageUrl.split('/');
      const lastPart = urlParts[urlParts.length - 1];
      // Try to extract filename and extension, otherwise use default
      const nameMatch = lastPart.match(/[^?#\/]+\.((jpeg|jpg|gif|png|webp|svg)(\?.*)?)$/i);
      finalFilename = nameMatch ? nameMatch[0].split('?')[0] : defaultFilename;
    }

    // Attempt to derive mime type, otherwise use blob.type
    const mimeType = blob.type || `image/${finalFilename.split('.').pop()}`;

    // Create a File object from the Blob
    // File(fileBits, fileName, options)
    const file = new File([blob], finalFilename, { type: mimeType, lastModified: Date.now() });

    console.log('Converted URL to File:', file);
    return file;

  } catch (error) {
    console.error('Error converting image URL to File:', error);
    return null;
  }
}