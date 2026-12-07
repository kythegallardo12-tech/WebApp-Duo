import { useState } from 'react';
import { Package } from 'lucide-react';

/** Fills a positioned box with the product photo, or an icon if there is none or it fails to load. */
export const ProductPhoto = ({ product, iconSize = 28 }) => {
  const [failedSrc, setFailedSrc] = useState(null);
  if (product.image && failedSrc !== product.image) {
    return <img src={product.image} alt="" loading="lazy" onError={() => setFailedSrc(product.image)} className="absolute inset-0 h-full w-full object-cover" />;
  }
  return <Package size={iconSize} strokeWidth={1.5} aria-hidden="true" />;
};

const sizes = { sm: ['size-9', 18], md: ['size-11', 20], lg: ['size-12', 22] };

/** Small square photo for rows. Decorative: the product name is always next to it. */
export const ProductThumb = ({ product, size = 'md' }) => {
  const [box, icon] = sizes[size];
  return (
    <span className={`thumb ${box}`} aria-hidden="true">
      <ProductPhoto product={product || {}} iconSize={icon} />
    </span>
  );
};
