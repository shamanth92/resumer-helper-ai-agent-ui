"use client";
import { useState } from "react";
import { Box } from "@mui/material";
import BusinessIcon from "@mui/icons-material/Business";

/**
 * Employer logo with a fallback icon. Job boards often have no logo (it arrives as an
 * empty string) or a link that no longer loads, and neither should show a broken image.
 */
export const EmployerLogo = ({ src, name }: { src?: string; name: string }) => {
  // Remember which URL failed, so the next job's logo is tried normally
  const [failedSrc, setFailedSrc] = useState<string>();
  const showImage = !!src && failedSrc !== src;

  return (
    <Box className="w-12 h-12 shrink-0 flex items-center justify-center">
      {showImage ? (
        // Logos come from arbitrary employer hosts, so next/image (which needs each host
        // configured) is not usable here.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={name}
          className="w-full h-full object-contain"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <Box
          aria-hidden
          className="w-full h-full rounded-lg bg-gray-100 flex items-center justify-center"
        >
          <BusinessIcon className="text-gray-500" />
        </Box>
      )}
    </Box>
  );
};
