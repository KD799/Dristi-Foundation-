import { useEffect, useState } from "react";
import { ORG } from "../../config/orgInfo";
import {
  deleteAmbulanceRequest,
  getAllAmbulanceRequests,
  getAmbulanceStatus,
  updateAmbulanceRequestStatus,
  updateAmbulanceStatus,
} from "../../services/ambulanceService";
import Loader from "../../components/Loader";

const statusStyles = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-blue-100 text-blue-800",
  dispatched: "bg-indigo-100 text-indigo-800",
  completed: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-gray-200 text-gray-700",
};

const urgencyStyles = {
  critical: "bg-red-600 text-white",
  urgent: "bg-amber-500 text-white",
  normal: "bg-slate-200 text-slate-700",
};

export default function ManageAmbulance() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const [vehicleForm, setVehicleForm] = useState({
    is_available: true,
    vehicle_no: "",
    driver_name: "",
    driver_phone: ORG.ambulanceHotline || ORG.phone,
    status_note: "Ready for dispatch across Kumarghat & nearby areas.",
  });

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [statusData, reqData] = await Promise.all([
        getAmbulanceStatus(),
        getAllAmbulanceRequests(),
      ]);
      if (statusData) {
        setVehicleForm({
          is_available: statusData.is_available,
          vehicle_no: statusData.vehicle_no || "",
          driver_name: statusData.driver_name || "",
          driver_phone: statusData.driver_phone || ORG.ambulanceHotline || ORG.phone,
          status_note: statusData.status_note || "",
        });
      }
      setRequests(reqData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveVehicle = async (e) => {
    e.preventDefault();
    setSavingStatus(true);
    setStatusMessage("");
    setError("");
    try {
      await updateAmbulanceStatus(vehicleForm);
      setStatusMessage("Ambulance status updated successfully.");
    } catch (err) {
      setError(`Failed to update ambulance status: ${err.message}`);
    } finally {
      setSavingStatus(false);
    }
  };

  const handleRequestStatus = async (id, nextStatus) => {
    setUpdatingId(id);
    setError("");
    try {
      await updateAmbulanceRequestStatus(id, nextStatus);
      setRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: nextStatus } : r)),
      );
    } catch (err) {
      setError(`Failed to update request: ${err.message}`);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this ambulance request record?")) return;
    try {
      await deleteAmbulanceRequest(id);
      setRequests((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      setError(`Failed to delete request: ${err.message}`);
    }
  };

  const filtered =
    filter === "all" ? requests : requests.filter((r) => r.status === filter);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manage Ambulance</h1>
          <p className="text-sm text-gray-500 mt-1">
            Update availability for your foundation ambulance and dispatch incoming requests.
          </p>
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        {/* Single Ambulance Status Panel */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <span>🚑</span> Live Ambulance Status
            </h2>
            <button
              type="button"
              onClick={() =>
                setVehicleForm((prev) => ({
                  ...prev,
                  is_available: !prev.is_available,
                }))
              }
              className={`self-start px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                vehicleForm.is_available
                  ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                  : "bg-amber-50 text-amber-800 border-amber-300"
              }`}
            >
              {vehicleForm.is_available ? "● Available for Dispatch" : "● Currently Busy / On Duty"}
            </button>
          </div>

          <form onSubmit={handleSaveVehicle} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">
                  Vehicle Number
                </label>
                <input
                  value={vehicleForm.vehicle_no}
                  onChange={(e) =>
                    setVehicleForm((p) => ({ ...p, vehicle_no: e.target.value }))
                  }
                  placeholder="e.g., TR-02-A-1234"
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">
                  Driver Name
                </label>
                <input
                  value={vehicleForm.driver_name}
                  onChange={(e) =>
                    setVehicleForm((p) => ({ ...p, driver_name: e.target.value }))
                  }
                  placeholder="Driver name"
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">
                  Hotline / Driver Phone
                </label>
                <input
                  value={vehicleForm.driver_phone}
                  onChange={(e) =>
                    setVehicleForm((p) => ({ ...p, driver_phone: e.target.value }))
                  }
                  placeholder="+91 94363 39972"
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">
                Public Status Note
              </label>
              <input
                value={vehicleForm.status_note}
                onChange={(e) =>
                  setVehicleForm((p) => ({ ...p, status_note: e.target.value }))
                }
                placeholder="Shown on the public /ambulance page"
                className="w-full px-4 py-2 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={savingStatus}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold disabled:opacity-50"
              >
                {savingStatus ? "Saving..." : "Save Status"}
              </button>
              {statusMessage && (
                <span className="text-xs font-medium text-emerald-700">
                  ✓ {statusMessage}
                </span>
              )}
            </div>
          </form>
        </div>

        {/* Requests Section */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-xl font-bold text-gray-900">
              Ambulance Requests ({requests.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              {["all", "pending", "approved", "dispatched", "completed", "cancelled"].map(
                (tab) => (
                  <button
                    key={tab}
                    onClick={() => setFilter(tab)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition-colors ${
                      filter === tab
                        ? "bg-slate-900 text-white"
                        : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {tab}
                  </button>
                ),
              )}
            </div>
          </div>

          {loading ? (
            <Loader />
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
              <p className="text-4xl mb-2">🚑</p>
              <p className="text-sm font-semibold text-gray-800">
                No {filter === "all" ? "" : filter} ambulance requests found.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((req) => (
                <div
                  key={req.id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 sm:p-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            urgencyStyles[req.urgency] || urgencyStyles.normal
                          }`}
                        >
                          {req.urgency}
                        </span>
                        <span className="text-[11px] font-semibold text-gray-500 capitalize">
                          {req.emergency_type.replace("_", " ")}
                        </span>
                        {!req.user_id && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                            Guest
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-bold text-gray-900">
                        {req.patient_name}
                      </h3>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Requested:{" "}
                        {new Date(req.created_at).toLocaleString("en-IN", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                        {req.needed_at ? ` • Needed: ${req.needed_at}` : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={`tel:${req.phone.replace(/[^\d+]/g, "")}`}
                        className="px-3 py-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 text-xs font-bold border border-red-200"
                      >
                        📞 {req.phone}
                      </a>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
                          statusStyles[req.status] || statusStyles.pending
                        }`}
                      >
                        {req.status}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-gray-50 rounded-xl p-4 text-xs mb-4">
                    <div>
                      <span className="text-gray-500 block">Pickup Address</span>
                      <span className="font-semibold text-gray-900">
                        {req.pickup_address}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500 block">Destination</span>
                      <span className="font-semibold text-gray-900">
                        {req.destination || "Not specified"}
                      </span>
                    </div>
                    {req.notes && (
                      <div className="md:col-span-2">
                        <span className="text-gray-500 block">Notes</span>
                        <span className="font-medium text-gray-800">{req.notes}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {req.status === "pending" && (
                      <button
                        disabled={updatingId === req.id}
                        onClick={() => handleRequestStatus(req.id, "approved")}
                        className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold disabled:opacity-50"
                      >
                        Approve
                      </button>
                    )}
                    {(req.status === "pending" || req.status === "approved") && (
                      <button
                        disabled={updatingId === req.id}
                        onClick={() => handleRequestStatus(req.id, "dispatched")}
                        className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold disabled:opacity-50"
                      >
                        🚑 Mark Dispatched
                      </button>
                    )}
                    {req.status === "dispatched" && (
                      <button
                        disabled={updatingId === req.id}
                        onClick={() => handleRequestStatus(req.id, "completed")}
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-50"
                      >
                        ✅ Mark Completed
                      </button>
                    )}
                    {req.status !== "cancelled" && req.status !== "completed" && (
                      <button
                        disabled={updatingId === req.id}
                        onClick={() => handleRequestStatus(req.id, "cancelled")}
                        className="px-3.5 py-1.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 text-xs font-semibold disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(req.id)}
                      className="ml-auto px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
