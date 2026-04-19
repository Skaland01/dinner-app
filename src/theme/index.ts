/**
 * MatPlan design tokens — Figma Mobile Apps Prototyping Kit + MatPlan accent palette.
 * All UI must reference these tokens; do not hard-code hex values in components.
 */

export const Colors = {
  primary: '#006FFD',
  primaryLight: '#EAF2FF',
  primaryMid: '#B4DBFF',
  textDarkest: '#1F2024',
  textMid: '#71727A',
  textLight: '#8F9098',
  borderDark: '#C5C6CC',
  borderMid: '#D4D6DD',
  white: '#FFFFFF',
  bg: '#F5F5F8',
  surface2: '#F8F9FC',
  error: '#ED3241',
  errorLight: '#FAEEE8',
  matplanAccent: '#2D6A4F',
  matplanAccentDark: '#1B4332',
  matplanAccentLight: '#D8EDD5',
  warning: '#C4861A',
  warningLight: '#FDF3DC',
} as const;

export type ColorKey = keyof typeof Colors;

/** Meal-type chips (background + label) */
export const MealTypeColors = {
  middag: { bg: '#D8EDD5', text: '#1B4332' },
  frokost: { bg: '#FDF3DC', text: '#C4861A' },
  snacks: { bg: '#EAF2FF', text: '#006FFD' },
  kveldsmat: { bg: '#FAEEE8', text: '#ED3241' },
} as const;

export type MealTypeKey = keyof typeof MealTypeColors;

/**
 * Loaded via @expo-google-fonts — use these strings in fontFamily after useFonts.
 * Display (Lora) is for MatPlan brand headings on detail screens only.
 */
export const FontFamily = {
  interRegular: 'Inter_400Regular',
  interMedium: 'Inter_500Medium',
  interSemiBold: 'Inter_600SemiBold',
  interBold: 'Inter_700Bold',
  interExtraBold: 'Inter_800ExtraBold',
  loraBold: 'Lora_700Bold',
  loraItalic: 'Lora_400Regular_Italic',
} as const;

/** Font sizes (px) — kit scale */
export const FontSize = {
  xs: 10,
  sm: 12,
  base: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

/** Line heights (px) aligned with kit Body styles */
export const LineHeight = {
  xs: 14,
  sm: 16,
  base: 20,
  md: 22,
  lg: 24,
  xl: 28,
  xxl: 32,
  xxxl: 40,
} as const;

/** Letter spacing — Action S / Body S kit values */
export const LetterSpacing = {
  tight: 0.12,
  h1: 0.24,
  none: 0,
} as const;

/**
 * Composite text styles for common kit patterns (use with fontFamily).
 * Dynamic/font scaling can be applied at call sites if needed.
 */
export const TextStyles = {
  headingH1: {
    fontSize: FontSize.xxl,
    lineHeight: LineHeight.xxl,
    letterSpacing: LetterSpacing.h1,
  },
  bodyM: {
    fontSize: FontSize.base,
    lineHeight: LineHeight.base,
  },
  bodyS: {
    fontSize: FontSize.sm,
    lineHeight: LineHeight.sm,
    letterSpacing: LetterSpacing.tight,
  },
  actionM: {
    fontSize: FontSize.sm,
    lineHeight: LineHeight.sm,
  },
  actionS: {
    fontSize: FontSize.xs,
    lineHeight: LineHeight.xs,
  },
} as const;

/** 8pt grid — kit page padding 24 */
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
  pagePadding: 24,
} as const;

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 63,
  round: 100,
} as const;

/** Kit component heights */
export const Layout = {
  buttonHeight: 48,
  inputHeight: 48,
  searchBarHeight: 44,
  tabBarHeightIos: 84,
  tabBarHeightAndroid: 68,
  navBarHeight: 56,
  listItemMinHeight: 52,
  fabSize: 56,
  minTouchTarget: 48,
  recipeThumbnailWidth: 84,
  avatarSm: 40,
  avatarMd: 56,
  logoCircle: 96,
} as const;

/** Subtle elevation for cards / FAB — RN shadow props */
export const Shadows = {
  card: {
    shadowColor: '#1F2024',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  fab: {
    shadowColor: '#1F2024',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
} as const;

export const Divider = {
  height: 1,
  color: Colors.borderDark,
} as const;
