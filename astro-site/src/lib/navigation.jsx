import { forwardRef } from "react";

export const Link = forwardRef(function Link({ to, ...props }, ref) {
  return <a ref={ref} href={to} {...props} />;
});
