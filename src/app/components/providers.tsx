"use client";

import { PropsWithChildren } from "react";
import { BackgroundMusicProvider } from "./BackgroundMusicContext";

export default function Providers({ children }: PropsWithChildren) {
  return <BackgroundMusicProvider>{children}</BackgroundMusicProvider>;
}
