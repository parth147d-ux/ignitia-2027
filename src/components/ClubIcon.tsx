import {
  Briefcase,
  Camera,
  Code2,
  Compass,
  Cpu,
  Gamepad2,
  Mic2,
  Music,
  Palette,
  ShieldAlert,
  Sparkles,
} from "lucide-react";

export function ClubIcon({
  name,
  className = "h-5 w-5",
  style,
}: {
  name: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  switch (name) {
    case "Code2":
      return <Code2 className={className} style={style} />;
    case "ShieldAlert":
      return <ShieldAlert className={className} style={style} />;
    case "Cpu":
      return <Cpu className={className} style={style} />;
    case "Music":
      return <Music className={className} style={style} />;
    case "Palette":
      return <Palette className={className} style={style} />;
    case "Mic2":
      return <Mic2 className={className} style={style} />;
    case "Camera":
      return <Camera className={className} style={style} />;
    case "Gamepad2":
      return <Gamepad2 className={className} style={style} />;
    case "Compass":
      return <Compass className={className} style={style} />;
    case "Briefcase":
      return <Briefcase className={className} style={style} />;
    default:
      return <Sparkles className={className} style={style} />;
  }
}
