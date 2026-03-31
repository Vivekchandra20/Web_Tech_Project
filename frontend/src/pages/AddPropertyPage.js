import { useMemo, useState } from "react";
import { MapContainer, Marker, TileLayer } from "react-leaflet";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { createProperty, geocodeAddress } from "../services/api";

const fallbackCenter = { lat: 40.7128, lng: -74.006 };

const AddPropertyPage = () => {
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const [formState, setFormState] = useState({
    title: "",
    description: "",
    price: "",
    area: "",
    propertyType: "",
    type: "rent",
    address: "",
    location: null,
    images: []
  });
  const [status, setStatus] = useState("");
  const [isGeocoding, setIsGeocoding] = useState(false);

  const mapCenter = useMemo(() => formState.location || fallbackCenter, [formState.location]);

  const handleChange = (key, value) => {
    setFormState((prev) => ({ ...prev, [key]: value }));
  };

  const handleGeocodeAddress = async () => {
    if (!formState.address) {
      setStatus("Please enter an address first.");
      return;
    }

    setIsGeocoding(true);
    setStatus("Converting address to coordinates...");

    try {
      const coords = await geocodeAddress(formState.address);
      handleChange("location", coords);
      setStatus("Location found successfully!");
      setTimeout(() => setStatus(""), 2000);
    } catch (err) {
      setStatus(err.message || "Failed to find location. Please check the address.");
    } finally {
      setIsGeocoding(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus("");

    if (!formState.location) {
      setStatus("Please select a location on the map.");
      return;
    }

    const formData = new FormData();
    Object.entries(formState).forEach(([key, value]) => {
      if (key === "location" && value) {
        formData.append("lat", value.lat);
        formData.append("lng", value.lng);
        return;
      }

      if (key === "images") {
        Array.from(value).forEach((file) => formData.append("images", file));
        return;
      }

      formData.append(key, value);
    });

    try {
      await createProperty(formData, token);
      navigate("/dashboard");
    } catch (err) {
      setStatus(err.message || "Failed to create listing.");
    }
  };

  if (!user) {
    return (
      <section className="page narrow">
        <h1>Add Property</h1>
        <p className="muted">Log in as a seller to add new listings.</p>
      </section>
    );
  }

  if (user.role !== "seller") {
    return (
      <section className="page narrow">
        <h1>Add Property</h1>
        <p className="muted">Only sellers can create listings.</p>
      </section>
    );
  }

  return (
    <section className="page narrow">
      <h1>Add a Property</h1>
      <form className="card form" onSubmit={handleSubmit}>
        <label htmlFor="title">Title</label>
        <input
          id="title"
          value={formState.title}
          onChange={(event) => handleChange("title", event.target.value)}
          required
        />
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          rows="4"
          value={formState.description}
          onChange={(event) => handleChange("description", event.target.value)}
          required
        />
        <div className="form-row">
          <div>
            <label htmlFor="price">Price</label>
            <input
              id="price"
              type="number"
              value={formState.price}
              onChange={(event) => handleChange("price", event.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="area">Area (sqft)</label>
            <input
              id="area"
              type="number"
              value={formState.area}
              onChange={(event) => handleChange("area", event.target.value)}
              required
            />
          </div>
        </div>
        <div className="form-row">
          <div>
            <label htmlFor="propertyType">Property Type</label>
            <input
              id="propertyType"
              value={formState.propertyType}
              onChange={(event) => handleChange("propertyType", event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="type">Type</label>
            <select
              id="type"
              value={formState.type}
              onChange={(event) => handleChange("type", event.target.value)}
            >
              <option value="rent">Rent</option>
              <option value="sale">Sale</option>
            </select>
          </div>
        </div>
        <label htmlFor="address">Address</label>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input
            id="address"
            style={{ flex: 1 }}
            value={formState.address}
            onChange={(event) => handleChange("address", event.target.value)}
            required
          />
          <button
            type="button"
            className="primary-button"
            onClick={handleGeocodeAddress}
            disabled={isGeocoding || !formState.address}
          >
            {isGeocoding ? "Finding..." : "Find Location"}
          </button>
        </div>
        <label htmlFor="images">Images</label>
        <input
          id="images"
          type="file"
          multiple
          accept="image/*"
          onChange={(event) => handleChange("images", event.target.files)}
        />
        {formState.location && (
          <div className="map-picker">
            <MapContainer center={[formState.location.lat, formState.location.lng]} zoom={13}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker position={[formState.location.lat, formState.location.lng]} />
            </MapContainer>
            <div className="muted" style={{ marginTop: '10px' }}>
              Location: {formState.location.lat.toFixed(4)}, {formState.location.lng.toFixed(4)}
            </div>
          </div>
        )}
        {status && <div className="status-banner">{status}</div>}
        <button type="submit" className="primary-button">Submit Listing</button>
      </form>
    </section>
  );
};

export default AddPropertyPage;
