import { MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";

function WhatsAppFloatingButton() {
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowTooltip(true);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">

      {showTooltip && (
        <div className="mb-3 bg-white shadow-lg rounded-xl px-4 py-2 text-sm text-gray-700 animate-bounce">
          كيف بقدر ساعدك اليوم؟
        </div>
      )}

      <a
        href="https://wa.me/971589039865"
        target="_blank"
        rel="noopener noreferrer"
        className="w-16 h-16 rounded-full bg-green-500 hover:bg-green-600 shadow-2xl flex items-center justify-center transition duration-300"
      >
        <MessageCircle size={32} className="text-white" />
      </a>
    </div>
  );
}

export default WhatsAppFloatingButton;