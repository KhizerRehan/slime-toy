import { COLOR_SWATCHES, type SlimeSettings } from "../slime/types";

interface ControlPanelProps {
  settings: SlimeSettings;
  onChange: (next: SlimeSettings) => void;
}

interface SliderProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
}

function Slider({ label, value, onChange }: SliderProps) {
  return (
    <label className="control-row">
      <span className="control-label">
        {label}
        <em>{Math.round(value * 100)}</em>
      </span>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

/** The customize UI. Pure controlled component — all state lives in App. */
export function ControlPanel({ settings, onChange }: ControlPanelProps) {
  const set = <K extends keyof SlimeSettings>(key: K, value: SlimeSettings[K]) =>
    onChange({ ...settings, [key]: value });

  return (
    <aside className="panel" aria-label="Slime controls">
      <h1 className="panel-title">Slime Toy</h1>
      <p className="panel-hint">Drag the blob to squish · drag the background to spin</p>

      <div className="control-group">
        <span className="control-label">Color</span>
        <div className="swatches" role="group" aria-label="Color">
          {COLOR_SWATCHES.map((c) => (
            <button
              key={c}
              type="button"
              className={"swatch" + (settings.color === c ? " is-active" : "")}
              style={{ background: c }}
              aria-label={`Color ${c}`}
              aria-pressed={settings.color === c}
              onClick={() => set("color", c)}
            />
          ))}
          <input
            type="color"
            className="swatch swatch-picker"
            value={settings.color}
            aria-label="Custom color"
            onChange={(e) => set("color", e.target.value)}
          />
        </div>
      </div>

      <Slider label="Gloss" value={settings.gloss} onChange={(v) => set("gloss", v)} />
      <Slider label="Glitter" value={settings.glitter} onChange={(v) => set("glitter", v)} />
      <Slider
        label="Translucency"
        value={settings.translucency}
        onChange={(v) => set("translucency", v)}
      />
      <Slider label="Jiggle" value={settings.jiggle} onChange={(v) => set("jiggle", v)} />
    </aside>
  );
}
