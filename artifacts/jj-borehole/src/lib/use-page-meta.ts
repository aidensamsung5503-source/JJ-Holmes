import { useEffect } from "react";

/**
 * Per-route document title + meta description. Restores the previous values
 * on unmount so client-side navigation keeps the shell's defaults intact.
 */
export function usePageMeta(title: string, description?: string) {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = title;

    const meta = description
      ? (document.querySelector('meta[name="description"]') as HTMLMetaElement | null)
      : null;
    const prevDescription = meta?.content ?? null;
    if (meta && description) meta.content = description;

    return () => {
      document.title = prevTitle;
      if (meta && prevDescription !== null) meta.content = prevDescription;
    };
  }, [title, description]);
}
