import { useEffect, useMemo, useState } from "react";
import Filters from "../components/Filters";
import PropertyCard from "../components/PropertyCard";
import PropertyMap from "../components/PropertyMap";
import { fetchProperties } from "../services/api";

const fallbackCenter = { lat: 40.7128, lng: -74.006 };
const defaultFilters = {
  search: "",
  type: null,
  minPrice: "0",
  maxPrice: "10000000"
};

const LandingPage = () => {
  const [draftFilters, setDraftFilters] = useState(defaultFilters);
  const [appliedFilters, setAppliedFilters] = useState(defaultFilters);
  const [center, setCenter] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [properties, setProperties] = useState([]);
  const [status, setStatus] = useState("loading");
  const [locationStatus, setLocationStatus] = useState("detecting");

  useEffect(() => {
    if (!navigator.geolocation) {
      setCenter(fallbackCenter);
      setLocationStatus("fallback");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = { lat: position.coords.latitude, lng: position.coords.longitude };
        setCenter(location);
        setUserLocation(location);
        setLocationStatus("found");
      },
      () => {
        setCenter(fallbackCenter);
        setLocationStatus("fallback");
      }
    );
  }, []);

  const queryParams = useMemo(() => {
    const params = {};

    if (appliedFilters.search?.trim()) {
      params.search = appliedFilters.search.trim();
    }

    if (appliedFilters.type) {
      params.type = appliedFilters.type;
    }

    if (appliedFilters.minPrice !== null && appliedFilters.minPrice !== "") {
      params.minPrice = appliedFilters.minPrice;
    }

    if (appliedFilters.maxPrice !== null && appliedFilters.maxPrice !== "") {
      params.maxPrice = appliedFilters.maxPrice;
    }

    return params;
  }, [appliedFilters]);

  useEffect(() => {
    let isActive = true;
    setStatus("loading");

    fetchProperties(queryParams)
      .then((data) => {
        if (isActive) {
          setProperties(data);
          setStatus("done");
        }
      })
      .catch(() => {
        if (isActive) {
          setStatus("error");
        }
      });

    return () => {
      isActive = false;
    };
  }, [queryParams]);

  const handleFilterChange = (key, value) => {
    setDraftFilters((prev) => {
      const next = { ...prev, [key]: value };
      const min = Number(next.minPrice);
      const max = Number(next.maxPrice);
      if (min > max) {
        if (key === "minPrice") {
          next.maxPrice = String(min);
        } else if (key === "maxPrice") {
          next.minPrice = String(max);
        }
      }
      return next;
    });
  };

  const handleApplyFilters = () => {
    setAppliedFilters(draftFilters);
  };

  const handleClearFilters = () => {
    setDraftFilters(defaultFilters);
    setAppliedFilters(defaultFilters);
  };

  return (
    <section className="page">
      <div className="hero">
        <div>
          <p className="eyebrow">Nearby properties, curated live</p>
          <h1>Discover listings that match your exact moment.</h1>
          <p className="muted">
            EstateRelay connects sellers to active buyers and tenants with a live map, smart
            filtering, and real-time proximity search.
          </p>
        </div>
        <div className="hero-card">
          <div className="hero-stat">
            <span>Map-first search</span>
            <strong>Live proximity</strong>
          </div>
          <div className="hero-stat">
            <span>Seller insights</span>
            <strong>Private dashboards</strong>
          </div>
          <div className="hero-stat">
            <span>Listing velocity</span>
            <strong>Media-rich cards</strong>
          </div>
        </div>
      </div>

      <Filters
        filters={draftFilters}
        onChange={handleFilterChange}
        onApply={handleApplyFilters}
        onClear={handleClearFilters}
      />

      <div className="layout">
        <div>
          {!center ? (
            <div className="map-shell" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0f0f0' }}>
              <p className="muted">Detecting your location...</p>
            </div>
          ) : (
            <PropertyMap 
              center={[center.lat, center.lng]} 
              userLocation={userLocation ? [userLocation.lat, userLocation.lng] : null}
              properties={properties} 
            />
          )}
        </div>
        <div className="list-panel">
          <div className="list-header">
            <h2>Listings near you</h2>
            <span className="muted">{properties.length} results</span>
          </div>
          {status === "loading" && <div className="card">Loading listings...</div>}
          {status === "error" && (
            <div className="card">We could not load listings right now.</div>
          )}
          {status === "done" && properties.length === 0 && (
            <div className="card">No listings match these filters.</div>
          )}
          <div className="property-grid">
            {properties.map((property) => (
              <PropertyCard
                key={property._id}
                property={property}
                to={`/properties/${property._id}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default LandingPage;
