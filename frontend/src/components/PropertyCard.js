import { useState } from "react";
import { Link } from "react-router-dom";
import { getImageUrl } from "../services/api";

const formatPrice = (value) => new Intl.NumberFormat("en-IN").format(value);

const PropertyCard = ({ property, actions, to }) => {
  const image = property.images?.[0];
  const imageUrl = getImageUrl(image);
  const [hasImageError, setHasImageError] = useState(false);
  const listingType = property.type || property.listingType;

  const content = (
    <article className="property-card">
      <div className="property-media">
        {imageUrl && !hasImageError ? (
          <img
            src={imageUrl}
            alt={property.title}
            loading="lazy"
            onError={() => setHasImageError(true)}
          />
        ) : (
          <div className="property-placeholder">No image</div>
        )}
      </div>
      <div className="property-body">
        <div className="property-meta">
          <span className="pill">{listingType}</span>
          {property.propertyType && <span className="pill">{property.propertyType}</span>}
        </div>
        <h3>{property.title}</h3>
        <p>{property.description}</p>
        <div className="property-footer">
          <div>
            <div className="price">₹{formatPrice(property.price)}</div>
            <div className="muted">{property.area} sqft</div>
          </div>
          <div className="muted">{property.address}</div>
        </div>
        {actions && <div className="property-actions">{actions}</div>}
      </div>
    </article>
  );

  if (!to) {
    return content;
  }

  return (
    <Link className="card-link" to={to}>
      {content}
    </Link>
  );
};

export default PropertyCard;
