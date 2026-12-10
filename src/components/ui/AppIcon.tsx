import React from 'react';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { FcAdvertising } from 'rn-icons/fc';

export type AppIconName =
  | 'garden'
  | 'journal'
  | 'collection'
  | 'gifts'
  | 'exchange'
  | 'admin'
  | 'sound_on'
  | 'sound_off'
  | 'water'
  | 'fertilizer'
  | 'settings'
  | 'giftbox'
  | 'ad';

interface AppIconProps {
  name: AppIconName;
  size?: number;
}

const OUTLINE = '#2C3E35';

/**
 * Clean, neutral botanical Lineal Color icon set (slate outline + natural palette).
 */
export function AppIcon({ name, size = 25 }: AppIconProps) {
  switch (name) {
    case 'ad':
      return <FcAdvertising size={size} />;

    case 'garden':
      // Clean potted sprout
      return (
        <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <Path
            d="M16 14C15.5 8.5 11.4 6.2 7.8 7.5C7.8 11.4 10.8 14.3 16 14Z"
            fill="#6FBF5C"
            stroke={OUTLINE}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          <Path
            d="M16 14C16.5 8.2 20.8 5.8 24.4 7.3C24.2 11.5 21 14.4 16 14Z"
            fill="#92D67E"
            stroke={OUTLINE}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          <Path
            d="M16 13.5V17"
            stroke={OUTLINE}
            strokeWidth={1.9}
            strokeLinecap="round"
          />
          <Path
            d="M9.5 18.5H22.5L21 26.5C20.8 27.6 19.9 28.5 18.7 28.5H13.3C12.1 28.5 11.2 27.6 11 26.5L9.5 18.5Z"
            fill="#DFAA82"
            stroke={OUTLINE}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          <Rect
            x="7.5"
            y="16"
            width="17"
            height="3.8"
            rx="1.9"
            fill="#CC8F66"
            stroke={OUTLINE}
            strokeWidth={1.8}
          />
        </Svg>
      );

    case 'journal':
      // Clean botanical field notebook
      return (
        <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <Path
            d="M19 25V29.2L21.2 27.8L23.4 29.2V25"
            fill="#56AD7A"
            stroke={OUTLINE}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          <Rect
            x="7"
            y="4.5"
            width="18"
            height="22"
            rx="3.5"
            fill="#F7EBD2"
            stroke={OUTLINE}
            strokeWidth={1.8}
          />
          <Path
            d="M7 8C7 6.1 8.6 4.5 10.5 4.5H11.5V26.5H10.5C8.6 26.5 7 24.9 7 23V8Z"
            fill="#D4B483"
            stroke={OUTLINE}
            strokeWidth={1.8}
          />
          <Path
            d="M15 11.5H21.2M15 15.8H21.2M15 20.1H19"
            stroke={OUTLINE}
            strokeWidth={1.7}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'collection':
      // Clean botanical trophy / star badge
      return (
        <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <Rect
            x="5.5"
            y="5.5"
            width="21"
            height="21"
            rx="6"
            fill="#D8EFE0"
            stroke={OUTLINE}
            strokeWidth={1.8}
          />
          <Path
            d="M16 9.5L18.1 13.8L22.8 14.5L19.4 17.8L20.2 22.5L16 20.3L11.8 22.5L12.6 17.8L9.2 14.5L13.9 13.8L16 9.5Z"
            fill="#F4C542"
            stroke={OUTLINE}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'gifts':
    case 'giftbox':
      // Clean craft & sage gift box
      return (
        <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <Rect
            x="6"
            y="14"
            width="20"
            height="13.5"
            rx="3"
            fill="#F6E5C8"
            stroke={OUTLINE}
            strokeWidth={1.8}
          />
          <Rect
            x="4.5"
            y="10.5"
            width="23"
            height="5"
            rx="2"
            fill="#EBD0A4"
            stroke={OUTLINE}
            strokeWidth={1.8}
          />
          <Rect
            x="14"
            y="10.5"
            width="4"
            height="17"
            fill="#56AD7A"
            stroke={OUTLINE}
            strokeWidth={1.6}
          />
          <Path
            d="M16 10.5C12.2 10.5 9.8 6.8 12 5.4C14.1 4 16 7.5 16 10.5Z"
            fill="#76C995"
            stroke={OUTLINE}
            strokeWidth={1.7}
            strokeLinejoin="round"
          />
          <Path
            d="M16 10.5C19.8 10.5 22.2 6.8 20 5.4C17.9 4 16 7.5 16 10.5Z"
            fill="#76C995"
            stroke={OUTLINE}
            strokeWidth={1.7}
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'exchange':
      // Clean botanical seed-swap arrows icon
      return (
        <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <Circle cx="16" cy="16" r="11" fill="#E3F2E8" stroke={OUTLINE} strokeWidth={1.7} />
          <Path
            d="M10.5 13H21.5L18.5 9.8"
            stroke={OUTLINE}
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M21.5 19H10.5L13.5 22.2"
            stroke="#48A371"
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'admin':
      // Clean botanical shield for Admin RBAC
      return (
        <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <Path
            d="M16 4.5L25.5 8.5V15.5C25.5 21.4 21.4 25.8 16 27.8C10.6 25.8 6.5 21.4 6.5 15.5V8.5L16 4.5Z"
            fill="#CFE6DB"
            stroke={OUTLINE}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          <Path
            d="M12.2 16.2L14.8 18.8L20 13.4"
            stroke={OUTLINE}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'sound_on':
      return (
        <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <Path
            d="M7 13H11.5L17.5 8V24L11.5 19H7C5.9 19 5 18.1 5 17V15C5 13.9 5.9 13 7 13Z"
            fill="#CFE6DB"
            stroke={OUTLINE}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          <Path
            d="M21 12.2C22.4 13.4 23.2 14.7 23.2 16C23.2 17.3 22.4 18.6 21 19.8"
            stroke="#48A371"
            strokeWidth={2}
            strokeLinecap="round"
          />
          <Path
            d="M24 9.2C26.2 11.1 27.3 13.4 27.3 16C27.3 18.6 26.2 20.9 24 22.8"
            stroke="#48A371"
            strokeWidth={2}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'sound_off':
      return (
        <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <Path
            d="M7 13H11.5L17.5 8V24L11.5 19H7C5.9 19 5 18.1 5 17V15C5 13.9 5.9 13 7 13Z"
            fill="#E8ECEA"
            stroke={OUTLINE}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          <Path
            d="M21.5 13L27 19M27 13L21.5 19"
            stroke="#8B9993"
            strokeWidth={2}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'settings':
      // Clean neutral slate-mint gear
      return (
        <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <Path
            d="M13.5 5.2H18.5L19.4 8.2C20.2 8.5 21 8.9 21.7 9.4L24.6 8.3L27.1 12.6L24.8 14.7C24.9 15.1 25 15.6 25 16C25 16.4 24.9 16.9 24.8 17.3L27.1 19.4L24.6 23.7L21.7 22.6C21 23.1 20.2 23.5 19.4 23.8L18.5 26.8H13.5L12.6 23.8C11.8 23.5 11 23.1 10.3 22.6L7.4 23.7L4.9 19.4L7.2 17.3C7.1 16.9 7 16.4 7 16C7 15.6 7.1 15.1 7.2 14.7L4.9 12.6L7.4 8.3L10.3 9.4C11 8.9 11.8 8.5 12.6 8.2L13.5 5.2Z"
            fill="#CFE0D9"
            stroke={OUTLINE}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          <Circle cx="16" cy="16" r="4.2" fill="#FFFFFF" stroke={OUTLINE} strokeWidth={1.8} />
        </Svg>
      );

    case 'water':
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40" fill="none">
          <Path
            d="M20 5C13 15 9 21 9 26.5C9 32.5 13.9 37 20 37C26.1 37 31 32.5 31 26.5C31 21 27 15 20 5Z"
            fill="#8ED0FA"
            stroke={OUTLINE}
            strokeWidth={2.3}
            strokeLinejoin="round"
          />
          <Path
            d="M14.5 27C14.5 30.3 17.2 32.8 20.5 32.8"
            stroke="#FFFFFF"
            strokeWidth={2.6}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'fertilizer':
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40" fill="none">
          <Path
            d="M12 20C12 12 16 8 20 6C24 8 28 12 28 20"
            fill="#7CC96B"
            stroke={OUTLINE}
            strokeWidth={2.2}
            strokeLinejoin="round"
          />
          <Path
            d="M7 20H33L30 34H10L7 20Z"
            fill="#DFAA82"
            stroke={OUTLINE}
            strokeWidth={2.2}
            strokeLinejoin="round"
          />
          <Rect
            x="5.5"
            y="18"
            width="29"
            height="4.5"
            rx="2.2"
            fill="#CC8F66"
            stroke={OUTLINE}
            strokeWidth={2}
          />
          <Circle cx="16" cy="27" r="1.4" fill={OUTLINE} />
          <Circle cx="24" cy="27" r="1.4" fill={OUTLINE} />
          <Ellipse cx="20" cy="30" rx="2" ry="1.1" fill="#C97B63" />
        </Svg>
      );
  }
}
