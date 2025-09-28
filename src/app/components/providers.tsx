"use client";

import { Amplify } from "aws-amplify";
import { PropsWithChildren } from "react";

import { BackgroundMusicProvider } from "./BackgroundMusicContext";

Amplify.configure({});
export default function Providers({ children }: PropsWithChildren) {
  return <BackgroundMusicProvider>{children}</BackgroundMusicProvider>;
}
