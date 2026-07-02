import * as React from 'react';
const HomeSVG = (props: React.SVGProps<SVGSVGElement>) => (
  <svg width={20} height={20} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <g filter="url(#filter0_dd_177_13162)">
      <path
        d="M19.2556 10.3694L15.95 7.28596V3.70016C15.95 3.54103 15.8868 3.38842 15.7743 3.2759C15.6617 3.16338 15.5091 3.10016 15.35 3.10016H14.25C14.0909 3.10016 13.9383 3.16338 13.8257 3.2759C13.7132 3.38842 13.65 3.54103 13.65 3.70016V5.14056L10.5244 2.22516C10.3821 2.09239 10.1947 2.01855 10 2.01855C9.80535 2.01855 9.61794 2.09239 9.4756 2.22516L0.7444 10.3692C0.595269 10.5082 0.507495 10.7009 0.500387 10.9047C0.496868 11.0056 0.513258 11.1062 0.548623 11.2008C0.583988 11.2953 0.637635 11.382 0.7065 11.4559C0.775365 11.5297 0.8581 11.5893 0.949982 11.6311C1.04186 11.673 1.14109 11.6964 1.242 11.6999C1.4458 11.707 1.64407 11.6328 1.7932 11.4938L10 3.83856L18.2068 11.4938C18.3489 11.6267 18.5364 11.7006 18.731 11.7004C18.8854 11.7004 19.0361 11.654 19.1637 11.5671C19.2914 11.4803 19.3899 11.3571 19.4465 11.2135C19.5031 11.0699 19.5151 10.9126 19.4811 10.762C19.447 10.6115 19.3685 10.4746 19.2556 10.3694Z"
        fill="#9E9FA0"
      />
      <path
        d="M3.4654 11.2275V16.7739C3.46532 16.9326 3.49651 17.0897 3.55719 17.2363C3.61787 17.3829 3.70685 17.5161 3.81904 17.6283C3.93123 17.7405 4.06443 17.8295 4.21103 17.8901C4.35762 17.9508 4.51474 17.982 4.6734 17.9819H7.676V13.0573H12.324V17.9819H15.3266C15.4853 17.982 15.6424 17.9508 15.789 17.8901C15.9356 17.8295 16.0688 17.7405 16.181 17.6283C16.2932 17.5161 16.3821 17.3829 16.4428 17.2363C16.5035 17.0897 16.5347 16.9326 16.5346 16.7739V11.2275L10 5.13232L3.4654 11.2275Z"
        fill="#9E9FA0"
      />
    </g>
    <defs>
      <filter
        id="filter0_dd_177_13162"
        x={-10.5001}
        y={-4.98145}
        width={41.0001}
        height={37.9634}
        filterUnits="userSpaceOnUse"
        colorInterpolationFilters="sRGB"
      >
        <feFlood floodOpacity={0} result="BackgroundImageFix" />
        <feColorMatrix
          in="SourceAlpha"
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          result="hardAlpha"
        />
        <feOffset dy={1} />
        <feGaussianBlur stdDeviation={1.5} />
        <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.3 0" />
        <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_177_13162" />
        <feColorMatrix
          in="SourceAlpha"
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          result="hardAlpha"
        />
        <feMorphology radius={3} operator="dilate" in="SourceAlpha" result="effect2_dropShadow_177_13162" />
        <feOffset dy={4} />
        <feGaussianBlur stdDeviation={4} />
        <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.15 0" />
        <feBlend mode="normal" in2="effect1_dropShadow_177_13162" result="effect2_dropShadow_177_13162" />
        <feBlend mode="normal" in="SourceGraphic" in2="effect2_dropShadow_177_13162" result="shape" />
      </filter>
    </defs>
  </svg>
);
export default HomeSVG;
