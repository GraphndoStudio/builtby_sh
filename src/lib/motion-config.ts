export const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_IN_OUT_QUART: [number, number, number, number] = [0.76, 0, 0.24, 1];

export const GSAP_EASE = {
  editorial: "power4.out",
  smooth: "power3.out",
  snappy: "expo.out",
  curtain: "expo.inOut",
} as const;

export const SPRING_CURSOR = {
  stiffness: 380,
  damping: 32,
  mass: 0.35,
};

export const SPRING_MAGNETIC = {
  stiffness: 220,
  damping: 18,
  mass: 0.5,
};

export const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+#*";
