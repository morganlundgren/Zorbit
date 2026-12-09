// Linjeikon av raketen. Banorna kommer från src/assets/shipoutline.svg, men här ritas de med
// currentColor så att ikonen följer text- och hover-färgen som övriga menyikoner (t.ex. ljudknappen).
// vectorEffect="non-scaling-stroke" gör att strecken är lika tjocka (i pixlar, 2,6 px ≈ ljudikonens tyngd) oavsett ikonens storlek;
// originalets 0,45-streck blir annars osynliga när 81 px skalas ned till ~36 px.
export default function RocketIcon({ className = "h-9 w-auto", ...props }) {
  return (
    <svg
      viewBox="-1 -1 83 103"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
      {...props}
    >
        {/* skrov med nos och skiljelinje */}
        <path vectorEffect="non-scaling-stroke" d="M62.0441 17.6471H18.8111M18.8111 17.6471C12.5451 27.8897 11.6809 47.2579 12.5598 63.801C13.0011 72.106 13.8817 79.6991 14.7387 85.0679H66.1165C66.9172 79.5849 67.7365 72.0008 68.1724 63.801C69.0913 46.5122 68.3053 26.4865 62.0441 17.6471C59.5554 11.7648 47.3382 0.226318 40.4276 0.226318C32.1842 0.226318 22.5819 11.8402 18.8111 17.6471Z" />
        {/* sidofenor */}
        <path vectorEffect="non-scaling-stroke" d="M12.4964 63.3484C7.66988 70.5882 -1.48547 87.6923 0.505478 98.19L24.261 85.0678H14.7588C14.0047 79.2609 12.4964 66.7873 12.4964 63.3484Z" />
        <path vectorEffect="non-scaling-stroke" d="M68.3786 63.5747C73.2051 70.8145 82.3605 87.9186 80.3695 98.4163L56.3877 85.0679H66.1162C66.8703 79.4872 68.3786 67.0136 68.3786 63.5747Z" />
        {/* motor */}
        <path vectorEffect="non-scaling-stroke" d="M25.8447 84.8418H54.804L53.2203 87.783H27.2022Z" />
        {/* ruta */}
        <circle vectorEffect="non-scaling-stroke" cx="40.098" cy="32.5792" r="10.18" />
        {/* mittfena */}
        <path vectorEffect="non-scaling-stroke" d="M40.0831 52.9843C37.673 59.8025 34.3247 78.6998 40.0831 100.169C45.8415 78.6998 42.4932 59.8025 40.0831 52.9843Z" />
    </svg>
  )
}
