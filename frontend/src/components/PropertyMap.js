import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { useEffect } from "react";
import L from "leaflet";

// Custom component to update map center when it changes
const SetViewOnChange = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
};

// Custom icon for user location
const userLocationIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSI4IiBmaWxsPSIjNDI4NWY0IiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjMiLz48L3N2Zz4=',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  popupAnchor: [0, -12]
});

const PropertyMap = ({ center, userLocation, properties }) => {
  return (
    <div className="map-shell">
      <MapContainer center={center} zoom={13} scrollWheelZoom={false}>
        <SetViewOnChange center={center} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {userLocation && (
          <Marker position={userLocation} icon={userLocationIcon}>
            <Popup>
              <strong>Your Location</strong>
            </Popup>
          </Marker>
        )}
        {properties
          .map((property) => {
            const lat = property.location?.latitude ?? property.geo?.coordinates?.[1];
            const lng = property.location?.longitude ?? property.geo?.coordinates?.[0];
            if (lat === undefined || lng === undefined) {
              return null;
            }
            return {
              id: property._id,
              title: property.title,
              address: property.address,
              position: [lat, lng]
            };
          })
          .filter(Boolean)
          .map((marker) => (
            <Marker key={marker.id} position={marker.position}>
              <Popup>
                <strong>{marker.title}</strong>
                <div>{marker.address}</div>
              </Popup>
            </Marker>
          ))}
      </MapContainer>
    </div>
  );
};

export default PropertyMap;
