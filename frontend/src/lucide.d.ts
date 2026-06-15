declare module "lucide-react" {
  import * as React from "react";
  export interface IconProps extends React.SVGProps<SVGSVGElement> {
    size?: number | string;
    color?: string;
  }
  export type Icon = React.FC<IconProps>;
  export const Activity: Icon;
  export const Landmark: Icon;
  export const Newspaper: Icon;
  export const RefreshCw: Icon;
  export const ShieldAlert: Icon;
  export const Globe: Icon;
  export const ShieldCheck: Icon;
  export const TrendingUp: Icon;
  export const BarChart3: Icon;
  export const AlertCircle: Icon;
  export const Calendar: Icon;
  export const Award: Icon;
  export const Globe2: Icon;
  export const Star: Icon;
  export const Sparkles: Icon;
  export const Smartphone: Icon;
  export const Building: Icon;
  export const BookOpen: Icon;
  export const CheckCircle: Icon;
  export const Layers: Icon;
}
