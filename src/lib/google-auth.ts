import { supabase } from "@/integrations/supabase/client";

const DEEP_LINK = "app.lovable.posefit://auth";

function isNativeApp(): boolean {
  return typeof (window as any).Capacitor !== "undefined" &&
    (window as any).Capacitor?.isNativePlatform?.() === true;
}

export async function signInWithGoogle(): Promise<
  | { ok: true; redirected?: boolean }
  | { ok: false; error: string }
> {
  if (!isNativeApp()) {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) return { ok: false, error: error.message || "Google sign-in failed" };
    return { ok: true, redirected: true };
  }

  const { Browser } = await import("@capacitor/browser");
  const { App } = await import("@capacitor/app");

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: DEEP_LINK, skipBrowserRedirect: true },
  });
  if (error || !data?.url) {
    return { ok: false, error: error?.message || "Could not start Google sign-in" };
  }

  await Browser.open({ url: data.url, presentationStyle: "popover" });

  return new Promise((resolve) => {
    const sub = App.addListener("appUrlOpen", async ({ url }) => {
      if (!url.startsWith(DEEP_LINK)) return;
      try {
        const u = new URL(url);
        const hash = u.hash.startsWith("#") ? u.hash.slice(1) : "";
        const hp = new URLSearchParams(hash);
        const access_token = hp.get("access_token");
        const refresh_token = hp.get("refresh_token");
        const code = u.searchParams.get("code");

        if (access_token && refresh_token) {
          await supabase.auth.setSession({ access_token, refresh_token });
        } else if (code) {
          await supabase.auth.exchangeCodeForSession(code);
        }
        await Browser.close().catch(() => {});
        (await sub).remove();
        resolve({ ok: true, redirected: false });
      } catch (e) {
        (await sub).remove();
        resolve({ ok: false, error: e instanceof Error ? e.message : "Sign-in failed" });
      }
    });
  });
}
