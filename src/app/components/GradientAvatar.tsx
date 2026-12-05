interface GradientAvatarProps {
  initial?: string;
  size?: number;
  fontSize?: number;
}

/**
 * GradientAvatar - Default profile picture with gradient
 * 
 * GRADIENT COLORS (for future reference):
 * - Top left: #FFD93D (vibrant yellow)
 * - Middle top: #FF6B4A (vibrant coral)
 * - Middle: #FF4D9E (vibrant pink)
 * - Bottom: #D43D9F (vibrant magenta)
 */
export function GradientAvatar({ 
  initial = "J", 
  size = 32,
  fontSize 
}: GradientAvatarProps) {
  const computedFontSize = fontSize || size * 0.5;
  
  return (
    <div
      className="rounded-full flex items-center justify-center flex-shrink-0"
      style={{
        width: size,
        height: size,
        background: 'linear-gradient(135deg, #FFD93D 0%, #FF6B4A 25%, #FF4D9E 60%, #D43D9F 100%)',
      }}
    >
      <span
        className="font-bold text-black select-none"
        style={{
          fontSize: computedFontSize,
          lineHeight: 1,
        }}
      >
        {initial.toUpperCase()}
      </span>
    </div>
  );
}