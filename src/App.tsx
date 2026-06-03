import { useMemo, useState } from "react";
import { SlimeScene } from "./slime/SlimeScene";
import { isWebGLAvailable } from "./slime/webgl";
import { ControlPanel } from "./ui/ControlPanel";
import { DEFAULT_SETTINGS, type SlimeSettings } from "./slime/types";

export default function App() {
  const [settings, setSettings] = useState<SlimeSettings>(DEFAULT_SETTINGS);
  const webgl = useMemo(() => isWebGLAvailable(), []);

  if (!webgl) {
    return (
      <div className="fallback" role="alert">
        <h1>Slime Toy needs WebGL</h1>
        <p>Your browser or device can&apos;t run the 3D slime. Try a recent Chrome, Edge, Firefox, or Safari.</p>
      </div>
    );
  }

  return (
    <div className="app">
      <SlimeScene settings={settings} />
      <ControlPanel settings={settings} onChange={setSettings} />
    </div>
  );
}
