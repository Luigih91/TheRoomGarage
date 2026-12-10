import { forwardRef } from "react";

export { useParams, useLocation } from "react-router-dom";

export const Link = forwardRef(function Link({ to, ...props }, ref) {
  return <a ref={ref} href={to} {...props} />;
});
