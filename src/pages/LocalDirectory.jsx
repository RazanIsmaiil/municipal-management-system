import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../api/axios";
import { Phone, ShieldAlert, Store } from "lucide-react";

function LocalDirectory() {
  const [directory, setDirectory] = useState([]);

  useEffect(() => {
    fetchDirectory();
  }, []);

  const fetchDirectory = async () => {
    try {
      const response = await api.get("/directory");
      setDirectory(response.data.directory);
    } catch (error) {
      console.error("Failed to fetch directory");
    }
  };

  return (
    <div className="min-h-screen bg-orange-50">
      <Navbar />

      <div className="max-w-6xl mx-auto p-6">

        <h1 className="text-4xl font-bold mb-8 text-center text-gray-800">
          Local Directory
        </h1>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {directory.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl shadow-md p-6 border border-orange-100 hover:shadow-xl transition"
            >

              <div className="flex items-center gap-3 mb-4">
                <div className="bg-orange-100 p-3 rounded-xl">
                  {item.category === "emergency" ? (
                    <ShieldAlert className="text-red-600" />
                  ) : (
                    <Store className="text-orange-600" />
                  )}
                </div>

                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    {item.name}
                  </h2>

                  <p className="text-sm text-gray-500">
                    {item.category}
                  </p>
                </div>
              </div>

              <p className="text-gray-600 mb-5">
                {item.description}
              </p>

              <a
                href={`tel:${item.phone}`}
                className="flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white py-3 rounded-xl transition"
              >
                <Phone size={18} />
                Call Now
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default LocalDirectory;