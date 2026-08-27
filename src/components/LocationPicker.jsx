import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";

function ClickHandler({ onSelect }) {
  useMapEvents({
    click(e) {
      onSelect(e.latlng.lat, e.latlng.lng);
    },
  });

  return null;
}

function LocationPicker({ latitude, longitude, onSelect }) {
  const position = latitude && longitude
    ? [Number(latitude), Number(longitude)]
    : [34.3953, 36.0503];
  return (
    <div className="mb-4">
      <div className="h-72 rounded-xl overflow-hidden border border-gray-200">
        <MapContainer center={position} zoom={13} className="h-full w-full">
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <ClickHandler onSelect={onSelect} />

          {latitude && longitude && (
            <Marker position={[Number(latitude), Number(longitude)]} />
          )}
        </MapContainer>
      </div>

      <p className="text-sm text-gray-500 mt-2">
        Click on the map to select the complaint location.
      </p>
    </div>
  );
}

export default LocationPicker;