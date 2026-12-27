// Set BASE_PATH (for example "/My-Landing-Page/dev") when hosting under a sub-path.
const basePath = process.env.BASE_PATH || '';

/** @type {import('next').NextConfig} */
export default {
  output: 'export',
  trailingSlash: true,
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: { unoptimized: true },
};
