import * as React from "react";

const Image = React.forwardRef(
  ({ fittingType = "fill", originWidth, originHeight, className = "", ...props }, ref) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      width={originWidth}
      height={originHeight}
      loading="lazy"
      decoding="async"
      className={`${fittingType === "fit" ? "object-contain" : "object-cover"} ${className}`}
      {...props}
    />
  ),
);
Image.displayName = "Image";

export { Image };
