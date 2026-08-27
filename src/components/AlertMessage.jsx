function AlertMessage({ type = "info", message }) {
  if (!message) return null;

  const styles = {
    success: "bg-green-50 border-green-200 text-green-700",
    error: "bg-red-50 border-red-200 text-red-700",
    info: "bg-blue-50 border-blue-200 text-blue-700",
    warning: "bg-yellow-50 border-yellow-200 text-yellow-700",
  };

  return (
    <div className={`border rounded-lg p-3 mb-4 ${styles[type] || styles.info}`}>
      {message}
    </div>
  );
}

export default AlertMessage;