interface ScreenOrientation {
  lock(
    orientation:
      | "any"
      | "natural"
      | "landscape"
      | "portrait"
      | "portrait-primary"
      | "portrait-secondary"
      | "landscape-primary"
      | "landscape-secondary"
  ): Promise<void>;
  unlock(): void;
  readonly angle: number;
  readonly type: string;
}

interface Screen {
  orientation?: ScreenOrientation;
}

declare global {
  interface Window {
    screen: Screen;
  }
}
