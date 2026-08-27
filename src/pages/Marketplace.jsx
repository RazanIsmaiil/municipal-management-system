import { useEffect, useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";

function Marketplace() {
  const [items, setItems] = useState([]);

  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    price: "",
    category: "home",
    item_condition: "new",
    description: "",
    phone_number: "",
    latitude: "",
    longitude: ""
  });

  const [image, setImage] = useState(null);

  const fetchItems = async () => {
    try {
      const response = await api.get("/marketplace");

      setItems(response.data.items);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePublish = async (e) => {
    e.preventDefault();

    try {
      const data = new FormData();

      Object.keys(formData).forEach((key) => {
        data.append(key, formData[key]);
      });

      if (image) {
        data.append("image", image);
      }

      await api.post("/marketplace/create", data);

      alert("Item published successfully");

      setShowForm(false);

      fetchItems();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="min-h-screen bg-orange-50">
      <Navbar />

      <div className="max-w-7xl mx-auto p-6">

        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">
            Marketplace
          </h1>

          <button
            onClick={() => setShowForm(true)}
            className="bg-orange-600 text-white px-5 py-2 rounded-lg"
          >
            Sell Item
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={handlePublish}
            className="bg-white rounded-2xl shadow p-6 mb-8 grid gap-4"
          >
            <input
              type="text"
              name="title"
              placeholder="Product Title"
              className="border p-3 rounded"
              onChange={handleChange}
            />

            <input
              type="number"
              name="price"
              placeholder="Price"
              className="border p-3 rounded"
              onChange={handleChange}
            />

            <select
              name="category"
              className="border p-3 rounded"
              onChange={handleChange}
            >
              <option value="home">Home</option>
              <option value="products">Products</option>
              <option value="accessory">Accessory</option>
              <option value="electronics">Electronics</option>
            </select>

            <select
              name="item_condition"
              className="border p-3 rounded"
              onChange={handleChange}
            >
              <option value="new">New</option>
              <option value="used_like_new">
                Used Like New
              </option>

              <option value="used_good">
                Used Good
              </option>

              <option value="used_fair">
                Used Fair
              </option>
            </select>

            <textarea
              name="description"
              placeholder="Description"
              className="border p-3 rounded"
              rows="4"
              onChange={handleChange}
            />

            <input
              type="text"
              name="phone_number"
              placeholder="Phone Number"
              className="border p-3 rounded"
              onChange={handleChange}
            />

            <input
              type="file"
              className="border p-3 rounded"
              onChange={(e) =>
                setImage(e.target.files[0])
              }
            />

            <button
              type="button"
              onClick={() => {
                navigator.geolocation.getCurrentPosition(
                  (position) => {
                    setFormData((prev) => ({
                      ...prev,
                      latitude:
                        position.coords.latitude,

                      longitude:
                        position.coords.longitude
                    }));
                  }
                );
              }}
              className="bg-blue-600 text-white py-3 rounded"
            >
              Use My Location
            </button>

            <button
              type="submit"
              className="bg-orange-600 text-white py-3 rounded-lg"
            >
              Publish
            </button>
          </form>
        )}

        <div className="grid md:grid-cols-3 gap-6">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl shadow overflow-hidden"
            >
              {item.image && (
                <img
                  src={`http://localhost:5000${item.image}`}
                  alt={item.title}
                  className="w-full h-56 object-cover"
                />
              )}

              <div className="p-5">
                <h2 className="text-xl font-bold mb-2">
                  {item.title}
                </h2>

                <p className="text-orange-600 font-bold text-lg mb-2">
                  ${item.price}
                </p>

                <p className="text-sm text-gray-500 mb-2">
                  {item.category}
                </p>

                <p className="text-sm text-gray-500 mb-2">
                  {item.item_condition}
                </p>

                <p className="text-gray-700 mb-4">
                  {item.description}
                </p>

                <a
                  href={`tel:${item.phone_number}`}
                  className="block bg-green-600 text-white text-center py-2 rounded-lg"
                >
                  Call Seller
                </a>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

export default Marketplace;