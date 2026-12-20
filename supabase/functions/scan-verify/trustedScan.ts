/** Called only after the authenticated analysis pipeline has produced its result. */
export async function saveTrustedScan(admin: any, userId: string, result: any): Promise<string> {
  const { data, error } = await admin.from("scan_history").insert({
    user_id: userId,
    product_name: result.product_name,
    halal_status: result.halal_status,
    overall_score: Math.max(0, Math.min(100, Math.round(result.overall_score))),
    image_url: result.image_url || null,
    result_data: result,
    server_verified: true,
  }).select("id").single();
  if (error || !data?.id) throw new Error("Unable to save analysis");
  return data.id;
}