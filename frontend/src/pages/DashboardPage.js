import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { deleteProperty, fetchProperties } from "../services/api";
import PropertyCard from "../components/PropertyCard";

const DashboardPage = () => {
  const { token, user } = useAuth();
  const [listings, setListings] = useState([]);
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!user) {
      return;
    }

    fetchProperties({ sellerId: user.id })
      .then((data) => setListings(data))
      .catch(() => setListings([]));
  }, [user]);

  const handleDelete = async (id) => {
    setStatus("");
    try {
      await deleteProperty(id, token);
      setListings((prev) => prev.filter((property) => property._id !== id));
    } catch (err) {
      setStatus(err.message || "Failed to delete listing.");
    }
  };

  if (!user) {
    return (
      <section className="page narrow">
        <h1>Seller Access</h1>
        <p className="muted">Log in to manage listings and upload new properties.</p>
      </section>
    );
  }

  if (user.role !== "seller") {
    return (
      <section className="page narrow">
        <h1>Seller Dashboard</h1>
        <p className="muted">Only sellers can create and manage listings.</p>
      </section>
    );
  }

  return (
    <section className="page">
      <div className="list-panel">
        <div className="list-header">
          <div>
            <h1>Seller Dashboard</h1>
            <p className="muted">Manage listings and create new properties.</p>
          </div>
          <Link to="/properties/new" className="primary-button">
            Add New Property
          </Link>
        </div>
        {status && <div className="status-banner">{status}</div>}
        <div className="property-grid">
          {listings.map((property) => (
            <PropertyCard
              key={property._id}
              property={property}
              to={`/properties/${property._id}`}
              actions={
                <button
                  type="button"
                  className="danger-button"
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    handleDelete(property._id);
                  }}
                >
                  Delete
                </button>
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default DashboardPage;
