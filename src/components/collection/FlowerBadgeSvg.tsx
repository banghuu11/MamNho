import React from 'react';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import { DigitalGiftItem } from '../../constants/game';

interface FlowerBadgeSvgProps {
  flower: DigitalGiftItem;
  unlocked: boolean;
  size?: number;
}

const OUTLINE = '#2C3E35';

export function FlowerBadgeSvg({
  flower,
  unlocked,
  size = 52,
}: FlowerBadgeSvgProps) {
  const petal = unlocked ? flower.petalColor : '#D5DDD8';
  const accent = unlocked ? flower.petalAccent : '#C2CCC6';
  const center = unlocked ? flower.centerColor : '#B3BFB8';
  const leaf = unlocked ? '#6FBF5C' : '#C7D1CB';
  const stroke = unlocked ? OUTLINE : '#9AA8A0';
  const opacity = unlocked ? 1 : 0.65;

  const renderShape = () => {
    switch (flower.shape) {
      case 'sunflower':
        return (
          <G>
            <Path d="M32 34V54" stroke={leaf} strokeWidth={3} strokeLinecap="round" />
            <Ellipse cx="24" cy="46" rx="7" ry="3.5" transform="rotate(-24 24 46)" fill={leaf} />
            <Ellipse cx="40" cy="46" rx="7" ry="3.5" transform="rotate(24 40 46)" fill={leaf} />
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, i) => (
              <Ellipse
                key={deg}
                cx="32"
                cy="14"
                rx="4.2"
                ry="10"
                transform={`rotate(${deg} 32 28)`}
                fill={i % 2 === 0 ? petal : accent}
                stroke={stroke}
                strokeWidth={1}
              />
            ))}
            <Circle cx="32" cy="28" r="8.5" fill={center} stroke={stroke} strokeWidth={1.3} />
          </G>
        );

      case 'tulip':
        return (
          <G>
            <Path d="M32 36V54" stroke={leaf} strokeWidth={3} strokeLinecap="round" />
            <Path
              d="M32 50 C20 47 16 38 18 32 C24 36 28 42 32 50 Z"
              fill={leaf}
              stroke={stroke}
              strokeWidth={1.2}
            />
            <Path
              d="M32 50 C44 47 48 38 46 32 C40 36 36 42 32 50 Z"
              fill={leaf}
              stroke={stroke}
              strokeWidth={1.2}
            />
            <Path
              d="M20 26 C20 14 26 11 32 18 C38 11 44 14 44 26 C44 35 38 38 32 38 C26 38 20 35 20 26 Z"
              fill={petal}
              stroke={stroke}
              strokeWidth={1.5}
              strokeLinejoin="round"
            />
            <Path
              d="M26 24 C26 14 32 10 32 10 C32 10 38 14 38 24 C38 33 35 37 32 37 C29 37 26 33 26 24 Z"
              fill={accent}
              stroke={stroke}
              strokeWidth={1.3}
            />
          </G>
        );

      case 'lotus':
        return (
          <G>
            <Ellipse cx="32" cy="48" rx="18" ry="5" fill={leaf} stroke={stroke} strokeWidth={1.3} />
            <Ellipse cx="20" cy="34" rx="7" ry="12" transform="rotate(-38 20 34)" fill={accent} stroke={stroke} strokeWidth={1.3} />
            <Ellipse cx="44" cy="34" rx="7" ry="12" transform="rotate(38 44 34)" fill={accent} stroke={stroke} strokeWidth={1.3} />
            <Ellipse cx="25" cy="31" rx="6.5" ry="13" transform="rotate(-18 25 31)" fill={petal} stroke={stroke} strokeWidth={1.3} />
            <Ellipse cx="39" cy="31" rx="6.5" ry="13" transform="rotate(18 39 31)" fill={petal} stroke={stroke} strokeWidth={1.3} />
            <Ellipse cx="32" cy="29" rx="7" ry="14" fill={petal} stroke={stroke} strokeWidth={1.4} />
            <Circle cx="32" cy="37" r="4.5" fill={center} stroke={stroke} strokeWidth={1.1} />
          </G>
        );

      case 'lavender':
        return (
          <G>
            <Path d="M32 14V54" stroke={leaf} strokeWidth={2.6} strokeLinecap="round" />
            <Path d="M32 48 L22 40 M32 46 L42 38" stroke={leaf} strokeWidth={2.4} strokeLinecap="round" />
            {[15, 21, 27, 33, 39].map((y, idx) => (
              <G key={y}>
                <Ellipse cx={27} cy={y} rx="4" ry="3" transform={`rotate(-25 27 ${y})`} fill={idx % 2 ? petal : accent} stroke={stroke} strokeWidth={1.1} />
                <Ellipse cx={37} cy={y} rx="4" ry="3" transform={`rotate(25 37 ${y})`} fill={idx % 2 ? accent : petal} stroke={stroke} strokeWidth={1.1} />
              </G>
            ))}
            <Ellipse cx="32" cy="11" rx="3.5" ry="4.5" fill={petal} stroke={stroke} strokeWidth={1.1} />
          </G>
        );

      case 'hydrangea':
        return (
          <G>
            <Path d="M32 38V54" stroke={leaf} strokeWidth={3} strokeLinecap="round" />
            <Ellipse cx="22" cy="46" rx="8" ry="4.5" transform="rotate(-22 22 46)" fill={leaf} stroke={stroke} strokeWidth={1.2} />
            <Ellipse cx="42" cy="46" rx="8" ry="4.5" transform="rotate(22 42 46)" fill={leaf} stroke={stroke} strokeWidth={1.2} />
            {[
              [22, 26],
              [42, 26],
              [25, 18],
              [39, 18],
              [32, 15],
              [26, 33],
              [38, 33],
              [32, 25],
            ].map(([cx, cy], idx) => (
              <G key={`${cx}-${cy}`}>
                <Circle cx={cx} cy={cy} r="6.8" fill={idx % 2 ? petal : accent} stroke={stroke} strokeWidth={1.2} />
                <Circle cx={cx} cy={cy} r="1.8" fill={center} />
              </G>
            ))}
          </G>
        );

      case 'rose':
        return (
          <G>
            <Path d="M32 36V54" stroke={leaf} strokeWidth={3} strokeLinecap="round" />
            <Ellipse cx="24" cy="47" rx="7" ry="3.5" transform="rotate(-24 24 47)" fill={leaf} stroke={stroke} strokeWidth={1.2} />
            <Ellipse cx="40" cy="45" rx="7" ry="3.5" transform="rotate(24 40 45)" fill={leaf} stroke={stroke} strokeWidth={1.2} />
            <Circle cx="32" cy="26" r="15" fill={accent} stroke={stroke} strokeWidth={1.5} />
            <Circle cx="32" cy="25" r="11" fill={petal} stroke={stroke} strokeWidth={1.3} />
            <Path
              d="M26 24 C26 19 32 18 35 21 C38 24 36 30 31 30 C27 30 27 25 31 24 C33 23.5 34 25.5 32 26.5"
              fill="none"
              stroke={stroke}
              strokeWidth={1.6}
              strokeLinecap="round"
            />
            <Circle cx="32" cy="25" r="2.2" fill={center} />
          </G>
        );

      case 'orchid':
        return (
          <G>
            <Path d="M32 38V54" stroke={leaf} strokeWidth={2.8} strokeLinecap="round" />
            <Ellipse cx="22" cy="24" rx="11" ry="7" transform="rotate(-18 22 24)" fill={petal} stroke={stroke} strokeWidth={1.4} />
            <Ellipse cx="42" cy="24" rx="11" ry="7" transform="rotate(18 42 24)" fill={petal} stroke={stroke} strokeWidth={1.4} />
            <Ellipse cx="32" cy="17" rx="7" ry="10" fill={accent} stroke={stroke} strokeWidth={1.4} />
            <Ellipse cx="24" cy="34" rx="6.5" ry="9" transform="rotate(26 24 34)" fill={accent} stroke={stroke} strokeWidth={1.3} />
            <Ellipse cx="40" cy="34" rx="6.5" ry="9" transform="rotate(-26 40 34)" fill={accent} stroke={stroke} strokeWidth={1.3} />
            <Ellipse cx="32" cy="30" rx="5.5" ry="7" fill={center} stroke={stroke} strokeWidth={1.3} />
          </G>
        );

      case 'daisy':
      default:
        return (
          <G>
            <Path d="M32 34V54" stroke={leaf} strokeWidth={3} strokeLinecap="round" />
            <Ellipse cx="24" cy="46" rx="7" ry="3.5" transform="rotate(-24 24 46)" fill={leaf} />
            <Ellipse cx="40" cy="46" rx="7" ry="3.5" transform="rotate(24 40 46)" fill={leaf} />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => (
              <Ellipse
                key={deg}
                cx="32"
                cy="15"
                rx="5"
                ry="10.5"
                transform={`rotate(${deg} 32 28)`}
                fill={idx % 2 ? petal : accent}
                stroke={stroke}
                strokeWidth={1.2}
              />
            ))}
            <Circle cx="32" cy="28" r="6.8" fill={center} stroke={stroke} strokeWidth={1.3} />
          </G>
        );
    }
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" opacity={opacity}>
      {renderShape()}
    </Svg>
  );
}
