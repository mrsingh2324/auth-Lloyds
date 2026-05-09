export async function getInstagramProfile(userId: string, accessToken: string) {
  const res = await fetch(
    `https://graph.facebook.com/v18.0/${userId}?fields=name,username,profile_pic&access_token=${accessToken}`
  );
  if (!res.ok) return null;
  return res.json();
}

export async function verifyAccessToken(accessToken: string): Promise<boolean> {
  try {
    const res = await fetch(
      `https://graph.facebook.com/v18.0/me?access_token=${accessToken}`
    );
    return res.ok;
  } catch {
    return false;
  }
}
