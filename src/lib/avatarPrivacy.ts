export async function deleteReplacedAvatar(
  client: any, userId: string, previous: string | null | undefined, next: string | null | undefined,
): Promise<void> {
  if (!previous?.startsWith("storage:") || previous === next) return;
  const path = previous.slice(8);
  if (!path.startsWith(`${userId}/`)) return;
  const { error } = await client.storage.from("avatars").remove([path]);
  if (error) throw new Error("Unable to remove replaced avatar");
}