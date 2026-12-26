import { supabase } from "./supabaseClient";

export async function getAmbulanceStatus() {
  const { data, error } = await supabase
    .from("ambulance_status")
    .select("*")
    .eq("id", 1)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function updateAmbulanceStatus(updates) {
  const payload = {
    id: 1,
    ...updates,
    updated_at: new Date().toISOString(),
  };
  const { data, error } = await supabase
    .from("ambulance_status")
    .upsert(payload, { onConflict: "id" })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function createAmbulanceRequest(request) {
  const payload = {
    user_id: request.user_id || null,
    patient_name: request.patient_name.trim(),
    phone: request.phone.trim(),
    pickup_address: request.pickup_address.trim(),
    destination: request.destination?.trim() || null,
    emergency_type: request.emergency_type || "medical",
    urgency: request.urgency || "urgent",
    needed_at: request.needed_at?.trim() || null,
    notes: request.notes?.trim() || null,
    status: "pending",
  };
  // Do NOT chain .select() so anonymous guest bookings succeed under RLS
  const { error } = await supabase.from("ambulance_requests").insert(payload);
  if (error) throw error;
  return payload;
}

export async function getMyAmbulanceRequests(userId) {
  const { data, error } = await supabase
    .from("ambulance_requests")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function getAllAmbulanceRequests() {
  const { data, error } = await supabase
    .from("ambulance_requests")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function updateAmbulanceRequestStatus(id, status) {
  const { data, error } = await supabase
    .from("ambulance_requests")
    .update({ status })
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteAmbulanceRequest(id) {
  const { error } = await supabase
    .from("ambulance_requests")
    .delete()
    .eq("id", id);
  if (error) throw error;
}
