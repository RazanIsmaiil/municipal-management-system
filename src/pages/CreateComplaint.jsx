import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import AlertMessage from "../components/AlertMessage";
import PageHeader from "../components/PageHeader";

function LocationClickHandler({ onSelect }) {
  useMapEvents({
    click(e) {
      onSelect(e.latlng.lat, e.latlng.lng);
    },
  });

  return null;
}

function CreateComplaint() {
  const [formData, setFormData] = useState({
    category_id: "",
    title: "",
    description: "",
    neighborhood: "",
    street: "",
    landmark: "",
    detailed_address: "",
    latitude: "",
    longitude: "",
  });

  const [categories, setCategories] = useState([]);
  const [image, setImage] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const fetchCategories = async () => {
    try {
      setCategoriesLoading(true);
      const response = await api.get("/complaints/categories/all");
      setCategories(response.data.categories || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch categories");
    } finally {
      setCategoriesLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const selectedCategory = categories.find(
    (c) => c.category_id == formData.category_id
  );

  const mapPosition =
    formData.latitude && formData.longitude
      ? [Number(formData.latitude), Number(formData.longitude)]
      : [34.3953, 36.0503];

  const handleLocationSelect = (lat, lng) => {
    setFormData((prev) => ({
      ...prev,
      latitude: lat,
      longitude: lng,
    }));
  };

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const validateImage = (file) => {
    const allowedTypes = ["image/png", "image/jpeg", "image/jpg"];
    const maxSize = 10 * 1024 * 1024;

    if (!allowedTypes.includes(file.type)) {
      setError("Only PNG and JPG images are allowed.");
      return false;
    }

    if (file.size > maxSize) {
      setError("Image size must be less than 10MB.");
      return false;
    }

    setError("");
    return true;
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (validateImage(file)) {
      setImage(file);
    }
  };

  const handleDropImage = (e) => {
    e.preventDefault();

    const droppedFile = e.dataTransfer.files?.[0];
    if (!droppedFile) return;

    if (validateImage(droppedFile)) {
      setImage(droppedFile);
    }
  };

  const resetForm = () => {
    setFormData({
      category_id: "",
      title: "",
      description: "",
      neighborhood: "",
      street: "",
      landmark: "",
      detailed_address: "",
      latitude: "",
      longitude: "",
    });
    setImage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const res = await api.post("/complaints/create", formData);
      const complaintId = res.data.complaint_id;

      if (image) {
        const imageData = new FormData();
        imageData.append("image", image);

        await api.post(`/complaints/${complaintId}/upload-image`, imageData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
      }

      setMessage("Complaint submitted successfully!");
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || "Error submitting complaint");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-orange-50 ">
      <Navbar />

      <div className="max-w-4xl mx-auto p-6">
        <PageHeader
          title="Create Complaint"
          subtitle="Fill in the complaint details and optionally upload an image."
        />

        <form
          onSubmit={handleSubmit}
          className="bg-white p-8 rounded-2xl shadow-md"
        >
          <AlertMessage type="error" message={error} />
          <AlertMessage type="success" message={message} />

          <div className="flex items-center gap-2 mb-4 mt-2">
            <span className="text-xl">📄</span>
            <h2 className="text-lg font-semibold text-gray-800">
              General Information
            </h2>
          </div>

          <hr className="mb-6 border-gray-200" />

          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category
          </label>
          <select
            name="category_id"
            className="w-full border border-gray-200 p-3 mb-4 rounded-lg"
            value={formData.category_id}
            onChange={handleChange}
            disabled={categoriesLoading}
          >
            <option value="">
              {categoriesLoading ? "Loading categories..." : "Select category"}
            </option>
            {categories.map((category) => (
              <option key={category.category_id} value={category.category_id}>
                {category.category_name}
              </option>
            ))}
          </select>

          {selectedCategory && (
            <div className="mb-4 text-sm text-gray-500 bg-gray-50 p-3 rounded-lg">
              {selectedCategory.description}
            </div>
          )}

          <label className="block text-sm font-medium text-gray-700 mb-2">
            Title
          </label>
          <input
            type="text"
            name="title"
            placeholder="Enter complaint title"
            className="w-full border border-gray-200 p-3 mb-4 rounded-lg"
            value={formData.title}
            onChange={handleChange}
          />

          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            name="description"
            placeholder="Describe the issue"
            className="w-full border border-gray-200 p-3 mb-6 rounded-lg min-h-[120px]"
            value={formData.description}
            onChange={handleChange}
          />

          <div className="flex items-center gap-2 mb-4 mt-4">
            <span className="text-xl">📍</span>
            <h2 className="text-lg font-semibold text-gray-800">
              Location Details
            </h2>
          </div>

          <hr className="mb-6 border-gray-200" />

          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <input
              type="text"
              name="neighborhood"
              placeholder="Neighborhood"
              className="border border-gray-200 p-3 rounded-lg"
              value={formData.neighborhood}
              onChange={handleChange}
            />

            <input
              type="text"
              name="street"
              placeholder="Street"
              className="border border-gray-200 p-3 rounded-lg"
              value={formData.street}
              onChange={handleChange}
            />

            <input
              type="text"
              name="landmark"
              placeholder="Landmark"
              className="border border-gray-200 p-3 rounded-lg"
              value={formData.landmark}
              onChange={handleChange}
            />

            <input
              type="text"
              name="detailed_address"
              placeholder="Detailed Address"
              className="border border-gray-200 p-3 rounded-lg"
              value={formData.detailed_address}
              onChange={handleChange}
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Location on Map
            </label>

            <div className="h-72 rounded-2xl overflow-hidden border border-gray-200">
              <MapContainer
                center={mapPosition}
                zoom={13}
                className="h-full w-full"
              >
                <TileLayer
                  attribution='&copy; OpenStreetMap contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <LocationClickHandler onSelect={handleLocationSelect} />

                {formData.latitude && formData.longitude && (
                  <Marker
                    position={[
                      Number(formData.latitude),
                      Number(formData.longitude),
                    ]}
                  />
                )}
              </MapContainer>
            </div>

            <p className="text-sm text-gray-500 mt-2">
              Click on the map to select the exact complaint location.
            </p>

            {formData.latitude && formData.longitude && (
              <div className="mt-3 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                Selected location: {Number(formData.latitude).toFixed(6)},{" "}
                {Number(formData.longitude).toFixed(6)}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 mb-4">
            <span className="text-xl">📷</span>
            <h2 className="text-lg font-semibold text-gray-800">
              Evidence & Photos
            </h2>
          </div>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDropImage}
            className="mb-6"
          >
            <label
              htmlFor="complaint-image"
              className="border-2 border-dashed border-orange-200 bg-orange-50/40 rounded-2xl p-10 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-orange-50 transition min-h-[220px]"
            >
              <div className="w-14 h-14 rounded-full bg-orange-100 text-orange-500 flex items-center justify-center text-2xl mb-4">
                ⬆
              </div>

              <h3 className="text-2xl font-medium text-gray-800 mb-2">
                Click or drag image to upload
              </h3>

              <p className="text-gray-500 text-sm">
                PNG, JPG, JPEG up to 10MB
              </p>

              {image && (
                <div className="mt-5 bg-white border border-orange-200 rounded-xl px-4 py-3 text-sm text-gray-700 shadow-sm">
                  Selected file:{" "}
                  <span className="font-medium">{image.name}</span>
                </div>
              )}
            </label>

            <input
              id="complaint-image"
              type="file"
              accept="image/png,image/jpg,image/jpeg,image/*"
              className="hidden"
              onChange={handleImageChange}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-orange-600 hover:bg-orange-700 text-white p-3 rounded-lg transition disabled:opacity-70"
            disabled={loading}
          >
            {loading ? "Submitting..." : "Submit Complaint"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateComplaint;