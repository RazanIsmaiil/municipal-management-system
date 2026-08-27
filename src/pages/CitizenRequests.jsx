import Navbar from "../components/Navbar";
import { Download } from "lucide-react";

const requests = [
  {
    title: "اعتراض على الرسوم البلدية",
    file: "/forms/municipal-fees.pdf",
    size: "92 KB",
  },
  {
    title: "إعلام عن إشغال أو تعديل بالشاغلين",
    file: "/forms/work-permit.pdf",
    size: "94 KB",
  },
  {
    title: "إفادة انجاز بناء مخالف",
    file: "/forms/illegal-construction.pdf",
    size: "80 KB",
  },
  {
    title: "إفادة إشغال",
    file: "/forms/reopen-shop.pdf",
    size: "99 KB",
  },
];

function CitizenRequests() {
  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="max-w-5xl mx-auto py-10 px-4">
        
        <h1 className="text-4xl font-bold text-center mb-4">
          طلبات المواطن
        </h1>

        <p className="text-center text-gray-500 mb-10">
            هنا يمكنك تحميل النماذج الرسمية لتقديم طلباتك إلى البلدية,تواصل عبر الواتساب للاستلام.
        </p>

        <div className="space-y-5">
          {requests.map((item, index) => (
            <div
              key={index}
              className="bg-white border border-gray-300 rounded-lg p-4 flex items-center justify-between shadow-sm hover:shadow-md transition"
            >
              
              {/* Download Button */}
              <a
                href={item.file}
                download
                className="bg-yellow-500 hover:bg-yellow-600 text-white px-5 py-4 rounded flex items-center gap-3 min-w-[140px] justify-center transition"
              >
                <Download size={20} />
                <span className="font-semibold">{item.size}</span>
              </a>

              {/* Title */}
              <h2 className="text-lg font-medium text-right">
                {item.title}
              </h2>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default CitizenRequests;