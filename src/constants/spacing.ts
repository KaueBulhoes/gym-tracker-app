export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  huge: 48,

  screenHorizontal: 16,
  cardPadding: 16,

  /** Gap between the status bar (safe area top inset) and the header content. */
  headerTopGap: 8,
  /** Space below the header content. */
  headerBottomPadding: 16,
  /**
   * Fixed header height below the top gap (48 content + 16 bottom padding).
   * Every screen header uses the same total height so transitions don't jump.
   */
  headerBodyHeight: 64,

  cardRadius: 12,
  buttonRadius: 8,
  inputRadius: 8,

  iconSize: {
    sm: 20,
    md: 24,
    lg: 32,
  },
} as const;

export type Spacing = typeof spacing;
