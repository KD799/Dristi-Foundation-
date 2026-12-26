import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ORG } from "../../config/orgInfo";
import { useAuth } from "../../context/AuthContext";
import {
  createAmbulanceRequest,
  getAmbulanceStatus,
} from "../../services/ambulanceService";

const emergencyTypes = [
  { value: "medical", label: "Medical Emergency" },
  { value: "accident", label: "Accident / Trauma" },
  { value: "maternity", label: "Maternity / Delivery" },
  { value: "eye_referral", label: "Eye Hospital Referral" },
  { value: "other", label: "Other Transport" },
];

const urgencyLevels = [
  { value: "critical", label: "Critical (Immediate)", style: "border-red-500 bg-red-50 text-red-800" },
  { value: "urgent", label: "Urgent (Within 1-2 hrs)", style: "border-amber-500 bg-amber-50 text-amber-800" },
  { value: "normal", label: "Scheduled / Non-urgent", style: "border-indigo-500 bg-indigo-50 text-indigo-800" },
];

export default function Ambulance() {
  const { user, profile } = useAuth();
  const [status, setStatus] = useState(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(null);

  const [formData, setFormData] = useState({
    patient_name: "",
    phone: "",
    pickup_address: "",
    destination: "",
    emergency_type: "medical",
    urgency: "urgent",
    needed_at: "",
    notes: "",
  });

  useEffect(() => {
    getAmbulanceStatus()
      .then(setStatus)
      .catch(() => {})
      .finally(() => setStatusLoading(false));
  }, []);

  useEffect(() => {
    if (profile) {
      setFormData((prev) => ({
        ...prev,
        patient_name: prev.patient_name || profile.full_name || "",
        phone: prev.phone || profile.phone || "",
        pickup_address: prev.pickup_address || profile.address || "",
      }));
    }
  }, [profile]);

  const hotline = status?.driver_phone || ORG.ambulanceHotline || ORG.phone;
  const telHref = `tel:${hotline.replace(/[^\d+]/g, "")}`;
  const isAvailable = status ? status.is_available : true;

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const payload = await createAmbulanceRequest({
        ...formData,
        user_id: user?.id || null,
      });
      setSubmitted(payload);
    } catch (err) {
      setError(
        err.message ||
          "Could not submit your request. Please call the emergency hotline directly.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/60">
      {/* Emergency Hero */}
      <section className="bg-gradient-to-br from-red-700 via-red-600 to-rose-800 text-white py-14 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider bg-white/15 border border-white/25 mb-4">
            <span>🚑</span> Emergency &amp; Referral Support
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-3">
            Drishti Foundation Ambulance
          </h1>
          <p className="text-red-100 text-sm sm:text-base max-w-2xl mx-auto mb-8">
            No login required to request our ambulance. For life-threatening emergencies,
            please call our hotline immediately for the fastest response.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={telHref}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white text-red-700 font-extrabold text-sm shadow-lg hover:bg-red-50 transition-all"
            >
              <span>📞</span>
              <span>Call Now: {hotline}</span>
            </a>
            <a
              href="#request-form"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-white/40 text-white font-bold text-sm hover:bg-white/10 transition-all"
            >
              Request Ambulance Online ↓
            </a>
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Live Single-Ambulance Status Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 ${
                isAvailable
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-amber-50 text-amber-700 border border-amber-200"
              }`}
            >
              🚑
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-gray-900">
                  Ambulance Status
                </h2>
                {statusLoading ? (
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-500">
                    Checking...
                  </span>
                ) : (
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      isAvailable
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-amber-50 text-amber-800 border border-amber-200"
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isAvailable ? "bg-emerald-500 animate-pulse" : "bg-amber-500"
                      }`}
                    />
                    {isAvailable ? "Available for Dispatch" : "Currently On Duty / Busy"}
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                {status?.status_note ||
                  "Ready for dispatch across Kumarghat & nearby areas."}
              </p>
              <div className="flex flex-wrap gap-x-5 gap-y-1 mt-2 text-xs text-gray-500">
                {status?.vehicle_no && (
                  <span>
                    Vehicle: <strong className="text-gray-800">{status.vehicle_no}</strong>
                  </span>
                )}
                {status?.driver_name && (
                  <span>
                    Driver: <strong className="text-gray-800">{status.driver_name}</strong>
                  </span>
                )}
                <span>
                  Hotline: <strong className="text-gray-800">{hotline}</strong>
                </span>
              </div>
            </div>
          </div>

          <a
            href={telHref}
            className="self-start sm:self-center px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold whitespace-nowrap shadow-sm transition-colors"
          >
            📞 Call Driver / Desk
          </a>
        </div>

        {/* Booking Form / Confirmation */}
        <div id="request-form" className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8">
          {submitted ? (
            <div className="text-center py-6 max-w-lg mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-3xl mx-auto mb-4">
                ✅
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Ambulance Request Sent!
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed mb-6">
                Our team has received the request for{" "}
                <strong>{submitted.patient_name}</strong> at{" "}
                <strong>{submitted.pickup_address}</strong>. We will call{" "}
                <strong>{submitted.phone}</strong> shortly to confirm dispatch.
              </p>

              <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 text-xs text-red-800">
                If this is an immediate emergency, please also call{" "}
                <a href={telHref} className="font-bold underline">
                  {hotline}
                </a>{" "}
                right away.
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <a
                  href={telHref}
                  className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
                >
                  📞 Call {hotline}
                </a>
                {user && (
                  <Link
                    to="/my-applications"
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
                  >
                    Track in My Applications →
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(null);
                    setFormData({
                      patient_name: profile?.full_name || "",
                      phone: profile?.phone || "",
                      pickup_address: profile?.address || "",
                      destination: "",
                      emergency_type: "medical",
                      urgency: "urgent",
                      needed_at: "",
                      notes: "",
                    });
                  }}
                  className="px-5 py-2.5 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 text-xs font-semibold"
                >
                  Submit Another Request
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                  Request Ambulance Service
                </h2>
                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                  {user
                    ? "Signed in — this request will also appear in your My Applications page."
                    : "Guest booking enabled — no account needed. Fill in pickup details and our team will call you back."}
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Urgency Selector */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-2">
                    Urgency Level *
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {urgencyLevels.map((lvl) => (
                      <button
                        key={lvl.value}
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({ ...prev, urgency: lvl.value }))
                        }
                        className={`p-3 rounded-xl border-2 text-xs font-bold text-left transition-all ${
                          formData.urgency === lvl.value
                            ? lvl.style
                            : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                        }`}
                      >
                        {lvl.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="patient_name"
                      className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1"
                    >
                      Patient Name *
                    </label>
                    <input
                      id="patient_name"
                      name="patient_name"
                      required
                      value={formData.patient_name}
                      onChange={handleChange}
                      placeholder="Full name of patient"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1"
                    >
                      Contact Phone Number *
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+91 XXXXXXXXXX"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="pickup_address"
                    className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1"
                  >
                    Pickup Address / Landmark *
                  </label>
                  <textarea
                    id="pickup_address"
                    name="pickup_address"
                    required
                    rows={2}
                    value={formData.pickup_address}
                    onChange={handleChange}
                    placeholder="House no., Village/Ward, nearest landmark..."
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="destination"
                      className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1"
                    >
                      Hospital / Destination
                    </label>
                    <input
                      id="destination"
                      name="destination"
                      value={formData.destination}
                      onChange={handleChange}
                      placeholder="e.g., Kumarghat Hospital / GBP Hospital"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="emergency_type"
                      className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1"
                    >
                      Emergency / Reason *
                    </label>
                    <select
                      id="emergency_type"
                      name="emergency_type"
                      value={formData.emergency_type}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm bg-white focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                    >
                      {emergencyTypes.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="needed_at"
                      className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1"
                    >
                      When Needed (Optional)
                    </label>
                    <input
                      id="needed_at"
                      name="needed_at"
                      value={formData.needed_at}
                      onChange={handleChange}
                      placeholder="e.g., Immediately / Tomorrow 8:00 AM"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="notes"
                      className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1"
                    >
                      Additional Notes (Optional)
                    </label>
                    <input
                      id="notes"
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      placeholder="Oxygen needed, stretcher, attendant count..."
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-md shadow-red-100 disabled:opacity-50 transition-all"
                >
                  {submitting ? "Sending Request..." : "🚑 Submit Ambulance Request"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
